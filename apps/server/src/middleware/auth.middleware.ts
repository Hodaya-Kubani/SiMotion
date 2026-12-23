import type {
    Request,
    Response,
    NextFunction,
} from "express";

import { ApiErrorCode } from "@simotion/shared";

import { AppError } from "../common/errors/app-error.js";

import { verifyToken } from "../common/utils/jwt.js";

import { AUTH_COOKIE_NAME } from
    "../config/auth-cookie.js";

import {
    getAuthenticatedUser,
} from "../services/auth.service.js";

export async function requireAuth(
    req: Request,
    _res: Response,
    next: NextFunction,
): Promise<void> {
    const token: unknown = req.cookies?.[AUTH_COOKIE_NAME];

    console.log("Cookie header exists:", Boolean(req.headers.cookie));
    console.log("Cookie names:", Object.keys(req.cookies ?? {}));
    console.log("Expected cookie name:", AUTH_COOKIE_NAME);

    if (typeof token !== "string" || token.length === 0) {
        throw new AppError("Authentication required", {
            statusCode: 401,
            code: ApiErrorCode.UNAUTHENTICATED,
        });
    }

    const userId = verifyToken(token);

    req.user = await getAuthenticatedUser(userId);

    next();
}