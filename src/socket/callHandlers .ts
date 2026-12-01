import type {Server, Socket} from 'socket.io';

const registerCallHandlers = (io: Server, socket: Socket) => {
	socket.on('calluser', ({userToCall, signalData, from}) => {
		console.log(from.user_id + ' send call request to ' + userToCall);
		io.to(`user:${userToCall}`).emit('incomingcall', {signal: signalData, from});
	});
	socket.on('answercall', ({from, to, signal}) => {
		console.log(from + ' Answer Call for ' + to);
		io.to(`user:${to}`).emit('callaccepted', {signal, from});
	});
	socket.on('hangup', ({to, from}) => {
		console.log('User ' + from + ' Hangup the call ' + to);
		io.to(`user:${to}`).emit('hangup', {from});
	});
	socket.on('busycall', ({to, from}) => {
		console.log('User ' + from.user_id + ' Busy rightnow' + to);
		io.to(`user:${to}`).emit('numberbusy', {from});
	});
};

export default registerCallHandlers;
