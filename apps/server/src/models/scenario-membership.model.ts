import { Schema, model, type Types } from 'mongoose';

import {
    ScenarioRole,
    type ScenarioMembership,
} from '@simotion/shared';

/**
 * Internal database representation of a scenario membership.
 * Converts public identifiers into MongoDB ObjectId references.
 */
export type ScenarioMembershipRecord = Omit<
    ScenarioMembership,
    'id' | 'userId' | 'scenarioId'
> & {
    userId: Types.ObjectId;
    scenarioId: Types.ObjectId;
};

/**
 * Defines scenario membership references, roles
 * and uniqueness constraints.
 */
const scenarioMembershipSchema =
    new Schema<ScenarioMembershipRecord>(
        {
            userId: {
                type: Schema.Types.ObjectId,
                ref: 'User',
                required: true,
            },

            scenarioId: {
                type: Schema.Types.ObjectId,
                ref: 'Scenario',
                required: true,
            },

            role: {
                type: String,
                enum: Object.values(ScenarioRole),
                required: true,
            },
        },
        {
            collection: 'scenariomemberships',
        },
    );

// Prevents duplicate memberships for the same user and scenario.
scenarioMembershipSchema.index(
    { userId: 1, scenarioId: 1 },
    { unique: true },
);

// Supports retrieval of all members of a scenario.
scenarioMembershipSchema.index({ scenarioId: 1 });

// Ensures that each scenario has at most one owner.
scenarioMembershipSchema.index(
    { scenarioId: 1 },
    {
        name: 'unique_scenario_owner',
        unique: true,
        partialFilterExpression: {
            role: ScenarioRole.OWNER,
        },
    },
);

/**
 * Mongoose model used to access and persist scenario memberships.
 */
export const ScenarioMembershipModel =
    model<ScenarioMembershipRecord>(
        'ScenarioMembership',
        scenarioMembershipSchema,
    );