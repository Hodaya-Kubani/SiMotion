import type {
    ClientSession,
    Types,
} from 'mongoose';

import {
    EntityModel,
    type EntityRecord,
} from '../../models/entity.model.js';

/**
 * Persisted entity including its MongoDB identifier.
 */
export type StoredEntity = EntityRecord & {
    _id: Types.ObjectId;
};

/**
 * Data required to create an entity.
 */
export type CreateEntityData = Pick<
    EntityRecord,
    | 'scenarioId'
    | 'name'
    | 'category'
    | 'type'
    | 'geometry'
    | 'createdBy'
>;

/**
 * Entity fields permitted to be updated.
 */
export type UpdateEntityData = Partial<
    Pick<EntityRecord, 'name' | 'geometry'>
>;

export const entityRepository = {

    /**
     * Creates a new entity.
     */
    async create(
        data: CreateEntityData,
        session?: ClientSession,
    ): Promise<StoredEntity> {
        const entity = new EntityModel({
            scenarioId: data.scenarioId,
            name: data.name,
            category: data.category,
            type: data.type,
            geometry: data.geometry,
            createdBy: data.createdBy,
        });

        await entity.save({ session });

        return entity.toObject();
    },

    /**
     * Returns all entities belonging to a scenario.
     */
    async findByScenarioId(
        scenarioId: string,
        session?: ClientSession,
    ): Promise<StoredEntity[]> {
        return EntityModel.find({ scenarioId })
            .sort({ _id: 1 })
            .session(session ?? null)
            .lean()
            .exec();
    },

    /**
     * Returns an entity within a specific scenario.
     */
    async findById(
        scenarioId: string,
        entityId: string,
        session?: ClientSession,
    ): Promise<StoredEntity | null> {
        return EntityModel.findOne({
            _id: entityId,
            scenarioId,
        })
            .session(session ?? null)
            .lean()
            .exec();
    },

    /**
     * Returns the number of entities in a scenario.
     */
    async countByScenarioId(
        scenarioId: string,
        session?: ClientSession,
    ): Promise<number> {
        return EntityModel.countDocuments({ scenarioId })
            .session(session ?? null)
            .exec();
    },

    /**
     * Updates editable entity fields.
     */
    async updateById(
        scenarioId: string,
        entityId: string,
        data: UpdateEntityData,
        session?: ClientSession,
    ): Promise<StoredEntity | null> {
        const entity = await EntityModel.findOne({
            _id: entityId,
            scenarioId,
        })
            .session(session ?? null)
            .exec();

        if (!entity) {
            return null;
        }

        if (data.name !== undefined) {
            entity.name = data.name;
        }

        if (data.geometry !== undefined) {
            entity.geometry = data.geometry;
        }

        await entity.save({ session });

        return entity.toObject();
    },

    /**
     * Deletes an entity document within a specific scenario.
     */
    async deleteById(
        scenarioId: string,
        entityId: string,
        session?: ClientSession,
    ): Promise<boolean> {
        const result = await EntityModel.deleteOne(
            {
                _id: entityId,
                scenarioId,
            },
            { session },
        ).exec();

        return result.deletedCount === 1;
    },

    /**
     * Deletes all entity documents belonging to a scenario.
     */
    async deleteByScenarioId(
        scenarioId: string,
        session?: ClientSession,
    ): Promise<number> {
        const result = await EntityModel.deleteMany(
            { scenarioId },
            { session },
        ).exec();

        return result.deletedCount;
    },

    /**
     * Ensures that all entity indexes exist.
     */
    async ensureIndexes(): Promise<void> {
        await EntityModel.createIndexes();
    },
};