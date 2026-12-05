import {Brevo, BrevoError} from '@getbrevo/brevo';
import {Request, Response} from 'express';
import env from '../config/env';
import HTTP_STATUS from '../constant/httpStatus';
import AppError from './appError';

const handleError = (error: any, req: Request, res: Response) => {
	console.error(error.message);
	if (error instanceof AppError) {
		return res.status(error.statusCode).json(error.message);
	}
	if (error instanceof Brevo.UnauthorizedError) {
		console.error('Invalid API key');
	} else if (error instanceof Brevo.TooManyRequestsError) {
		const retryAfter = error?.rawResponse?.headers.get('retry-after');
		console.error(`Rate limited. Retry after ${retryAfter} seconds`);
		return res.status(HTTP_STATUS.BAD_REQUEST).json(error.message);
	} else if (error instanceof BrevoError) {
		return res.status(HTTP_STATUS.BAD_REQUEST).json('Unable to resend the verification code.');
	}
	if (env.NODE_ENV !== 'development') {
		return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json('Internal server error!');
	}
	let message = '';
	switch (error.name) {
		case 'SequelizeUniqueConstraintError':
			let field = error.errors[0].path;
			if (field === 'email') {
				message = 'Email alredy exist! try another!';
			} else if (field === 'phone') {
				message = 'Phone number alredy exist! try another!';
			}
			break;
		case 'SequelizeValidationError':
			message = error.message;
			break;
		case 'SequelizeUniqueConstraintError':
			message = 'Database Unique Constraint Error';
			break;
		case 'SequelizeForeignKeyConstraintError':
			message = 'Database ForeignKey Constraint Error';
			break;
		default:
			message = 'Unexpected server error!';
			break;
	}
	return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(message);
};

export default handleError;
