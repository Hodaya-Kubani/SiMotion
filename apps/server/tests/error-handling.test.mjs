import assert from 'node:assert/strict';
import { once } from 'node:events';
import { test } from 'node:test';

import express from 'express';
import { z } from 'zod';
import { ApiErrorCode } from '@simotion/shared';

// Isolated configuration for tests that do not require a database.
process.env.NODE_ENV = 'test';
process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/simotion_test';
process.env.JWT_SECRET = 'test-only-secret-not-for-production-use';
process.env.LOG_LEVEL = 'info';

const {
    AppError,
    NotFoundError,
    ForbiddenError,
    ValidationError,
} = await import('../dist/common/errors/app-error.js');

const {
    notFoundMiddleware,
    errorMiddleware,
} = await import('../dist/middleware/error.middleware.js');

const { httpLogger } = await import('../dist/common/logger/logger.js');

/**
 * Creates an isolated Express application for verifying error handling
 * without modifying the production application or connecting to MongoDB.
 *
 * @returns {import('express').Express} The configured test application.
 */
function createTestApp() {
    const app = express();

    app.use(httpLogger);
    app.use(express.json({ limit: '1kb' }));

    app.get('/missing-user', () => {
        throw new NotFoundError(
            'User not found',
            ApiErrorCode.USER_NOT_FOUND,
        );
    });

    app.get('/forbidden', () => {
        throw new ForbiddenError();
    });

    app.get('/validation', () => {
        throw new ValidationError('Validation failed', [
            {
                field: 'email',
                message: 'Invalid email address',
            },
        ]);
    });

    app.get('/zod', () => {
        z.object({
            email: z.email(),
        }).parse({
            email: 'invalid',
        });
    });

    app.get('/unexpected', () => {
        throw new Error('Internal diagnostic information');
    });

    app.post('/payload', (_req, res) => {
        res.sendStatus(200);
    });

    app.use(notFoundMiddleware);
    app.use(errorMiddleware);

    return app;
}

/**
 * Verifies that an HTTP error response matches the expected status
 * and the shared API error contract.
 *
 * @param {Response} response - The received HTTP response.
 * @param {number} status - The expected HTTP status code.
 * @param {string} code - The expected application error code.
 * @returns {Promise<object>} The validated response body.
 */
async function verifyErrorResponse(response, status, code) {
    const body = await response.json();

    assert.equal(response.status, status);
    assert.equal(body.success, false);
    assert.equal(body.code, code);
    assert.equal(typeof body.message, 'string');
    assert.equal(typeof body.timestamp, 'string');
    assert.ok(!Number.isNaN(Date.parse(body.timestamp)));
    assert.ok(response.headers.get('x-request-id'));

    assert.equal('stack' in body, false);

    return body;
}

test('Custom error classes inherit from AppError', () => {
    assert.ok(new NotFoundError() instanceof AppError);
    assert.ok(new ForbiddenError() instanceof AppError);
    assert.ok(new ValidationError() instanceof AppError);

    assert.equal(new NotFoundError().name, 'NotFoundError');
});

test('Centralized HTTP error handling', async (t) => {
    const app = createTestApp();
    const server = app.listen(0, '127.0.0.1');

    t.after(() => {
        return new Promise((resolve, reject) => {
            server.close((error) => {
                if (error) reject(error);
                else resolve();
            });
        });
    });

    await once(server, 'listening');

    const baseUrl = `http://127.0.0.1:${server.address().port}`;

    await t.test('Unknown route returns 404', async () => {
        await verifyErrorResponse(
            await fetch(`${baseUrl}/unknown`),
            404,
            ApiErrorCode.NOT_FOUND,
        );
    });

    await t.test('Custom not-found code is preserved', async () => {
        await verifyErrorResponse(
            await fetch(`${baseUrl}/missing-user`),
            404,
            ApiErrorCode.USER_NOT_FOUND,
        );
    });

    await t.test('Forbidden request returns 403', async () => {
        await verifyErrorResponse(
            await fetch(`${baseUrl}/forbidden`),
            403,
            ApiErrorCode.FORBIDDEN,
        );
    });

    await t.test('Validation details are preserved', async () => {
        const body = await verifyErrorResponse(
            await fetch(`${baseUrl}/validation`),
            422,
            ApiErrorCode.VALIDATION_ERROR,
        );

        assert.equal(body.errors[0].field, 'email');
        assert.equal(body.errors[0].message, 'Invalid email address');
    });

    await t.test('Zod error returns 422', async () => {
        const body = await verifyErrorResponse(
            await fetch(`${baseUrl}/zod`),
            422,
            ApiErrorCode.VALIDATION_ERROR,
        );

        assert.equal(body.errors[0].field, 'email');
    });

    await t.test('Invalid JSON returns 400', async () => {
        await verifyErrorResponse(
            await fetch(`${baseUrl}/payload`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: '{"invalid":',
            }),
            400,
            ApiErrorCode.BAD_REQUEST,
        );
    });

    await t.test('Oversized payload returns 413', async () => {
        await verifyErrorResponse(
            await fetch(`${baseUrl}/payload`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    value: 'a'.repeat(2048),
                }),
            }),
            413,
            ApiErrorCode.PAYLOAD_TOO_LARGE,
        );
    });

    await t.test('Unexpected error does not expose internal details', async () => {
        const body = await verifyErrorResponse(
            await fetch(`${baseUrl}/unexpected`),
            500,
            ApiErrorCode.INTERNAL_SERVER_ERROR,
        );

        assert.equal(body.message, 'Internal server error');
        assert.equal('errors' in body, false);
    });
});