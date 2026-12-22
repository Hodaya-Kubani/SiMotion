import { Router } from "express";

import { authRouter } from "./auth.routes.js";
import { userRouter } from "./user.routes.js";
import { scenarioRouter } from "./scenario.routes.js";
import { simulationRunRouter } from "./simulation-run.routes.js";

export const apiRouter = Router();

apiRouter.get("/health", (_req, res) => {
  res.status(200).json({
    success: true,
    timestamp: new Date().toISOString(),
    data: {
      status: "ok",
      service: "simotion-server",
    },
  });
});

// נתיבי הרשמה, התחברות והתנתקות
apiRouter.use("/auth", authRouter);

// נתיבי ניהול משתמשים עבור מנהל המערכת
apiRouter.use("/admin/users", userRouter);

// נתיבי ניהול תרחישים ותתי-המשאבים שלהם
apiRouter.use("/scenarios", scenarioRouter);

// נתיבי ניהול הרצות לפי מזהה הרצה
apiRouter.use("/runs", simulationRunRouter);