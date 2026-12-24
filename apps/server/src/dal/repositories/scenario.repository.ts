import type {
    ClientSession,
    FilterQuery,
    Types,
} from 'mongoose';

import type {
    CreateScenarioData,
} from '@simotion/shared';

import {
    ScenarioModel,
    type ScenarioRecord,
} from '../../models/scenario.model.js';

/**
 * Persisted scenario record including its MongoDB identifier.
 */
export type StoredScenario = ScenarioRecord & {
    _id: Types.ObjectId;
};

/**
 * Data required to create a scenario.
 */
export type CreateScenarioRecordData = CreateScenarioData & {
    createdBy: Types.ObjectId;
};

/**
 * Scenario fields permitted to be updated.
 */
export type UpdateScenarioData = Partial<
    Pick<ScenarioRecord, 'name' | 'description' | 'durationMs'>
>;

/**
 * Internal filtering and sorting options for scenario retrieval.
 * An empty scenarioIds array matches no scenarios.
 * An undefined scenarioIds value applies no identifier filter.
 */
export type ScenarioListOptions = {
    scenarioIds?: string[];
    search?: string;
    sort?: {
        field: 'name' | 'updatedAt';
        direction: 1 | -1;
    };
};

/**
 * Escapes regular expression characters.
 * Returns a literal search pattern.
 */
function escapeRegExp(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export const scenarioRepository = {
    /**
     * Creates a scenario and returns the persisted record.
     */
    async create(
        data: CreateScenarioRecordData,
        session?: ClientSession,
    ): Promise<StoredScenario> {
        const scenario = new ScenarioModel({
            name: data.name,
            description: data.description,
            durationMs: data.durationMs,
            createdBy: data.createdBy,
        });

        await scenario.save({ session });

        return scenario.toObject();
    },

    /**
     * Returns a scenario by ID, or null if not found.
     */
    async findById(
        scenarioId: string,
        session?: ClientSession,
    ): Promise<StoredScenario | null> {
        return ScenarioModel.findById(scenarioId)
            .session(session ?? null)
            .lean()
            .exec();
    },

    /**
     * Returns scenarios matching the supplied filters.
     * Defaults to sorting by the latest update.
     */
    async findAll(
        options: ScenarioListOptions = {},
        session?: ClientSession,
    ): Promise<StoredScenario[]> {
        const filter: FilterQuery<ScenarioRecord> = {};

        if (options.scenarioIds !== undefined) {
            filter._id = {
                $in: options.scenarioIds,
            };
        }

        const search = options.search?.trim();

        if (search) {
            const pattern = new RegExp(
                escapeRegExp(search),
                'i',
            );

            filter.$or = [
                { name: pattern },
                { description: pattern },
            ];
        }

        const sort = options.sort ?? {
            field: 'updatedAt',
            direction: -1,
        } as const;

        return ScenarioModel.find(filter)
            .sort({
                [sort.field]: sort.direction,
                _id: 1,
            })
            .session(session ?? null)
            .lean()
            .exec();
    },

    /**
     * Atomically updates a scenario when its version matches.
     * Increments the version and returns the updated record,
     * or null if no matching document exists.
     */
    async updateByIdAndVersion(
        scenarioId: string,
        expectedVersion: number,
        data: UpdateScenarioData,
        session?: ClientSession,
    ): Promise<StoredScenario | null> {
        if (
            !Number.isSafeInteger(expectedVersion) ||
            expectedVersion < 0
        ) {
            throw new Error('Invalid expected scenario version');
        }

        const fields: UpdateScenarioData = {};

        if (data.name !== undefined) {
            fields.name = data.name;
        }

        if (data.description !== undefined) {
            fields.description = data.description;
        }

        if (data.durationMs !== undefined) {
            fields.durationMs = data.durationMs;
        }

        if (Object.keys(fields).length === 0) {
            throw new Error('No scenario fields provided for update');
        }

        return ScenarioModel.findOneAndUpdate(
            {
                _id: scenarioId,
                __v: expectedVersion,
            },
            {
                $set: fields,
                $inc: { __v: 1 },
            },
            {
                new: true,
                runValidators: true,
                session,
            },
        )
            .lean()
            .exec();
    },

    /**
     * Deletes a scenario by ID.
     * Returns true if a document was deleted.
     */
    async deleteById(
        scenarioId: string,
        session?: ClientSession,
    ): Promise<boolean> {
        const result = await ScenarioModel.deleteOne(
            { _id: scenarioId },
            { session },
        ).exec();

        return result.deletedCount === 1;
    },

    /**
     * Checks whether a scenario exists by ID.
     */
    async existsById(
        scenarioId: string,
        session?: ClientSession,
    ): Promise<boolean> {
        const result = await ScenarioModel.exists({
            _id: scenarioId,
        })
            .session(session ?? null)
            .exec();

        return result !== null;
    },

    /**
     * Ensures that all scenario collection indexes exist.
     */
    async ensureIndexes(): Promise<void> {
        await ScenarioModel.createIndexes();
    },
};