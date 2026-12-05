import express from 'express';
import {deleteUser, getFriends, getRecentFriends, getUser, searhFriends, updateUser} from '../controllers/users';
import {tryCatch} from '../middleware/tryCatch';
import {mobileUpdateValidation, validation} from '../middleware/validation';

const router = express.Router();

//if request comming to this end point these function will execute
router.route('/recentFriends').get(tryCatch(getRecentFriends));
router.route('/friends').get(tryCatch(getFriends));
router.route('/search').post(tryCatch(searhFriends));
router.route('/').put(tryCatch(validation), tryCatch(updateUser)).delete(tryCatch(deleteUser));
router.route('/mobile').put(tryCatch(mobileUpdateValidation), tryCatch(updateUser));
router.route('/:id').get(tryCatch(getUser));

export default router;
