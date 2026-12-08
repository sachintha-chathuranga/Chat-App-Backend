import express from 'express';
import {registerFCMToken} from '../controllers/notification';
import {tryCatch} from '../middleware/tryCatch';

const router = express.Router();

router.route('/register-token').post(tryCatch(registerFCMToken));
export default router;
