"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getToolPrivateKey = getToolPrivateKey;
exports.getToolJwks = getToolJwks;
exports.getCurrentKid = getCurrentKid;
const jose_1 = require("jose");
let currentPrivateKey = null;
let currentPublicJwk = null;
let currentKid = null;
async function ensureKeys() {
    if (currentPrivateKey && currentPublicJwk && currentKid)
        return;
    const { privateKey, publicKey } = await (0, jose_1.generateKeyPair)('RS256', { modulusLength: 2048 });
    const jwk = await (0, jose_1.exportJWK)(publicKey);
    const kid = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    jwk.kid = kid;
    jwk.alg = 'RS256';
    jwk.use = 'sig';
    currentPrivateKey = privateKey;
    currentPublicJwk = jwk;
    currentKid = kid;
}
async function getToolPrivateKey() {
    await ensureKeys();
    return currentPrivateKey;
}
async function getToolJwks() {
    await ensureKeys();
    return { keys: [currentPublicJwk] };
}
async function getCurrentKid() {
    await ensureKeys();
    return currentKid;
}
