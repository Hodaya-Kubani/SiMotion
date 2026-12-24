import assert from 'node:assert/strict';
import test from 'node:test';

import {
    MIN_DURATION_MS,
    MAX_DURATION_MS,
} from '@simotion/shared';

import {
    ScenarioModel,
} from '../dist/models/scenario.model.js';

const USER_ID = '507f1f77bcf86cd799439011';

/**
 * Builds valid scenario data with optional field overrides.
 */
function createScenarioData(overrides = {}) {
    return {
        name: 'Test Scenario',
        description: 'Test description',
        durationMs: MIN_DURATION_MS,
        createdBy: USER_ID,
        ...overrides,
    };
}

test('Scenario accepts valid data', () => {
    const scenario = new ScenarioModel(createScenarioData());

    assert.equal(scenario.validateSync(), undefined);
    assert.equal(scenario.createdBy.toHexString(), USER_ID);
});

test('Scenario trims name and description', () => {
    const scenario = new ScenarioModel(
        createScenarioData({
            name: '  Test Scenario  ',
            description: '  Test description  ',
        }),
    );

    assert.equal(scenario.validateSync(), undefined);
    assert.equal(scenario.name, 'Test Scenario');
    assert.equal(scenario.description, 'Test description');
});

test('Scenario defaults description to an empty string', () => {
    const scenario = new ScenarioModel(
        createScenarioData({
            description: undefined,
        }),
    );

    assert.equal(scenario.validateSync(), undefined);
    assert.equal(scenario.description, '');
});

test('Scenario accepts duration boundary values', () => {
    for (const durationMs of [
        MIN_DURATION_MS,
        MAX_DURATION_MS,
    ]) {
        const scenario = new ScenarioModel(
            createScenarioData({ durationMs }),
        );

        assert.equal(scenario.validateSync(), undefined);
    }
});

const invalidCases = [
    {
        name: 'missing name',
        field: 'name',
        value: undefined,
    },
    {
        name: 'blank name',
        field: 'name',
        value: '   ',
    },
    {
        name: 'name exceeding 100 characters',
        field: 'name',
        value: 'a'.repeat(101),
    },
    {
        name: 'description exceeding 1000 characters',
        field: 'description',
        value: 'a'.repeat(1001),
    },
    {
        name: 'null description',
        field: 'description',
        value: null,
    },
    {
        name: 'missing duration',
        field: 'durationMs',
        value: undefined,
    },
    {
        name: 'duration below minimum',
        field: 'durationMs',
        value: MIN_DURATION_MS - 1,
    },
    {
        name: 'duration above maximum',
        field: 'durationMs',
        value: MAX_DURATION_MS + 1,
    },
    {
        name: 'fractional duration',
        field: 'durationMs',
        value: MIN_DURATION_MS + 0.5,
    },
    {
        name: 'missing creator',
        field: 'createdBy',
        value: undefined,
    },
    {
        name: 'invalid creator identifier',
        field: 'createdBy',
        value: 'invalid-id',
    },
];

for (const { name, field, value } of invalidCases) {
    test(`Scenario rejects ${name}`, () => {
        const scenario = new ScenarioModel(
            createScenarioData({
                [field]: value,
            }),
        );

        const error = scenario.validateSync();

        assert.ok(error);
        assert.ok(error.errors[field]);
    });
}

test('Scenario defines the creator reference as immutable', () => {
    const path = ScenarioModel.schema.path('createdBy');

    assert.equal(path.options.ref, 'User');
    assert.equal(path.options.immutable, true);
});

test('Scenario enables timestamps and the internal version key', () => {
    assert.equal(
        ScenarioModel.schema.options.timestamps,
        true,
    );

    assert.equal(
        ScenarioModel.schema.options.versionKey,
        '__v',
    );
});

test('Scenario defines required indexes', () => {
    const indexes = ScenarioModel.schema.indexes();

    assert.ok(
        indexes.some(([fields]) => fields.createdBy === 1),
    );

    assert.ok(
        indexes.some(([fields]) => fields.updatedAt === -1),
    );
});