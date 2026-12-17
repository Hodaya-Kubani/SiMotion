import { Router } from "express";

export const apiRouter = Router();

apiRouter.get("/health", (_req, res) => {
    res.status(200).json({
        success: true,
        timestamp: new Date().toISOString(),
        data: {
            status: "ok",
            service: "simotion-server"
        }
    });
});