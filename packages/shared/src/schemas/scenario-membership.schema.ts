import { z } from "zod";
import { ScenarioRole } from "../enums/scenario-role.enum.js";

export const scenarioRoleSchema = z.enum(ScenarioRole);

export const scenarioMembershipSchema = z.object({
  id: z.string(),
  userId: z.string(),
  scenarioId: z.string(),
  role: scenarioRoleSchema,
});

export type ScenarioMembership =
  z.infer<typeof scenarioMembershipSchema>;