import type { Request, Response } from "express";

import {
    ApiErrorCode,
    createScenarioSchema,
    getScenariosQuerySchema,
    scenarioParamsSchema,
    updateScenarioSchema,
    type ApiResponse,
    type ScenarioResponse,
} from "@simotion/shared";

import { AppError } from "../common/errors/app-error.js";
import * as scenarioService from "../services/scenario.service.js";

function getUserId(req: Request): string {
    if (!req.user) {
        throw new AppError("Authentication required", {
            statusCode: 401,
            code: ApiErrorCode.UNAUTHENTICATED,
        });
    }

    return req.user.id;
}

export async function createScenario(
    req: Request,
    res: Response,
): Promise<void> {
    const userId = getUserId(req);
    const input = createScenarioSchema.parse(req.body);

    const scenario = await scenarioService.createScenario(userId, input);

    const response: ApiResponse<ScenarioResponse> = {
        success: true,
        data: scenario,
        timestamp: new Date().toISOString(),
    };

    res.status(201).json(response);
}

export async function getScenarios(
    req: Request,
    res: Response,
): Promise<void> {
    const userId = getUserId(req);
    const query = getScenariosQuerySchema.parse(req.query);

    const scenarios = await scenarioService.getScenarios(userId, query);

    const response: ApiResponse<ScenarioResponse[]> = {
        success: true,
        data: scenarios,
        timestamp: new Date().toISOString(),
    };

    res.status(200).json(response);
}

export async function getScenarioById(
    req: Request,
    res: Response,
): Promise<void> {
    const userId = getUserId(req);
    const { scenarioId } = scenarioParamsSchema.parse(req.params);

    const scenario = await scenarioService.getScenarioById(
        userId,
        scenarioId,
    );

    const response: ApiResponse<ScenarioResponse> = {
        success: true,
        data: scenario,
        timestamp: new Date().toISOString(),
    };

    res.status(200).json(response);
}


export async function updateScenario(
    req: Request,
    res: Response,
): Promise<void> {
    const userId = getUserId(req);
    const { scenarioId } = scenarioParamsSchema.parse(req.params);
    const input = updateScenarioSchema.parse(req.body);

    const scenario = await scenarioService.updateScenario(
        userId,
        scenarioId,
        input,
    );

    const response: ApiResponse<ScenarioResponse> = {
        success: true,
        data: scenario,
        timestamp: new Date().toISOString(),
    };

    res.status(200).json(response);
}
