import { z } from "zod";
import {
  emailSchema,
  userSchema,
} from "./user.schema.js";

// Login Request
export const loginSchema = z.strictObject({
  email: emailSchema,
  password: z.string().min(1),
});

export type LoginInput = z.infer<typeof loginSchema>;

// Login Response
export const loginResponseSchema = z.object({
  user: userSchema,
});

export type LoginResponse =
  z.infer<typeof loginResponseSchema>;