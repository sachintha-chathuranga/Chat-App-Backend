import { Request, Response } from "express";

import aws from 'aws-sdk';
import env from "../config/env";

aws.config.region = env.AWS_REGION;
const S3_BUCKET = env.S3_BUCKET;

export const genarateURL = (req:Request, res:Response) => {
	const s3 = new aws.S3();
	const fileName = req.query['file_name'];
	const fileType = req.query['file_type'];
	const date = Date.now();
	
	const s3Params = {
		Bucket: S3_BUCKET,
		Key: date.toString() + fileName,
		//# of milisecond of validation signurl time
		Expires: 2000,
		ContentType: fileType,
		ACL: 'public-read', // need to give putObjectACl permission to I AM user
	};

	s3.getSignedUrl('putObject', s3Params, (err, data) => {
		if (err) {
			console.log(err);
			return res.end();
		}
		const returnData = {
			signedRequest: data,
			url: `https://${S3_BUCKET}.s3.amazonaws.com/${s3Params.Key}`,
		};
		res.write(JSON.stringify(returnData));
		res.end();
	});
};

export const deletObj = async (req: Request, res: Response) => {
	const s3 = new aws.S3();
	const fileName = String(req.query['file_name']);
	const s3Params = {
		Bucket: S3_BUCKET,
		Key: fileName,
	};

	try {
		await s3.deleteObject(s3Params).promise();
		res.status(200).json('File delete  successfuly');
	} catch (error) {
		res.status(500).json("File doesn't delete");
	}
};
