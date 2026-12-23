import type {
    NextFunction,
    Request,
    Response,
} from "express";

import {
    ApiErrorCode,
    type ApiErrorResponse,
} from "@simotion/shared";

import { ZodError } from "zod";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

import {
    AppError,
    NotFoundError,
} from "../common/errors/app-error.js";

import { logger } from "../common/logger/logger.js";

export function notFoundMiddleware(): never {
    throw new NotFoundError("Route not found");
}

export function errorMiddleware(
    err: unknown,
    req: Request,
    res: Response,
    next: NextFunction,
): void {
    if (res.headersSent) {
        return next(err);
    }

    let statusCode = 500;

    const body: ApiErrorResponse = {
        success: false,
        code: ApiErrorCode.INTERNAL_SERVER_ERROR,
        message: "Internal server error",
        timestamp: new Date().toISOString(),
    };

    // Application errors
    if (
        err instanceof AppError &&
        err.statusCode >= 400 &&
        err.statusCode < 500
    ) {
        statusCode = err.statusCode;
        body.code = err.code;
        body.message = err.message;
        body.errors = err.errors;
    }

    // Zod errors
    else if (err instanceof ZodError) {
        statusCode = 422;
        body.code = ApiErrorCode.VALIDATION_ERROR;
        body.message = "Validation failed";

        body.errors = err.issues.map((issue) => ({
            field: issue.path.join(".") || undefined,
            message: issue.message,
        }));
    }

    // JWT errors
    else if (err instanceof jwt.TokenExpiredError) {
        statusCode = 401;
        body.code = ApiErrorCode.TOKEN_EXPIRED;
        body.message = "Authentication token expired";
    }

    else if (err instanceof jwt.JsonWebTokenError) {
        statusCode = 401;
        body.code = ApiErrorCode.UNAUTHENTICATED;
        body.message = "Invalid authentication token";
    }

    // Duplicate database values
    else if (
        err instanceof mongoose.mongo.MongoServerError &&
        err.code === 11000
    ) {
        if (err.keyPattern?.email !== undefined) {
            statusCode = 409;
            body.code = ApiErrorCode.EMAIL_TAKEN;
            body.message = "Email already exists";
        }

        else if (err.keyPattern?.username !== undefined) {
            statusCode = 409;
            body.code = ApiErrorCode.USERNAME_TAKEN;
            body.message = "Username already exists";
        }
    }

    // HTTP request errors
    else if (err instanceof Error && "type" in err) {
        if (err.type === "entity.parse.failed") {
            statusCode = 400;
            body.code = ApiErrorCode.BAD_REQUEST;
            body.message = "Invalid JSON payload";
        }

        else if (err.type === "entity.too.large") {
            statusCode = 413;
            body.code = ApiErrorCode.PAYLOAD_TOO_LARGE;
            body.message = "Request payload exceeds size limit";
        }
    }

    if (statusCode >= 500) {
        logger.error(
            {
                requestId: req.id,
                statusCode,
                code: body.code,
                errorName:
                    err instanceof Error
                        ? err.name
                        : "UnknownError",
            },
            "Request failed",
        );
    }

    res.status(statusCode).json(body);
}