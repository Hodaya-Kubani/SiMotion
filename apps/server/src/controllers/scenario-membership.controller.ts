import type { Request, Response } from "express";

import {
    ApiErrorCode,
    addScenarioMemberSchema,
    updateScenarioMemberSchema,
    scenarioParamsSchema,
    adminUserParamsSchema,
    type ApiResponse,
    type ScenarioMember,
} from "@simotion/shared";

import { AppError } from "../common/errors/app-error.js";
import * as membershipService from "../services/scenario-membership.service.js";

const memberParamsSchema = scenarioParamsSchema.extend(
    adminUserParamsSchema.shape,
);

function getUserId(req: Request): string {
    if (!req.user) {
        throw new AppError("Authentication required", {
            statusCode: 401,
            code: ApiErrorCode.UNAUTHENTICATED,
        });
    }

    return req.user.id;
}

export async function getScenarioMembers(req: Request, res: Response): Promise<void> {
    const currentUserId = getUserId(req);
    const { scenarioId } = scenarioParamsSchema.parse(req.params);

    const members = await membershipService.getScenarioMembers(
        currentUserId, scenarioId,
    );

    const response: ApiResponse<ScenarioMember[]> = {
        success: true,
        data: members,
        timestamp: new Date().toISOString(),
    };

    res.status(200).json(response);
}

export async function addScenarioMember(req: Request, res: Response): Promise<void> {
    const currentUserId = getUserId(req);
    const { scenarioId } = scenarioParamsSchema.parse(req.params);
    const input = addScenarioMemberSchema.parse(req.body);

    const member = await membershipService.addScenarioMember(
        currentUserId, scenarioId, input,
    );

    const response: ApiResponse<ScenarioMember> = {
        success: true,
        data: member,
        timestamp: new Date().toISOString(),
    };

    res.status(201).json(response);
}

export async function updateScenarioMember(req: Request, res: Response): Promise<void> {
    const currentUserId = getUserId(req);
    const { scenarioId, userId } = memberParamsSchema.parse(req.params);
    const input = updateScenarioMemberSchema.parse(req.body);

    const member = await membershipService.updateScenarioMember(
        currentUserId, scenarioId, userId, input,
    );

    const response: ApiResponse<ScenarioMember> = {
        success: true,
        data: member,
        timestamp: new Date().toISOString(),
    };

    res.status(200).json(response);
}

export async function removeScenarioMember(req: Request, res: Response): Promise<void> {
    const currentUserId = getUserId(req);
    const { scenarioId, userId } = memberParamsSchema.parse(req.params);

    const result = await membershipService.removeScenarioMember(
        currentUserId, scenarioId, userId,
    );

    const response: ApiResponse<{ userId: string }> = {
        success: true,
        data: result,
        timestamp: new Date().toISOString(),
    };

    res.status(200).json(response);
}
