import express from "express";
import { updateValidation } from "../middleware/validation";
import { deleteUser, getFriends, getRecentFriends, getUser, searhFriends, updateUser } from "../controllers/users";
import { tryCatch } from "../middleware/tryCatch";

const router = express.Router();

//if request comming to this end point these function will execute
router.route('/recentFriends').get(tryCatch(getRecentFriends));
router.route('/friends').get(tryCatch(getFriends));
router.route('/search').post(tryCatch(searhFriends));
router.route('/').put(updateValidation, tryCatch(updateUser)).delete(tryCatch(deleteUser));
router.route('/:id').get(tryCatch(getUser));

export default router;
