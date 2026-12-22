import { z } from "zod";

import { SystemRole } from "../enums/system-role.enum.js";
import { AccountStatus } from "../enums/account-status.enum.js";

export const systemRoleSchema = z.enum(SystemRole);

export const accountStatusSchema = z.enum(AccountStatus);

export const firstNameSchema = z.string().trim().min(1).max(50);

export const lastNameSchema = z.string().trim().min(1).max(50);

export const emailSchema = z.string().trim().toLowerCase().pipe(z.email());

export const usernameSchema = z.string().trim().min(3).max(30).regex(
    /^[a-zA-Z0-9._-]+$/,
    'Invalid username',
  ).toLowerCase();

export const userSchema = z.object({
  id: z.string(),
  username: usernameSchema,
  firstName: firstNameSchema,
  lastName: lastNameSchema,
  email: emailSchema,
  systemRole: systemRoleSchema,
  accountStatus: accountStatusSchema,
  lastLoginAt: z.iso.datetime().nullable(),
});

export type User = z.infer<typeof userSchema>;