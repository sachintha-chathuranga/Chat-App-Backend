import type {Server, Socket} from 'socket.io';
import jwt, {JwtPayload} from 'jsonwebtoken';
import env from '../config/env';
import { accessTokenOptions } from '../config/jwt';

const socketAuth = (socket: Socket, next: (err?: Error) => void) => {
	try {
		const token = socket.handshake.auth.token;

		if (!token) {
			return next(new Error('Authentication required'));
		}
		console.log("Verifying socket connection")
		const decoded = jwt.verify(token, env.ACCESS_TOKEN_SECRET, {
			audience: String(accessTokenOptions.audience),
			issuer: accessTokenOptions.issuer,
		});

		const {user_id} = decoded as JwtPayload;
		socket.data.userId = user_id;
		next();
	} catch (error) {
		next(new Error('Invalid or expired token'));
	}
};

export default socketAuth;
