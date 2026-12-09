import {Request, Response} from 'express';
import {Op, QueryTypes} from 'sequelize';
import snakeKeys from 'snakecase-keys';
import db from '../config/db';
import admin from '../config/firebase';
import HTTP_STATUS from '../constant/httpStatus';
import models from '../models';
import AppError from '../utils/appError';
import {isValidMessage} from '../utils/validator';

export const createMsg = async (req: Request, res: Response) => {
	const {sender_id, receiver_id, message} = req.body;
	if (!sender_id || !receiver_id || !message)
		throw new AppError(HTTP_STATUS.BAD_REQUEST, 'Message body missing some attributes!');
	if (!isValidMessage(message))
		throw new AppError(HTTP_STATUS.BAD_REQUEST, 'Message must contain between 1 and 1000 characters.');
	if (req.user?.user_id !== sender_id) throw new AppError(HTTP_STATUS.UNAUTHORIZED, 'Permission deneid.');
	const newMsg = await models.Message.create({...snakeKeys(req.body)});
	const devices = await models.Device.findAll({
		attributes: ['fcm_token'],
		where: {
			user_id: receiver_id,
		},
	});
	const tokens = devices.map((device) => device.dataValues.fcm_token);
	console.log('FCM tokens for receiver.');
	console.log(tokens);
	if (devices.length > 0) {
		const user = await models.User.findOne({
			attributes: {
				include: ['user_id', 'fname', 'lname', 'status', 'profil_pic'],
			},
			where: {user_id: sender_id},
		});
		if (user) {
			const fullName = `${user?.dataValues.fname} ${user?.dataValues.lname}`;
			const userStatus = user.dataValues.status ? 'Online' : 'Offline';
			const response = await admin.messaging().sendEachForMulticast({
				tokens,
				notification: {
					title: fullName,
					body: message,
				},
				data: {
					type: 'CHAT_MESSAGE',
					senderId: String(sender_id),
					fullName,
					status: userStatus,
					avatar: String(user.dataValues.profil_pic),
				},
			});

			for (let i = 0; i < response.responses.length; i++) {
				const result = response.responses[i];
				console.log('Failed token index:', i);
				console.log('Error:', result.error?.code);
				console.log('Message:', result.error?.message);
				if (
					!result.success &&
					(result.error?.code === 'messaging/registration-token-not-registered' ||
						result.error?.code === 'messaging/invalid-registration-token')
				) {
					await models.Device.destroy({
						where: {
							id: devices[i].dataValues.id,
						},
					});
				}
			}
		}
	}
	!newMsg
		? res.status(HTTP_STATUS.SERVICE_UNAVAILABLE).json('Message not store!')
		: res.status(HTTP_STATUS.CREATED).json(newMsg);
};

export const updateMsgs = async (req: Request, res: Response) => {
	const senderId = Number(req.query.friend_id);
	const receiverId = Number(req.user?.user_id);
	if (!senderId || !receiverId) throw new AppError(HTTP_STATUS.BAD_REQUEST, 'Request missing some attributes!');
	const msgs = await models.Message.update(
		{is_read: true},
		{
			where: {
				is_read: false,
				[Op.and]: [
					{
						sender_id: senderId,
						receiver_id: receiverId,
					},
				],
			},
		}
	);
	if (!msgs) throw new AppError(HTTP_STATUS.SERVICE_UNAVAILABLE, 'Message not updated!');
	res.status(HTTP_STATUS.OK).json(msgs);
};

export const deleteMsgs = async (req: Request, res: Response) => {
	const userId = Number(req.user?.user_id);
	const friendId = Number(req.query.friend_id);
	if (!friendId) throw new AppError(HTTP_STATUS.BAD_REQUEST, 'Friend ID missing.');

	const count = await models.Message.destroy({
		where: {
			[Op.or]: [
				{
					[Op.and]: [
						{
							sender_id: userId,
							receiver_id: friendId,
						},
					],
				},
				{
					[Op.and]: [
						{
							sender_id: friendId,
							receiver_id: userId,
						},
					],
				},
			],
		},
	});
	res.status(HTTP_STATUS.OK).json(count);
};
export const getMsgs = async (req: Request, res: Response) => {
	const limit = 30;
	const offset = req.query.index ? limit * (parseInt(String(req.query.index)) - 1) : 0;
	const order = req.query.order_by ? req.query.order_by : 'ASC';

	const msgs = await db.query(
		`
			SELECT m.*
			FROM messages m
			WHERE (m.sender_id = :userId AND m.receiver_id = :friendId) OR (m.sender_id = :friendId AND m.receiver_id = :userId) ORDER BY m.createdAt ${order} LIMIT :limit OFFSET :offset;`,
		{
			replacements: {
				userId: req.user?.user_id,
				friendId: req.query.friend_id,
				limit,
				offset,
			},
			type: QueryTypes.SELECT,
		}
	);
	!msgs ? res.status(HTTP_STATUS.NOT_FOUND).json('messages not available') : res.status(HTTP_STATUS.OK).json(msgs);
};
export const getAllUnreadMsgs = async (req: Request, res: Response) => {
	const msgs = await models.Message.findAll({
		attributes: {
			exclude: ['is_read'],
		},
		where: {
			[Op.and]: [
				{
					is_read: false,
					receiver_id: req.user?.user_id,
				},
			],
		},
		order: [['id', 'ASC']],
	});
	res.status(HTTP_STATUS.OK).json(msgs);
};
// export const getLastMsg = async (req: Request, res: Response) => {
// 	const userId = Number(req.user?.user_id);
// 	const friendId = Number(req.query.friend_id);
// 	const msgs = await models.Message.findOne({
// 		where: {
// 			[Op.or]: [
// 				{
// 					[Op.and]: [
// 						{
// 							sender_id: userId,
// 							receiver_id: friendId,
// 						},
// 					],
// 				},
// 				{
// 					[Op.and]: [
// 						{
// 							sender_id: friendId,
// 							receiver_id: userId,
// 						},
// 					],
// 				},
// 			],
// 		},
// 		order: [['id', 'DESC']],
// 	});
// 	if (msgs) {
// 		const message = msgs.getDataValue('message');
// 		if (message.length > 30) {
// 			msgs.setDataValue('message', message.substring(0, 30).concat('....'));
// 		}
// 		res.status(HTTP_STATUS.OK).json(msgs);
// 	}
// 	res.status(201).json({message: 'No any messages yet!'});
// };
export const deleteSelectedUserMsgs = async (req: Request, res: Response) => {
	const userId = Number(req.user?.user_id);
	const {friendIds} = req.body;

	if (!Array.isArray(friendIds) || friendIds.length === 0) {
		throw new AppError(HTTP_STATUS.BAD_REQUEST, 'Empty friend list');
	}

	await models.Message.destroy({
		where: {
			[Op.or]: [
				{
					[Op.and]: [
						{
							sender_id: userId,
							receiver_id: friendIds,
						},
					],
				},
				{
					[Op.and]: [
						{
							sender_id: friendIds,
							receiver_id: userId,
						},
					],
				},
			],
		},
	});

	return res.status(HTTP_STATUS.OK).json('Messages deleted successfully');
};
