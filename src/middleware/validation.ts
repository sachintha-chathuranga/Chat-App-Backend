import type {NextFunction, Request, Response} from 'express';
import HTTP_STATUS from '../constant/httpStatus';
import AppError from '../utils/appError';
import {isAlphaNumeric, isValidEmail, isValidPhone} from '../utils/validator';

export const validation = (req: Request, res: Response, next: NextFunction) => {
	const {fname, lname, email, password} = req.body;
	console.log(req.body);
	let errors;
	if (fname === '' || lname === '' || email === '' || password === '') {
		errors = 'All input feild are required!';
	} else if (fname && (fname.length < 3 || fname.length > 15)) {
		errors = 'First name must be greater than 3 character and less than 15 character!';
	} else if (lname && (lname.length < 3 || lname.length > 15)) {
		errors = 'Last name must be greater than 3 character and less than 15 character!';
	}
	if (email === '' || (email && !isValidEmail(email))) {
		errors = 'Invalid email.';
	}
	// else if(!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/.test(req.body.password)){
	//     errors = 'Password must contain at least one uppercase letter, one lowercase letter, one digit, and one special character.'
	// }else if(req.body.password.length < 8 || req.body.password.length > 12){
	//     errors = 'Password length should be between 8 and 12 character.'
	// }
	errors ? res.status(402).json(errors) : next();
};

export const mobileUpdateValidation = (req: Request, res: Response, next: NextFunction) => {
	const {fname, lname, email, phone, about, profil_pic} = req.body;
	let errors;
	if (fname && (fname.length < 3 || fname.length > 15) && isAlphaNumeric(fname)) {
		errors = 'First name must be greater than 3 character and less than 15 character!';
	}
	if (lname && (lname.length < 3 || lname.length > 15) && isAlphaNumeric(lname)) {
		errors = 'Last name must be greater than 3 character and less than 15 character!';
	}
	if (about && about.length > 30) {
		errors = 'About must be greater than 3 character and less than 30 character!';
	}
	if (email === '' || (email && !isValidEmail(email))) {
		errors = 'Invalid email.';
	}
	if (phone === '' || (phone && !isValidPhone(phone))) {
		errors = 'Invalid phone number.';
	}
	errors ? res.status(HTTP_STATUS.BAD_REQUEST).json(errors) : next();
};

export const mobileSignUpValidation = (req: Request, res: Response, next: NextFunction) => {
	const {userName} = req.body;
	if (!userName) throw new AppError(HTTP_STATUS.BAD_REQUEST, 'User name missing!');
	if (typeof userName !== 'string') throw new AppError(HTTP_STATUS.BAD_REQUEST, 'User name should be string!');
	let errors;
	if (userName.length < 4 || userName.length > 30) {
		errors = 'Name must be greater than 4 character and less than 30 character.';
	} else if (!isAlphaNumeric(userName)) {
		errors = 'Username can only contain letters and numbers.';
	}
	errors ? res.status(HTTP_STATUS.BAD_REQUEST).json(errors) : next();
};
