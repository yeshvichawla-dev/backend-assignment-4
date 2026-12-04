require('dotenv').config();

const path = require('path');
const http = require('http');
const express = require('express');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const { Server } = require('socket.io');

const authRoutes = require('./routes/auth');
const notesRoutes = require('./routes/notes');
const appEvents = require('./events/appEvents');

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET missing in .env');
  process.exit(1);
}

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public'))); // serves chat client

app.use('/api/auth', authRoutes);
app.use('/api/notes', notesRoutes);

app.use((req, res) => res.status(404).json({ message: 'Route not found' }));

// ---------- Socket.IO: JWT-authenticated real-time chat ----------
io.use((socket, next) => {
  const token = socket.handshake.auth && socket.handshake.auth.token;
  if (!token) return next(new Error('No token provided'));
  try {
    socket.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (err) {
    next(new Error('Invalid or expired token'));
  }
});

io.on('connection', (socket) => {
  console.log(`User connected: ${socket.id}`);

  const joinRoom = (room) => {
    socket.join(room);
    socket.data.room = room;
    console.log(`${socket.id} joined room ${room}`);
    io.to(room).emit('system', `${socket.user.username} joined ${room}`);
  };

  joinRoom('general'); // default room

  socket.on('joinRoom', (room) => {
    if (typeof room === 'string' && room.trim()) joinRoom(room.trim());
  });

  socket.on('chatMessage', (text) => {
    if (typeof text !== 'string' || !text.trim()) return;
    const room = socket.data.room || 'general';
    const payload = { room, username: socket.user.username, text: text.trim(), at: new Date().toISOString() };
    appEvents.emit('chat:message', payload);
    io.to(room).emit('chatMessage', payload);
  });

  socket.on('disconnect', () => console.log(`User disconnected: ${socket.id}`));
});

// ---------- Start ----------
const PORT = process.env.PORT || 5000;
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    server.listen(PORT, () => console.log(`[server] listening on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1);
  });
