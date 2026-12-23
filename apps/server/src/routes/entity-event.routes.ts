import { Router } from "express";

export const entityEventRouter = Router({
  mergeParams: true,
});

// שליפת כלל האירועים המתוזמנים של ישות מסוימת.
// entityEventRouter.get("/", getEntityEvents);

// החלפת רשימת האירועים המתוזמנים של הישות.
// entityEventRouter.put("/", replaceEntityEvents);