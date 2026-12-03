const http = require('node:http');
const express = require('express');
const { Server } = require('socket.io');

const server = http.createServer(express());
const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] },
});
const users = {};

io.on('connection', socket => {
  socket.on('join', username => {
    users[socket.id] = username || `Ronin-${socket.id.slice(0, 4)}`;
    io.emit('allUsers', users);
  });

  socket.on('callUser', data => {
    if (typeof data?.userToCall === 'string') {
      io.to(data.userToCall).emit('hey', { signal: data.signalData, from: socket.id });
    }
  });

  socket.on('acceptCall', data => {
    if (typeof data?.to === 'string') {
      io.to(data.to).emit('callAccepted', data.signal);
    }
  });

  socket.on('disconnect', () => {
    delete users[socket.id];
    io.emit('allUsers', users);
  });
});

server.listen(5000, () => console.log('WebRTC signaling listening on port 5000'));
