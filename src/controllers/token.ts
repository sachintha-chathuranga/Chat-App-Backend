import {Request, Response} from 'express';
import jwt, {JwtPayload} from 'jsonwebtoken';
import {cookieOptions} from '../config/cookie';
import env from '../config/env';
import models from '../models';
import handleError from '../utils/errorHandler';

// Only for web app
export const updateAccessToken = async (req: Request, res: Response) => {
	const cookies = req.cookies;
	console.log("Update Token Called")
	try {
		if (!cookies.jwt) {
			console.log("jwt not in cookies")
			return res.status(401).json('JWT not in cookies')
		};
		const refreshToken = cookies.jwt;
		const user = await models.User.findOne({
			attributes: {
				exclude: ['refresh_token', 'password'],
			},
			where: {refresh_token: refreshToken},
		});
		if (!user) return res.status(402).json('user not found');
		console.log("user found for cookie")
		jwt.verify(refreshToken, env.REFRESH_TOKEN_SECRET, (err: any, decoded: any) => {
			const decodedUser = decoded as JwtPayload;
			if (err || user.dataValues.user_id !== decodedUser.user_id) {
				console.log("unauthorize")
				user.update({status: false, refresh_token: null});
				res.clearCookie('jwt', cookieOptions);
				return res.status(403).json('unauthorize');
			}
			const accessToken = jwt.sign(user.dataValues, env.ACCESS_TOKEN_SECRET, {expiresIn: '1min'});
			res.status(200).json({...user.dataValues, access_token: accessToken});
		});
	} catch (error) {
		console.log("server error")
		res.status(500).json(handleError(error));
	}
};
// Only for Mobile app
export const updateMobileAccessToken = async (req: Request, res: Response) => {
	try {
		const refreshToken = req.body.refreshToken;
		const user = await models.User.findOne({
			attributes: {
				exclude: ['refresh_token', 'password'],
			},
			where: {refresh_token: refreshToken},
		});
		if (!user) return res.status(402).json('Unautherize(refresh token not in DB)');
		jwt.verify(refreshToken, env.REFRESH_TOKEN_SECRET, (err: any, decoded: any) => {
			if (err || user.dataValues.user_id !== decoded.user_id) {
				console.log('token verification failed!');
				user.update({status: false, refresh_token: null});
				return res.status(402).json('Unautherize(refresh token is expire)');
			}
			const accessToken = jwt.sign(user.dataValues, env.ACCESS_TOKEN_SECRET, {expiresIn: '1min'});
			res.status(200).json({...user.dataValues, access_token: accessToken});
		});
	} catch (error) {
		res.status(500).json(handleError(error));
	}
};
