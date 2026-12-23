import type {
    Request,
    Response,
    NextFunction,
} from 'express';

import jwt from 'jsonwebtoken';

import {
    AccountStatus,
    ApiErrorCode,
} from '@simotion/shared';

import {
    AppError,
    ForbiddenError,
} from '../common/errors/app-error.js';

import { verifyToken } from '../common/utils/jwt.js';
import { AUTH_COOKIE_NAME } from '../config/auth-cookie.js';
import { userRepository } from '../dal/repositories/user.repository.js';

/**
 * Authenticates a request using its JWT cookie.
 * Verifies that the associated user exists and is approved.
 *
 * @param req - Incoming HTTP request.
 * @param _res - HTTP response object.
 * @param next - Continues to the next middleware.
 * @returns A promise that resolves after successful authentication.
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

    const user = await userRepository.findById(userId);

    if (!user) {
        throw new AppError('Authentication required', {
            statusCode: 401,
            code: ApiErrorCode.UNAUTHENTICATED,
        });
    }

    if (user.accountStatus === AccountStatus.PENDING) {
        throw new ForbiddenError(
            'Account is awaiting administrator approval',
            ApiErrorCode.ACCOUNT_PENDING,
        );
    }

    if (user.accountStatus === AccountStatus.REJECTED) {
        throw new ForbiddenError(
            'Account access has been denied',
            ApiErrorCode.ACCOUNT_REJECTED,
        );
    }

    if (user.accountStatus !== AccountStatus.APPROVED) {
        throw new ForbiddenError('Account access is not permitted');
    }

    req.user = user;

    next();
}