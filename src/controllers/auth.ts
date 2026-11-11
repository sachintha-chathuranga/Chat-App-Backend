import bcrypt from 'bcrypt';
import {Request, Response} from 'express';
import {cookieOptions} from '../config/cookie';
import HTTP_STATUS from '../constant/httpStatus';
import models from '../models';
import AppError from '../utils/appError';
import {createToken} from '../utils/jwtCreator';
import {isValidEmail, isValidPhone} from '../utils/validator';

// Only for web app
export const signUp = async (req: Request, res: Response) => {
	const salt = await bcrypt.genSalt(10);
	const hashPass = await bcrypt.hash(req.body.password, salt);
	const newUser = await models.User.create({
		fname: req.body.fname,
		lname: req.body.lname,
		email: req.body.email,
		password: hashPass,
	});
	!newUser
		? res.status(HTTP_STATUS.NOT_IMPLEMENTED).json('user not created')
		: res.status(HTTP_STATUS.CREATED).json(null);
};
// Only for web
export const signIN = async (req: Request, res: Response) => {
	console.log("singIn Called!")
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

	const validPassword = bcrypt.compare(password, String(userPassword));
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
		...obj,
		status: true,
		access_token: accessToken,
	});
};

// Only for mobile app
export const sendPhoneOTP = async (req: Request, res: Response) => {
	const {phone} = req.body;
	if (!phone) throw new AppError(HTTP_STATUS.BAD_REQUEST, 'Phone number missing.');
	if (!isValidPhone(phone)) throw new AppError(HTTP_STATUS.BAD_REQUEST, 'Invalide Phone number');
	res.status(HTTP_STATUS.OK).json(`OTP send to ${phone}`);
};
// Only for mobile app
export const sendEmailOTP = async (req: Request, res: Response) => {
	const {email} = req.body;
	if (!email) throw new AppError(HTTP_STATUS.BAD_REQUEST, 'Email Address missing.');
	if (!isValidEmail(email)) throw new AppError(HTTP_STATUS.BAD_REQUEST, 'Invalide Email Address.');
	res.status(HTTP_STATUS.OK).json(`OTP send to ${email}`);
};
// Only for mobile app
export const verifyOTP = async (req: Request, res: Response) => {
	const userOTP = req.body.otp;
	const phone = String(req.body.phone);
	if (userOTP === '125456' && phone) {
		res.status(200).json(phone);
	} else {
		res.status(402).json('Invalide OTP');
	}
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
	if (!user) {
		const newUser = await models.User.create({
			phone,
		});
		return res.status(HTTP_STATUS.CREATED).json({user: newUser});
	}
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
		await user.update({fname, lname, profil_pic: userImage});
		const obj = JSON.parse(JSON.stringify(user));
		const accessToken = createToken(obj.user_id, 'access');
		const refreshToken = createToken(obj.user_id, 'refresh');
		await user.update({
			status: true,
			refresh_token: refreshToken,
		});
		return res.status(HTTP_STATUS.CREATED).json({user, accessToken, refreshToken});
	}
	throw new AppError(HTTP_STATUS.NOT_FOUND, 'User not found!');
};

export const signOut = async (req: Request, res: Response) => {
	const {userId} = req.body;
	console.log('SignOut call from: ' + userId);
	const user = await models.User.findOne({
		attributes: {
			exclude: ['refresh_token', 'password'],
		},
		where: {user_id: userId},
	});
	if (user) {
		await user.update({status: false, refresh_token: null});
		return res.status(HTTP_STATUS.NO_CONTENT).send();
	}
	throw new AppError(HTTP_STATUS.NOT_FOUND, 'User not found!');
};
