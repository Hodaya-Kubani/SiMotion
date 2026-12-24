import type { Request, Response } from "express";

import {
    adminUserParamsSchema,
    getAdminUsersQuerySchema,
    type ApiResponse,
    type User,
} from "@simotion/shared";

import * as userService from
    "../services/user.service.js";

// Get users
export async function getUsers(
    req: Request,
    res: Response,
): Promise<void> {
    const query =
        getAdminUsersQuerySchema.parse(req.query);

    const users = await userService.getUsers(query);

    const response: ApiResponse<User[]> = {
        success: true,
        data: users,
        timestamp: new Date().toISOString(),
    };

    res.status(200).json(response);
}

// Handle account status update

async function handleStatusUpdate(
    req: Request,
    res: Response,
    action: (userId: string) => Promise<User>,
): Promise<void> {
    const { userId } =
        adminUserParamsSchema.parse(req.params);

    const user = await action(userId);

    const response: ApiResponse<User> = {
        success: true,
        data: user,
        timestamp: new Date().toISOString(),
    };

    res.status(200).json(response);
}

// Approve

export async function approveUser(
    req: Request,
    res: Response,
): Promise<void> {
    await handleStatusUpdate(
        req,
        res,
        userService.approveUser,
    );
}

// Reject

export async function rejectUser(
    req: Request,
    res: Response,
): Promise<void> {
    await handleStatusUpdate(
        req,
        res,
        userService.rejectUser,
    );
}

// Block

export async function blockUser(
    req: Request,
    res: Response,
): Promise<void> {
    await handleStatusUpdate(
        req,
        res,
        userService.blockUser,
    );
}

// Unblock

export async function unblockUser(
    req: Request,
    res: Response,
): Promise<void> {
    await handleStatusUpdate(
        req,
        res,
        userService.unblockUser,
    );
}