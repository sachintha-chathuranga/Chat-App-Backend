import {DataTypes, Model, Optional} from 'sequelize';
import db from '../config/db';
import {OTP_PURPOSE, OtpAttributes} from '../types/otp';
interface OtpCreationAttributes extends Optional<OtpAttributes, 'id'> {}
const OtpVerification = db.define<Model<OtpAttributes, OtpCreationAttributes>>(
	'OtpVerification',
	{
		id: {
			type: DataTypes.BIGINT,
			primaryKey: true,
			autoIncrement: true,
		},

		destination: {
			type: DataTypes.STRING(255),
			allowNull: false,
		},

		purpose: {
			type: DataTypes.ENUM<OTP_PURPOSE>('REGISTER', 'LOGIN', 'RESET_PASSWORD', 'UPDATE_EMAIL'),
			allowNull: false,
		},

		otpHash: {
			type: DataTypes.CHAR(64),
			allowNull: false,
		},

		attempts: {
			type: DataTypes.INTEGER,
			defaultValue: 0,
		},

		sendCount: {
			type: DataTypes.INTEGER,
			defaultValue: 0,
		},

		expiresAt: {
			type: DataTypes.DATE,
			allowNull: false,
		},
	},
	{
		tableName: 'otp_verifications',
		timestamps: true,
		updatedAt: false,
		indexes: [
			{
				unique: true,
				fields: ['destination', 'purpose'],
			},
		],
	}
);

export default OtpVerification;
