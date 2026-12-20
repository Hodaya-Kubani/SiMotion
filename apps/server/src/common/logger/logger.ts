import crypto from "node:crypto";
import pino from "pino";
import { pinoHttp } from "pino-http";
import { env } from "../../config/env.js";

const REDACT_PATHS = [
    "password",
    "passwordHash",
    "token",
    "jwt",
    "cookie",
    "cookies",
    "apiKey",
    "api_key",
    "authorization",
    "req.headers.authorization",
    "req.headers.cookie",
    "*.password",
    "*.passwordHash",
    "*.token",
    "*.jwt",
    "*.cookie",
    "*.cookies",
    "*.apiKey",
    "*.api_key"
];

const isDevelopment = env.NODE_ENV === "development";

export const logger = pino(
    {
        level: env.LOG_LEVEL,
        redact: {
            paths: REDACT_PATHS,
            censor: "[REDACTED]"
        }
    },
    isDevelopment
        ? pino.transport({
            target: "pino-pretty",
            options: {
                colorize: true,
                translateTime: "SYS:standard",
                ignore: "pid,hostname"
            }
        })
        : undefined
);

export const httpLogger = pinoHttp({
    logger,
    genReqId: (req, res) => {
        const headerId = req.headers["x-request-id"];
        const requestId =
            typeof headerId === "string" && headerId.trim().length > 0
                ? headerId.trim()
                : crypto.randomUUID();
        res.setHeader("x-request-id", requestId);
        return requestId;
    },
    customProps: (req) => ({
        requestId: req.id,
        path: req.url || "/"
    }),
    serializers: {
        req(req) {
            return {
                id: req.id,
                method: req.method,
                path: req.url || "/"
            };
        },
        res(res) {
            return {
                statusCode: res.statusCode
            };
        }
    }
});