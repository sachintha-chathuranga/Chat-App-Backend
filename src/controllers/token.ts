import {Request, Response} from 'express';
import jwt, {JwtPayload} from 'jsonwebtoken';
import {cookieOptions} from '../config/cookie';
import env from '../config/env';
import {refreshTokenOptions} from '../config/jwt';
import HTTP_STATUS from '../constant/httpStatus';
import models from '../models';
import AppError from '../utils/appError';
import {createToken} from '../utils/jwtCreator';

// Only for web app
export const updateAccessToken = async (req: Request, res: Response) => {
	const cookies = req.cookies;
	if (!cookies.jwt) {
		console.log('jwt not in cookies');
		return res.status(401).json('JWT not in cookies. on samesite: ' + cookieOptions.sameSite);
	}
	const refreshToken = cookies.jwt;
	const user = await models.User.findOne({
		attributes: {
			exclude: ['refresh_token', 'password'],
		},
		where: {refresh_token: refreshToken},
	});
	if (!user) return res.status(402).json('user not found');
	jwt.verify(
		refreshToken,
		env.REFRESH_TOKEN_SECRET,
		{audience: String(refreshTokenOptions.audience), issuer: refreshTokenOptions.issuer},
		async (err: any, decoded: any) => {
			const decodedUser = decoded as JwtPayload;
			if (err || user.dataValues.user_id !== decodedUser.user_id) {
				console.log('refresh token is expired');
				await user.update({status: false, refresh_token: null});
				res.clearCookie('jwt', cookieOptions);
				return res.status(401).json('refresh token is expired');
			}
			const accessToken = createToken(user.dataValues.user_id, 'access');
			res.status(200).json({token: accessToken});
		}
	);
};
// Only for Mobile app
export const updateMobileAccessToken = async (req: Request, res: Response) => {
	const {refreshToken} = req.body;
	if (!refreshToken) throw new AppError(HTTP_STATUS.BAD_REQUEST, 'Refresh token missing!');
	console.log('After refresh token missing');
	const user = await models.User.findOne({
		attributes: {
			exclude: ['refresh_token', 'password'],
		},
		where: {refresh_token: refreshToken},
	});
	if (!user) throw new AppError(HTTP_STATUS.NOT_FOUND, 'User not found while updateMobileAccessToken!');
	jwt.verify(
		refreshToken,
		env.REFRESH_TOKEN_SECRET,
		{audience: String(refreshTokenOptions.audience), issuer: refreshTokenOptions.issuer},
		async (err: any, decoded: any) => {
			if (err || user.dataValues.user_id !== decoded.user_id) {
				console.log('token verification failed!');
				await user.update({status: false, refresh_token: null});
				throw new AppError(HTTP_STATUS.UNAUTHORIZED, 'Invalde refresh token!');
			}
			const accessToken = createToken(user.dataValues.user_id, 'access');
			res.status(HTTP_STATUS.OK).json({...user.dataValues, access_token: accessToken});
		}
	);
};
