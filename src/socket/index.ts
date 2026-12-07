import type {Server as HttpServer} from 'node:http';
import {Server, type ServerOptions} from 'socket.io';
import env from '../config/env';
import models from '../models';
import socketAuth from './auth';
import registerCallHandlers from './callHandlers ';
import registerMessageHandlers from './messageHandlers';

// import socketAuth from './socketAuth';
// import registerCallHandlers from './callHandlers';

const socketCorsOptions: Partial<ServerOptions> = {
	cors: {
		origin: (origin, callback) => {
			if (!origin || env.WHITE_LIST.includes(origin)) {
				callback(null, true);
			} else {
				callback(new Error('Not allowed by CORS'));
			}
		},
		methods: ['GET', 'POST'],
		credentials: true,
	},
};

const initializeSocket = (httpServer: HttpServer) => {
	const io = new Server(httpServer, socketCorsOptions);

	// Authenticate every new socket connection
	io.use(socketAuth);

	io.on('connection', async (socket) => {
		const userId = socket.data.userId;
		// Join authenticated user's private room
		socket.join(`user:${userId}`);
		console.log(`User ${userId} connected: ${socket.id}`);
		try {
			const user = await models.User.findOne({
				attributes: {
					exclude: ['refresh_token', 'password'],
				},
				where: {user_id: userId},
			});
			await user?.update({status: true});
		} catch (error) {
			console.log(error);
		}

		const totalConnections = io.engine.clientsCount;
		console.log('Total connected clients:', totalConnections);

		// Register event handlers
		registerCallHandlers(io, socket);
		registerMessageHandlers(io, socket);

		socket.on('disconnect', async (reason) => {
			socket.leave(`user:${userId}`);
			try {
				const user = await models.User.findOne({
					attributes: {
						exclude: ['refresh_token', 'password'],
					},
					where: {user_id: userId},
				});
				await user?.update({status: false});
			} catch (error) {
				console.log(error);
			}
			console.log(`User ${userId} disconnected: ${reason}`);
		});

		socket.on('error', (error) => {
			console.error(`Socket error for user ${userId}:`, error);
		});
	});

	return io;
};

export default initializeSocket;
