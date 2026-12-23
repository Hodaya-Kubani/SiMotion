import type {
  Scenario,
  ScenarioResponse,
  ScenarioRole,
} from "@simotion/shared";

type ScenarioSource = Pick<
  Scenario,
  "name" | "description" | "durationMs"
> & {
  _id: { toString(): string };
  createdBy: { toString(): string };
  createdAt: Date;
  updatedAt: Date;
};

// המרת תרחיש למבנה התשובה של הלקוח.
export function toScenarioResponse(
  scenario: ScenarioSource,
  myRole: ScenarioRole,
): ScenarioResponse {
  return {
    id: scenario._id.toString(),
    name: scenario.name,
    description: scenario.description,
    durationMs: scenario.durationMs,
    createdBy: scenario.createdBy.toString(),
    createdAt: scenario.createdAt.toISOString(),
    updatedAt: scenario.updatedAt.toISOString(),
    myRole,
  };
}