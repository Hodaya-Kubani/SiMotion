import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import { httpLogger } from "./common/logger/logger.js";
import { env } from "./config/env.js";
import { errorMiddleware } from "./middleware/error.middleware.js";
import { apiRouter } from "./routes/index.js";

export const app = express();

app.use(httpLogger);

app.use(
    cors({
        origin: env.CLIENT_URL,
        credentials: true
    })
);

app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());

app.use("/api", apiRouter);

app.use((_req, res) => {
    res.status(404).json({
        success: false,
        timestamp: new Date().toISOString(),
        message: "Route not found",
        code: "NOT_FOUND"
    });
});

app.use(errorMiddleware);