import {Op} from 'sequelize';
import db from '../config/db';
import OtpVerification from '../models/Otp';

const cleanupOTP = async () => {
	try {
		await db.authenticate();
		console.log('database connected At: '+ new Date());
		const deletedCount = await OtpVerification.destroy({
			where: {
				expiresAt: {
					[Op.lt]: new Date(),
				},
			},
		});

		console.log(`Deleted ${deletedCount} expired OTP records`);
	} catch (error) {
		console.error('OTP cleanup failed:', error);
		process.exitCode = 1;
	} finally {
		console.log('database disconnected');
		await db.close();
	}
};

cleanupOTP();
