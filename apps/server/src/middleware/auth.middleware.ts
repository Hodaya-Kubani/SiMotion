import type {
    Request,
    Response,
    NextFunction,
} from 'express';

import jwt from 'jsonwebtoken';

import { ApiErrorCode } from '@simotion/shared';

import { AppError } from '../common/errors/app-error.js';
import { verifyToken } from '../common/utils/jwt.js';
import { AUTH_COOKIE_NAME } from '../config/auth-cookie.js';
import { getAuthenticatedUser } from '../services/auth.service.js';

/**
 * Authenticates a request using its JWT cookie.
 * Verifies that the associated user exists and is approved.
 *
 * @param req - Incoming HTTP request.
 * @param _res - HTTP response object.
 * @param next - Continues to the next middleware.
 */
export async function requireAuth(
    req: Request,
    _res: Response,
    next: NextFunction,
): Promise<void> {
    const token: unknown = req.cookies?.[AUTH_COOKIE_NAME];

    if (typeof token !== 'string' || token.length === 0) {
        throw new AppError('Authentication required', {
            statusCode: 401,
            code: ApiErrorCode.UNAUTHENTICATED,
        });
    }

    let userId: string;

    try {
        userId = verifyToken(token);
    } catch (error: unknown) {
        if (error instanceof jwt.TokenExpiredError) {
            throw new AppError('Authentication token expired', {
                statusCode: 401,
                code: ApiErrorCode.TOKEN_EXPIRED,
            });
        }

        if (error instanceof jwt.JsonWebTokenError) {
            throw new AppError('Invalid authentication token', {
                statusCode: 401,
                code: ApiErrorCode.UNAUTHENTICATED,
            });
        }

        throw error;
    }

    req.user = await getAuthenticatedUser(userId);

    next();
}