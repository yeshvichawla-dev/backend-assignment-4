const EventEmitter = require('events');

// Single shared emitter for event-driven features
class AppEmitter extends EventEmitter {}
const appEvents = new AppEmitter();

appEvents.on('user:registered', (user) => {
  console.log(`[event] user registered: ${user.username} (${user.email})`);
});
appEvents.on('user:login', (user) => {
  console.log(`[event] user logged in: ${user.email}`);
});
appEvents.on('note:created', (note) => {
  console.log(`[event] note created: "${note.title}" by ${note.owner}`);
});
appEvents.on('note:deleted', (id) => {
  console.log(`[event] note deleted: ${id}`);
});
appEvents.on('chat:message', ({ room, username, text }) => {
  console.log(`[${room}] ${username}: ${text}`);
});

module.exports = appEvents;
