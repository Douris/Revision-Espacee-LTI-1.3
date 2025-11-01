"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerRootRoutes = registerRootRoutes;
function registerRootRoutes(app) {
    app.get('/', async (_req, reply) => {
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
