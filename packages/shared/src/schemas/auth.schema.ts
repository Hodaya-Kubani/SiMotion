import { z } from "zod";

import {
  firstNameSchema,
  lastNameSchema,
  emailSchema,
  userSchema,
  usernameSchema,
} from "./user.schema.js";

import { AccountStatus } from "../enums/account-status.enum.js";

// Password validation

export const passwordSchema = z.string()
  .min(8, "Password must contain at least 8 characters")
  .regex(/[a-zA-Z]/, "Password must contain a letter")
  .regex(/[0-9]/, "Password must contain a number")
  .refine(
    (password) => new TextEncoder().encode(password).length <= 72,
    "Password must not exceed 72 bytes"
  );

// Registration request

export const registerSchema = z.strictObject({
  firstName: firstNameSchema,
  lastName: lastNameSchema,
  username: usernameSchema,
  email: emailSchema,
  password: passwordSchema,
});

export type RegisterInput = z.infer<typeof registerSchema>;

// Registration response

export const registerResponseSchema = z.object({
  id: z.string(),
  accountStatus: z.literal(AccountStatus.PENDING),
});

export type RegisterResponse = z.infer<
  typeof registerResponseSchema
>;

// Login request
export const loginIdentifierSchema = z.union([
  emailSchema,
  usernameSchema,
]);

export const loginSchema = z.strictObject({
  identifier: loginIdentifierSchema,
  password: z.string().min(1).refine(
    (password) => new TextEncoder().encode(password).length <= 72,
    "Password must not exceed 72 bytes"
  ),
});

export type LoginInput = z.infer<typeof loginSchema>;

// Login response

export const loginResponseSchema = userSchema;

export type LoginResponse = z.infer<
  typeof loginResponseSchema
>;