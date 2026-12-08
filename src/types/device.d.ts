export type DeviceAttributes = {
	id: number;
	user_id: number;
	fcm_token: string;
	platform: string;
	device_id: string;
};

export type NotificationPayload = {
	tokens: string[];
	title: string;
	body: string;
	data?: Record<string, string>;
};
