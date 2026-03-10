const express = require("express");
const app = express();

const http = require("http");
const server = http.createServer(app);

const { Server } = require("socket.io");
const io = new Server(server);

app.use(express.json());
const express = require("express");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");
const QRCode = require("qrcode");

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: "*" }
});

let queue = [];
let currentToken = 0;

app.get("/", (req, res) => {
  res.send("Smart Queue System Running");
});

app.post("/join", async (req, res) => {

  const token = queue.length + 1;

  const user = {
    id: Date.now(),
    token: token,
    status: "waiting",
    time: Date.now()
  };

  queue.push(user);

  const qr = await QRCode.toDataURL(`QUEUE_ID:${user.id}`);

  io.emit("queueUpdate", queue.length);

  res.json({
    message: "Joined queue",
    token: token,
    position: queue.length,
    qr: qr
  });
});

app.get("/queue", (req, res) => {
  res.json({
    serving: currentToken,
    waiting: queue.length,
    queue: queue
  });
});

app.post("/next", (req, res) => {

  if(queue.length > 0){
    const served = queue.shift();
    currentToken = served.token;
  }

  io.emit("queueUpdate", queue.length);

  res.json({
    serving: currentToken
  });
});

io.on("connection", (socket) => {
  console.log("User connected");
});

server.listen(3000, () => {
  console.log("Server running on port 3000");
});
