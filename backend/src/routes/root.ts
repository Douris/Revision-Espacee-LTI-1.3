import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';

export function registerRootRoutes(app: FastifyInstance) {
  app.get('/', async (_req: FastifyRequest, reply: FastifyReply) => {
    return reply.send({
      name: 'saas-revision-espacee-api',
      status: 'ok',
      endpoints: {
        health: '/healthz',
        jwks: '/.well-known/jwks.json',
        lti_login_init: '/lti/login-init',
        lti_launch: '/lti/launch'
      }
    });
  });
}
