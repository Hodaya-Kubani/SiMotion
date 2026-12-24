import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';

import mongoose from 'mongoose';

import {
    AccountStatus,
    SystemRole,
} from '@simotion/shared';

import { env } from '../../../dist/config/env.js';

import {
    UserModel,
} from '../../../dist/models/user.model.js';

import {
    ScenarioModel,
} from '../../../dist/models/scenario.model.js';

import {
    ScenarioMembershipModel,
} from '../../../dist/models/scenario-membership.model.js';

import {
    userRepository,
} from '../../../dist/dal/repositories/user.repository.js';

import {
    scenarioRepository,
} from '../../../dist/dal/repositories/scenario.repository.js';

import {
    scenarioMembershipRepository,
} from '../../../dist/dal/repositories/scenario-membership.repository.js';

import {
    hashPassword,
} from '../../../dist/common/utils/password.js';

/**
 * Verifies that all database operations target
 * the isolated database created for the current test.
 */
function assertTestDatabase(databaseName) {
    assert.match(
        databaseName,
        /^simotion_test_[a-f0-9]{20}$/,
    );

    assert.ok(
        Buffer.byteLength(databaseName, 'utf8') <= 38,
    );

    assert.equal(mongoose.connection.name, databaseName);
    assert.equal(UserModel.db.name, databaseName);
    assert.equal(ScenarioModel.db.name, databaseName);
    assert.equal(ScenarioMembershipModel.db.name, databaseName);
}

/**
 * Runs an integration test inside an isolated MongoDB database.
 * Ensures required indexes exist and removes the database afterwards.
 *
 * @param {Function} operation - Integration test callback.
 * @returns {Promise<void>}
 */
export async function withScenarioTestDatabase(operation) {
    const databaseName =
        `simotion_test_${randomUUID().replaceAll('-', '').slice(0, 20)}`;

    let databaseVerified = false;

    assert.equal(mongoose.connection.readyState, 0);

    try {
        await mongoose.connect(env.MONGODB_URI, {
            dbName: databaseName,
            serverSelectionTimeoutMS: 30_000,
            autoIndex: false,
            autoCreate: false,
        });

        assertTestDatabase(databaseName);

        databaseVerified = true;

        console.log('Connected to isolated scenario test database');

        await userRepository.ensureIndexes();
        await scenarioRepository.ensureIndexes();
        await scenarioMembershipRepository.ensureIndexes();

        await operation();
    } finally {
        try {
            if (databaseVerified) {
                assertTestDatabase(databaseName);

                await mongoose.connection.dropDatabase();

                console.log('Isolated test database removed');
            }
        } finally {
            await mongoose.disconnect();

            console.log('MongoDB disconnected');
        }
    }
}

/**
 * Creates a unique approved user for integration testing.
 *
 * @returns {Promise<object>} Persisted test user.
 */
export async function createTestUser() {
    const suffix = randomUUID()
        .replaceAll('-', '')
        .slice(0, 12);

    const passwordHash = await hashPassword(
        'IntegrationTest123!',
    );

    return userRepository.create({
        firstName: 'Test',
        lastName: 'User',
        username: `test_${suffix}`,
        email: `${suffix}@example.com`,
        passwordHash,
        systemRole: SystemRole.USER,
        accountStatus: AccountStatus.APPROVED,
    });
}