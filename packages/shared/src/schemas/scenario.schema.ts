import { z } from "zod";

import {
    MIN_DURATION_MS,
    MAX_DURATION_MS,
} from "../constants/simulation.constants.js";

import {
    scenarioRoleSchema,
} from "./scenario-membership.schema.js";

// Field schemas

export const scenarioNameSchema = z.string()
    .trim()
    .min(1)
    .max(100);

export const scenarioDescriptionSchema = z.string()
    .trim()
    .max(1000);

export const durationSchema = z.number()
    .int()
    .min(MIN_DURATION_MS)
    .max(MAX_DURATION_MS);

// Base Scenario

export const scenarioSchema = z.object({
    id: z.string(),
    name: scenarioNameSchema,
    description: scenarioDescriptionSchema,
    durationMs: durationSchema,
    createdBy: z.string(),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
});

export type Scenario = z.infer<typeof scenarioSchema>;

// Scenario Response

export const scenarioResponseSchema = scenarioSchema.extend({
    myRole: scenarioRoleSchema.nullable(),
});

export type ScenarioResponse = z.infer<
    typeof scenarioResponseSchema
>;

// Create Scenario

export const createScenarioSchema = z.strictObject({
    name: scenarioNameSchema,
    description: scenarioDescriptionSchema.default(""),
    durationMs: durationSchema,
});

export type CreateScenarioInput = z.input<
    typeof createScenarioSchema
>;

export type CreateScenarioData = z.output<
    typeof createScenarioSchema
>;

// Update Scenario

export const updateScenarioSchema = z.strictObject({
    name: scenarioNameSchema.optional(),
    description: scenarioDescriptionSchema.optional(),
    durationMs: durationSchema.optional(),
}).refine(
    (data) => Object.values(data).some(
        (value) => value !== undefined
    ),
    {
        message: "At least one field must be provided",
    }
);

export type UpdateScenarioInput = z.infer<
    typeof updateScenarioSchema
>;

// Scenario list filters

export const getScenariosQuerySchema = z.strictObject({
    search: z.string().trim().min(1).optional(),
    sort: z.enum(["name", "updatedAt"]).default("updatedAt"),
    order: z.enum(["asc", "desc"]).default("desc"),
});

export type GetScenariosQuery = z.infer<
    typeof getScenariosQuerySchema
>;

// Scenario route parameters

export const scenarioParamsSchema = z.strictObject({
    scenarioId: z.string().regex(/^[a-fA-F0-9]{24}$/, {
        message: "Invalid scenario ID",
    }),
});
