import assert from 'node:assert/strict';
import test from 'node:test';

import {
    ScenarioRole,
} from '@simotion/shared';

import {
    ScenarioMembershipModel,
} from '../dist/models/scenario-membership.model.js';

const USER_ID = '507f1f77bcf86cd799439011';
const SCENARIO_ID = '507f1f77bcf86cd799439012';

/**
 * Builds valid membership data with optional field overrides.
 */
function createMembershipData(overrides = {}) {
    return {
        userId: USER_ID,
        scenarioId: SCENARIO_ID,
        role: ScenarioRole.OWNER,
        ...overrides,
    };
}

test('Membership accepts all supported scenario roles', () => {
    for (const role of Object.values(ScenarioRole)) {
        const membership = new ScenarioMembershipModel(
            createMembershipData({ role }),
        );

        assert.equal(membership.validateSync(), undefined);
    }
});

test('Membership converts identifiers to ObjectIds', () => {
    const membership = new ScenarioMembershipModel(
        createMembershipData(),
    );

    assert.equal(membership.validateSync(), undefined);

    assert.equal(
        membership.userId.toHexString(),
        USER_ID,
    );

    assert.equal(
        membership.scenarioId.toHexString(),
        SCENARIO_ID,
    );
});

const invalidCases = [
    {
        name: 'missing user identifier',
        field: 'userId',
        value: undefined,
    },
    {
        name: 'invalid user identifier',
        field: 'userId',
        value: 'invalid-id',
    },
    {
        name: 'missing scenario identifier',
        field: 'scenarioId',
        value: undefined,
    },
    {
        name: 'invalid scenario identifier',
        field: 'scenarioId',
        value: 'invalid-id',
    },
    {
        name: 'missing role',
        field: 'role',
        value: undefined,
    },
    {
        name: 'invalid role',
        field: 'role',
        value: 'ADMIN',
    },
];

for (const { name, field, value } of invalidCases) {
    test(`Membership rejects ${name}`, () => {
        const membership = new ScenarioMembershipModel(
            createMembershipData({
                [field]: value,
            }),
        );

        const error = membership.validateSync();

        assert.ok(error);
        assert.ok(error.errors[field]);
    });
}

test('Membership defines required references', () => {
    assert.equal(
        ScenarioMembershipModel.schema.path('userId').options.ref,
        'User',
    );

    assert.equal(
        ScenarioMembershipModel.schema.path('scenarioId').options.ref,
        'Scenario',
    );
});

test('Membership defines a compound unique index', () => {
    const indexes = ScenarioMembershipModel.schema.indexes();

    const index = indexes.find(
        ([fields, options]) =>
            fields.userId === 1 &&
            fields.scenarioId === 1 &&
            options.unique === true,
    );

    assert.ok(index);

    assert.deepEqual(index[0], {
        userId: 1,
        scenarioId: 1,
    });
});

test('Membership defines a regular scenario index', () => {
    const indexes = ScenarioMembershipModel.schema.indexes();

    assert.ok(
        indexes.some(
            ([fields, options]) =>
                fields.scenarioId === 1 &&
                Object.keys(fields).length === 1 &&
                options.unique !== true,
        ),
    );
});

test('Membership defines a partial unique owner index', () => {
    const indexes = ScenarioMembershipModel.schema.indexes();

    const ownerIndex = indexes.find(
        ([, options]) =>
            options.name === 'unique_scenario_owner',
    );

    assert.ok(ownerIndex);

    const [fields, options] = ownerIndex;

    assert.deepEqual(fields, { scenarioId: 1 });
    assert.equal(options.unique, true);

    assert.deepEqual(
        options.partialFilterExpression,
        { role: ScenarioRole.OWNER },
    );
});