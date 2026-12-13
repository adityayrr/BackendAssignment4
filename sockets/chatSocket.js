const appEmitter = require('../events/appEmitter');

function initChatSocket(io) {
  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.id}`);

    socket.on('joinRoom', (data) => {
      const room = data && data.room ? String(data.room).trim() : '';
      const username = data && data.username ? String(data.username).trim() : '';
      if (!room) {
        return;
      }

      socket.join(room);
      console.log(`${socket.id} joined room ${room}`);
      io.to(room).emit('systemMessage', `${username || socket.id} joined room ${room}`);
    });

    socket.on('sendMessage', (data) => {
      const room = data && data.room ? String(data.room).trim() : '';
      const username = data && data.username ? String(data.username).trim() : 'Anonymous';
      const message = data && data.message ? String(data.message).trim() : '';
      if (!room || !message) {
        return;
      }

      console.log(`[${room}] ${username}: ${message}`);
      appEmitter.emit('chat:message', { room, username });

      io.to(room).emit('receiveMessage', {
        room,
        username,
        message,
        timestamp: new Date().toISOString()
      });
    });

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.id}`);
    });
  });
}

module.exports = initChatSocket;
