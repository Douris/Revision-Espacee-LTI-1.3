import { createRemoteJWKSet, jwtVerify } from 'jose';
import { env } from '../config/env';

export async function verifyLtiIdToken(idToken: string) {
  if (env.LTI_DEV_SKIP_JWT_VERIFY) {
    // In dev mock mode, decode without verifying signature (NOT for production)
    const parts = idToken.split('.');
    const json = Buffer.from(parts[1], 'base64').toString('utf8');
    const payload = JSON.parse(json);
    return { payload, protectedHeader: { alg: 'none' } } as any;
  }

  if (!env.LTI_PLATFORM_JWKS_URL) {
    throw new Error('LTI_PLATFORM_JWKS_URL not configured');
  }
  const JWKS = createRemoteJWKSet(new URL(env.LTI_PLATFORM_JWKS_URL));
  const { payload, protectedHeader } = await jwtVerify(idToken, JWKS, {
    issuer: env.LTI_PLATFORM_ISSUER,
    audience: env.LTI_TOOL_CLIENT_ID,
  });
  return { payload, protectedHeader };
}
