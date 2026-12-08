import {DataTypes, Model, Optional} from 'sequelize';
import db from '../config/db';
import {DeviceAttributes} from '../types/device';

interface DeviceCreationAttributes extends Optional<DeviceAttributes, 'id'> {}

const Device = db.define<Model<DeviceAttributes, DeviceCreationAttributes>>(
	'device',
	{
		id: {
			type: DataTypes.INTEGER,
			autoIncrement: true,
			primaryKey: true,
		},
		user_id: {
			type: DataTypes.INTEGER,
			allowNull: false,
			references: {
				model: 'users',
				key: 'user_id',
			},
			onDelete: 'CASCADE',
			onUpdate: 'CASCADE',
		},
		fcm_token: {
			type: DataTypes.TEXT,
			allowNull: false,
		},
		platform: {
			type: DataTypes.STRING(20),
			allowNull: true,
		},
		device_id: {
			type: DataTypes.STRING(255),
			allowNull: false,
			unique: true,
		},
	},
	{
		timestamps: true,
		indexes: [
			{
				unique: true,
				fields: ['device_id'],
			},
		],
	}
);

export default Device;
