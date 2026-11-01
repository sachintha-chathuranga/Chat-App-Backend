import jwt from 'jsonwebtoken';
import env from '../config/env';
import {accessTokenOptions, refreshTokenOptions} from '../config/jwt';

export const createToken = (userId: number, type: string) => {
	if (type === 'access') {
		return jwt.sign({user_id: userId}, env.ACCESS_TOKEN_SECRET, accessTokenOptions);
	}
   return jwt.sign({user_id: userId}, env.REFRESH_TOKEN_SECRET, refreshTokenOptions);
};
