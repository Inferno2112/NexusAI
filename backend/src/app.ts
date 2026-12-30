import express from "express";
import cors from "cors";
import helmet from "helmet";

import { env } from "./config/env.js";

import apiRoutes from "./routes/index.js";

import { notFound } from "./middlewares/notFound.middleware.js";

import { errorHandler } from "./middlewares/error.middleware.js";

import cookieParser from "cookie-parser";

import { AppError } from "./utils/AppError.js";

const app = express();

// Security headers
app.use(helmet());

// Cross-origin requests
app.use(cors({
    origin: env.CLIENT_URL,
    credentials: true
}));

// Request body parsing
app.use(express.json({
    limit: "1mb"
}));

app.use(cookieParser());

app.use(express.urlencoded({
    extended: true,
    limit: "1mb"
}));

// Root endpoint
app.get("/", (req, res) => {
    res.json({
        message: "Welcome to NexusAI API",
        version: "1.0.0"
    });
});

// Check browser origins for authenticated mutations.
app.use(["/api/v1/auth", "/api/v1/organizations"], (req, res, next) => {
    const safeMethods = ["GET", "HEAD", "OPTIONS"];
    const origin = req.get("origin");

    if (
        !safeMethods.includes(req.method) &&
        origin &&
        origin !== env.CLIENT_URL
    ) {
        next(new AppError("Request origin not allowed", 403));
        return;
    }

    next();
});

// Versioned API routes
app.use("/api/v1", apiRoutes);

// Handle unknown routes
app.use(notFound);

// Global error handler
app.use(errorHandler);

export default app;
