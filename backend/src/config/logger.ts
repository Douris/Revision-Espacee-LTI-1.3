import pino from 'pino';
import { env } from './env';

export const logger = pino({
  level: env.NODE_ENV === 'production' ? 'info' : 'debug',
  base: { service: 'saas-revision-espacee-api', region: env.EU_REGION },
  redact: {
    paths: ['req.headers.authorization', 'res.headers.set-cookie', 'password', 'token'],
    remove: true,
  },
});
