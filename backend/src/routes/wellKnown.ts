import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { getToolJwks } from '../config/jwks';

export function registerWellKnownRoutes(app: FastifyInstance) {
  app.get('/.well-known/jwks.json', async (_req: FastifyRequest, reply: FastifyReply) => {
    const jwks = await getToolJwks();
    return reply.send(jwks);
  });
}
