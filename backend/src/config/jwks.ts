import { generateKeyPair, exportJWK, JWK, KeyLike } from 'jose';

let currentPrivateKey: KeyLike | null = null;
let currentPublicJwk: JWK | null = null;
let currentKid: string | null = null;

async function ensureKeys() {
  if (currentPrivateKey && currentPublicJwk && currentKid) return;
  const { privateKey, publicKey } = await generateKeyPair('RS256', { modulusLength: 2048 });
  const jwk = await exportJWK(publicKey);
  const kid = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  jwk.kid = kid;
  jwk.alg = 'RS256';
  jwk.use = 'sig';
  currentPrivateKey = privateKey;
  currentPublicJwk = jwk;
  currentKid = kid;
}

export async function getToolPrivateKey() {
  await ensureKeys();
  return currentPrivateKey!;
}

export async function getToolJwks() {
  await ensureKeys();
  return { keys: [currentPublicJwk!] };
}

export async function getCurrentKid() {
  await ensureKeys();
  return currentKid!;
}
