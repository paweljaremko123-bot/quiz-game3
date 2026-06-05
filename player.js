const socket = io();
let code = null;

function join() {
  code = document.getElementById("code").value;
  socket.emit("joinRoom", {
    code,
    name: document.getElementById("name").value
  });
}

function answer(a) {
  socket.emit("answer", { code, answer: a });
  document.querySelectorAll("button").forEach(b => b.disabled = true);
}

socket.on("question", q => {
  document.getElementById("question").innerText = q.question;
  document.querySelectorAll("button").forEach(b => b.disabled = false);
});

socket.on("timer", t => {
  document.getElementById("timer").innerText = t;
});

socket.on("lock", () => {
  document.querySelectorAll("button").forEach(b => b.disabled = true);
});