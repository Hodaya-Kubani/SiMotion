import assert from 'node:assert/strict';
import test from 'node:test';
import { randomUUID } from 'node:crypto';

import mongoose from 'mongoose';

import {
    AccountStatus,
    SystemRole,
} from '@simotion/shared';

import { env } from '../../dist/config/env.js';

import {
    UserModel,
} from '../../dist/models/user.model.js';

import {
    userRepository,
} from '../../dist/dal/repositories/user.repository.js';

import {
    hashPassword,
    verifyPassword,
} from '../../dist/common/utils/password.js';

const TEST_DATABASE_NAME =
    `simotion_test_${randomUUID().replaceAll('-', '').slice(0, 20)}`;

const TEST_PASSWORD = 'IntegrationTest123';

/**
 * Verifies that database operations target only
 * the isolated database created for this test run.
 */
function assertTestDatabase() {
    assert.match(
        TEST_DATABASE_NAME,
        /^simotion_test_[a-f0-9]{20}$/,
    );

    assert.equal(
        mongoose.connection.name,
        TEST_DATABASE_NAME,
    );

    assert.equal(
        UserModel.db.name,
        TEST_DATABASE_NAME,
    );
}

test('User persistence integration', async (t) => {
    let testDatabaseVerified = false;

    try {
        await mongoose.connect(env.MONGODB_URI, {
            dbName: TEST_DATABASE_NAME,
            serverSelectionTimeoutMS: 30_000,
            autoIndex: false,
            autoCreate: false,
        });

        assertTestDatabase();

        testDatabaseVerified = true;

        console.log('Connected to isolated test database');

        await userRepository.ensureIndexes();

        const passwordHash = await hashPassword(TEST_PASSWORD);

        /**
         * Builds valid and unique user data for a test.
         */
        function createUserData(overrides = {}) {
            const suffix = randomUUID()
                .replaceAll('-', '')
                .slice(0, 20);

            return {
                firstName: 'Test',
                lastName: 'User',
                username: `user_${suffix}`,
                email: `${suffix}@example.com`,
                passwordHash,
                systemRole: SystemRole.USER,
                accountStatus: AccountStatus.PENDING,
                ...overrides,
            };
        }

        await t.test('Creates required unique indexes', async () => {
            const indexes = await UserModel.collection.indexes();

            assert.ok(indexes.some(
                (index) =>
                    index.key.email === 1 &&
                    index.unique === true,
            ));

            assert.ok(indexes.some(
                (index) =>
                    index.key.username === 1 &&
                    index.unique === true,
            ));
        });

        await t.test('Applies model defaults', async () => {
            const user = await UserModel.create({
                firstName: 'Default',
                lastName: 'User',
                username: 'default_user',
                email: 'default@example.com',
                passwordHash,
            });

            assert.equal(user.systemRole, SystemRole.USER);
            assert.equal(user.accountStatus, AccountStatus.PENDING);
            assert.equal(user.lastLoginAt, null);

            const json = user.toJSON();

            assert.equal('passwordHash' in json, false);
            assert.equal('__v' in json, false);
            assert.equal('isBlocked' in json, false);
            assert.equal('createdAt' in json, false);
            assert.equal('updatedAt' in json, false);
        });

        await t.test('Creates and normalizes a user', async () => {
            const user = await userRepository.create(
                createUserData({
                    username: '  Test.User-01  ',
                    email: '  TEST.USER@EXAMPLE.COM  ',
                }),
            );

            assert.ok(user._id);

            assert.equal(user.username, 'test.user-01');
            assert.equal(user.email, 'test.user@example.com');
            assert.equal(user.lastLoginAt, null);
            assert.equal('passwordHash' in user, false);
        });

        await t.test('Rejects an invalid email', async () => {
            await assert.rejects(
                userRepository.create(
                    createUserData({
                        email: 'invalid-email',
                    }),
                ),
                {
                    name: 'ValidationError',
                },
            );
        });

        await t.test('Rejects an invalid username', async () => {
            await assert.rejects(
                userRepository.create(
                    createUserData({
                        username: 'invalid username!',
                    }),
                ),
                {
                    name: 'ValidationError',
                },
            );
        });

        await t.test('Rejects a missing password hash', async () => {
            await assert.rejects(
                userRepository.create(
                    createUserData({
                        passwordHash: undefined,
                    }),
                ),
                {
                    name: 'ValidationError',
                },
            );
        });

        await t.test('Rejects duplicate emails', async () => {
            const user = await userRepository.create(
                createUserData(),
            );

            await assert.rejects(
                userRepository.create(
                    createUserData({
                        email: user.email.toUpperCase(),
                    }),
                ),
                {
                    code: 11000,
                },
            );
        });

        await t.test('Rejects duplicate usernames', async () => {
            const user = await userRepository.create(
                createUserData(),
            );

            await assert.rejects(
                userRepository.create(
                    createUserData({
                        username: user.username.toUpperCase(),
                    }),
                ),
                {
                    code: 11000,
                },
            );
        });

        await t.test('Finds a user by ID', async () => {
            const user = await userRepository.create(
                createUserData(),
            );

            const found = await userRepository.findById(
                user._id.toString(),
            );

            assert.ok(found);
            assert.equal(found.email, user.email);
            assert.equal('passwordHash' in found, false);
        });

        await t.test('Finds a user by email', async () => {
            const user = await userRepository.create(
                createUserData(),
            );

            const found = await userRepository.findByEmail(
                ` ${user.email.toUpperCase()} `,
            );

            assert.ok(found);
            assert.equal(found._id.toString(), user._id.toString());
            assert.equal('passwordHash' in found, false);
        });

        await t.test('Finds a user by username', async () => {
            const user = await userRepository.create(
                createUserData(),
            );

            const found = await userRepository.findByUsername(
                ` ${user.username.toUpperCase()} `,
            );

            assert.ok(found);
            assert.equal(found._id.toString(), user._id.toString());
            assert.equal('passwordHash' in found, false);
        });

        await t.test(
            'Finds a user by login identifier with password hash',
            async () => {
                const user = await userRepository.create(
                    createUserData(),
                );

                for (const identifier of [
                    user.email,
                    user.username,
                ]) {
                    const found =
                        await userRepository.findByIdentifierWithPassword(
                            identifier,
                        );

                    assert.ok(found);

                    assert.equal(
                        found._id.toString(),
                        user._id.toString(),
                    );

                    assert.equal(
                        typeof found.passwordHash,
                        'string',
                    );

                    assert.ok(
                        await verifyPassword(
                            TEST_PASSWORD,
                            found.passwordHash,
                        ),
                    );

                    assert.equal(
                        await verifyPassword(
                            'WrongPassword123',
                            found.passwordHash,
                        ),
                        false,
                    );
                }
            },
        );

        await t.test('Returns null for missing users', async () => {
            const missingId =
                new mongoose.Types.ObjectId().toString();

            assert.equal(
                await userRepository.findById(missingId),
                null,
            );

            assert.equal(
                await userRepository.findByEmail(
                    'missing@example.com',
                ),
                null,
            );

            assert.equal(
                await userRepository.findByUsername('missing_user'),
                null,
            );

            assert.equal(
                await userRepository.findByIdentifierWithPassword(
                    'missing_user',
                ),
                null,
            );
        });

        await t.test(
            'Lists users without password hashes',
            async () => {
                await userRepository.create(createUserData());

                const users = await userRepository.findAll();

                assert.ok(users.length > 0);

                assert.ok(users.every(
                    (user) => !('passwordHash' in user),
                ));
            },
        );

        await t.test(
            'Filters users by search and account status',
            async () => {
                const approved = await userRepository.create(
                    createUserData({
                        accountStatus: AccountStatus.APPROVED,
                    }),
                );

                const results = await userRepository.findAll({
                    search: approved.username.toUpperCase(),
                    accountStatus: AccountStatus.APPROVED,
                });

                assert.equal(results.length, 1);

                assert.equal(
                    results[0]._id.toString(),
                    approved._id.toString(),
                );

                const rejectedResults =
                    await userRepository.findAll({
                        search: approved.username,
                        accountStatus: AccountStatus.REJECTED,
                    });

                assert.equal(rejectedResults.length, 0);
            },
        );

        await t.test('Treats search text as a literal value', async () => {
            const results = await userRepository.findAll({
                search: '.*',
            });

            assert.equal(results.length, 0);
        });

        await t.test('Updates the last login date', async () => {
            const user = await userRepository.create(
                createUserData(),
            );

            const loginDate = new Date('2026-01-01T10:00:00Z');

            const updated =
                await userRepository.updateLastLoginAt(
                    user._id.toString(),
                    loginDate,
                );

            assert.ok(updated);

            assert.equal(
                updated.lastLoginAt.getTime(),
                loginDate.getTime(),
            );

            assert.equal('passwordHash' in updated, false);

            const stored = await userRepository.findById(
                user._id.toString(),
            );

            assert.equal(
                stored.lastLoginAt.getTime(),
                loginDate.getTime(),
            );
        });

        await t.test(
            'Supports approval, rejection and reapproval',
            async () => {
                const user = await userRepository.create(
                    createUserData(),
                );

                const userId = user._id.toString();

                assert.equal(
                    user.accountStatus,
                    AccountStatus.PENDING,
                );

                for (const status of [
                    AccountStatus.APPROVED,
                    AccountStatus.REJECTED,
                    AccountStatus.APPROVED,
                ]) {
                    const updated =
                        await userRepository.updateAccountStatus(
                            userId,
                            status,
                        );

                    assert.ok(updated);
                    assert.equal(updated.accountStatus, status);
                    assert.equal('passwordHash' in updated, false);

                    const stored =
                        await userRepository.findById(userId);

                    assert.equal(stored.accountStatus, status);
                }
            },
        );

        await t.test(
            'Detects and protects administrator accounts',
            async () => {
                assert.equal(
                    await userRepository.existsAdmin(),
                    false,
                );

                const admin = await userRepository.create(
                    createUserData({
                        systemRole: SystemRole.ADMIN,
                        accountStatus: AccountStatus.APPROVED,
                    }),
                );

                assert.equal(
                    await userRepository.existsAdmin(),
                    true,
                );

                const updated =
                    await userRepository.updateAccountStatus(
                        admin._id.toString(),
                        AccountStatus.REJECTED,
                    );

                assert.equal(updated, null);

                const stored = await userRepository.findById(
                    admin._id.toString(),
                );

                assert.ok(stored);

                assert.equal(
                    stored.accountStatus,
                    AccountStatus.APPROVED,
                );
            },
        );

    } finally {
        try {
            if (testDatabaseVerified) {
                assertTestDatabase();

                await mongoose.connection.dropDatabase();

                console.log('Temporary test database removed');
            }
        } finally {
            await mongoose.disconnect();

            console.log('MongoDB disconnected');
        }
    }
});