import OTP from '../constant/otp';
import {OTP_PURPOSE} from '../types/otp';

export const isValidePassword = (password: string): boolean => {
	const passwordRegex = /(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/;
	return passwordRegex.test(password);
};
export const isAlphaNumeric = (username: string): boolean => {
	const usernameRegex = /^[a-zA-Z0-9 ]+$/;
	return usernameRegex.test(username);
};
export const isValidEmail = (email: string): boolean => {
	const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
	return email.length <= 30 && emailRegex.test(email.trim());
};
export const isValidPhone = (phone: string): boolean => {
	const phoneRegex = /^(?:\+94|0)?7[0-9]{8}$/;
	return phoneRegex.test(phone.trim().replace(/\s/g, ''));
};
export const isValidMessage = (message: string): boolean => {
	return typeof message === 'string' && message.trim().length > 0 && message.length <= 1000;
};
export const isValidOtp = (otp: string): boolean => {
	const otpRegex = /^\d{6}$/;
	return otpRegex.test(otp);
};
export const isValidOtpPurpose = (purpose: OTP_PURPOSE): boolean => {
	return Object.values(OTP.PURPOSE).includes(purpose);
};
