import dotenv from 'dotenv';
// Load .env.local first if present, then default .env
dotenv.config({ path: '.env.local' });
dotenv.config();
import Fastify from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import formbody from '@fastify/formbody';
import { env } from './config/env';
import { registerHealthRoutes } from './routes/health';
import { registerWellKnownRoutes } from './routes/wellKnown';
import { registerLtiLoginRoutes } from './routes/ltiLogin';
import { registerLtiLaunchRoutes } from './routes/ltiLaunch';
import { registerRootRoutes } from './routes/root';

async function buildServer() {
  const app = Fastify({ logger: true });
  await app.register(cors, { origin: true });
  await app.register(helmet, { global: true });
  await app.register(formbody);

  // Routes
  registerRootRoutes(app);
  registerHealthRoutes(app);
  registerWellKnownRoutes(app);
  registerLtiLoginRoutes(app);
  registerLtiLaunchRoutes(app);

  return app;
}

async function start() {
  const app = await buildServer();
  const port = env.PORT;
  const host = '0.0.0.0';
  try {
    await app.listen({ port, host });
    app.log.info({ port }, 'API listening on port');
  } catch (err) {
    app.log.error(err, 'Failed to start API');
    process.exit(1);
  }
}

start();
