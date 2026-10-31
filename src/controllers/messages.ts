import {Request, Response} from 'express';
import {Op, QueryTypes} from 'sequelize';
import snakeKeys from 'snakecase-keys';
import db from '../config/db';
import models from '../models';
import handleError from '../utils/errorHandler';

export const createMsg = async (req: Request, res: Response) => {
	try {
		const newMsg = await models.Message.create({...snakeKeys(req.body)});
		!newMsg ? res.status(400).json('msg not store!') : res.status(200).json(newMsg);
	} catch (error) {
		res.status(500).json(handleError(error));
	}
};

export const updateMsg = async (req: Request, res: Response) => {
	try {
		const senderId = Number(req.query.friend_id);
		const receiverId = Number(req.user?.user_id);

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
		!msgs ? res.status(400).json('messages no updated') : res.status(200).json(msgs);
	} catch (error) {
		res.status(500).json(handleError(error));
	}
};

export const deleteMsgs = async (req: Request, res: Response) => {
	try {
		const userId = Number(req.user?.user_id);
		const friendId = Number(req.query.friend_id);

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
		res.status(200).json(count);
	} catch (error) {
		res.status(500).json(handleError(error));
	}
};
export const getMsgs = async (req: Request, res: Response) => {
	const limit = 30;
	const offset = req.query.index ? limit * (parseInt(String(req.query.index)) - 1) : 0;
	const order = req.query.order_by ? req.query.order_by : 'ASC';
	try {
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
		!msgs ? res.status(400).json('messages not available') : res.status(200).json(msgs);
	} catch (error) {
		res.status(500).json(handleError(error));
	}
};
export const getAllUnreadMsgs = async (req: Request, res: Response) => {
	try {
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
		res.status(200).json(msgs);
	} catch (error) {
		res.status(500).json(handleError(error));
	}
};
export const getLastMsg = async (req: Request, res: Response) => {
	try {
		const userId = Number(req.user?.user_id);
		const friendId = Number(req.query.friend_id);
		const msgs = await models.Message.findOne({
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
			order: [['id', 'DESC']],
		});
		if (msgs) {
			const message = msgs.getDataValue('message');
			if (message.length > 30) {
				msgs.setDataValue('message', message.substring(0, 30).concat('....'));
			}
			res.status(200).json(msgs);
		}
		res.status(201).json({message: 'No any messages yet!'});
	} catch (error) {
		res.status(500).json(handleError(error));
	}
};
