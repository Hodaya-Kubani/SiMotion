// בדיקות הרשאה: מי יכול לערוך ומי יכול למחוק תרחיש
import { ScenarioRole, SystemRole } from '@simotion/shared';

// עריכה מותרת רק למנהל מערכת או לבעלים של התרחיש
export function canEditScenario(
  systemRole: SystemRole,
  scenarioRole?: ScenarioRole,
): boolean {
  return (
    systemRole === SystemRole.ADMIN ||
    scenarioRole === ScenarioRole.OWNER
  );
}

// מחיקה מותרת רק למנהל מערכת או לבעלים של התרחיש
export function canDeleteScenario(
  systemRole: SystemRole,
  scenarioRole?: ScenarioRole,
): boolean {
  return (
    systemRole === SystemRole.ADMIN ||
    scenarioRole === ScenarioRole.OWNER
  );
}