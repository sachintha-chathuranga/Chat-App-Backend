import type {Server, Socket} from 'socket.io';

const registerMessageHandlers = (io: Server, socket: Socket) => {
	socket.on('sendMessage', (data) => {
		const {id, sender_id, receiver_id, message, createdAt} = data;

		if (!receiver_id || !message?.trim() || sender_id !== Number(socket.data.userId)) {
			return;
		}
		console.log(socket.data.userId + ' send message to ' + receiver_id);

		io.to(`user:${receiver_id}`).emit('getMessage', {
			id,
			sender_id,
			receiver_id,
			message,
			createdAt,
		});
	});
};

export default registerMessageHandlers;
