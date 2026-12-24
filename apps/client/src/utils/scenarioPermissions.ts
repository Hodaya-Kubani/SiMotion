// בדיקות הרשאה: מי יכול לערוך ומי יכול למחוק תרחיש
import { ScenarioRole, SystemRole } from '@simotion/shared';

// עריכה מותרת למנהל מערכת, לבעלים של התרחיש ולעורך שלו
export function canEditScenario(
  systemRole: SystemRole,
  scenarioRole?: ScenarioRole | null,
): boolean {
  return (
    systemRole === SystemRole.ADMIN ||
    scenarioRole === ScenarioRole.OWNER ||
    scenarioRole === ScenarioRole.EDITOR
  );
}

// מחיקה מותרת רק למנהל מערכת או לבעלים של התרחיש
export function canDeleteScenario(
  systemRole: SystemRole,
  scenarioRole?: ScenarioRole | null,
): boolean {
  return (
    systemRole === SystemRole.ADMIN ||
    scenarioRole === ScenarioRole.OWNER
  );
}