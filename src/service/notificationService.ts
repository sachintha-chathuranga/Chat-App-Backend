import admin from '../config/firebase';
import {NotificationPayload} from '../types/device';

export async function sendNotification({token, title, body, data = {}}: NotificationPayload) {
	try {
		const response = await admin.messaging().send({
			token,
			notification: {
				title,
				body,
			},
			data,
			android: {
				priority: 'high',
				notification: {
					channelId: 'default',
					sound: 'default',
				},
			},
		});

		console.log('Notification sent:', response);

		return response;
	} catch (error) {
		console.error('Notification error:', error);
		throw error;
	}
}
