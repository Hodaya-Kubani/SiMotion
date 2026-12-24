import assert from 'node:assert/strict';
import test from 'node:test';

import { ApiErrorCode } from '@simotion/shared';

import { env } from '../dist/config/env.js';
import { csrfProtection } from '../dist/middleware/csrf.middleware.js';

function createRequest(method, headers = {}) {
    return {
        method,
        get(name) {
            return headers[name.toLowerCase()];
        },
    };
}

function unexpectedNext() {
    assert.fail('Request should have been rejected');
}

for (const method of ['GET', 'HEAD', 'OPTIONS']) {
    test(`Allows ${method} without CSRF headers`, () => {
        const req = createRequest(method);

        let nextCalled = false;

        csrfProtection(req, {}, () => {
            nextCalled = true;
        });

        assert.equal(nextCalled, true);
    });
}

for (const method of ['POST', 'PUT', 'PATCH', 'DELETE']) {
    test(`Allows ${method} with valid CSRF headers`, () => {
        const req = createRequest(method, {
            origin: env.CLIENT_URL,
            'x-csrf-protection': '1',
        });

        let nextCalled = false;

        csrfProtection(req, {}, () => {
            nextCalled = true;
        });

        assert.equal(nextCalled, true);
    });
}

test('Rejects an unauthorized origin', () => {
    const req = createRequest('POST', {
        origin: 'https://example.invalid',
        'x-csrf-protection': '1',
    });

    assert.throws(
        () => csrfProtection(req, {}, unexpectedNext),
        {
            statusCode: 403,
            code: ApiErrorCode.FORBIDDEN,
        },
    );
});

test('Rejects a missing origin', () => {
    const req = createRequest('POST', {
        'x-csrf-protection': '1',
    });

    assert.throws(
        () => csrfProtection(req, {}, unexpectedNext),
        {
            statusCode: 403,
            code: ApiErrorCode.FORBIDDEN,
        },
    );
});

test('Rejects a null origin', () => {
    const req = createRequest('POST', {
        origin: 'null',
        'x-csrf-protection': '1',
    });

    assert.throws(
        () => csrfProtection(req, {}, unexpectedNext),
        {
            statusCode: 403,
            code: ApiErrorCode.FORBIDDEN,
        },
    );
});

test('Rejects a missing CSRF header', () => {
    const req = createRequest('POST', {
        origin: env.CLIENT_URL,
    });

    assert.throws(
        () => csrfProtection(req, {}, unexpectedNext),
        {
            statusCode: 403,
            code: ApiErrorCode.FORBIDDEN,
        },
    );
});

test('Rejects an invalid CSRF header value', () => {
    const req = createRequest('POST', {
        origin: env.CLIENT_URL,
        'x-csrf-protection': '0',
    });

    assert.throws(
        () => csrfProtection(req, {}, unexpectedNext),
        {
            statusCode: 403,
            code: ApiErrorCode.FORBIDDEN,
        },
    );
});