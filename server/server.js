import http from "http";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import jwt from "jsonwebtoken";
import { Server } from "socket.io";
import connectDB from "./config/db.js";
import { validateEnv, getJwtSecret } from "./config/env.js";
import { securityHeaders } from "./middleware/security.js";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import projectRoutes from "./routes/projectRoutes.js";
import requestRoutes from "./routes/requestRoutes.js";
import messageRoutes from "./routes/messageRoutes.js";
import { notFound, errorHandler } from "./middleware/errorHandler.js";
import User from "./models/User.js";
import Project from "./models/Project.js";
import CollaborationRequest from "./models/Request.js";

dotenv.config();
validateEnv();
await connectDB();

const app = express();
const httpServer = http.createServer(app);

const allowedOrigin = process.env.CLIENT_URL || "http://localhost:5173";

const io = new Server(httpServer, {
    cors: {
        origin: allowedOrigin,
        credentials: true,
    },
});

io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) {
        return next(new Error("Authentication required"));
    }
    try {
        const decoded = jwt.verify(token, getJwtSecret());
        socket.userId = decoded.id;
        next();
    } catch {
        next(new Error("Invalid token"));
    }
});

// Track active socket counts per user so multi-tab sessions stay online accurately
const onlineUserSockets = new Map();

function broadcastOnlineUsers() {
    io.emit("online_users", Array.from(onlineUserSockets.keys()));
}

io.on("connection", (socket) => {
    const uid = socket.userId ? socket.userId.toString() : "";
    if (uid) {
        socket.join(uid);
        const count = onlineUserSockets.get(uid) || 0;
        onlineUserSockets.set(uid, count + 1);
        broadcastOnlineUsers();
    }

    socket.on("typing_start", ({ receiverId }) => {
        if (uid && receiverId) {
            io.to(receiverId.toString()).emit("typing_start", { senderId: uid });
        }
    });

    socket.on("typing_stop", ({ receiverId }) => {
        if (uid && receiverId) {
            io.to(receiverId.toString()).emit("typing_stop", { senderId: uid });
        }
    });

    socket.on("disconnect", () => {
        if (!uid) return;
        const nextCount = (onlineUserSockets.get(uid) || 1) - 1;
        if (nextCount <= 0) {
            onlineUserSockets.delete(uid);
        } else {
            onlineUserSockets.set(uid, nextCount);
        }
        broadcastOnlineUsers();
    });
});

app.set("io", io);

// Middleware
app.use(securityHeaders);
app.use(cors({ origin: allowedOrigin, credentials: true }));
app.use(express.json({ limit: "1mb" }));

// Health Check
app.get("/api/health", (req, res) => {
    res.json({ status: "ok", service: "DevConnect API" });
});

// Public Platform Stats (real MongoDB counts)
app.get("/api/stats", async (req, res, next) => {
    try {
        const [developers, projects, openProjects, collaborations, skillDocs] =
            await Promise.all([
                User.countDocuments(),
                Project.countDocuments(),
                Project.countDocuments({ status: "open" }),
                CollaborationRequest.countDocuments({ status: "accepted" }),
                User.distinct("skills"),
            ]);

        res.json({
            developers,
            projects,
            openProjects,
            collaborations,
            skills: skillDocs.filter(Boolean).length,
        });
    } catch (err) {
        next(err);
    }
});

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/requests", requestRoutes);
app.use("/api/messages", messageRoutes);

// Error Handling
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
httpServer.listen(PORT, () => {
    console.log(`DevConnect API running on http://localhost:${PORT}`);
});
