import type {
    Request,
    Response,
    NextFunction,
} from 'express';

import {
    SystemRole,
    ApiErrorCode,
} from '@simotion/shared';

import {
    AppError,
    ForbiddenError,
} from '../common/errors/app-error.js';

/**
 * Restricts access to authenticated administrators.
 * Must run after the authentication middleware.
 *
 * @param req - Request containing the authenticated user.
 * @param _res - HTTP response object.
 * @param next - Continues to the next middleware.
 * @returns Nothing.
 */
export function requireAdmin(
    req: Request,
    _res: Response,
    next: NextFunction,
): void {
    if (!req.user) {
        throw new AppError('Authentication required', {
            statusCode: 401,
            code: ApiErrorCode.UNAUTHENTICATED,
        });
    }

    if (req.user.systemRole !== SystemRole.ADMIN) {
        throw new ForbiddenError(
            'Administrator access required',
        );
    }

    next();
}