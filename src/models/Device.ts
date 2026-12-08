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
			references: {
				model: 'users',
				key: 'user_id',
			},
			onDelete: 'CASCADE',
			onUpdate: 'CASCADE',
		},
		fcm_token: {
			type: DataTypes.STRING,
		},
		platform: {
			type: DataTypes.STRING,
		},
	},
	{
		timestamps: true,
	}
);

export default Device;
