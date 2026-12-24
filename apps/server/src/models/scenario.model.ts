import { Schema, model, type Types } from 'mongoose';

import {
    scenarioNameSchema,
    scenarioDescriptionSchema,
    durationSchema,
    type Scenario,
} from '@simotion/shared';

/**
 * Internal database representation of a scenario.
 * Converts public identifiers and timestamps into MongoDB types
 * and uses the internal Mongoose version key.
 */
export type ScenarioRecord = Omit<
    Scenario,
    'id' | 'createdBy' | 'createdAt' | 'updatedAt' | 'version'
> & {
    createdBy: Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
    __v: number;
};

/**
 * Defines the structure, validation rules,
 * references, timestamps and indexes of the scenarios collection.
 */
const scenarioSchema = new Schema<ScenarioRecord>(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            validate: (value: string) =>
                scenarioNameSchema.safeParse(value).success,
        },

        description: {
            type: String,
            trim: true,
            default: '',
            validate: (value: string) =>
                scenarioDescriptionSchema.safeParse(value).success,
        },

        durationMs: {
            type: Number,
            required: true,
            validate: (value: number) =>
                durationSchema.safeParse(value).success,
        },

        createdBy: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            immutable: true,
        },
    },
    {
        collection: 'scenarios',
        timestamps: true,
        versionKey: '__v',
    },
);

scenarioSchema.index({ createdBy: 1 });
scenarioSchema.index({ updatedAt: -1 });

/**
 * Mongoose model used to access and persist scenario documents.
 */
export const ScenarioModel = model<ScenarioRecord>(
    'Scenario',
    scenarioSchema,
);