import assert from 'node:assert/strict';
import test from 'node:test';

import mongoose from 'mongoose';

import {
    MIN_DURATION_MS,
    MAX_DURATION_MS,
} from '@simotion/shared';

import {
    ScenarioModel,
} from '../../dist/models/scenario.model.js';

import {
    scenarioRepository,
} from '../../dist/dal/repositories/scenario.repository.js';

import {
    withScenarioTestDatabase,
    createTestUser,
} from './helpers/scenario-test-db.mjs';

test('Scenario repository integration', async (t) => {
    await withScenarioTestDatabase(async () => {
        const user = await createTestUser();

        /**
         * Creates a valid scenario associated with the test user.
         */
        async function createScenario(overrides = {}) {
            return scenarioRepository.create({
                name: 'Test Scenario',
                description: '',
                durationMs: MIN_DURATION_MS,
                createdBy: user._id,
                ...overrides,
            });
        }

        await t.test('Creates required database indexes', async () => {
            const indexes = await ScenarioModel.collection.indexes();

            assert.ok(
                indexes.some(
                    (index) => index.key.createdBy === 1,
                ),
            );

            assert.ok(
                indexes.some(
                    (index) => index.key.updatedAt === -1,
                ),
            );
        });

        await t.test('Creates and retrieves a scenario', async () => {
            const scenario = await createScenario({
                name: '  Integration Scenario  ',
            });

            assert.equal(scenario.name, 'Integration Scenario');
            assert.equal(scenario.__v, 0);

            assert.ok(scenario.createdAt instanceof Date);
            assert.ok(scenario.updatedAt instanceof Date);

            assert.equal(
                scenario.createdBy.toString(),
                user._id.toString(),
            );

            const found = await scenarioRepository.findById(
                scenario._id.toString(),
            );

            assert.ok(found);
            assert.equal(found.name, scenario.name);

            assert.equal(
                await scenarioRepository.existsById(
                    scenario._id.toString(),
                ),
                true,
            );
        });

        await t.test('Handles missing scenarios', async () => {
            const id = new mongoose.Types.ObjectId().toString();

            assert.equal(
                await scenarioRepository.findById(id),
                null,
            );

            assert.equal(
                await scenarioRepository.existsById(id),
                false,
            );

            assert.equal(
                await scenarioRepository.deleteById(id),
                false,
            );

            assert.equal(
                await scenarioRepository.updateByIdAndVersion(
                    id,
                    0,
                    { name: 'Updated' },
                ),
                null,
            );
        });

        await t.test('Filters scenarios by identifiers', async () => {
            const first = await createScenario();
            await createScenario();

            const results = await scenarioRepository.findAll({
                scenarioIds: [first._id.toString()],
            });

            assert.equal(results.length, 1);

            assert.equal(
                results[0]._id.toString(),
                first._id.toString(),
            );
        });

        await t.test('Returns no scenarios for an empty identifier list', async () => {
            const results = await scenarioRepository.findAll({
                scenarioIds: [],
            });

            assert.deepEqual(results, []);
        });

        await t.test('Searches names and descriptions literally', async () => {
            const first = await createScenario({
                name: 'Alpha [test]',
            });

            const second = await createScenario({
                name: 'Beta Scenario',
                description: 'Reference [test]',
            });

            const third = await createScenario({
                name: 'Alpha test',
            });

            const results = await scenarioRepository.findAll({
                search: '[TEST]',
                scenarioIds: [
                    first._id.toString(),
                    second._id.toString(),
                    third._id.toString(),
                ],
            });

            const ids = results.map(
                (scenario) => scenario._id.toString(),
            );

            assert.equal(results.length, 2);
            assert.ok(ids.includes(first._id.toString()));
            assert.ok(ids.includes(second._id.toString()));
            assert.ok(!ids.includes(third._id.toString()));
        });

        await t.test('Sorts scenarios by name', async () => {
            const first = await createScenario({
                name: 'Alpha',
            });

            const second = await createScenario({
                name: 'Zulu',
            });

            const results = await scenarioRepository.findAll({
                scenarioIds: [
                    first._id.toString(),
                    second._id.toString(),
                ],
                sort: {
                    field: 'name',
                    direction: 1,
                },
            });

            assert.deepEqual(
                results.map((scenario) => scenario.name),
                ['Alpha', 'Zulu'],
            );
        });

        await t.test('Updates a scenario and increments its version', async () => {
            const scenario = await createScenario();

            const updated =
                await scenarioRepository.updateByIdAndVersion(
                    scenario._id.toString(),
                    scenario.__v,
                    { name: 'Updated Scenario' },
                );

            assert.ok(updated);
            assert.equal(updated.name, 'Updated Scenario');
            assert.equal(updated.__v, scenario.__v + 1);

            const stale =
                await scenarioRepository.updateByIdAndVersion(
                    scenario._id.toString(),
                    scenario.__v,
                    { name: 'Stale Update' },
                );

            assert.equal(stale, null);

            const stored = await scenarioRepository.findById(
                scenario._id.toString(),
            );

            assert.ok(stored);
            assert.equal(stored.name, 'Updated Scenario');
            assert.equal(stored.__v, updated.__v);
        });

        await t.test('Rejects invalid version-aware updates', async () => {
            const scenario = await createScenario();

            await assert.rejects(
                () => scenarioRepository.updateByIdAndVersion(
                    scenario._id.toString(),
                    scenario.__v,
                    { durationMs: MAX_DURATION_MS + 1 },
                ),
                { name: 'ValidationError' },
            );

            const stored = await scenarioRepository.findById(
                scenario._id.toString(),
            );

            assert.ok(stored);
            assert.equal(stored.durationMs, scenario.durationMs);
            assert.equal(stored.__v, scenario.__v);
        });

        await t.test('Allows only one concurrent update per version', async () => {
            const scenario = await createScenario();
            const id = scenario._id.toString();

            const results = await Promise.all([
                scenarioRepository.updateByIdAndVersion(
                    id,
                    scenario.__v,
                    { name: 'First Update' },
                ),
                scenarioRepository.updateByIdAndVersion(
                    id,
                    scenario.__v,
                    { name: 'Second Update' },
                ),
            ]);

            const successful = results.filter(
                (result) => result !== null,
            );

            assert.equal(successful.length, 1);

            const stored = await scenarioRepository.findById(id);

            assert.ok(stored);
            assert.equal(stored.__v, scenario.__v + 1);
            assert.equal(stored.name, successful[0].name);
        });

        await t.test('Deletes a scenario', async () => {
            const scenario = await createScenario();
            const id = scenario._id.toString();

            assert.equal(
                await scenarioRepository.deleteById(id),
                true,
            );

            assert.equal(
                await scenarioRepository.findById(id),
                null,
            );

            assert.equal(
                await scenarioRepository.existsById(id),
                false,
            );
        });
    });
});