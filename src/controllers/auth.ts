import {Request, Response} from 'express';
import jwt from 'jsonwebtoken';
import env from '../config/env';
import models from '../models';
import handleError from '../utils/errorHandler';
import { cookieOptions } from '../config/cookie';
const bcrypt = require('bcrypt');

// Only for web
export const signIN = async (req: Request, res: Response) => {
	try {
		const user = await models.User.findOne({
			attributes: {
				exclude: ['refresh_token'],
			},
			where: {email: req.body.email},
		});
		if (user) {
			const validPassword = await bcrypt.compare(req.body.password, user.get('password'));
			if (validPassword) {
				const obj = JSON.parse(JSON.stringify(user));
				delete obj.password;
				const accessToken = jwt.sign(obj, env.ACCESS_TOKEN_SECRET, {
					expiresIn: '1min',
				});
				const refreshToken = jwt.sign(obj, env.REFRESH_TOKEN_SECRET, {expiresIn: '1d'});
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
	} catch (error) {
		res.status(500).json(handleError(error));
	}
};

// Only for mobile app
export const sendOTP = async (req: Request, res: Response) => {
	try {
		res.status(200).json(`OTP send to ${req.body.phone}`);
	} catch (error) {
		res.status(500).json(handleError(error));
	}
};
// Only for mobile app
export const verifyOTP = async (req: Request, res: Response) => {
	try {
		const userOTP = req.body.otp;
		const phone = String(req.body.phone);
		if (userOTP === '125456' && phone) {
			let user = await models.User.findOne({
				attributes: {
					exclude: ['refresh_token'],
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
			const accessToken = jwt.sign(obj, env.ACCESS_TOKEN_SECRET, {
				expiresIn: '1min',
			});
			const refreshToken = jwt.sign(obj, env.REFRESH_TOKEN_SECRET, {expiresIn: '1d'});
			await user.update({
				status: true,
				refresh_token: refreshToken,
			});
			res.status(200).json({user, accessToken, refreshToken});
		} else {
			res.status(402).json('Invalide OTP');
		}
	} catch (error) {
		res.status(500).json(handleError(error));
	}
};
// Only for Mobile app
export const mobileSignUp = async (req: Request, res: Response) => {
	try {
		const [fname, lname] = req.body.userName.split(' ');
		const user = await models.User.findOne({
			attributes: {
				exclude: ['refresh_token', 'password'],
			},
			where: {user_id: req.body.userId},
		});
		if (user) {
			await user.update({fname, lname});
			const obj = JSON.parse(JSON.stringify(user));
			const accessToken = jwt.sign(obj, env.ACCESS_TOKEN_SECRET, {
				expiresIn: '1min',
			});
			const refreshToken = jwt.sign(obj, env.REFRESH_TOKEN_SECRET, {expiresIn: '1d'});
			await user.update({
				status: true,
				refresh_token: refreshToken,
			});
			return res.status(200).json({user, accessToken, refreshToken});
		}
		res.status(400).json('User not found');
	} catch (error) {
		res.status(500).json(handleError(error));
	}
};

export const signOut = async (req: Request, res: Response) => {
	try {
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
	} catch (error) {
		res.status(500).json(handleError(error));
	}
};
