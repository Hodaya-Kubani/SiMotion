import { Router } from "express";

import { entityEventRouter } from "./entity-event.routes.js";

export const entityRouter = Router({
  mergeParams: true,
});

// שליפת כלל הישויות המשויכות לתרחיש.
// entityRouter.get("/", getEntities);

// יצירת ישות חדשה בתרחיש.
// entityRouter.post("/", createEntity);

// שליפת פרטי ישות לפי מזהה.
// entityRouter.get("/:entityId", getEntityById);

// עדכון חלקי של ישות קיימת.
// entityRouter.patch("/:entityId", updateEntity);

// מחיקת ישות וכל האירועים המשויכים אליה.
// entityRouter.delete("/:entityId", deleteEntity);

// שכפול ישות קיימת.
// entityRouter.post("/:entityId/duplicate", duplicateEntity);

// ניתוב פעולות הקשורות לאירועים של ישות מסוימת.
entityRouter.use(
  "/:entityId/events",
  entityEventRouter
);