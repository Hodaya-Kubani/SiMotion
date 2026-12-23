import { Router } from "express";

export const userRouter = Router();

// כל הנתיבים בקובץ מיועדים למנהל המערכת.

// שליפת רשימת המשתמשים במערכת.
// כולל אפשרות עתידית לסינון לפי סטטוס חשבון.
// userRouter.get("/", getUsers);

// אישור בקשת פתיחת חשבון.
// userRouter.patch("/:userId/approve", approveUser);

// דחיית בקשת פתיחת חשבון.
// userRouter.patch("/:userId/reject", rejectUser);

// חסימת משתמש מגישה למערכת.
// userRouter.patch("/:userId/block", blockUser);

// ביטול חסימת משתמש.
// userRouter.patch("/:userId/unblock", unblockUser);