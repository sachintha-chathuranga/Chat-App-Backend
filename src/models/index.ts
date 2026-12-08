import Device from './Device';
import Message from './Message';
import OtpVerification from './Otp';
import User from './User';

// A user can send many messages
User.hasMany(Message, {
	foreignKey: 'sender_id',
	as: 'sentMessages',
	onDelete: 'CASCADE',
	onUpdate: 'CASCADE',
});

// Each message has one sender
Message.belongsTo(User, {
	foreignKey: 'sender_id',
	as: 'sender',
});

// A user can have many devices
User.hasMany(Device, {
	foreignKey: 'user_id',
	as: 'loggingDevices',
	onDelete: 'CASCADE',
	onUpdate: 'CASCADE',
});

// Each device has one owner
Device.belongsTo(User, {
	foreignKey: 'user_id',
	as: 'owner',
});

// A user can receive many messages
User.hasMany(Message, {
	foreignKey: 'receiver_id',
	as: 'receivedMessages',
	onDelete: 'CASCADE',
	onUpdate: 'CASCADE',
});

// Each message has one receiver
Message.belongsTo(User, {
	foreignKey: 'receiver_id',
	as: 'receiver',
});

export default {User, Message, OtpVerification, Device};
