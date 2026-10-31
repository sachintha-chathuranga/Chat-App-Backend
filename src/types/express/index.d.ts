import type {JwtPayload} from 'jsonwebtoken';
import {UserAttributes} from '../user';

declare global {
	namespace Express {
		interface Request {
			user?: UserAttributes | JwtPayload;
		}
	}
}

export {};
