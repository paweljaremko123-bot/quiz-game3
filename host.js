const socket = io();
let code = null;

function create() {
  socket.emit("createRoom");
}

socket.on("roomCreated", (c) => {
  code = c;
  document.getElementById("code").innerText = "ROOM: " + c;
});

function send() {
  socket.emit("newQuestion", {
    code,
    question: document.getElementById("q").value,
    options: {
      A: document.getElementById("a").value,
      B: document.getElementById("b").value,
      C: document.getElementById("c").value,
      D: document.getElementById("d").value
    },
    correct: document.getElementById("correct").value
  });
}

socket.on("timer", t => document.getElementById("timer").innerText = t);

socket.on("players", p => {
  document.getElementById("players").innerText =
    Object.values(p).map(x => x.name + " - " + x.score).join("\n");
});

socket.on("reveal", a => {
  document.getElementById("answers").innerText = JSON.stringify(a, null, 2);
});