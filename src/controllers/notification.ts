import {Request, Response} from 'express';
import HTTP_STATUS from '../constant/httpStatus';
import models from '../models';
import AppError from '../utils/appError';

export const registerFCMToken = async (req: Request, res: Response) => {
	console.log('Register FCM Token called');
	const {token, platform, deviceId} = req.body;
	console.log(req.body);
	if (!token) throw new AppError(HTTP_STATUS.BAD_REQUEST, 'FCM token missing.');
	console.log('FCM Tocken found');
	console.log(token);
	await models.Device.upsert({
		user_id: req.user?.user_id,
		device_id: deviceId,
		fcm_token: token,
		platform,
	});
	console.log('Token stored successfully!');
	res.status(HTTP_STATUS.OK).json(`Fcm registered successfully!`);
};
export const removeFCMToken = async (deviceId: string) => {
	const device = await models.Device.findOne({
		where: {device_id: deviceId},
	});
	if (device) {
		await device.destroy();
	}
};
