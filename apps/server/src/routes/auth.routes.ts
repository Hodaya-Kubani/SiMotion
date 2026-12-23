import { Router } from "express";
import { register, login,logout, getMe, } from "../controllers/auth.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

export const authRouter = Router();

// הגשת בקשה לפתיחת חשבון.
// החשבון ימתין לאישור מנהל המערכת.
// Registration
authRouter.post("/register", register);

// התחברות למערכת עבור משתמש מאושר שאינו חסום.
authRouter.post("/login", login);

// התנתקות מהמערכת.
authRouter.post("/logout", logout);

// שליפת פרטי המשתמש המחובר כעת.
authRouter.get("/me", requireAuth, getMe);
