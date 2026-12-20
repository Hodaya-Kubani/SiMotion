import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { z } from "zod";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// טוען קובץ .env שנמצא בתיקיית apps/server (אם קיים) לפני בדיקת הערכים
dotenv.config({ path: path.resolve(__dirname, "../../.env") });

// מגדיר איזה משתני סביבה מותרים, מה הסוג שלהם ומה ערך ברירת המחדל אם לא צוין
const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  MONGODB_URI: z.string().min(1, "MONGODB_URI is required"),
  JWT_SECRET: z.string().min(1, "JWT_SECRET is required"),
  JWT_EXPIRES_IN: z.string().min(1).default("8h"),
  CLIENT_URL: z.string().url("CLIENT_URL must be a valid URL").default("http://localhost:5173"),
  LOG_LEVEL: z.enum(["debug", "info", "warn", "error", "fatal"]).default("info")
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("Invalid environment configuration:", parsed.error.flatten().fieldErrors);
  process.exit(1);
}

// מייצא את ההגדרות המאומתות לשימוש בשאר קובצי השרת
export const env = parsed.data;
export type AppEnv = typeof env;