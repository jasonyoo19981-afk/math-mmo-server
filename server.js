const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*", 
    methods: ["GET", "POST"]
  }
});

const activePlayers = new Map();

io.on('connection', (socket) => {
  console.log('A player joined! ID:', socket.id);

  socket.on('game_event', (event) => {
    if (event.type === 'presence') {
      activePlayers.set(event.data.sessionId, { ...event.data, socketId: socket.id });
    }
    // Tell everyone else what happened
    socket.broadcast.emit('game_event', event);
  });

  socket.on('disconnect', () => {
    console.log('A player left:', socket.id);
    for (const [sid, p] of activePlayers.entries()) {
      if (p.socketId === socket.id) {
        io.emit('game_event', { type: 'logout', sessionId: sid, username: p.username });
        activePlayers.delete(sid);
        break;
      }
    }
  });
});

const PORT = 3000;
server.listen(PORT, () => {
  console.log(`MMO Server is ALIVE at http://localhost:${PORT}`);
});