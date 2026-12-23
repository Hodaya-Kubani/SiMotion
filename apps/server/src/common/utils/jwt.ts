import jwt from 'jsonwebtoken';

import { env } from '../../config/env.js';

const JWT_ALGORITHM = 'HS256';

const SECONDS_PER_UNIT = {
    s: 1,
    m: 60,
    h: 3600,
    d: 86400,
};

/**
 * Converts the configured JWT duration into seconds.
 *
 * @param duration - Validated duration, such as "8h".
 * @returns Duration in seconds.
 */
function durationToSeconds(duration: string): number {
    const unit = duration.slice(-1) as keyof typeof SECONDS_PER_UNIT;
    const amount = Number(duration.slice(0, -1));

    const seconds = amount * SECONDS_PER_UNIT[unit];

    if (!Number.isSafeInteger(seconds) || seconds <= 0) {
        throw new Error('Invalid JWT expiration duration');
    }

    return seconds;
}

export const JWT_EXPIRATION_SECONDS = durationToSeconds(
    env.JWT_EXPIRES_IN,
);

/**
 * Generates a signed authentication token for a user.
 *
 * @param userId - The user's unique identifier.
 * @returns The signed JWT.
 */
export function generateToken(userId: string): string {
    return jwt.sign({}, env.JWT_SECRET, {
        algorithm: JWT_ALGORITHM,
        subject: userId,
        expiresIn: JWT_EXPIRATION_SECONDS,
    });
}

/**
 * Verifies the token signature, expiration and subject.
 *
 * @param token - The JWT received from the client.
 * @returns The authenticated user ID.
 */
export function verifyToken(token: string): string {
    const payload = jwt.verify(token, env.JWT_SECRET, {
        algorithms: [JWT_ALGORITHM],
    });

    if (
        typeof payload === 'string' ||
        typeof payload.sub !== 'string' ||
        !/^[a-fA-F0-9]{24}$/.test(payload.sub) ||
        typeof payload.exp !== 'number'
    ) {
        throw new jwt.JsonWebTokenError('Invalid token payload');
    }

    return payload.sub;
}