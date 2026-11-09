import type {CorsOptions} from 'cors';
import express from 'express';
import {createServer} from 'http';
import {connectDB} from './config/db';
import env from './config/env';
import verifyJWT from './middleware/verifyJwT';
import authRout from './router/auth';
import awsRout from './router/aws';
import messagesRout from './router/messages';
import usersRout from './router/users';
import initializeSocket from './socket';
const cors = require('cors');
const cookieParser = require('cookie-parser');

const restApp = express();

const httpCorsOptions: CorsOptions = {
	origin: (origin, callback) => {
		// if their any origin that request comming from web, otherwise mobile
		if (env.WHITE_LIST.includes(origin || '') || !origin) {
			callback(null, true);
		} else {
			callback(new Error('Not allowed by CORS'));
		}
	},
	methods: ['GET', 'POST', 'PUT', 'DELETE'],
	optionsSuccessStatus: 200,
	credentials: true,
};

// built-in middleware for json
restApp.use(express.json());

// cross origin resource sharing
restApp.use(cors(httpCorsOptions));

// middleware for cookies
restApp.use(cookieParser());
restApp.use('/api/auth', authRout);

restApp.use(verifyJWT);
restApp.use('/api/users', usersRout);
restApp.use('/api/messages', messagesRout);
restApp.use('/api/aws', awsRout);

const httpServer = createServer(restApp);
// Initialize Socket.IO
initializeSocket(httpServer);

// connect to db
connectDB();

const PORT = env.PORT;

httpServer.listen(PORT, () => console.log(`Server running on PORT: ${PORT}`));
