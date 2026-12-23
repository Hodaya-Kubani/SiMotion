import { Router } from "express";

export const simulationRunRouter = Router();

// שליפת פרטי הרצה וסטטוס נוכחי.
// simulationRunRouter.get("/:runId", getSimulationRun);

// השהיית הרצה פעילה.
// simulationRunRouter.post("/:runId/pause", pauseSimulationRun);

// המשך הרצה מושהית.
// simulationRunRouter.post("/:runId/resume", resumeSimulationRun);

// עצירת הרצה.
// simulationRunRouter.post("/:runId/stop", stopSimulationRun);

// עדכון מהירות ההצגה של ההרצה.
// simulationRunRouter.patch("/:runId/speed", updatePlaybackSpeed);

// שליפת מצב הישויות בהרצה.
// simulationRunRouter.get("/:runId/entities", getRuntimeEntities);

// שליפת רשימת החריגות של ההרצה.
// simulationRunRouter.get("/:runId/anomalies", getRunAnomalies);

// שליפת סיכום הרצה שהסתיימה.
// simulationRunRouter.get("/:runId/result", getRunResult);