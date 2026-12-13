const EventEmitter = require('events');

const appEmitter = new EventEmitter();

appEmitter.on('user:registered', ({ username, email }) => {
  console.log(`[event] New user registered: ${username} (${email})`);
});

appEmitter.on('user:login', ({ username }) => {
  console.log(`[event] User logged in: ${username}`);
});

appEmitter.on('note:created', ({ ownerId, title }) => {
  console.log(`[event] Note created by ${ownerId}: "${title}"`);
});

appEmitter.on('note:updated', ({ ownerId, title }) => {
  console.log(`[event] Note updated by ${ownerId}: "${title}"`);
});

appEmitter.on('note:deleted', ({ ownerId, noteId }) => {
  console.log(`[event] Note deleted by ${ownerId}: ${noteId}`);
});

appEmitter.on('chat:message', ({ room, username }) => {
  console.log(`[event] Chat message dispatched in room ${room} by ${username}`);
});

module.exports = appEmitter;
