import type {
    Request,
    Response,
    NextFunction,
} from "express";

import {
    ApiErrorCode,
    SystemRole,
} from "@simotion/shared";

import {
    AppError,
    ForbiddenError,
} from "../common/errors/app-error.js";

export function requireAdmin(
    req: Request,
    _res: Response,
    next: NextFunction,
): void {
    if (!req.user) {
        throw new AppError("Authentication required", {
            statusCode: 401,
            code: ApiErrorCode.UNAUTHENTICATED,
        });
    }

    if (req.user.systemRole !== SystemRole.ADMIN) {
        throw new ForbiddenError(
            "Administrator access required",
        );
    }

    next();
}