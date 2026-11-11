import type {Server as HttpServer} from 'node:http';
import {Server, type ServerOptions} from 'socket.io';
import env from '../config/env';
import socketAuth from './auth';
import registerMessageHandlers from './messageHandlers';
import registerCallHandlers from './callHandlers ';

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

	io.on('connection', (socket) => {
		const userId = socket.data.userId;
		// Join authenticated user's private room
		socket.join(`user:${userId}`);
		console.log(`User ${userId} connected: ${socket.id}`);

		const totalConnections = io.engine.clientsCount;
		console.log('Total connected clients:', totalConnections);
      
		// Register event handlers
      registerCallHandlers(io, socket);
		registerMessageHandlers(io, socket);
      
		socket.on('disconnect', (reason) => {
			socket.leave(`user:${userId}`);
			
			console.log(`User ${userId} disconnected: ${reason}`);
		});

		socket.on('error', (error) => {
			console.error(`Socket error for user ${userId}:`, error);
		});
	});

	return io;
};

export default initializeSocket;
