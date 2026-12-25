import { Schema, model, type Types } from 'mongoose';

import {
    EntityCategory,
    EntityType,
    entitySchema,
    type BaseEntity,
} from '@simotion/shared';

/**
 * Internal MongoDB representation of a shared entity.
 */
export type EntityRecord = Omit<
    BaseEntity,
    'id' | 'scenarioId' | 'createdBy'
> & {
    scenarioId: Types.ObjectId;
    createdBy: Types.ObjectId;
};

const entityModelSchema = new Schema<EntityRecord>(
    {
        scenarioId: {
            type: Schema.Types.ObjectId,
            ref: 'Scenario',
            required: true,
            immutable: true,
        },

        name: {
            type: String,
            required: true,
            trim: true,
        },

        category: {
            type: String,
            enum: Object.values(EntityCategory),
            required: true,
            immutable: true,
        },

        type: {
            type: String,
            enum: Object.values(EntityType),
            required: true,
            immutable: true,
        },

        geometry: {
            type: Schema.Types.Mixed,
            required: true,
        },

        createdBy: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            immutable: true,
        },

        version: {
            type: Number,
            default: 0,
            required: true,
        },
    },
    {
        collection: 'entities',
        versionKey: false,
    },
);

/**
 * Validates the complete entity using the shared Zod schema.
 */
entityModelSchema.pre('validate', function () {
    const result = entitySchema.safeParse({
        id: this._id.toString(),
        scenarioId: this.scenarioId?.toString(),
        name: this.name,
        category: this.category,
        type: this.type,
        geometry: this.geometry,
        createdBy: this.createdBy?.toString(),
        version: this.version,
    });

    if (!result.success) {
        for (const issue of result.error.issues) {
            this.invalidate(
                issue.path.map(String).join('.') || 'category',
                issue.message,
            );
        }
    }
});

entityModelSchema.index({ scenarioId: 1 });

export const EntityModel = model<EntityRecord>(
    'Entity',
    entityModelSchema,
);