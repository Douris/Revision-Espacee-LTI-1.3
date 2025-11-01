"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.env = void 0;
const zod_1 = require("zod");
const EnvSchema = zod_1.z.object({
    PORT: zod_1.z.coerce.number().default(3000),
    NODE_ENV: zod_1.z.enum(['development', 'test', 'production']).default('development'),
    DATABASE_URL: zod_1.z.string().optional(),
    REDIS_URL: zod_1.z.string().optional(),
    EU_REGION: zod_1.z.string().default('EU-FR'),
    LTI_TOOL_ISSUER: zod_1.z.string(),
    LTI_TOOL_CLIENT_ID: zod_1.z.string(),
    LTI_PLATFORM_ISSUER: zod_1.z.string().optional(),
    LTI_PLATFORM_AUTH_TOKEN_URL: zod_1.z.string().optional(),
    LTI_PLATFORM_JWKS_URL: zod_1.z.string().optional(),
    LTI_REDIRECT_URI: zod_1.z.string(),
    LTI_LOGIN_INIT_URL: zod_1.z.string(),
    KEY_ROTATION_DAYS: zod_1.z.coerce.number().default(7),
    SESSION_SECRET: zod_1.z.string().optional(),
    LTI_DEV_SKIP_JWT_VERIFY: zod_1.z.coerce.boolean().optional().default(false),
});
exports.env = EnvSchema.parse(process.env);
