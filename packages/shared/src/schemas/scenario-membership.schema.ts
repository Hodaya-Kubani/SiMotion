import { z } from "zod";

import { ScenarioRole } from "../enums/scenario-role.enum.js";

import {
  firstNameSchema,
  lastNameSchema,
  emailSchema,
} from "./user.schema.js";

// Roles

export const scenarioRoleSchema = z.enum(ScenarioRole);

export const assignableScenarioRoleSchema = z.enum([
  ScenarioRole.EDITOR,
  ScenarioRole.VIEWER,
]);

// Membership

export const scenarioMembershipSchema = z.object({
  id: z.string(),
  userId: z.string(),
  scenarioId: z.string(),
  role: scenarioRoleSchema,
});

export type ScenarioMembership = z.infer<
  typeof scenarioMembershipSchema
>;

// Add member

export const addScenarioMemberSchema = z.strictObject({
  email: emailSchema,
  role: assignableScenarioRoleSchema,
});

export type AddScenarioMemberInput = z.infer<
  typeof addScenarioMemberSchema
>;

// Update member

export const updateScenarioMemberSchema = z.strictObject({
  role: assignableScenarioRoleSchema,
});

export type UpdateScenarioMemberInput = z.infer<
  typeof updateScenarioMemberSchema
>;

// Member response

export const scenarioMemberSchema = z.object({
  userId: z.string(),
  firstName: firstNameSchema,
  lastName: lastNameSchema,
  email: emailSchema,
  role: scenarioRoleSchema,
});

export type ScenarioMember = z.infer<
  typeof scenarioMemberSchema
>;