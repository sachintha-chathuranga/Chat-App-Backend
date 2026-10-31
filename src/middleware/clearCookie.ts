import type {NextFunction, Request, Response} from 'express';
import {cookieOptions} from '../config/cookie';

const clearCookie = (_req: Request, res: Response, next: NextFunction) => {
	res.clearCookie('jwt', cookieOptions);
	next();
};

export default clearCookie;
