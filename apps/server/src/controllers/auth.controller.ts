import type { Request, Response } from "express";

import {
    registerSchema,
    loginSchema,
    ApiErrorCode,
    type RegisterResponse,
    type LoginResponse,
    type User,
    type ApiResponse,
} from "@simotion/shared";

import {
    AUTH_COOKIE_NAME,
    AUTH_COOKIE_OPTIONS,
    AUTH_COOKIE_CLEAR_OPTIONS,
} from "../config/auth-cookie.js";

import { AppError } from "../common/errors/app-error.js";

import * as authService from "../services/auth.service.js";

// Register

export async function register(
    req: Request,
    res: Response,
): Promise<void> {
    const input = registerSchema.parse(req.body);

    const result = await authService.register(input);

    const response: ApiResponse<RegisterResponse> = {
        success: true,
        data: result,
        timestamp: new Date().toISOString(),
    };

    res.status(201).json(response);
}

// Login

export async function login(
    req: Request,
    res: Response,
): Promise<void> {
    const input = loginSchema.parse(req.body);

    const result = await authService.login(input);

    res.cookie(
        AUTH_COOKIE_NAME,
        result.accessToken,
        AUTH_COOKIE_OPTIONS,
    );

    const response: ApiResponse<LoginResponse> = {
        success: true,
        data: result.user,
        timestamp: new Date().toISOString(),
    };

    res.status(200).json(response);
}

// Logout

export function logout(
    _req: Request,
    res: Response,
): void {
    res.clearCookie(
        AUTH_COOKIE_NAME,
        AUTH_COOKIE_CLEAR_OPTIONS,
    );

    const response: ApiResponse<null> = {
        success: true,
        data: null,
        timestamp: new Date().toISOString(),
    };

    res.status(200).json(response);
}

// Get current user

export function getMe(
    req: Request,
    res: Response,
): void {
    if (!req.user) {
        throw new AppError("Authentication required", {
            statusCode: 401,
            code: ApiErrorCode.UNAUTHENTICATED,
        });
    }

    const response: ApiResponse<User> = {
        success: true,
        data: req.user,
        timestamp: new Date().toISOString(),
    };

    res.status(200).json(response);
}