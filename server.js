const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static("public"));

const rooms = {};

function genCode() {
  return Math.floor(10000 + Math.random() * 90000).toString();
}

io.on("connection", (socket) => {

  socket.on("createRoom", () => {
    const code = genCode();
    rooms[code] = {
      host: socket.id,
      players: {},
      question: null,
      answers: {},
      correct: null,
      locked: false,
      time: 30
    };
    socket.join(code);
    socket.emit("roomCreated", code);
  });

  socket.on("joinRoom", ({ code, name }) => {
    if (!rooms[code]) return;

    rooms[code].players[socket.id] = { name, score: 0 };
    socket.join(code);
    io.to(code).emit("players", rooms[code].players);
  });

  socket.on("newQuestion", ({ code, question, options, correct }) => {
    const room = rooms[code];
    if (!room) return;

    room.question = { question, options };
    room.correct = correct;
    room.answers = {};
    room.locked = false;
    room.time = 30;

    io.to(code).emit("question", room.question);

    const timer = setInterval(() => {
      room.time--;
      io.to(code).emit("timer", room.time);

      if (room.time <= 0) {
        clearInterval(timer);
        room.locked = true;

        for (const id in room.answers) {
          if (room.answers[id] === room.correct) {
            room.players[id].score++;
          }
        }

        io.to(code).emit("reveal", room.answers);
        io.to(code).emit("players", room.players);
        io.to(code).emit("lock");
      }
    }, 1000);
  });

  socket.on("answer", ({ code, answer }) => {
    const room = rooms[code];
    if (!room || room.locked) return;
    if (room.answers[socket.id]) return;

    room.answers[socket.id] = answer;
  });

  socket.on("disconnect", () => {
    for (const code in rooms) {
      if (rooms[code].players[socket.id]) {
        delete rooms[code].players[socket.id];
        delete rooms[code].answers?.[socket.id];
        io.to(code).emit("players", rooms[code].players);
      }
    }
  });
});

server.listen(3000, () => console.log("RUNNING"));