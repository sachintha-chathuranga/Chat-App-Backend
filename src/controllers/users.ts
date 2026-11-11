import {Request, Response} from 'express';
import {QueryTypes} from 'sequelize';
import snakeKeys from 'snakecase-keys';
import db from '../config/db';
import HTTP_STATUS from '../constant/httpStatus';
import models from '../models';
import AppError from '../utils/appError';
const bcrypt = require('bcrypt');

// --update user,
export const updateUser = async (req: Request, res: Response) => {
	const {fname, lname, email, phone, about, profil_pic, password} = req.body;
	console.log('About: ' + about);
	if (password) {
		const salt = await bcrypt.genSalt(10);
		req.body.password = await bcrypt.hash(password, salt);
	}
	const user = await models.User.findOne({
		attributes: {
			exclude: ['refresh_token', 'password'],
		},
		where: {user_id: req.user?.user_id},
	});
	if (user) {
		const state = await user.update({...snakeKeys(req.body)});
		const barierToken = req.headers['authorization'];
		!state
			? res.status(400).json('user not update')
			: res.status(200).json({
					...user.dataValues,
					access_token: barierToken?.split(' ')[1],
			  });
	}
};

// get a user by id or params
export const getUser = async (req: Request, res: Response) => {
	const {id} = req.params;
	if (!id) throw new AppError(HTTP_STATUS.BAD_REQUEST, 'User ID missing');
	const user = await models.User.findOne({
		attributes: {
			exclude: ['password', 'email', 'refresh_token'],
		},
		where: {user_id: req.params.id},
	});
	if (!user) throw new AppError(HTTP_STATUS.NOT_FOUND, 'User not found');
	res.status(HTTP_STATUS.OK).json(user);
};

//  get all
export const getFriends = async (req: Request, res: Response) => {
	const limit = 15;
	const offset = req.query.index ? limit * (parseInt(String(req.query.index)) - 1) : 0;

	const friends = await db.query(
		`
			SELECT 
				u.user_id,
				u.fname,
				u.lname,
				u.phone,
				u.profil_pic,
				u.status
			FROM users u
			WHERE u.user_id != :userId LIMIT :limit OFFSET :offset;`,
		{
			replacements: {
				userId: req.user?.user_id,
				limit,
				offset,
			},
			type: QueryTypes.SELECT,
		}
	);

	res.status(HTTP_STATUS.OK).json(friends);
};

// get all recent chating friends
export const getRecentFriends = async (req: Request, res: Response) => {
	const cookies = req.cookies;
	console.log(cookies);
	const limit = 15;
	const offset = req.query.index ? limit * (parseInt(String(req.query.index)) - 1) : 0;

	const friends = await db.query(
		`
			SELECT 
				u.user_id,
				u.fname,
				u.lname,
				u.profil_pic,
				u.status,
				m.message AS lastMessage,
				m.createdAt AS lastMessageTime,
				m.sender_id,
				m.receiver_id
			FROM users u
			JOIN (
				SELECT m1.*
				FROM messages m1
				JOIN (
					SELECT 
					CASE
						WHEN sender_id = :userId THEN receiver_id
						ELSE sender_id
						END AS chatUserId,
					MAX(createdAt) AS maxCreatedAt
      			FROM messages
      			WHERE sender_id = :userId OR receiver_id = :userId
     			 	GROUP BY chatUserId
    			) AS recentChats
      	ON (((m1.sender_id = :userId AND m1.receiver_id = recentChats.chatUserId) OR
         (m1.receiver_id = :userId AND m1.sender_id = recentChats.chatUserId)) AND 
			m1.createdAt = recentChats.maxCreatedAt)) m
    		ON u.user_id = CASE
							WHEN m.sender_id = :userId THEN m.receiver_id
							ELSE m.sender_id
    					END
			WHERE u.user_id != :userId ORDER BY m.createdAt DESC LIMIT :limit OFFSET :offset;`,
		{
			replacements: {
				userId: req.user?.user_id,
				limit,
				offset,
			},
			type: QueryTypes.SELECT,
		}
	);

	res.status(HTTP_STATUS.OK).json(friends);
};

export const searhFriends = async (req: Request, res: Response) => {
	const requestedUserId = req.user?.user_id;
	const search = req.body.name;
	const limit = 15;
	const offset = req.query.index ? limit * (parseInt(String(req.query.index)) - 1) : 0;

	const friends = await db.query(
		`
			SELECT u.user_id,u.fname,u.lname,u.profil_pic,u.status,m.message AS lastMessage,m.createdAt AS lastMessageTime 
			FROM users u 
			LEFT JOIN (
				SELECT m1.* 
				FROM messages m1 
				JOIN (
					SELECT 
						CASE 
							WHEN sender_id = :userId THEN receiver_id 
							ELSE sender_id 
						END AS chatUserId, 
						MAX(createdAt) AS maxCreatedAt 
					FROM messages 
     				WHERE sender_id = :userId OR receiver_id = :userId 
					GROUP BY chatUserId
				) AS recentChats 
				ON (
					((m1.sender_id = :userId AND m1.receiver_id = recentChats.chatUserId) OR (m1.receiver_id = :userId AND m1.sender_id = recentChats.chatUserId)) AND m1.createdAt = recentChats.maxCreatedAt
				)
			) AS m 
			ON (
    			(m.sender_id = :userId AND u.user_id = m.receiver_id) OR
    			(m.receiver_id = :userId AND u.user_id = m.sender_id)
  			)
			WHERE u.user_id != :userId AND (u.fname LIKE :search OR u.lname LIKE :search) LIMIT :limit OFFSET :offset;`,
		{
			replacements: {
				userId: requestedUserId,
				search: `%${search}%`,
				limit,
				offset,
			},
			type: QueryTypes.SELECT,
		}
	);
	res.status(HTTP_STATUS.OK).json(friends);
};

// --delete user, Only for web app
export const deleteUser = async (req: Request, res: Response) => {
	const user = await models.User.findOne({
		where: {user_id: req.body.user_id},
	});
	if (user) {
		const validPassword = await bcrypt.compare(req.body.password, user.get('password'));
		if (validPassword) {
			await user.destroy();
			res.status(HTTP_STATUS.OK).json('success');
		} else {
			res.status(HTTP_STATUS.UNAUTHORIZED).json('Incorrect password');
		}
	} else {
		res.status(HTTP_STATUS.NOT_FOUND).json('There is no any Account for this Email.');
	}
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
	const response = {
		isPhoneExist: user ? true : false,
	};
	res.status(HTTP_STATUS.OK).json(response);
};
export const checkEmail = async (req: Request, res: Response) => {
	const {email} = req.params;
	if (!email) throw new AppError(HTTP_STATUS.BAD_REQUEST, 'Phone number missing.');
	const user = await models.User.findOne({
		attributes: {
			exclude: ['password', 'email', 'refresh_token'],
		},
		where: {email: email},
	});
	const response = {
		isEmailExist: user ? true : false,
	};
	res.status(HTTP_STATUS.OK).json(response);
};
