import bcrypt from 'bcrypt';
import crypto from 'crypto';
import {Request, Response} from 'express';
import {brevo} from '../config/brevo';
import {cookieOptions} from '../config/cookie';
import db from '../config/db';
import env from '../config/env';
import HTTP_STATUS from '../constant/httpStatus';
import OTP from '../constant/otp';
import models from '../models';
import {EmailVerificationTemplate} from '../template/email-verification';
import AppError from '../utils/appError';
import {createToken} from '../utils/jwtCreator';
import {isValidEmail, isValidOtp, isValidOtpPurpose, isValidPhone} from '../utils/validator';
import {removeFCMToken} from './notification';

// Only for web app
export const signUp = async (req: Request, res: Response) => {
	const salt = bcrypt.genSaltSync(10);
	const hashPass = bcrypt.hashSync(req.body.password, salt);
	await models.User.create({
		fname: req.body.fname,
		lname: req.body.lname,
		email: req.body.email,
		password: hashPass,
	});
	res.status(HTTP_STATUS.CREATED).json('User created successfully!');
};
// Only for web
export const signIn = async (req: Request, res: Response) => {
	const {email, password} = req.body;
	const user = await models.User.findOne({
		attributes: {
			exclude: ['refresh_token'],
		},
		where: {email: email},
	});
	if (!user) return res.status(HTTP_STATUS.NOT_FOUND).json('Incorrect Password or Email.');

	const userPassword = user.get('password');
	if (!userPassword) return res.status(HTTP_STATUS.UNAUTHORIZED).json('Incorrect Password or Email.');

	const validPassword = bcrypt.compareSync(password, String(userPassword));
	if (!validPassword) return res.status(HTTP_STATUS.UNAUTHORIZED).json('Incorrect Password or Email.');

	const obj = JSON.parse(JSON.stringify(user));
	delete obj.password;
	const accessToken = createToken(obj.user_id, 'access');
	const refreshToken = createToken(obj.user_id, 'refresh');
	await user.update({
		status: true,
		refresh_token: refreshToken,
	});
	res.cookie('jwt', refreshToken, cookieOptions);
	res.status(HTTP_STATUS.OK).json({
		user: {...obj, status: true},
		token: accessToken,
	});
};

// Only for mobile app
export const sendPhoneOTP = async (req: Request, res: Response) => {
	const {phone} = req.body;
	if (!phone) throw new AppError(HTTP_STATUS.BAD_REQUEST, 'Phone number missing.');
	if (!isValidPhone(phone)) throw new AppError(HTTP_STATUS.BAD_REQUEST, 'Invalid Phone number');
	const otp = crypto.randomInt(100000, 1000000).toString();
	// const response = await brevo.transactionalSms.sendAsyncTransactionalSms({
	// 	recipient: phone.replace(/\s/g, ''),
	// 	sender: env.BREVO_SMS_SENDER,
	// 	type: 'transactional',
	// 	content: `Your BlissChat verification code is ${otp}. It expires in 5 minutes.`,
	// });
	res.status(HTTP_STATUS.OK).json(`OTP send to ${phone}`);
};

export const sendEmailOTP = async (req: Request, res: Response) => {
	const {email, purpose} = req.body;
	if (!email || !purpose) throw new AppError(HTTP_STATUS.BAD_REQUEST, 'Email Address or Purpse missing.');
	if (!isValidEmail(email)) throw new AppError(HTTP_STATUS.BAD_REQUEST, 'Invalid Email Address.');
	if (!isValidOtpPurpose(purpose)) throw new AppError(HTTP_STATUS.BAD_REQUEST, 'Invalid OTP purpose.');

	let otpRecord = await models.OtpVerification.findOne({
		where: {
			destination: email,
			purpose: purpose,
		},
	});

	if (!otpRecord) {
		const otp = crypto.randomInt(100000, 1000000).toString();
		const expiresAt = new Date(Date.now() + OTP.EXPIRE_MINUTES * 60 * 1000);
		otpRecord = await models.OtpVerification.create({
			destination: email,
			purpose,
			otpHash: otp,
			attempts: 0,
			sendCount: 0,
			expiresAt,
		});
	}

	const sendingCount = otpRecord.dataValues.sendCount + 1;
	if (sendingCount > OTP.MAX_SEND_COUNT)
		throw new AppError(HTTP_STATUS.TOO_MANY_REQUESTS, "You'v exceeded the limit of sending otp attempts!");

	await otpRecord.update({sendCount: sendingCount});

	await brevo.transactionalEmails.sendTransacEmail({
		subject: 'Verify your email address | BlissChat',
		htmlContent: EmailVerificationTemplate,
		params: {
			otp: otpRecord.dataValues.otpHash,
			expiryMinutes: OTP.EXPIRE_MINUTES,
		},
		sender: {name: 'BlissChat Email Verification', email: env.BREVO_MAIL_SENDER},
		to: [{email: email}],
	});

	res.status(HTTP_STATUS.OK).json(`OTP send to ${email}.`);
};

// Only for mobile app
export const verifyOTP = async (req: Request, res: Response) => {
	const userOTP = req.body.otp;
	const phone = String(req.body.phone);
	if (userOTP === '125456' && phone) {
		res.status(200).json(phone);
	} else {
		res.status(402).json('Invalid OTP');
	}
};

export const verifyEmailOTP = async (req: Request, res: Response) => {
	const {otp, email, purpose} = req.body;
	if (!isValidOtp(otp)) throw new AppError(HTTP_STATUS.BAD_REQUEST, 'Invalid OTP');
	if (!isValidEmail(email)) throw new AppError(HTTP_STATUS.BAD_REQUEST, 'Invalid Email Address.');
	if (!isValidOtpPurpose(purpose)) throw new AppError(HTTP_STATUS.BAD_REQUEST, 'Invalid OTP purpose.');

	const result = await db.transaction(async (transaction) => {
		const otpRecord = await models.OtpVerification.findOne({
			where: {
				destination: email,
				purpose,
			},
			transaction,
			lock: transaction.LOCK.UPDATE,
		});

		if (!otpRecord) {
			return {
				success: false,
				message: 'Invalid or expired OTP',
			};
		}

		// Check expiration
		if (Date.now() >= new Date(otpRecord.dataValues.expiresAt).getTime()) {
			await otpRecord.destroy({transaction});

			return {
				success: false,
				message: 'OTP has expired, Click Resend button to get new OTP.',
			};
		}

		// Check attempts
		if (otpRecord.dataValues.attempts >= OTP.MAX_ATTEMPTS) {
			await otpRecord.destroy({transaction});

			return {
				success: false,
				message: 'Maximum attempts exceeded',
			};
		}

		// Compare OTP hashes

		if (otp !== otpRecord.dataValues.otpHash) {
			const attempts = otpRecord.dataValues.attempts + 1;
			if (attempts > OTP.MAX_ATTEMPTS) {
				await otpRecord.destroy({transaction});
			} else {
				await otpRecord.update({attempts}, {transaction});
			}

			return {
				success: false,
				message: 'Invalid verification code. Please try again.',
			};
		}

		// Delete OTP after successful verification
		await otpRecord.destroy({transaction});

		return {
			success: true,
			message: 'Email verified successfully!',
		};
	});
	if (result.success) return res.status(HTTP_STATUS.OK).json(result.message);
	res.status(HTTP_STATUS.CONFLICT).json(result.message);
};

export const mobileSignIn = async (req: Request, res: Response) => {
	const {phone} = req.body;
	if (!phone) throw new AppError(HTTP_STATUS.BAD_REQUEST, 'Phone number missing!');
	let user = await models.User.findOne({
		attributes: {
			exclude: ['refresh_token', 'password'],
		},
		where: {phone: phone},
	});
	// if user new to app redirect to signup
	if (!user) {
		const newUser = await models.User.create({
			phone,
		});
		return res.status(HTTP_STATUS.CREATED).json({user: newUser});
	}
	// if user verified but not create user name redirect to sigup
	if (!user.dataValues.fname) {
		return res.status(HTTP_STATUS.ACCEPTED).json({user});
	}
	// if user verified and alredy add his name redirect to home
	const obj = JSON.parse(JSON.stringify(user));
	const accessToken = createToken(obj.user_id, 'access');
	const refreshToken = createToken(obj.user_id, 'refresh');
	await user.update({
		status: true,
		refresh_token: refreshToken,
	});
	res.status(HTTP_STATUS.OK).json({user, accessToken, refreshToken});
};
// Only for Mobile app
export const mobileSignUp = async (req: Request, res: Response) => {
	const {userId, userName, userImage} = req.body;
	if (!userId) throw new AppError(HTTP_STATUS.BAD_REQUEST, 'User ID missing!');
	const [fname, lname] = userName.split(' ');
	const user = await models.User.findOne({
		attributes: {
			exclude: ['refresh_token', 'password'],
		},
		where: {user_id: userId},
	});
	if (user) {
		const lastName = lname || '';
		await user.update({fname, lname: lastName, profil_pic: userImage});
		const obj = JSON.parse(JSON.stringify(user));
		const accessToken = createToken(obj.user_id, 'access');
		const refreshToken = createToken(obj.user_id, 'refresh');
		await user.update({
			status: true,
			refresh_token: refreshToken,
		});
		return res.status(HTTP_STATUS.CREATED).json({user, accessToken, refreshToken});
	}
	throw new AppError(HTTP_STATUS.NOT_FOUND, 'User not found while mobile signUp!');
};

export const signOut = async (req: Request, res: Response) => {
	const {userId, deviceId} = req.body;
	const user = await models.User.findOne({
		attributes: {
			exclude: ['refresh_token', 'password'],
		},
		where: {user_id: userId},
	});
	if (user) {
		await user.update({status: false, refresh_token: null});
		// only for mobile signout request
		if(deviceId){
			await removeFCMToken(deviceId);
		}
		return res.status(HTTP_STATUS.NO_CONTENT).send();
	}
	throw new AppError(HTTP_STATUS.NOT_FOUND, 'User not found when signOUt!');
};
export const checkPhone = async (req: Request, res: Response) => {
	const {phone} = req.params;
	if (!phone) throw new AppError(HTTP_STATUS.BAD_REQUEST, 'Phone number missing.');
	const user = await models.User.findOne({
		attributes: {
			exclude: ['password', 'email', 'refresh_token'],
		},
		where: {phone: phone},
	});
	if (user) throw new AppError(HTTP_STATUS.CONFLICT, 'Phone number alredy exist!');
	res.status(HTTP_STATUS.NO_CONTENT).send();
};

export const checkEmail = async (req: Request, res: Response) => {
	const {email} = req.params;
	if (!email) throw new AppError(HTTP_STATUS.BAD_REQUEST, 'Email missing!');
	const user = await models.User.findOne({
		attributes: {
			exclude: ['password', 'email', 'refresh_token'],
		},
		where: {email: email},
	});
	if (user) throw new AppError(HTTP_STATUS.CONFLICT, 'Email alredy exist!, Please try with different email.');
	res.status(HTTP_STATUS.NO_CONTENT).send();
};
