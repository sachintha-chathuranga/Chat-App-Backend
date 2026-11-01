import env from '../config/env';

const handleError = (error: any): string => {
	let message = error instanceof Error ? error.message : String(error);

	switch (error.name) {
		case 'SequelizeValidationError':
			message = 'Database Validation Error';
		// error.errors.map((e) => {
		// 	switch (e.message) {
		// 		case 'Validation isAlpha on fname failed':
		// 			errors.push('Please enter only alphabetic characters in first name field!');
		// 			break;
		// 		case 'Validation isAlpha on lname failed':
		// 			errors.push('Please enter only alphabetic characters in last name field!');
		// 			break;
		// 		case 'Validation isEmail on email failed':
		// 			errors.push('Invalid type of Email Address!');
		// 			break;
		// 	}
		// });
		case 'SequelizeUniqueConstraintError':
			message = 'Database Unique Constraint Error';
		case 'SequelizeForeignKeyConstraintError':
			message = 'Database ForeignKey Constraint Error';
	}

	if (env.NODE_ENV === 'production') {
		console.error(error);
		return 'Server error. Please try again later.';
	}

	return message;
};

export default handleError;
