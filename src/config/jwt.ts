import { SignOptions } from "jsonwebtoken";
export const accessTokenOptions: SignOptions = {
	algorithm: 'HS256',
	expiresIn: '1m',
	issuer: 'BlissChat',
	audience: 'BlissChatUsers',
};

export const refreshTokenOptions: SignOptions = {
	algorithm: 'HS256',
	expiresIn: '7d',
	issuer: 'BlissChat',
	audience: 'BlissChatUsers',
};
