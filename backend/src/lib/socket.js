import "dotenv/config";
import jwt from "jsonwebtoken";
import { Server } from "socket.io";
import http from "http";
import express from "express";

const app = express();
const server = http.createServer(app);

export const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim().replace(/\/$/, ""))
  .filter(Boolean);

const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    credentials: true,
  },
});

// Authenticate Socket.IO clients using the same HTTP-only JWT cookie as the API.
// Do not trust a userId supplied in socket query parameters.
io.use((socket, next) => {
  try {
    const cookieHeader = socket.handshake.headers.cookie || "";
    const jwtCookie = cookieHeader
      .split(";")
      .map((part) => part.trim())
      .find((part) => part.startsWith("jwt="));

    const token = jwtCookie ? decodeURIComponent(jwtCookie.slice(4)) : null;
    if (!token || !process.env.JWT_SECRET) {
      return next(new Error("Unauthorized"));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (!decoded.userID) {
      return next(new Error("Unauthorized"));
    }

    socket.data.userId = decoded.userID.toString();
    return next();
  } catch {
    return next(new Error("Unauthorized"));
  }
});

export function getRecieverSocketId(userId) {
  return userSocketMap[userId];
}

const userSocketMap = {};

io.on("connection", (socket) => {
  const userId = socket.data.userId;
  console.log(`A user connected: ${socket.id}`);

  userSocketMap[userId] = socket.id;
  io.emit("getOnlineUsers", Object.keys(userSocketMap));

  socket.on("disconnect", () => {
    console.log(`A user disconnected: ${socket.id}`);
    if (userSocketMap[userId] === socket.id) {
      delete userSocketMap[userId];
    }
    io.emit("getOnlineUsers", Object.keys(userSocketMap));
  });
});

export { io, app, server };
