import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';

dotenv.config({
  path: fileURLToPath(new URL('../../.env', import.meta.url)),
});

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production'])
    .default('development'),

  PORT: z.coerce.number()
    .int()
    .min(1)
    .max(65535)
    .default(4000),

  MONGODB_URI: z.string()
    .trim()
    .min(1, 'MONGODB_URI is required')
    .regex(
      /^mongodb(?:\+srv)?:\/\/.+$/,
      'MONGODB_URI must start with mongodb:// or mongodb+srv://',
    ),

  JWT_SECRET: z.string().min(32),

  JWT_EXPIRES_IN: z.string()
    .regex(/^[1-9]\d*[smhd]$/)
    .default('8h'),

  CLIENT_URL: z.url({ protocol: /^https?$/ })
    .transform((value) => new URL(value).origin)
    .default('http://localhost:5173'),

  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error', 'fatal'])
    .default('info'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error(
    'Invalid environment configuration:',
    z.flattenError(parsed.error).fieldErrors,
  );

  process.exit(1);
}

export const env = parsed.data;