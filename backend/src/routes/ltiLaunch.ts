import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { verifyLtiIdToken } from '../lti/jwt';

export function registerLtiLaunchRoutes(app: FastifyInstance) {
  app.post('/lti/launch', async (req: FastifyRequest, reply: FastifyReply) => {
    const contentType = (req.headers['content-type'] || '').toString();
    if (!contentType.includes('application/x-www-form-urlencoded')) {
      return reply.code(400).send({ error: 'invalid_content_type' });
    }

    const body = (req as any).body || {};
    const id_token = body.id_token;
    const state = body.state;

    if (!id_token || !state) return reply.code(400).send({ error: 'missing_params' });

    // Optional: check state/nonce from decorators if present
    try {
      const { payload } = await verifyLtiIdToken(id_token);

      // Minimal claims extraction (RGPD minimization)
      const sub = payload.sub;
      const name = (payload['name'] as string) || '';
      const email = (payload['email'] as string) || '';
      const roles = payload['https://purl.imsglobal.org/spec/lti/claim/roles'] as string[] | undefined;
      const context = payload['https://purl.imsglobal.org/spec/lti/claim/context'] as any;

      // TODO: upsert org/user/course in DB; create short session

      // For now, return minimal HTML response
      const html = `<!doctype html>
<html><head><meta charset="utf-8"><title>LTI Launch</title></head>
<body>
  <h1>LTI launch OK</h1>
  <p>User: ${name || sub}</p>
  <p>Email: ${email}</p>
  <p>Roles: ${(roles||[]).join(', ')}</p>
  <p>Course: ${context?.label || context?.title || ''}</p>
</body></html>`;
      reply.type('text/html').send(html);
    } catch (e: any) {
      req.log.error({ err: e }, 'LTI id_token verification failed');
      return reply.code(401).send({ error: 'invalid_token' });
    }
  });
}
