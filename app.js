import express from "express";
import http from "http";
import { Server } from "socket.io";

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const port = process.env.PORT || 3000;

app.use(express.static("public"));

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  // 系统消息：用户加入
  io.emit("system", {
    text: `A user joined (${socket.id.slice(0, 5)})`,
  });

  // 处理聊天消息：新增avatar（Emoji头像）字段透传
  socket.on("chat", (msg) => {
    if (!msg || typeof msg.text !== "string") return;

    // 1. 处理用户名（默认匿名）
    const name =
      typeof msg.name === "string" && msg.name.trim().length > 0
        ? msg.name.trim()
        : "Anonymous";
    // 2. 处理Emoji头像（默认给一个笑脸，防止前端传参异常）
    const avatar = typeof msg.avatar === "string" ? msg.avatar : "😊";
    // 3. 处理消息内容（去空格，非空校验）
    const text = msg.text.trim();
    if (text.length === 0) return;

    // 关键改动：广播时新增avatar字段，透传Emoji头像
    socket.broadcast.emit("chat", {
      avatar, // Emoji头像
      name,
      text,
      time: Date.now(),
    });
  });

  socket.on("disconnect", () => {
    io.emit("system", {
      text: `A user left (${socket.id.slice(0, 5)})`,
    });
  });
});

server.listen(port, () => {
  console.log(`Chatroom server running on port ${port}`);
});