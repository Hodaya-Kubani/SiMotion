import {
    AccountStatus,
    SystemRole,
    ApiErrorCode,
    type RegisterInput,
    type RegisterResponse,
    type LoginInput,
    type LoginResponse,
    type User,
} from "@simotion/shared";

import {
    AppError,
    ForbiddenError,
} from "../common/errors/app-error.js";

import { userRepository } from
    "../dal/repositories/user.repository.js";

import {
    hashPassword,
    verifyPassword,
} from "../common/utils/password.js";

import { generateToken } from "../common/utils/jwt.js";

import {
    toRegisterResponse,
    toUserResponse,
} from "../mappers/user.mapper.js";

// Account status verification

function assertAccountApproved(
    status: AccountStatus,
): void {
    switch (status) {
        case AccountStatus.APPROVED:
            return;

        case AccountStatus.PENDING:
            throw new ForbiddenError(
                "Account pending approval",
                ApiErrorCode.ACCOUNT_PENDING,
            );

        case AccountStatus.REJECTED:
            throw new ForbiddenError(
                "Account rejected",
                ApiErrorCode.ACCOUNT_REJECTED,
            );

        default:
            throw new ForbiddenError();
    }
}

// Register

export async function register(
    input: RegisterInput,
): Promise<RegisterResponse> {
    const existingEmail =
        await userRepository.findByEmail(input.email);

    if (existingEmail) {
        throw new AppError("Email already exists", {
            statusCode: 409,
            code: ApiErrorCode.EMAIL_TAKEN,
        });
    }

    const existingUsername =
        await userRepository.findByUsername(input.username);

    if (existingUsername) {
        throw new AppError("Username already exists", {
            statusCode: 409,
            code: ApiErrorCode.USERNAME_TAKEN,
        });
    }

    const passwordHash = await hashPassword(input.password);

    const user = await userRepository.create({
        firstName: input.firstName,
        lastName: input.lastName,
        username: input.username,
        email: input.email,
        passwordHash,
        systemRole: SystemRole.USER,
        accountStatus: AccountStatus.PENDING,
    });

    return toRegisterResponse(user);
}

// Login

export async function login(
    input: LoginInput,
): Promise<{
    user: LoginResponse;
    accessToken: string;
}> {
    const user =
        await userRepository.findByIdentifierWithPassword(
            input.identifier,
        );

    if (
        !user ||
        !(await verifyPassword(
            input.password,
            user.passwordHash,
        ))
    ) {
        throw new AppError("Invalid credentials", {
            statusCode: 401,
            code: ApiErrorCode.INVALID_CREDENTIALS,
        });
    }

    assertAccountApproved(user.accountStatus);

    const updatedUser =
        await userRepository.updateLastLoginAt(
            user._id.toString(),
            new Date(),
        );

    if (!updatedUser) {
        throw new AppError("Invalid credentials", {
            statusCode: 401,
            code: ApiErrorCode.INVALID_CREDENTIALS,
        });
    }

    assertAccountApproved(updatedUser.accountStatus);

    return {
        user: toUserResponse(updatedUser),
        accessToken: generateToken(
            updatedUser._id.toString(),
        ),
    };
}

// Get authenticated user

export async function getAuthenticatedUser(
    userId: string,
): Promise<User> {
    const user = await userRepository.findById(userId);

    if (!user) {
        throw new AppError("Authentication required", {
            statusCode: 401,
            code: ApiErrorCode.UNAUTHENTICATED,
        });
    }

    assertAccountApproved(user.accountStatus);

    return toUserResponse(user);
}