import assert from 'node:assert/strict';
import test from 'node:test';

import {
    ScenarioRole,
    MIN_DURATION_MS,
} from '@simotion/shared';

import {
    runInTransaction,
} from '../../dist/dal/transaction.manager.js';

import {
    userRepository,
} from '../../dist/dal/repositories/user.repository.js';

import {
    scenarioRepository,
} from '../../dist/dal/repositories/scenario.repository.js';

import {
    scenarioMembershipRepository,
} from '../../dist/dal/repositories/scenario-membership.repository.js';

import {
    withScenarioTestDatabase,
    createTestUser,
} from './helpers/scenario-test-db.mjs';

test('Scenario transactions integration', async (t) => {
    await withScenarioTestDatabase(async () => {
        const owner = await createTestUser();
        const member = await createTestUser();

        /**
         * Creates a scenario using the supplied transaction session.
         */
        async function createScenario(session) {
            return scenarioRepository.create(
                {
                    name: 'Transaction Test Scenario',
                    description: '',
                    durationMs: MIN_DURATION_MS,
                    createdBy: owner._id,
                },
                session,
            );
        }

        /**
         * Creates a scenario and its owner membership
         * within a single transaction.
         */
        async function createScenarioWithOwner() {
            return runInTransaction(async (session) => {
                const scenario = await createScenario(session);

                await scenarioMembershipRepository.create(
                    {
                        userId: owner._id,
                        scenarioId: scenario._id,
                        role: ScenarioRole.OWNER,
                    },
                    session,
                );

                return scenario;
            });
        }

        await t.test('Commits scenario and owner creation together', async () => {
            const scenario = await createScenarioWithOwner();
            const scenarioId = scenario._id.toString();

            const stored = await scenarioRepository.findById(
                scenarioId,
            );

            assert.ok(stored);

            const memberships =
                await scenarioMembershipRepository.findByScenarioId(
                    scenarioId,
                );

            assert.equal(memberships.length, 1);
            assert.equal(memberships[0].role, ScenarioRole.OWNER);

            assert.equal(
                memberships[0].userId.toString(),
                owner._id.toString(),
            );
        });

        await t.test('Rolls back scenario and owner creation on failure', async () => {
            let scenarioId;

            await assert.rejects(
                () => runInTransaction(async (session) => {
                    const scenario = await createScenario(session);

                    scenarioId = scenario._id.toString();

                    await scenarioMembershipRepository.create(
                        {
                            userId: owner._id,
                            scenarioId: scenario._id,
                            role: ScenarioRole.OWNER,
                        },
                        session,
                    );

                    const stored =
                        await scenarioRepository.findById(
                            scenarioId,
                            session,
                        );

                    assert.ok(stored);

                    throw new Error('Forced creation rollback');
                }),
                /Forced creation rollback/,
            );

            assert.ok(scenarioId);

            assert.equal(
                await scenarioRepository.findById(scenarioId),
                null,
            );

            assert.deepEqual(
                await scenarioMembershipRepository.findByScenarioId(
                    scenarioId,
                ),
                [],
            );
        });

        await t.test('Rolls back creation after a duplicate owner error', async () => {
            let scenarioId;

            await assert.rejects(
                () => runInTransaction(async (session) => {
                    const scenario = await createScenario(session);

                    scenarioId = scenario._id.toString();

                    await scenarioMembershipRepository.create(
                        {
                            userId: owner._id,
                            scenarioId: scenario._id,
                            role: ScenarioRole.OWNER,
                        },
                        session,
                    );

                    await scenarioMembershipRepository.create(
                        {
                            userId: member._id,
                            scenarioId: scenario._id,
                            role: ScenarioRole.OWNER,
                        },
                        session,
                    );
                }),
                { code: 11000 },
            );

            assert.ok(scenarioId);

            assert.equal(
                await scenarioRepository.findById(scenarioId),
                null,
            );

            assert.deepEqual(
                await scenarioMembershipRepository.findByScenarioId(
                    scenarioId,
                ),
                [],
            );
        });

        await t.test('Commits scenario and membership deletion together', async () => {
            const scenario = await createScenarioWithOwner();

            const anotherScenario =
                await createScenarioWithOwner();

            const scenarioId = scenario._id.toString();

            await scenarioMembershipRepository.create({
                userId: member._id,
                scenarioId: scenario._id,
                role: ScenarioRole.EDITOR,
            });

            await runInTransaction(async (session) => {
                const deletedCount =
                    await scenarioMembershipRepository.deleteByScenarioId(
                        scenarioId,
                        session,
                    );

                assert.equal(deletedCount, 2);

                const deleted =
                    await scenarioRepository.deleteById(
                        scenarioId,
                        session,
                    );

                assert.equal(deleted, true);
            });

            assert.equal(
                await scenarioRepository.findById(scenarioId),
                null,
            );

            assert.deepEqual(
                await scenarioMembershipRepository.findByScenarioId(
                    scenarioId,
                ),
                [],
            );

            assert.ok(
                await scenarioRepository.findById(
                    anotherScenario._id.toString(),
                ),
            );

            const unaffectedMemberships =
                await scenarioMembershipRepository.findByScenarioId(
                    anotherScenario._id.toString(),
                );

            assert.equal(unaffectedMemberships.length, 1);

            assert.ok(
                await userRepository.findById(
                    owner._id.toString(),
                ),
            );

            assert.ok(
                await userRepository.findById(
                    member._id.toString(),
                ),
            );
        });

        await t.test('Restores scenario and memberships after deletion rollback', async () => {
            const scenario = await createScenarioWithOwner();
            const scenarioId = scenario._id.toString();

            await scenarioMembershipRepository.create({
                userId: member._id,
                scenarioId: scenario._id,
                role: ScenarioRole.VIEWER,
            });

            await assert.rejects(
                () => runInTransaction(async (session) => {
                    await scenarioMembershipRepository.deleteByScenarioId(
                        scenarioId,
                        session,
                    );

                    await scenarioRepository.deleteById(
                        scenarioId,
                        session,
                    );

                    throw new Error('Forced deletion rollback');
                }),
                /Forced deletion rollback/,
            );

            assert.ok(
                await scenarioRepository.findById(scenarioId),
            );

            const memberships =
                await scenarioMembershipRepository.findByScenarioId(
                    scenarioId,
                );

            assert.equal(memberships.length, 2);

            const roles = memberships.map(
                (membership) => membership.role,
            );

            assert.ok(roles.includes(ScenarioRole.OWNER));
            assert.ok(roles.includes(ScenarioRole.VIEWER));
        });

        await t.test('Restores scenario data and version after update rollback', async () => {
            const scenario = await createScenarioWithOwner();
            const scenarioId = scenario._id.toString();

            await assert.rejects(
                () => runInTransaction(async (session) => {
                    const updated =
                        await scenarioRepository.updateByIdAndVersion(
                            scenarioId,
                            scenario.__v,
                            { name: 'Temporary Update' },
                            session,
                        );

                    assert.ok(updated);

                    assert.equal(
                        updated.__v,
                        scenario.__v + 1,
                    );

                    throw new Error('Forced update rollback');
                }),
                /Forced update rollback/,
            );

            const stored = await scenarioRepository.findById(
                scenarioId,
            );

            assert.ok(stored);
            assert.equal(stored.name, scenario.name);
            assert.equal(stored.__v, scenario.__v);
        });

        await t.test('Restores membership role and removal after rollback', async () => {
            const scenario = await createScenarioWithOwner();

            const userId = member._id.toString();
            const scenarioId = scenario._id.toString();

            await scenarioMembershipRepository.create({
                userId: member._id,
                scenarioId: scenario._id,
                role: ScenarioRole.EDITOR,
            });

            await assert.rejects(
                () => runInTransaction(async (session) => {
                    const updated =
                        await scenarioMembershipRepository.updateRole(
                            userId,
                            scenarioId,
                            ScenarioRole.VIEWER,
                            session,
                        );

                    assert.ok(updated);

                    assert.equal(
                        updated.role,
                        ScenarioRole.VIEWER,
                    );

                    const deleted =
                        await scenarioMembershipRepository.deleteByUserAndScenario(
                            userId,
                            scenarioId,
                            session,
                        );

                    assert.equal(deleted, true);

                    throw new Error('Forced membership rollback');
                }),
                /Forced membership rollback/,
            );

            const stored =
                await scenarioMembershipRepository.findByUserAndScenario(
                    userId,
                    scenarioId,
                );

            assert.ok(stored);
            assert.equal(stored.role, ScenarioRole.EDITOR);
        });
    });
});