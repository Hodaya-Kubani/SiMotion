import {
    AccountStatus,
    type User,
    type RegisterResponse,
} from "@simotion/shared";

import type {
    StoredUser,
} from "../dal/repositories/user.repository.js";

/**
 * Maps a stored user to the public user representation.
 */
export function toUserResponse(user: StoredUser): User {
    return {
        id: user._id.toString(),
        username: user.username,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        systemRole: user.systemRole,
        accountStatus: user.accountStatus,
        lastLoginAt: user.lastLoginAt?.toISOString() ?? null,
    };
}

/**
 * Maps a newly registered user to the registration response.
 */
export function toRegisterResponse(
    user: StoredUser,
): RegisterResponse {
    if (user.accountStatus !== AccountStatus.PENDING) {
        throw new Error("Unexpected registration account status");
    }

    return {
        id: user._id.toString(),
        accountStatus: user.accountStatus,
    };
}