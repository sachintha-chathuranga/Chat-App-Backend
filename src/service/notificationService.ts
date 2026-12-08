import admin from '../config/firebase';
import {NotificationPayload} from '../types/device';

export async function sendNotifications({tokens, title, body, data = {}}: NotificationPayload) {
	try {
		const response = await admin.messaging().sendEachForMulticast({
			tokens,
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

		console.log('Successful notifications:', response.successCount);
		console.log('Failed notifications:', response.failureCount);
		return response;
	} catch (error) {
		console.error('Notification error:', error);
		throw error;
	}
}
