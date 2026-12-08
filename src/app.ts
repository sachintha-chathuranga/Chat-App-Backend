import cookieParser from 'cookie-parser';
import type {CorsOptions} from 'cors';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import {createServer} from 'http';
import {connectDB} from './config/db';
import env from './config/env';
import verifyJWT from './middleware/verifyJwT';
import authRout from './router/auth';
import awsRout from './router/aws';
import messagesRout from './router/messages';
import notificationRout from './router/notification';
import usersRout from './router/users';
import initializeSocket from './socket';

const restApp = express();

const httpCorsOptions: CorsOptions = {
	origin: (origin, callback) => {
		// if their any origin that request comming from web, otherwise mobile
		if (!origin || env.WHITE_LIST.includes(origin)) {
			callback(null, true);
		} else {
			callback(new Error('Not allowed by CORS'));
		}
	},
	methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
	allowedHeaders: ['Content-Type', 'Authorization'],
	optionsSuccessStatus: 200,
	credentials: true,
};

// cross origin resource sharing
restApp.use(cors(httpCorsOptions));

// for secure header
restApp.use(helmet());

// middleware for cookies
restApp.use(cookieParser());

// built-in middleware for json
restApp.use(express.json());

restApp.use(express.json({limit: '100kb'}));

restApp.use('/api/auth', authRout);

restApp.use(verifyJWT);
restApp.use('/api/notifications', notificationRout);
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
