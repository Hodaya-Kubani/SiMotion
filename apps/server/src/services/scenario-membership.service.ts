import mongoose, { Types } from "mongoose";

import {
    AccountStatus,
    ApiErrorCode,
    ScenarioRole,
    SystemRole,
    type AddScenarioMemberInput,
    type UpdateScenarioMemberInput,
    type ScenarioMember,
} from "@simotion/shared";

import {
    ForbiddenError,
    NotFoundError,
    ValidationError,
} from "../common/errors/app-error.js";
import { userRepository } from "../dal/repositories/user.repository.js";
import { scenarioMembershipRepository } from "../dal/repositories/scenario-membership.repository.js";
import { toScenarioMember } from "../mappers/scenario-membership.mapper.js";
import { getScenarioById } from "./scenario.service.js";

async function requireScenarioOwner(
    currentUserId: string,
    systemRole: SystemRole,
    scenarioId: string,
): Promise<void> {
    const scenario = await getScenarioById(currentUserId, systemRole, scenarioId);

    if (systemRole !== SystemRole.ADMIN && scenario.myRole !== ScenarioRole.OWNER) {
        throw new ForbiddenError("Only the scenario owner or an administrator can manage members");
    }
}

async function requireEditableMember(userId: string, scenarioId: string) {
    const membership = await scenarioMembershipRepository.findByUserAndScenario(
        userId, scenarioId,
    );

    if (!membership) {
        throw new NotFoundError("Scenario member not found");
    }

    if (membership.role === ScenarioRole.OWNER) {
        throw new ForbiddenError("Cannot modify the scenario owner");
    }

    return membership;
}

export async function getScenarioMembers(
    currentUserId: string,
    systemRole: SystemRole,
    scenarioId: string,
): Promise<ScenarioMember[]> {
    await getScenarioById(currentUserId, systemRole, scenarioId);

    const memberships =
        await scenarioMembershipRepository.findByScenarioId(scenarioId);

    const members = await Promise.all(
        memberships.map(async (membership) => {
            const user = await userRepository.findById(
                membership.userId.toString(),
            );

            if (!user) {
                return null;
            }

            return toScenarioMember(user, membership.role);
        }),
    );

    return members.filter((member): member is ScenarioMember => member !== null);
}

export async function addScenarioMember(
    currentUserId: string,
    systemRole: SystemRole,
    scenarioId: string,
    input: AddScenarioMemberInput,
): Promise<ScenarioMember> {
    await requireScenarioOwner(currentUserId, systemRole, scenarioId);

    const user = await userRepository.findByEmail(input.email);

    if (!user) {
        throw new NotFoundError("User not found", ApiErrorCode.USER_NOT_FOUND);
    }

    if (user.accountStatus !== AccountStatus.APPROVED) {
        throw new ForbiddenError("User account is not approved");
    }

    const existing = await scenarioMembershipRepository.findByUserAndScenario(
        user._id.toString(), scenarioId,
    );

    if (existing) {
        throw new ValidationError("User is already a scenario member");
    }

    // The unique index also protects against concurrent duplicate requests.
    try {
        const membership = await scenarioMembershipRepository.create({
            userId: user._id,
            scenarioId: new Types.ObjectId(scenarioId),
            role: input.role,
        });

        return toScenarioMember(user, membership.role);
    } catch (error) {
        if (error instanceof mongoose.mongo.MongoServerError && error.code === 11000) {
            throw new ValidationError("User is already a scenario member");
        }
        throw error;
    }
}

export async function updateScenarioMember(
    currentUserId: string,
    systemRole: SystemRole,
    scenarioId: string,
    userId: string,
    input: UpdateScenarioMemberInput,
): Promise<ScenarioMember> {
    await requireScenarioOwner(currentUserId, systemRole, scenarioId);
    await requireEditableMember(userId, scenarioId);

    const user = await userRepository.findById(userId);

    if (!user) {
        throw new NotFoundError("User not found", ApiErrorCode.USER_NOT_FOUND);
    }

    const membership = await scenarioMembershipRepository.updateRole(
        userId, scenarioId, input.role,
    );

    if (!membership) {
        throw new NotFoundError("Scenario member not found");
    }

    return toScenarioMember(user, membership.role);
}

export async function removeScenarioMember(
    currentUserId: string,
    systemRole: SystemRole,
    scenarioId: string,
    userId: string,
): Promise<{ userId: string }> {
    await requireScenarioOwner(currentUserId, systemRole, scenarioId);
    await requireEditableMember(userId, scenarioId);

    const deleted = await scenarioMembershipRepository.deleteByUserAndScenario(
        userId, scenarioId,
    );

    if (!deleted) {
        throw new NotFoundError("Scenario member not found");
    }

    return { userId };
}
