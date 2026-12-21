import { ScenarioRole, SystemRole } from '@simotion/shared';

export function canEditScenario(
  systemRole: SystemRole,
  scenarioRole?: ScenarioRole,
): boolean {
  return (
    systemRole === SystemRole.ADMIN ||
    scenarioRole === ScenarioRole.OWNER
  );
}

export function canDeleteScenario(
  systemRole: SystemRole,
  scenarioRole?: ScenarioRole,
): boolean {
  return (
    systemRole === SystemRole.ADMIN ||
    scenarioRole === ScenarioRole.OWNER
  );
}