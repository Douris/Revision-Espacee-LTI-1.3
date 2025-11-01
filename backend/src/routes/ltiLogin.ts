import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { nanoid } from 'nanoid';
import qs from 'qs';
import { env } from '../config/env';

// For MVP we keep state/nonce in-memory; replace with Redis in next step
const stateStore = new Map<string, number>();
const nonceStore = new Map<string, number>();

export function registerLtiLoginRoutes(app: FastifyInstance) {
  app.get('/lti/login-init', async (req: FastifyRequest, reply: FastifyReply) => {
    const login_hint = (req.query as any)?.login_hint || 'dev';
    const state = nanoid(16);
    const nonce = nanoid(16);
    const now = Date.now();
    stateStore.set(state, now + 5 * 60_000);
    nonceStore.set(nonce, now + 5 * 60_000);

    const authorizeUrl = new URL((env.LTI_PLATFORM_AUTH_TOKEN_URL || '').replace('token.php', 'authorize.php'));
    const params = {
      response_type: 'id_token',
      response_mode: 'form_post',
      client_id: env.LTI_TOOL_CLIENT_ID,
      scope: 'openid',
      redirect_uri: env.LTI_REDIRECT_URI,
      login_hint,
      nonce,
      state,
      prompt: 'none',
      iss: env.LTI_TOOL_ISSUER,
      target_link_uri: env.LTI_REDIRECT_URI,
    } as Record<string, string>;

    authorizeUrl.search = qs.stringify(params);
    return reply.redirect(authorizeUrl.toString());
  });

  app.decorate('ltiStateStore', stateStore);
  app.decorate('ltiNonceStore', nonceStore);
}
