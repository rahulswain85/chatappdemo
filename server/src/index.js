import express from "express";
import cors from "cors";
import http from "http";
import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/auth.js";
import userRoutes from "./routes/users.js";
import chatRoutes from "./routes/chat.js";
import { Message } from "./models/Message.js";

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
    credentials: true
  }
});

io.use((socket, next) => {
  const token = socket.handshake.auth?.token;
  if (!token) return next(new Error("No token"));
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    socket.user = decoded;
    socket.join(decoded.id); // room per userId
    if (decoded.role === "admin") {
      socket.join("admins");
    }
    next();
  } catch {
    next(new Error("Invalid token"));
  }
});

io.on("connection", (socket) => {
  socket.on("customer:message", async ({ text }) => {
    if (!socket.user || socket.user.role !== "customer") return;
    const customerId = socket.user.id;

    const message = await Message.create({
      customerId,
      from: "customer",
      text
    });

    const payload = {
      id: message._id.toString(),
      customerId,
      from: "customer",
      text: message.text,
      createdAt: message.createdAt
    };

    io.to(customerId).emit("message", payload);
    io.to("admins").emit("message", payload);
  });

  socket.on("admin:message", async ({ customerId, text }) => {
    if (!socket.user || socket.user.role !== "admin" || !customerId) return;

    const message = await Message.create({
      customerId,
      from: "admin",
      text
    });

    const payload = {
      id: message._id.toString(),
      customerId,
      from: "admin",
      text: message.text,
      createdAt: message.createdAt
    };

    io.to(customerId).emit("message", payload);
    io.to("admins").emit("message", payload);
  });
});

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
    credentials: true
  })
);
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "API is running" });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/chat", chatRoutes);

const PORT = process.env.PORT || 5000;

async function start() {
  await connectDB(process.env.MONGODB_URI);
  server.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
  });
}

start().catch((err) => {
  console.error("Failed to start server:", err);
});
