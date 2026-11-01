import express from "express";
import {deletObj, genarateURL} from '../controllers/aws';
import { tryCatch } from "../middleware/tryCatch";

const router = express.Router();

router.route('/sign-s3').get(tryCatch(genarateURL));
router.route('/sign-s3/delete').delete(tryCatch(deletObj));

export default router;
