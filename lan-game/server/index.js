const express = require("express");
const http = require("http");
const app = express();
const server = http.createServer(app);
const socket = require("socket.io");
const io = socket(server, {
    cors: {
        origin: "*",
        methods: [ "GET", "POST" ]
    }
});

const users = {};

io.on("connection", (socket) => {
    console.log(`User Connected: ${socket.id}`);

    socket.on("join", (username) => {
        users[socket.id] = username || `Ronin-${socket.id.substr(0, 4)}`;
        io.emit("allUsers", users);
        console.log(`${users[socket.id]} joined.`);
    });

    socket.on("disconnect", () => {
        delete users[socket.id];
        io.emit("allUsers", users);
        console.log(`User Disconnected: ${socket.id}`);
    });

    socket.on("callUser", (data) => {
        io.to(data.userToCall).emit("hey", { signal: data.signalData, from: data.from, name: users[data.from] });
    });

    socket.on("acceptCall", (data) => {
        io.to(data.to).emit("callAccepted", data.signal);
    });
});

server.listen(5000, () => console.log("Server is running on port 5000"));

