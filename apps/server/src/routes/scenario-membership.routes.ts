import { Router } from "express";

export const scenarioMembershipRouter = Router({
  mergeParams: true,
});

// שליפת המשתמשים המשויכים לתרחיש ותפקידיהם.
// scenarioMembershipRouter.get("/", getScenarioMembers);

// הוספת משתמש לתרחיש והקצאת תפקיד.
// scenarioMembershipRouter.post("/", addScenarioMember);

// עדכון התפקיד של משתמש בתרחיש.
// scenarioMembershipRouter.patch("/:userId", updateScenarioMember);

// הסרת שיוך המשתמש לתרחיש.
// scenarioMembershipRouter.delete("/:userId", removeScenarioMember);