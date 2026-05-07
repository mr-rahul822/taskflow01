const Notification = require('../models/Notification');
const { getIO } = require('../config/socket');

const createNotification = async ({ userId, message, type, link }) => {
  try {
    const notification = await Notification.create({
      user: userId,
      message,
      type: type || 'assignment',
      link: link || '',
    });

    // Emit to the specific user via socket
    try {
      const io = getIO();
      const userSockets = io.userSockets;
      const sockets = userSockets.get(userId.toString());
      if (sockets) {
        sockets.forEach((socketId) => {
          io.to(socketId).emit('notification:new', notification);
        });
      }
    } catch (socketErr) {
      // Socket might not be initialized in tests or seed scripts
      console.log('Socket not available for notification emit');
    }

    return notification;
  } catch (err) {
    console.error('Error creating notification:', err.message);
    return null;
  }
};

module.exports = createNotification;
