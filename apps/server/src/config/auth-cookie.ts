import type { CookieOptions } from 'express';

import { env } from './env.js';
import { JWT_EXPIRATION_SECONDS } from '../common/utils/jwt.js';

/**
 * Name of the cookie containing the authentication JWT.
 */
export const AUTH_COOKIE_NAME = 'access_token';

/**
 * Shared security settings for setting and clearing
 * the authentication cookie.
 */
const baseCookieOptions: CookieOptions = {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
};

/**
 * Cookie configuration used after successful authentication.
 */
export const AUTH_COOKIE_OPTIONS: CookieOptions = {
    ...baseCookieOptions,
    maxAge: JWT_EXPIRATION_SECONDS * 1000,
};

/**
 * Cookie configuration used when logging out.
 */
export const AUTH_COOKIE_CLEAR_OPTIONS: CookieOptions = {
    ...baseCookieOptions,
};