"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.verifyLtiIdToken = verifyLtiIdToken;
const jose_1 = require("jose");
const env_1 = require("../config/env");
async function verifyLtiIdToken(idToken) {
    if (env_1.env.LTI_DEV_SKIP_JWT_VERIFY) {
        // In dev mock mode, decode without verifying signature (NOT for production)
        const parts = idToken.split('.');
        const json = Buffer.from(parts[1], 'base64').toString('utf8');
        const payload = JSON.parse(json);
        return { payload, protectedHeader: { alg: 'none' } };
    }
    if (!env_1.env.LTI_PLATFORM_JWKS_URL) {
        throw new Error('LTI_PLATFORM_JWKS_URL not configured');
    }
    const JWKS = (0, jose_1.createRemoteJWKSet)(new URL(env_1.env.LTI_PLATFORM_JWKS_URL));
    const { payload, protectedHeader } = await (0, jose_1.jwtVerify)(idToken, JWKS, {
        issuer: env_1.env.LTI_PLATFORM_ISSUER,
        audience: env_1.env.LTI_TOOL_CLIENT_ID,
    });
    return { payload, protectedHeader };
}
