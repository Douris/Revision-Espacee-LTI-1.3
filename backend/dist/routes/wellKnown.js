"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerWellKnownRoutes = registerWellKnownRoutes;
const jwks_1 = require("../config/jwks");
function registerWellKnownRoutes(app) {
    app.get('/.well-known/jwks.json', async (_req, reply) => {
        const jwks = await (0, jwks_1.getToolJwks)();
        return reply.send(jwks);
    });
}
