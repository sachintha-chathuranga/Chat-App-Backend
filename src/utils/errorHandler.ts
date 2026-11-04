import env from '../config/env';

const handleError = (error: any): string => {
	let message = error instanceof Error ? error.message : String(error);

	switch (error.name) {
		case 'SequelizeValidationError':
			message = error.errors[0].message;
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
			break;
		case 'SequelizeUniqueConstraintError':
			message = 'Database Unique Constraint Error';
			break;
		case 'SequelizeForeignKeyConstraintError':
			message = 'Database ForeignKey Constraint Error';
			break;
	}

	console.error(error);
	if (env.NODE_ENV === 'production') {
		return 'Server error. Please try again later.';
	}

	return message;
};

export default handleError;
