import { z } from "zod";

import { SystemRole } from "../enums/system-role.enum.js";
import { AccountStatus } from "../enums/account-status.enum.js";

export const systemRoleSchema = z.enum(SystemRole);

export const accountStatusSchema = z.enum(AccountStatus);

export const firstNameSchema = z.string().trim().min(1).max(50);

export const lastNameSchema = z.string().trim().min(1).max(50);

export const emailSchema = z.string()
  .trim()
  .toLowerCase()
  .pipe(z.email());

export const userSchema = z.object({
  id: z.string(),
  firstName: firstNameSchema,
  lastName: lastNameSchema,
  email: emailSchema,
  systemRole: systemRoleSchema,
  accountStatus: accountStatusSchema,
  isBlocked: z.boolean(),
  lastLoginAt: z.iso.datetime().nullable(),
});

export type User = z.infer<typeof userSchema>;