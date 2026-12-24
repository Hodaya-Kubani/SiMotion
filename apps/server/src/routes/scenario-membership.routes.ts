import { Router } from "express";

import {
    getScenarioMembers,
    addScenarioMember,
    updateScenarioMember,
    removeScenarioMember,
} from "../controllers/scenario-membership.controller.js";

export const scenarioMembershipRouter = Router({
    mergeParams: true,
});

scenarioMembershipRouter.get("/", getScenarioMembers);

scenarioMembershipRouter.post("/", addScenarioMember);

scenarioMembershipRouter.patch(
    "/:userId",
    updateScenarioMember,
);

scenarioMembershipRouter.delete(
    "/:userId",
    removeScenarioMember,
);