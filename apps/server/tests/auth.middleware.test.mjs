import assert from 'node:assert/strict';
import test from 'node:test';
import jwt from 'jsonwebtoken';

import {
    AccountStatus,
    ApiErrorCode,
    SystemRole,
} from '@simotion/shared';

import { env } from '../dist/config/env.js';
import { AUTH_COOKIE_NAME } from '../dist/config/auth-cookie.js';
import { generateToken } from '../dist/common/utils/jwt.js';
import { requireAuth } from '../dist/middleware/auth.middleware.js';
import { userRepository } from '../dist/dal/repositories/user.repository.js';

const USER_ID = '0123456789abcdef01234567';

function createRequest(token) {
    return {
        cookies: {
            [AUTH_COOKIE_NAME]: token,
        },
    };
}

function createUser(accountStatus) {
    return {
        _id: USER_ID,
        username: 'test_user',
        firstName: 'Test',
        lastName: 'User',
        email: 'test@example.com',
        accountStatus,
        systemRole: SystemRole.USER,
        lastLoginAt: null,
    };
}

function unexpectedNext() {
    assert.fail('Authentication should not succeed');
}

test('Rejects a request without a token', async () => {
    await assert.rejects(
        requireAuth(createRequest(undefined), {}, unexpectedNext),
        {
            statusCode: 401,
            code: ApiErrorCode.UNAUTHENTICATED,
        },
    );
});

test('Rejects an invalid token', async () => {
    await assert.rejects(
        requireAuth(createRequest('invalid-token'), {}, unexpectedNext),
        {
            statusCode: 401,
            code: ApiErrorCode.UNAUTHENTICATED,
        },
    );
});

test('Rejects an expired token', async () => {
    const token = jwt.sign({}, env.JWT_SECRET, {
        subject: USER_ID,
        algorithm: 'HS256',
        expiresIn: -1,
    });

    await assert.rejects(
        requireAuth(createRequest(token), {}, unexpectedNext),
        {
            statusCode: 401,
            code: ApiErrorCode.TOKEN_EXPIRED,
        },
    );
});

test('Rejects a user who no longer exists', async (t) => {
    t.mock.method(userRepository, 'findById', async () => null);

    await assert.rejects(
        requireAuth(
            createRequest(generateToken(USER_ID)),
            {},
            unexpectedNext,
        ),
        {
            statusCode: 401,
            code: ApiErrorCode.UNAUTHENTICATED,
        },
    );
});

test('Rejects a pending account', async (t) => {
    t.mock.method(
        userRepository,
        'findById',
        async () => createUser(AccountStatus.PENDING),
    );

    await assert.rejects(
        requireAuth(
            createRequest(generateToken(USER_ID)),
            {},
            unexpectedNext,
        ),
        {
            statusCode: 403,
            code: ApiErrorCode.ACCOUNT_PENDING,
        },
    );
});

test('Rejects a rejected account even with a valid token', async (t) => {
    t.mock.method(
        userRepository,
        'findById',
        async () => createUser(AccountStatus.REJECTED),
    );

    await assert.rejects(
        requireAuth(
            createRequest(generateToken(USER_ID)),
            {},
            unexpectedNext,
        ),
        {
            statusCode: 403,
            code: ApiErrorCode.ACCOUNT_REJECTED,
        },
    );
});

test('Authenticates an approved user', async (t) => {
    const user = createUser(AccountStatus.APPROVED);

    const findByIdMock = t.mock.method(
        userRepository,
        'findById',
        async (userId) => {
            assert.equal(userId, USER_ID);
            return user;
        },
    );

    const req = createRequest(generateToken(USER_ID));

    let nextCalled = false;

    await requireAuth(req, {}, () => {
        nextCalled = true;
    });

    assert.equal(nextCalled, true);
    const { _id, ...userFields } = user;

    assert.deepEqual(req.user, {
        ...userFields,
        id: _id.toString(),
    }); assert.equal(findByIdMock.mock.callCount(), 1);
});

test('Does not hide unexpected database errors', async (t) => {
    const databaseError = new Error('Database unavailable');

    t.mock.method(userRepository, 'findById', async () => {
        throw databaseError;
    });

    await assert.rejects(
        requireAuth(
            createRequest(generateToken(USER_ID)),
            {},
            unexpectedNext,
        ),
        (error) => error === databaseError,
    );
});