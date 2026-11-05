import {Request, Response} from 'express';
import {cookieOptions} from '../config/cookie';
import models from '../models';
import {createToken} from '../utils/jwtCreator';
const bcrypt = require('bcrypt');

// Only for web
export const signIN = async (req: Request, res: Response) => {
	const user = await models.User.findOne({
		attributes: {
			exclude: ['refresh_token'],
		},
		where: {email: req.body.email},
	});
	if (user) {
		const validPassword = await bcrypt.compare(req.body.password, user.get('password'));
		if (validPassword) {
			const {password, ...obj} = JSON.parse(JSON.stringify(user));
			const accessToken = createToken(obj.user_id, 'access');
			const refreshToken = createToken(obj.user_id, 'refresh');
			await user.update({
				status: true,
				refresh_token: refreshToken,
			});
			res.cookie('jwt', refreshToken, cookieOptions);
			res.status(200).json({
				...obj,
				status: true,
				access_token: accessToken,
			});
		} else {
			res.status(400).json('Invalid Password or Email');
		}
	} else {
		res.status(402).json('Invalid Password or Email');
	}
};

// Only for mobile app
export const sendOTP = async (req: Request, res: Response) => {
	res.status(200).json(`OTP send to ${req.body.phone}`);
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
	console.log("mobile SingIn")
	const phone = String(req.body.phone);
	let user = await models.User.findOne({
		attributes: {
			exclude: ['refresh_token', 'password'],
		},
		where: {phone: req.body.phone},
	});
	if (!user) {
		const newUser = await models.User.create({
			phone,
		});
		return res.status(200).json({user: newUser});
	}
	const obj = JSON.parse(JSON.stringify(user));
	const accessToken = createToken(obj.user_id, 'access');
	const refreshToken = createToken(obj.user_id, 'refresh');
	await user.update({
		status: true,
		refresh_token: refreshToken,
	});
	res.status(200).json({user, accessToken, refreshToken});
};
// Only for Mobile app
export const mobileSignUp = async (req: Request, res: Response) => {
	const [fname, lname] = req.body.userName.split(' ');
	const profil_pic = req.body.userImage;
	const user = await models.User.findOne({
		attributes: {
			exclude: ['refresh_token', 'password'],
		},
		where: {user_id: req.body.userId},
	});
	if (user) {
		await user.update({fname, lname, profil_pic});
		const obj = JSON.parse(JSON.stringify(user));
		const accessToken = createToken(obj.user_id, 'access');
		const refreshToken = createToken(obj.user_id, 'refresh');
		await user.update({
			status: true,
			refresh_token: refreshToken,
		});
		return res.status(200).json({user, accessToken, refreshToken});
	}
	res.status(400).json('User not found');
};

export const signOut = async (req: Request, res: Response) => {
	const user = await models.User.findOne({
		attributes: {
			exclude: ['refresh_token', 'password'],
		},
		where: {user_id: req.user?.user_id},
	});
	if (user) {
		await user.update({status: false, refresh_token: null});
		return res.status(200).json('logout success!');
	}
	res.status(404).json('user not found');
};
