#!/usr/bin/env node
import 'dotenv/config';
import { generateKeyPair, SignJWT, exportJWK } from 'jose';
import fetch from 'node-fetch';
import { URLSearchParams } from 'url';

function arg(name: string, def?: string) {
  const v = process.argv.find(a => a.startsWith(`--${name}=`));
  if (!v) return def;
  return v.split('=')[1];
}

async function main() {
  const toolClientId = arg('client-id', process.env.LTI_TOOL_CLIENT_ID || 'tool-client-dev')!;
  const issuer = arg('issuer', process.env.LTI_PLATFORM_ISSUER || 'http://localhost:8080/moodle')!;
  const userId = arg('user-id', 'user-1')!;
  const courseId = arg('course-id', 'course-123')!;
  const name = arg('name', 'Test User')!;
  const email = arg('email', 'user@example.com')!;
  const launchUrl = arg('launch-url', process.env.LTI_REDIRECT_URI || 'http://localhost:3000/lti/launch')!;
  const state = arg('state', 'statetest')!;
  const nonce = arg('nonce', 'noncetest')!;

  // Generate a temporary platform RSA key
  const { privateKey, publicKey } = await generateKeyPair('RS256', { modulusLength: 2048 });
  const jwk = await exportJWK(publicKey);
  const kid = `plat-${Date.now().toString(36)}`;

  const now = Math.floor(Date.now() / 1000);

  const roles = ['http://purl.imsglobal.org/vocab/lis/v2/membership#Learner'];
  const payload: Record<string, any> = {
    iss: issuer,
    aud: toolClientId,
    iat: now,
    exp: now + 300,
    nbf: now - 10,
    sub: userId,
    nonce,
    'https://purl.imsglobal.org/spec/lti/claim/version': '1.3.0',
    'https://purl.imsglobal.org/spec/lti/claim/message_type': 'LtiResourceLinkRequest',
    'https://purl.imsglobal.org/spec/lti/claim/roles': roles,
    'https://purl.imsglobal.org/spec/lti/claim/resource_link': { id: 'res-1' },
    'https://purl.imsglobal.org/spec/lti/claim/context': { id: courseId, label: 'COURSE-123', title: 'Demo Course' },
    email,
    name,
    given_name: name.split(' ')[0],
    family_name: name.split(' ').slice(1).join(' '),
    locale: 'fr-FR'
  };

  const token = await new SignJWT(payload)
    .setProtectedHeader({ alg: 'RS256', kid })
    .setIssuer(issuer)
    .setAudience(toolClientId)
    .setIssuedAt()
    .setExpirationTime('5m')
    .sign(privateKey);

  // POST form-encoded to tool launch endpoint
  const form = new URLSearchParams();
  form.append('id_token', token);
  form.append('state', state);

  const res = await fetch(launchUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: form.toString(),
  });

  const text = await res.text();
  console.log('Status:', res.status);
  console.log(text);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
