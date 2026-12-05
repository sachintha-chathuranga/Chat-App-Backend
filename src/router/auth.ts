import express from 'express';
import {
	mobileSignIn,
	mobileSignUp,
	sendEmailOTP,
	sendPhoneOTP,
	signIn,
	signOut,
	signUp,
	verifyEmailOTP,
	verifyOTP,
} from '../controllers/auth';
import {updateAccessToken, updateMobileAccessToken} from '../controllers/token';
import {checkEmail, checkPhone} from '../controllers/users';
import clearCookie from '../middleware/clearCookie';
import {tryCatch} from '../middleware/tryCatch';
import {mobileSignUpValidation, validation} from '../middleware/validation';
import verifyJWT from '../middleware/verifyJwT';

const router = express.Router();

// Web route
router.route('/sign-up').post(validation, tryCatch(signUp));
router.route('/sign-in').post(tryCatch(signIn));
router.route('/update-token').put(tryCatch(updateAccessToken));
router.route('/sign-out').post(verifyJWT, clearCookie, tryCatch(signOut));

// Mobile routes
router.route('/send-phone-otp').post(tryCatch(sendPhoneOTP));
router.route('/send-email-otp').post(tryCatch(sendEmailOTP));
router.route('/verify-otp').post(tryCatch(verifyOTP));
router.route('/update-mobile-token').put(tryCatch(updateMobileAccessToken));
router.route('/mobile-sign-in').post(tryCatch(mobileSignIn));
router.route('/mobile-sign-up').post(tryCatch(mobileSignUpValidation), tryCatch(mobileSignUp));
router.route('/mobile-sign-out').put(tryCatch(signOut));
// Common
router.route('/verify-email-otp').post(tryCatch(verifyEmailOTP));
router.route('/phone/:phone').get(tryCatch(checkPhone));
router.route('/email/:email').get(tryCatch(checkEmail));
export default router;
