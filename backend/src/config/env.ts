import { z } from 'zod';

const EnvSchema = z.object({
  PORT: z.coerce.number().default(3000),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  DATABASE_URL: z.string().optional(),
  REDIS_URL: z.string().optional(),
  EU_REGION: z.string().default('EU-FR'),
  LTI_TOOL_ISSUER: z.string(),
  LTI_TOOL_CLIENT_ID: z.string(),
  LTI_PLATFORM_ISSUER: z.string().optional(),
  LTI_PLATFORM_AUTH_TOKEN_URL: z.string().optional(),
  LTI_PLATFORM_JWKS_URL: z.string().optional(),
  LTI_REDIRECT_URI: z.string(),
  LTI_LOGIN_INIT_URL: z.string(),
  KEY_ROTATION_DAYS: z.coerce.number().default(7),
  SESSION_SECRET: z.string().optional(),
  LTI_DEV_SKIP_JWT_VERIFY: z.coerce.boolean().optional().default(false),
});

export const env = EnvSchema.parse(process.env);
