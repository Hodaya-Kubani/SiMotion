import type {
    ClientSession,
    Types,
} from 'mongoose';

import {
    ScenarioRole,
    assignableScenarioRoleSchema,
    type UpdateScenarioMemberInput,
} from '@simotion/shared';

import {
    ScenarioMembershipModel,
    type ScenarioMembershipRecord,
} from '../../models/scenario-membership.model.js';

/**
 * Persisted scenario membership including its MongoDB identifier.
 */
export type StoredScenarioMembership =
    ScenarioMembershipRecord & {
        _id: Types.ObjectId;
    };

/**
 * Data required to create a scenario membership.
 */
export type CreateScenarioMembershipData =
    ScenarioMembershipRecord;

export const scenarioMembershipRepository = {
    /**
     * Creates a scenario membership and returns the persisted record.
     */
    async create(
        data: CreateScenarioMembershipData,
        session?: ClientSession,
    ): Promise<StoredScenarioMembership> {
        const membership = new ScenarioMembershipModel({
            userId: data.userId,
            scenarioId: data.scenarioId,
            role: data.role,
        });

        await membership.save({ session });

        return membership.toObject();
    },

    /**
     * Returns the membership of a user in a scenario,
     * or null if no membership exists.
     */
    async findByUserAndScenario(
        userId: string,
        scenarioId: string,
        session?: ClientSession,
    ): Promise<StoredScenarioMembership | null> {
        return ScenarioMembershipModel.findOne({
            userId,
            scenarioId,
        })
            .session(session ?? null)
            .lean()
            .exec();
    },

    /**
     * Returns all scenario memberships belonging to a user.
     */
    async findByUserId(
        userId: string,
        session?: ClientSession,
    ): Promise<StoredScenarioMembership[]> {
        return ScenarioMembershipModel.find({ userId })
            .session(session ?? null)
            .lean()
            .exec();
    },

    /**
     * Returns all user memberships belonging to a scenario.
     */
    async findByScenarioId(
        scenarioId: string,
        session?: ClientSession,
    ): Promise<StoredScenarioMembership[]> {
        return ScenarioMembershipModel.find({ scenarioId })
            .session(session ?? null)
            .lean()
            .exec();
    },

    /**
     * Updates an existing non-owner membership role.
     * Returns the updated record or null if no matching record exists.
     */
    async updateRole(
        userId: string,
        scenarioId: string,
        role: UpdateScenarioMemberInput['role'],
        session?: ClientSession,
    ): Promise<StoredScenarioMembership | null> {
        const validatedRole =
            assignableScenarioRoleSchema.parse(role);

        return ScenarioMembershipModel.findOneAndUpdate(
            {
                userId,
                scenarioId,
                role: {
                    $in: [
                        ScenarioRole.EDITOR,
                        ScenarioRole.VIEWER,
                    ],
                },
            },
            {
                $set: { role: validatedRole },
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
     * Deletes a non-owner membership.
     * Returns true if a membership was deleted.
     */
    async deleteByUserAndScenario(
        userId: string,
        scenarioId: string,
        session?: ClientSession,
    ): Promise<boolean> {
        const result = await ScenarioMembershipModel.deleteOne(
            {
                userId,
                scenarioId,
                role: {
                    $in: [
                        ScenarioRole.EDITOR,
                        ScenarioRole.VIEWER,
                    ],
                },
            },
            { session },
        ).exec();

        return result.deletedCount === 1;
    },

    /**
     * Deletes all memberships belonging to a scenario,
     * including its owner.
     * Returns the number of deleted memberships.
     */
    async deleteByScenarioId(
        scenarioId: string,
        session?: ClientSession,
    ): Promise<number> {
        const result = await ScenarioMembershipModel.deleteMany(
            { scenarioId },
            { session },
        ).exec();

        return result.deletedCount;
    },

    /**
     * Ensures that all scenario membership indexes exist.
     */
    async ensureIndexes(): Promise<void> {
        await ScenarioMembershipModel.createIndexes();
    },
};