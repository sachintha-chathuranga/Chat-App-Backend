import {NextFunction, Request, Response} from 'express';
import jwt, {JwtPayload} from 'jsonwebtoken';
import env from '../config/env';
import {accessTokenOptions} from '../config/jwt';
import HTTP_STATUS from '../constant/httpStatus';

const verifyJWT = (req: Request, res: Response, next: NextFunction) => {
	const authHeader = req.headers['authorization'] || req.headers['Authorization'];
	if (!authHeader || typeof authHeader !== 'string') {
		return res.status(HTTP_STATUS.UNAUTHORIZED).json('Unauthorized');
	}
	const token = authHeader.split(' ')[1];
	if (!token) {
		return res.status(HTTP_STATUS.UNAUTHORIZED).json('Unauthorized');
	}
	jwt.verify(
		token,
		env.ACCESS_TOKEN_SECRET,
		{audience: String(accessTokenOptions.audience), issuer: accessTokenOptions.issuer},
		(err, decoded) => {
			if (err) return res.status(HTTP_STATUS.FORBIDDEN).json('Access token expired');
			req.user = decoded as JwtPayload;
			next();
		}
	);
};

export default verifyJWT;
