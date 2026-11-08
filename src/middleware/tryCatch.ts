import {NextFunction, Request, Response} from 'express';
import handleError from '../utils/errorHandler';

export const tryCatch =
	(controller: (req: Request, res: Response, next: NextFunction) => any) =>
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			await controller(req, res, next);
		} catch (error) {
			handleError(error, req, res);
		}
	};
