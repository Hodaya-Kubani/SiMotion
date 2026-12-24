import {
    AccountStatus,
    ApiErrorCode,
    SystemRole,
    type GetAdminUsersQuery,
    type User,
} from "@simotion/shared";

import {
    AppError,
    ForbiddenError,
    NotFoundError,
} from "../common/errors/app-error.js";

import { userRepository } from
    "../dal/repositories/user.repository.js";

import { toUserResponse } from
    "../mappers/user.mapper.js";

// Get users

export async function getUsers(
    query: GetAdminUsersQuery,
): Promise<User[]> {
    const users = await userRepository.findAll(query);

    return users.map(toUserResponse);
}

// Change account status

async function changeAccountStatus(
    userId: string,
    currentStatus: AccountStatus,
    newStatus: AccountStatus,
): Promise<User> {
    const user = await userRepository.findById(userId);

    if (!user) {
        throw new NotFoundError(
            "User not found",
            ApiErrorCode.USER_NOT_FOUND,
        );
    }

    if (user.systemRole !== SystemRole.USER) {
        throw new ForbiddenError(
            "Cannot change an administrator's status",
        );
    }

    if (user.accountStatus !== currentStatus) {
        throw new AppError(
            "Invalid account status for this action",
            {
                statusCode: 400,
                code: ApiErrorCode.BAD_REQUEST,
            },
        );
    }

    const updatedUser =
        await userRepository.updateAccountStatus(
            userId,
            newStatus,
        );

    if (!updatedUser) {
        throw new NotFoundError(
            "User not found",
            ApiErrorCode.USER_NOT_FOUND,
        );
    }

    return toUserResponse(updatedUser);
}

// Approve user

export function approveUser(
    userId: string,
): Promise<User> {
    return changeAccountStatus(
        userId,
        AccountStatus.PENDING,
        AccountStatus.APPROVED,
    );
}

// Reject user

export function rejectUser(
    userId: string,
): Promise<User> {
    return changeAccountStatus(
        userId,
        AccountStatus.PENDING,
        AccountStatus.REJECTED,
    );
}

// Block user

export function blockUser(
    userId: string,
): Promise<User> {
    return changeAccountStatus(
        userId,
        AccountStatus.APPROVED,
        AccountStatus.REJECTED,
    );
}

// Unblock user

export function unblockUser(
    userId: string,
): Promise<User> {
    return changeAccountStatus(
        userId,
        AccountStatus.REJECTED,
        AccountStatus.APPROVED,
    );
}