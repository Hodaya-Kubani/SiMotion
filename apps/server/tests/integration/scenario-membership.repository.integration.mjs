import assert from 'node:assert/strict';
import test from 'node:test';

import {
    ScenarioRole,
    MIN_DURATION_MS,
} from '@simotion/shared';

import {
    ScenarioMembershipModel,
} from '../../dist/models/scenario-membership.model.js';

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

test('Scenario membership repository integration', async (t) => {
    await withScenarioTestDatabase(async () => {
        const owner = await createTestUser();
        const member = await createTestUser();
        const anotherMember = await createTestUser();

        /**
         * Creates a scenario and its owner membership for testing.
         */
        async function createScenarioWithOwner() {
            const scenario = await scenarioRepository.create({
                name: 'Membership Test Scenario',
                description: '',
                durationMs: MIN_DURATION_MS,
                createdBy: owner._id,
            });

            await scenarioMembershipRepository.create({
                userId: owner._id,
                scenarioId: scenario._id,
                role: ScenarioRole.OWNER,
            });

            return scenario;
        }

        /**
         * Creates a membership for a supplied user and scenario.
         */
        async function createMembership(user, scenario, role) {
            return scenarioMembershipRepository.create({
                userId: user._id,
                scenarioId: scenario._id,
                role,
            });
        }

        await t.test('Creates required database indexes', async () => {
            const indexes =
                await ScenarioMembershipModel.collection.indexes();

            assert.ok(
                indexes.some(
                    (index) =>
                        index.key.userId === 1 &&
                        index.key.scenarioId === 1 &&
                        index.unique === true,
                ),
            );

            assert.ok(
                indexes.some(
                    (index) =>
                        index.key.scenarioId === 1 &&
                        Object.keys(index.key).length === 1 &&
                        index.unique !== true,
                ),
            );

            const ownerIndex = indexes.find(
                (index) =>
                    index.name === 'unique_scenario_owner',
            );

            assert.ok(ownerIndex);
            assert.equal(ownerIndex.unique, true);

            assert.deepEqual(
                ownerIndex.partialFilterExpression,
                { role: ScenarioRole.OWNER },
            );
        });

        await t.test('Creates and retrieves a membership', async () => {
            const scenario = await createScenarioWithOwner();

            const membership = await createMembership(
                member,
                scenario,
                ScenarioRole.EDITOR,
            );

            const found =
                await scenarioMembershipRepository.findByUserAndScenario(
                    member._id.toString(),
                    scenario._id.toString(),
                );

            assert.ok(found);
            assert.equal(found.role, ScenarioRole.EDITOR);

            assert.equal(
                found._id.toString(),
                membership._id.toString(),
            );
        });

        await t.test('Retrieves memberships by user', async () => {
            const user = await createTestUser();

            const first = await createScenarioWithOwner();
            const second = await createScenarioWithOwner();

            await createMembership(
                user,
                first,
                ScenarioRole.EDITOR,
            );

            await createMembership(
                user,
                second,
                ScenarioRole.VIEWER,
            );

            const memberships =
                await scenarioMembershipRepository.findByUserId(
                    user._id.toString(),
                );

            assert.equal(memberships.length, 2);

            const ids = memberships.map(
                (membership) => membership.scenarioId.toString(),
            );

            assert.ok(ids.includes(first._id.toString()));
            assert.ok(ids.includes(second._id.toString()));
        });

        await t.test('Retrieves all memberships of a scenario', async () => {
            const scenario = await createScenarioWithOwner();

            await createMembership(
                member,
                scenario,
                ScenarioRole.EDITOR,
            );

            const memberships =
                await scenarioMembershipRepository.findByScenarioId(
                    scenario._id.toString(),
                );

            assert.equal(memberships.length, 2);

            const roles = memberships.map(
                (membership) => membership.role,
            );

            assert.ok(roles.includes(ScenarioRole.OWNER));
            assert.ok(roles.includes(ScenarioRole.EDITOR));
        });

        await t.test('Rejects duplicate memberships', async () => {
            const scenario = await createScenarioWithOwner();

            await createMembership(
                member,
                scenario,
                ScenarioRole.EDITOR,
            );

            await assert.rejects(
                () => createMembership(
                    member,
                    scenario,
                    ScenarioRole.VIEWER,
                ),
                { code: 11000 },
            );
        });

        await t.test('Rejects multiple owners of the same scenario', async () => {
            const scenario = await createScenarioWithOwner();

            await assert.rejects(
                () => createMembership(
                    member,
                    scenario,
                    ScenarioRole.OWNER,
                ),
                { code: 11000 },
            );

            const memberships =
                await scenarioMembershipRepository.findByScenarioId(
                    scenario._id.toString(),
                );

            assert.equal(memberships.length, 1);
            assert.equal(memberships[0].role, ScenarioRole.OWNER);
        });

        await t.test('Allows multiple editors in the same scenario', async () => {
            const scenario = await createScenarioWithOwner();

            await createMembership(
                member,
                scenario,
                ScenarioRole.EDITOR,
            );

            await createMembership(
                anotherMember,
                scenario,
                ScenarioRole.EDITOR,
            );

            const memberships =
                await scenarioMembershipRepository.findByScenarioId(
                    scenario._id.toString(),
                );

            assert.equal(memberships.length, 3);

            assert.equal(
                memberships.filter(
                    (membership) =>
                        membership.role === ScenarioRole.EDITOR,
                ).length,
                2,
            );
        });

        await t.test('Updates a non-owner membership role', async () => {
            const scenario = await createScenarioWithOwner();

            await createMembership(
                member,
                scenario,
                ScenarioRole.EDITOR,
            );

            const updated =
                await scenarioMembershipRepository.updateRole(
                    member._id.toString(),
                    scenario._id.toString(),
                    ScenarioRole.VIEWER,
                );

            assert.ok(updated);
            assert.equal(updated.role, ScenarioRole.VIEWER);
        });

        await t.test('Rejects assigning OWNER through role update', async () => {
            const scenario = await createScenarioWithOwner();

            await createMembership(
                member,
                scenario,
                ScenarioRole.EDITOR,
            );

            await assert.rejects(
                () => scenarioMembershipRepository.updateRole(
                    member._id.toString(),
                    scenario._id.toString(),
                    ScenarioRole.OWNER,
                ),
                { name: 'ZodError' },
            );

            const stored =
                await scenarioMembershipRepository.findByUserAndScenario(
                    member._id.toString(),
                    scenario._id.toString(),
                );

            assert.ok(stored);
            assert.equal(stored.role, ScenarioRole.EDITOR);
        });

        await t.test('Protects the owner from role changes and removal', async () => {
            const scenario = await createScenarioWithOwner();

            const updated =
                await scenarioMembershipRepository.updateRole(
                    owner._id.toString(),
                    scenario._id.toString(),
                    ScenarioRole.VIEWER,
                );

            assert.equal(updated, null);

            const deleted =
                await scenarioMembershipRepository.deleteByUserAndScenario(
                    owner._id.toString(),
                    scenario._id.toString(),
                );

            assert.equal(deleted, false);

            const stored =
                await scenarioMembershipRepository.findByUserAndScenario(
                    owner._id.toString(),
                    scenario._id.toString(),
                );

            assert.ok(stored);
            assert.equal(stored.role, ScenarioRole.OWNER);
        });

        await t.test('Deletes a non-owner membership only', async () => {
            const scenario = await createScenarioWithOwner();

            const anotherScenario = await createScenarioWithOwner();

            await createMembership(
                member,
                scenario,
                ScenarioRole.EDITOR,
            );

            await createMembership(
                member,
                anotherScenario,
                ScenarioRole.VIEWER,
            );

            const deleted =
                await scenarioMembershipRepository.deleteByUserAndScenario(
                    member._id.toString(),
                    scenario._id.toString(),
                );

            assert.equal(deleted, true);

            const removed =
                await scenarioMembershipRepository.findByUserAndScenario(
                    member._id.toString(),
                    scenario._id.toString(),
                );

            assert.equal(removed, null);

            const remaining =
                await scenarioMembershipRepository.findByUserAndScenario(
                    member._id.toString(),
                    anotherScenario._id.toString(),
                );

            assert.ok(remaining);
            assert.equal(remaining.role, ScenarioRole.VIEWER);
        });

        await t.test('Deletes all memberships of a scenario only', async () => {
            const scenario = await createScenarioWithOwner();
            const anotherScenario = await createScenarioWithOwner();

            await createMembership(
                member,
                scenario,
                ScenarioRole.EDITOR,
            );

            await createMembership(
                anotherMember,
                scenario,
                ScenarioRole.VIEWER,
            );

            const deletedCount =
                await scenarioMembershipRepository.deleteByScenarioId(
                    scenario._id.toString(),
                );

            assert.equal(deletedCount, 3);

            const remaining =
                await scenarioMembershipRepository.findByScenarioId(
                    scenario._id.toString(),
                );

            assert.deepEqual(remaining, []);

            const unaffected =
                await scenarioMembershipRepository.findByScenarioId(
                    anotherScenario._id.toString(),
                );

            assert.equal(unaffected.length, 1);
            assert.equal(unaffected[0].role, ScenarioRole.OWNER);
        });

        await t.test('Handles missing memberships', async () => {
            const scenario = await createScenarioWithOwner();

            const userId = member._id.toString();
            const scenarioId = scenario._id.toString();

            assert.equal(
                await scenarioMembershipRepository.findByUserAndScenario(
                    userId,
                    scenarioId,
                ),
                null,
            );

            assert.equal(
                await scenarioMembershipRepository.updateRole(
                    userId,
                    scenarioId,
                    ScenarioRole.VIEWER,
                ),
                null,
            );

            assert.equal(
                await scenarioMembershipRepository.deleteByUserAndScenario(
                    userId,
                    scenarioId,
                ),
                false,
            );
        });
    });
});
