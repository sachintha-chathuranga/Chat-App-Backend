import {DataTypes, Model, Optional} from 'sequelize';
import db from '../config/db';
import {MessageAttributes} from '../types/message';

interface MessageCreationAttributes extends Optional<MessageAttributes, 'is_read'> {}

const Message = db.define<Model<MessageAttributes, MessageCreationAttributes>>(
	'message',
	{
		id: {
			type: DataTypes.INTEGER,
			autoIncrement: true,
			primaryKey: true,
		},
		sender_id: {
			type: DataTypes.INTEGER,
			allowNull: false,
			references: {
				model: 'users',
				key: 'user_id',
			},
			onDelete: 'CASCADE',
			onUpdate: 'CASCADE',
		},
		receiver_id: {
			type: DataTypes.INTEGER,
			allowNull: false,
			references: {
				model: 'users',
				key: 'user_id',
			},
			onDelete: 'CASCADE',
		},
		message: {
			type: DataTypes.STRING(255),
			allowNull: false,
		},
		is_read: {
			type: DataTypes.BOOLEAN,
			defaultValue: false,
		},
	},
	{
		charset: 'utf8mb4',
		collate: 'utf8mb4_unicode_ci',
		timestamps: true,
	}
);
export default Message;
