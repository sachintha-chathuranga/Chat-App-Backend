import {Request, Response} from 'express';
import handleError from '../utils/errorHandler';

export const tryCatch = (controller: (arg1: Request, arg2: Response) => any) => async (req: Request, res: Response) => {
	try {
		await controller(req, res);
	} catch (error) {
		res.status(500).json(handleError(error));
	}
};
