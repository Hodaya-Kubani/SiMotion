import { z } from "zod";

import { accountStatusSchema } from "./user.schema.js";

// User list filters

export const getAdminUsersQuerySchema = z.strictObject({
    search: z.string().trim().min(1).optional(),
    accountStatus: accountStatusSchema.optional(),
});

export type GetAdminUsersQuery = z.infer<
    typeof getAdminUsersQuerySchema
>;

// User route parameters

export const adminUserParamsSchema = z.strictObject({
    userId: z.string().regex(/^[a-fA-F0-9]{24}$/, {
        message: "Invalid user ID",
    }),
});

export type AdminUserParams = z.infer<
    typeof adminUserParamsSchema
>;