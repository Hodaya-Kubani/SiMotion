import type {
    Request,
    Response,
    NextFunction,
} from 'express';

import { env } from '../config/env.js';
import { ForbiddenError } from '../common/errors/app-error.js';

const SAFE_METHODS = new Set([
    'GET',
    'HEAD',
    'OPTIONS',
]);

const CSRF_HEADER_NAME = 'X-CSRF-Protection';
const CSRF_HEADER_VALUE = '1';

/**
 * Protects state-changing HTTP requests against CSRF.
 * Requires an approved origin and a custom request header.
 *
 * @param req - Incoming HTTP request.
 * @param _res - HTTP response object.
 * @param next - Continues to the next middleware.
 * @returns Nothing.
 */
export function csrfProtection(
    req: Request,
    _res: Response,
    next: NextFunction,
): void {
    if (SAFE_METHODS.has(req.method)) {
        next();
        return;
    }

    const origin = req.get('Origin');

    if (origin !== env.CLIENT_URL) {
        throw new ForbiddenError('Invalid request origin');
    }

    const csrfHeader = req.get(CSRF_HEADER_NAME);

    if (csrfHeader !== CSRF_HEADER_VALUE) {
        throw new ForbiddenError('Invalid CSRF protection header');
    }

    next();
}