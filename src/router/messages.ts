import express from 'express';

import {
	createMsg,
	deleteMsgs,
	deleteSelectedUserMsgs,
	getAllUnreadMsgs,
	getLastMsg,
	getMsgs,
	updateMsg,
} from '../controllers/messages';
import {tryCatch} from '../middleware/tryCatch';

const router = express.Router();

//if request comming to this end point these function will execute
router.route('/message').post(tryCatch(createMsg)).get(tryCatch(getMsgs));
router.route('/messages/clear').delete(tryCatch(deleteMsgs));
router.route('/messages/notifications').get(tryCatch(getAllUnreadMsgs));
router.route('/messages/update').put(tryCatch(updateMsg));
router.route('/msg').get(tryCatch(getLastMsg));
router.route('/messages/clear-selected').delete(tryCatch(deleteSelectedUserMsgs));

export default router;
