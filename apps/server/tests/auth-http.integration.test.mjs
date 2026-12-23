import assert from 'node:assert/strict';
import test from 'node:test';
import { once } from 'node:events';

import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';

import {
    AccountStatus,
    SystemRole,
    ApiErrorCode,
} from '@simotion/shared';

import { env } from '../dist/config/env.js';

import {
    AUTH_COOKIE_NAME,
    AUTH_COOKIE_OPTIONS,
    AUTH_COOKIE_CLEAR_OPTIONS,
} from '../dist/config/auth-cookie.js';

import {
    generateToken,
    JWT_EXPIRATION_SECONDS,
} from '../dist/common/utils/jwt.js';

import {
    userRepository,
} from '../dist/dal/repositories/user.repository.js';

import {
    requireAuth,
} from '../dist/middleware/auth.middleware.js';

import {
    requireAdmin,
} from '../dist/middleware/admin.middleware.js';

import {
    csrfProtection,
} from '../dist/middleware/csrf.middleware.js';

import {
    errorMiddleware,
} from '../dist/middleware/error.middleware.js';

const USER_ID = '0123456789abcdef01234567';

test('HTTP authentication and authorization integration', async (t) => {
    const user = {
        _id: USER_ID,
        username: 'test_user',
        firstName: 'Test',
        lastName: 'User',
        email: 'test@example.com',
        systemRole: SystemRole.USER,
        accountStatus: AccountStatus.APPROVED,
        lastLoginAt: null,
    };

    const findByIdMock = t.mock.method(
        userRepository,
        'findById',
        async (id) => id === USER_ID ? { ...user } : null,
    );

    const token = generateToken(USER_ID);

    const authHeaders = {
        Cookie: `${AUTH_COOKIE_NAME}=${token}`,
    };

    const csrfHeaders = {
        Origin: env.CLIENT_URL,
        'X-CSRF-Protection': '1',
    };

    // Isolated Express application used only for testing.
    const app = express();

    app.use(cors({
        origin: env.CLIENT_URL,
        credentials: true,
    }));

    app.use(csrfProtection);
    app.use(express.json());
    app.use(cookieParser());

    app.get('/protected', requireAuth, (req, res) => {
        res.status(200).json({
            userId: req.user._id.toString(),
        });
    });

    app.patch(
        '/admin',
        requireAuth,
        requireAdmin,
        (_req, res) => {
            res.status(204).end();
        },
    );

    // Test-only routes for verifying cookie configuration.
    app.post('/cookie', (_req, res) => {
        res.cookie(
            AUTH_COOKIE_NAME,
            token,
            AUTH_COOKIE_OPTIONS,
        );

        res.status(204).end();
    });

    app.delete('/cookie', (_req, res) => {
        res.clearCookie(
            AUTH_COOKIE_NAME,
            AUTH_COOKIE_CLEAR_OPTIONS,
        );

        res.status(204).end();
    });

    app.use(errorMiddleware);

    const server = app.listen(0, '127.0.0.1');

    t.after(async () => {
        await new Promise((resolve, reject) => {
            server.close((error) => {
                if (error) {
                    reject(error);
                    return;
                }

                resolve();
            });
        });
    });

    await once(server, 'listening');

    const baseUrl =
        `http://127.0.0.1:${server.address().port}`;

    await t.test(
        'Rejects protected requests without authentication',
        async () => {
            const response = await fetch(
                `${baseUrl}/protected`,
            );

            const body = await response.json();

            assert.equal(response.status, 401);
            assert.equal(
                body.code,
                ApiErrorCode.UNAUTHENTICATED,
            );
        },
    );

    await t.test(
        'Allows an approved authenticated user',
        async () => {
            const response = await fetch(
                `${baseUrl}/protected`,
                {
                    headers: authHeaders,
                },
            );

            const body = await response.json();

            assert.equal(response.status, 200);
            assert.equal(body.userId, USER_ID);
        },
    );

    await t.test(
        'Checks the current account status on every request',
        async () => {
            const previousCalls =
                findByIdMock.mock.callCount();

            user.accountStatus = AccountStatus.REJECTED;

            const response = await fetch(
                `${baseUrl}/protected`,
                {
                    headers: authHeaders,
                },
            );

            const body = await response.json();

            assert.equal(response.status, 403);

            assert.equal(
                body.code,
                ApiErrorCode.ACCOUNT_REJECTED,
            );

            assert.equal(
                findByIdMock.mock.callCount(),
                previousCalls + 1,
            );

            user.accountStatus = AccountStatus.APPROVED;
        },
    );

    await t.test(
        'Rejects administrator actions for regular users',
        async () => {
            user.systemRole = SystemRole.USER;

            const response = await fetch(
                `${baseUrl}/admin`,
                {
                    method: 'PATCH',
                    headers: {
                        ...authHeaders,
                        ...csrfHeaders,
                    },
                },
            );

            const body = await response.json();

            assert.equal(response.status, 403);
            assert.equal(body.code, ApiErrorCode.FORBIDDEN);
        },
    );

    await t.test(
        'Allows administrator actions for approved administrators',
        async () => {
            user.systemRole = SystemRole.ADMIN;

            const response = await fetch(
                `${baseUrl}/admin`,
                {
                    method: 'PATCH',
                    headers: {
                        ...authHeaders,
                        ...csrfHeaders,
                    },
                },
            );

            assert.equal(response.status, 204);
        },
    );

    await t.test(
        'Rejects administrator actions without CSRF protection',
        async () => {
            const response = await fetch(
                `${baseUrl}/admin`,
                {
                    method: 'PATCH',
                    headers: {
                        ...authHeaders,
                        Origin: env.CLIENT_URL,
                    },
                },
            );

            const body = await response.json();

            assert.equal(response.status, 403);
            assert.equal(body.code, ApiErrorCode.FORBIDDEN);
            assert.equal(
                body.message,
                'Invalid CSRF protection header',
            );
        },
    );

    await t.test(
        'Rejects a rejected administrator',
        async () => {
            user.accountStatus = AccountStatus.REJECTED;

            const response = await fetch(
                `${baseUrl}/admin`,
                {
                    method: 'PATCH',
                    headers: {
                        ...authHeaders,
                        ...csrfHeaders,
                    },
                },
            );

            const body = await response.json();

            assert.equal(response.status, 403);

            assert.equal(
                body.code,
                ApiErrorCode.ACCOUNT_REJECTED,
            );

            user.accountStatus = AccountStatus.APPROVED;
        },
    );

    await t.test(
        'Sets the authentication cookie with required attributes',
        async () => {
            const response = await fetch(
                `${baseUrl}/cookie`,
                {
                    method: 'POST',
                    headers: csrfHeaders,
                },
            );

            const cookie =
                response.headers.get('set-cookie');

            assert.equal(response.status, 204);

            assert.ok(cookie);

            assert.ok(
                cookie.startsWith(`${AUTH_COOKIE_NAME}=`),
            );

            assert.ok(cookie.includes('HttpOnly'));
            assert.ok(cookie.includes('SameSite=Strict'));
            assert.ok(cookie.includes('Path=/'));

            assert.ok(cookie.includes(
                `Max-Age=${JWT_EXPIRATION_SECONDS}`,
            ));

            assert.equal(
                cookie.includes('; Secure'),
                env.NODE_ENV === 'production',
            );
        },
    );

    await t.test(
        'Clears the authentication cookie',
        async () => {
            const response = await fetch(
                `${baseUrl}/cookie`,
                {
                    method: 'DELETE',
                    headers: csrfHeaders,
                },
            );

            const cookie =
                response.headers.get('set-cookie');

            assert.equal(response.status, 204);

            assert.ok(cookie);

            assert.ok(
                cookie.startsWith(`${AUTH_COOKIE_NAME}=;`),
            );

            assert.ok(cookie.includes('HttpOnly'));
            assert.ok(cookie.includes('SameSite=Strict'));
            assert.ok(cookie.includes('Path=/'));

            const expires =
                cookie.match(/Expires=([^;]+)/i);

            assert.ok(expires);

            assert.ok(
                Date.parse(expires[1]) <= Date.now(),
            );
        },
    );
});