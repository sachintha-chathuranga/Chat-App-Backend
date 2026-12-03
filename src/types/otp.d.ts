export type OTP_PURPOSE = 'REGISTER' | 'LOGIN' | 'RESET_PASSWORD';

export type OtpAttributes = {
	id: number;
	destination: string;
	purpose: OTP_PURPOSE;
	otpHash: string;
	attempts: number;
	sendCount: number;
	expiresAt: Date;
};
