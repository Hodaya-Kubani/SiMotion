import { Router } from "express";

import {
  getScenarios,
  createScenario,
  getScenarioById,
  updateScenario,
} from "../controllers/scenario.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

import { scenarioMembershipRouter } from "./scenario-membership.routes.js";

import { entityRouter } from "./entity.routes.js";

export const scenarioRouter = Router();

scenarioRouter.use(requireAuth);

// שליפת כל התרחישים שהמשתמש מורשה לגשת אליהם.
scenarioRouter.get("/", getScenarios);

// יצירת תרחיש חדש ושיוך המשתמש היוצר כבעלים.
scenarioRouter.post("/", createScenario);

// ייבוא תרחיש מקובץ.
// scenarioRouter.post("/import", importScenario);

// שליפת פרטי תרחיש לפי מזהה.
scenarioRouter.get("/:scenarioId", getScenarioById);

// עדכון פרטי תרחיש קיים.
scenarioRouter.put("/:scenarioId", updateScenario);

// מחיקת תרחיש וכל המידע התלוי בו
// בהתאם למדיניות המחיקה.
// scenarioRouter.delete("/:scenarioId", deleteScenario);

// שכפול תרחיש קיים.
// scenarioRouter.post("/:scenarioId/duplicate", duplicateScenario);

// ייצוא תרחיש לקובץ.
// scenarioRouter.get("/:scenarioId/export", exportScenario);

// שליפת כלל האירועים המתוזמנים בתרחיש.
// scenarioRouter.get("/:scenarioId/events", getScenarioEvents);

// שליפת היסטוריית ההרצות של התרחיש.
// scenarioRouter.get("/:scenarioId/runs", getScenarioRuns);

// יצירת הרצה חדשה עבור התרחיש.
// scenarioRouter.post("/:scenarioId/runs", createSimulationRun);

// ניתוב פעולות הקשורות למשתמשים המשויכים לתרחיש.
scenarioRouter.use(
  "/:scenarioId/members",
  scenarioMembershipRouter
);

// ניתוב פעולות הקשורות לישויות בתרחיש.
scenarioRouter.use(
  "/:scenarioId/entities",
  entityRouter
);
