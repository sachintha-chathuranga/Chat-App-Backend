import {Request, Response} from 'express';
import HTTP_STATUS from '../constant/httpStatus';
import models from '../models';
import AppError from '../utils/appError';

export const registerFCMToken = async (req: Request, res: Response) => {
	console.log("Register FCM Token called")
	const {token, platform} = req.body;
	if (!token) throw new AppError(HTTP_STATUS.BAD_REQUEST, 'FCM token missing.');
	console.log("FCM Tocken found")
	console.log(token);
	await models.Device.create({
		user_id: req.user?.user_id,
		fcm_token: token,
		platform,
	});
	res.status(HTTP_STATUS.OK).json(`Fcm registered successfully!`);
};
