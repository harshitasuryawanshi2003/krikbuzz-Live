import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import http from "node:http";

import connectDB from "./config/database.js";
import authRoutes from "./routes/authRoutes.js";
import { initializeMatch } from "./services/matchService.js";
import { configureBallRetention } from "./config/ballRetention.js";
import { startSimulator } from "./services/simulatorService.js";
import matchRoutes from "./routes/matchRoutes.js";
import {initializeWebSocket} from "./websocket/socketHub.js";

dotenv.config();

const app = express();
const server = http.createServer(app);

// Middleware
app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173"
}));
app.use(express.json({ limit: "16kb" }));

// Health endpoint
app.get("/api/health", (req, res) => {
    return res.status(200).json({
        status: "ok"
    });
});

// Authentication routes
app.use("/api/auth", authRoutes);

app.use("/api/matches", matchRoutes);

const PORT = process.env.PORT || 5000;

// Start server
const startServer = async () => {

    if (!process.env.MONGODB_URL || !process.env.JWT_SECRET) {
        console.error("Required environment variables are missing");
        process.exit(1);
    }

    await connectDB();

    await configureBallRetention();

    await initializeMatch();

    initializeWebSocket(server);

    server.listen(PORT,"0.0.0.0", () => {
        console.log(`Server running on port ${PORT}`);

        startSimulator("demo", 3000);
    });

};

startServer();