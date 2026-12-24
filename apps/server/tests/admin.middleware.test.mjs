import assert from 'node:assert/strict';
import test from 'node:test';

import {
    AccountStatus,
    SystemRole,
    ApiErrorCode,
} from '@simotion/shared';

import { requireAdmin } from '../dist/middleware/admin.middleware.js';

function unexpectedNext() {
    assert.fail('Administrator access should not be granted');
}

test('Rejects an unauthenticated request', () => {
    assert.throws(
        () => requireAdmin({}, {}, unexpectedNext),
        {
            statusCode: 401,
            code: ApiErrorCode.UNAUTHENTICATED,
        },
    );
});

test('Rejects a regular authenticated user', () => {
    const req = {
        user: {
            systemRole: SystemRole.USER,
            accountStatus: AccountStatus.APPROVED,
        },
    };

    assert.throws(
        () => requireAdmin(req, {}, unexpectedNext),
        {
            statusCode: 403,
            code: ApiErrorCode.FORBIDDEN,
        },
    );
});

test('Allows an authenticated administrator', () => {
    const req = {
        user: {
            systemRole: SystemRole.ADMIN,
            accountStatus: AccountStatus.APPROVED,
        },
    };

    let nextCalled = false;

    requireAdmin(req, {}, () => {
        nextCalled = true;
    });

    assert.equal(nextCalled, true);
});