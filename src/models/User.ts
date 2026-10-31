import {DataTypes, Model, Optional} from 'sequelize';
import db from '../config/db';
import {UserAttributes} from '../types/user';

interface UserCreationAttributes
	extends Optional<
		UserAttributes,
		'user_id' | 'about' | 'phone' | 'password' | 'profil_pic' | 'status' | 'refresh_token' | 'fname' | 'lname' | 'email'
	> {}

const User = db.define<Model<UserAttributes, UserCreationAttributes>>(
	'user',
	{
		user_id: {
			type: DataTypes.INTEGER,
			autoIncrement: true,
			primaryKey: true,
		},
		about: {
			type: DataTypes.STRING,
			allowNull: true,
		},
		fname: {
			type: DataTypes.STRING,

			validate: {
				isAlpha: true,
			},
		},
		lname: {
			type: DataTypes.STRING,

			validate: {
				isAlpha: true,
			},
		},
		email: {
			type: DataTypes.STRING,
			unique: true,
			validate: {
				isEmail: true,
			},
		},
		phone: {
			type: DataTypes.STRING,
			unique: true,
		},
		password: {
			type: DataTypes.STRING,
		},
		profil_pic: {
			type: DataTypes.STRING,
		},
		status: {
			type: DataTypes.BOOLEAN,
			defaultValue: false,
		},
		refresh_token: {
			type: DataTypes.TEXT,
		},
	},
	{
		timestamps: false,
	}
);

export default User;
