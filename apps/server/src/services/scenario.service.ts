import { Types } from "mongoose";

import {
    ScenarioRole,
    SystemRole,
    type CreateScenarioData,
    type GetScenariosQuery,
    type ScenarioResponse,
    type UpdateScenarioInput,
} from "@simotion/shared";

import {
    ForbiddenError,
    NotFoundError,
} from "../common/errors/app-error.js";

import { scenarioRepository } from "../dal/repositories/scenario.repository.js";
import { scenarioMembershipRepository } from "../dal/repositories/scenario-membership.repository.js";
import { runInTransaction } from "../dal/transaction.manager.js";
import { toScenarioResponse } from "../mappers/scenario.mapper.js";

export async function createScenario(
    userId: string,
    input: CreateScenarioData,
): Promise<ScenarioResponse> {
    return runInTransaction(async (session) => {
        const createdBy = new Types.ObjectId(userId);

        const scenario = await scenarioRepository.create(
            {
                ...input,
                createdBy,
            },
            session,
        );

        await scenarioMembershipRepository.create(
            {
                userId: createdBy,
                scenarioId: scenario._id,
                role: ScenarioRole.OWNER,
            },
            session,
        );

        return toScenarioResponse(scenario, ScenarioRole.OWNER);
    });
}

export async function getScenarios(
    userId: string,
    systemRole: SystemRole,
    query: GetScenariosQuery,
): Promise<ScenarioResponse[]> {
    const memberships =
        await scenarioMembershipRepository.findByUserId(userId);

    const isAdmin = systemRole === SystemRole.ADMIN;

    if (!isAdmin && memberships.length === 0) {
        return [];
    }

    const rolesByScenario = new Map(
        memberships.map((membership) => [
            membership.scenarioId.toString(),
            membership.role,
        ] as const),
    );

    const scenarios = await scenarioRepository.findAll({
        ...(isAdmin ? {} : { scenarioIds: [...rolesByScenario.keys()] }),
        ...(query.search !== undefined ? { search: query.search } : {}),
        sort: {
            field: query.sort,
            direction: query.order === "asc" ? 1 : -1,
        },
    });

    return scenarios.flatMap((scenario) => {
        const role = rolesByScenario.get(scenario._id.toString());

        if (!isAdmin && role === undefined) {
            return [];
        }

        return [toScenarioResponse(scenario, role ?? null)];
    });
}

export async function getScenarioById(
    userId: string,
    systemRole: SystemRole,
    scenarioId: string,
): Promise<ScenarioResponse> {
    const scenario = await scenarioRepository.findById(scenarioId);

    if (!scenario) {
        throw new NotFoundError("Scenario not found");
    }

    const membership =
        await scenarioMembershipRepository.findByUserAndScenario(
            userId,
            scenarioId,
        );

    if (!membership && systemRole !== SystemRole.ADMIN) {
        throw new ForbiddenError("Scenario access denied");
    }

    return toScenarioResponse(scenario, membership?.role ?? null);
}


export async function requireScenarioEditAccess(
    userId: string,
    systemRole: SystemRole,
    scenarioId: string,
): Promise<ScenarioResponse> {
    const scenario = await getScenarioById(
        userId,
        systemRole,
        scenarioId,
    );

    if (
        scenario.myRole !== ScenarioRole.OWNER &&
        scenario.myRole !== ScenarioRole.EDITOR
    ) {
        throw new ForbiddenError(
            "Scenario edit access denied",
        );
    }

    return scenario;
}

export async function updateScenario(
    userId: string,
    systemRole: SystemRole,
    scenarioId: string,
    input: UpdateScenarioInput,
): Promise<ScenarioResponse> {
    const scenario = await requireScenarioEditAccess(userId, systemRole, scenarioId);

    // Before enabling entity events and simulation runs, also enforce
    // the event time range and active-run editing rules here.

    const updatedScenario = await scenarioRepository.updateById(
        scenarioId,
        input,
    );

    if (!updatedScenario) {
        throw new NotFoundError("Scenario not found");
    }

    return toScenarioResponse(updatedScenario, scenario.myRole);
}
