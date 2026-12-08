export type DeviceAttributes = {
	id: number;
	user_id: number;
	fcm_token: string;
	platform: string;
};

export type NotificationPayload = {
	token: string;
	title: string;
	body: string;
	data?: Record<string, string>;
};
