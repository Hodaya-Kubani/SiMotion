import { Router } from "express";

import {
    getUsers,
    approveUser,
    rejectUser,
    blockUser,
    unblockUser,
} from "../controllers/user.controller.js";

import { requireAuth } from
    "../middleware/auth.middleware.js";

import { requireAdmin } from
    "../middleware/admin.middleware.js";

export const userRouter = Router();

userRouter.use(requireAuth, requireAdmin);

userRouter.get("/", getUsers);

userRouter.patch("/:userId/approve", approveUser);

userRouter.patch("/:userId/reject", rejectUser);

userRouter.patch("/:userId/block", blockUser);

userRouter.patch("/:userId/unblock", unblockUser);