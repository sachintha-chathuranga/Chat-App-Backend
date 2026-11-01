import express from 'express';
import {mobileSignIn, mobileSignUp, sendOTP, signIN, signOut, verifyOTP} from '../controllers/auth';
import {updateAccessToken, updateMobileAccessToken} from '../controllers/token';
import {createUser} from '../controllers/users';
import clearCookie from '../middleware/clearCookie';
import {mobileNameValidation, validation} from '../middleware/validation';
import verifyJWT from '../middleware/verifyJwT';
import { tryCatch } from '../middleware/tryCatch';

const router = express.Router();

// Web route
router.route('/sign-up').post(validation, tryCatch(createUser));
router.route('/sign-in').post(tryCatch(signIN));
router.route('/update-token').put(tryCatch(updateAccessToken));
router.route('/sign-out').post(verifyJWT, clearCookie, tryCatch(signOut));

// Mobile routes
router.route('/send-otp').post(tryCatch(sendOTP));
router.route('/verify-otp').post(tryCatch(verifyOTP));
router.route('/update-mobile-token').put(tryCatch(updateMobileAccessToken));
router.route('/mobile-sign-in').post(tryCatch(mobileSignIn));
router.route('/mobile-sign-up').post(mobileNameValidation, tryCatch(mobileSignUp));
router.route('/mobile-sign-out').put(verifyJWT, tryCatch(signOut));

export default router;
