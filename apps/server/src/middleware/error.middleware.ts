import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { AppError, type ApiErrorDetail } from "../common/errors/app-error.js";
import { logger } from "../common/logger/logger.js";

export interface ApiErrorResponse {
    success: false;
    timestamp: string;
    message: string;
    code: string;
    errors?: ApiErrorDetail[];
}

interface SyntaxOrLimitError extends Error {
    status?: number;
    statusCode?: number;
    type?: string;
}

export function errorMiddleware(
    err: unknown,
    req: Request,
    res: Response,
    _next: NextFunction
): void {
    const timestamp = new Date().toISOString();
    const requestId = req.id;

    if (err instanceof AppError) {
        const body: ApiErrorResponse = {
            success: false,
            timestamp,
            message: err.message,
            code: err.code,
            ...(err.errors && err.errors.length > 0 ? { errors: err.errors } : {})
        };

        if (err.statusCode >= 500) {
            logger.error({ requestId, code: err.code, statusCode: err.statusCode, err }, err.message);
        } else {
            logger.warn({ requestId, code: err.code, statusCode: err.statusCode }, err.message);
        }

        res.status(err.statusCode).json(body);
        return;
    }

    if (err instanceof ZodError) {
        const details: ApiErrorDetail[] = err.issues.map((issue) => ({
            field: issue.path.length > 0 ? issue.path.join(".") : undefined,
            message: issue.message
        }));

        const body: ApiErrorResponse = {
            success: false,
            timestamp,
            message: "Validation failed",
            code: "VALIDATION_ERROR",
            errors: details
        };

        logger.warn({ requestId, code: body.code, statusCode: 422, errors: details }, body.message);
        res.status(422).json(body);
        return;
    }

    const parsedErr = err as SyntaxOrLimitError | undefined;
    const httpStatus = parsedErr?.statusCode ?? parsedErr?.status;

    if (parsedErr?.type === "entity.parse.failed" || (httpStatus === 400 && parsedErr instanceof SyntaxError)) {
        const body: ApiErrorResponse = {
            success: false,
            timestamp,
            message: "Invalid JSON payload",
            code: "BAD_REQUEST"
        };

        logger.warn({ requestId, code: body.code, statusCode: 400 }, body.message);
        res.status(400).json(body);
        return;
    }

    if (parsedErr?.type === "entity.too.large" || httpStatus === 413) {
        const body: ApiErrorResponse = {
            success: false,
            timestamp,
            message: "Request payload exceeds size limit",
            code: "PAYLOAD_TOO_LARGE"
        };

        logger.warn({ requestId, code: body.code, statusCode: 413 }, body.message);
        res.status(413).json(body);
        return;
    }

    logger.error({ requestId, err }, "Unhandled server error");

    const body: ApiErrorResponse = {
        success: false,
        timestamp,
        message: "Internal server error",
        code: "INTERNAL_SERVER_ERROR"
    };

    res.status(500).json(body);
}