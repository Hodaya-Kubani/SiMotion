import { z } from "zod";

import {
  MIN_DURATION_MS,
  MAX_DURATION_MS,
} from "../constants/simulation.constants.js";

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

// Public Scenario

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

// Create Scenario

export const createScenarioSchema = z.strictObject({
  name: scenarioNameSchema,
  description: scenarioDescriptionSchema.default(""),
  durationMs: durationSchema,
});

export type CreateScenarioInput =
  z.infer<typeof createScenarioSchema>;

// Update Scenario

export const updateScenarioSchema = z.strictObject({
  name: scenarioNameSchema.optional(),
  description: scenarioDescriptionSchema.optional(),
  durationMs: durationSchema.optional(),
});

export type UpdateScenarioInput =
  z.infer<typeof updateScenarioSchema>;