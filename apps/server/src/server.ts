import http from "node:http";
import { app } from "./app.js";
import { logger } from "./common/logger/logger.js";
import { env } from "./config/env.js";

const server = http.createServer(app);

let isShuttingDown = false;

server.on("error", (err: NodeJS.ErrnoException) => {
    logger.error({ err, port: env.PORT }, "Failed to start HTTP server");
    process.exit(1);
});

server.listen(env.PORT, () => {
    logger.info(
        {
            port: env.PORT,
            nodeEnv: env.NODE_ENV,
            logLevel: env.LOG_LEVEL
        },
        "SiMotion server started"
    );
});

function shutdown(signal: string): void {
    if (isShuttingDown) {
        return;
    }
    isShuttingDown = true;

    logger.info({ signal }, "Received shutdown signal, closing server gracefully");

    const forceExitTimer = setTimeout(() => {
        logger.warn("Forced shutdown after timeout");
        process.exit(1);
    }, 10_000);
    forceExitTimer.unref();

    server.close((err) => {
        clearTimeout(forceExitTimer);
        if (err) {
            logger.error({ err }, "Error while closing HTTP server");
            process.exit(1);
        }
        logger.info("HTTP server closed cleanly");
        process.exit(0);
    });
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));