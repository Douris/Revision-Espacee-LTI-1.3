"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerLtiLaunchRoutes = registerLtiLaunchRoutes;
const jwt_1 = require("../lti/jwt");
function registerLtiLaunchRoutes(app) {
    app.post('/lti/launch', async (req, reply) => {
        const contentType = (req.headers['content-type'] || '').toString();
        if (!contentType.includes('application/x-www-form-urlencoded')) {
            return reply.code(400).send({ error: 'invalid_content_type' });
        }
        const body = req.body || {};
        const id_token = body.id_token;
        const state = body.state;
        if (!id_token || !state)
            return reply.code(400).send({ error: 'missing_params' });
        // Optional: check state/nonce from decorators if present
        try {
            const { payload } = await (0, jwt_1.verifyLtiIdToken)(id_token);
            // Minimal claims extraction (RGPD minimization)
            const sub = payload.sub;
            const name = payload['name'] || '';
            const email = payload['email'] || '';
            const roles = payload['https://purl.imsglobal.org/spec/lti/claim/roles'];
            const context = payload['https://purl.imsglobal.org/spec/lti/claim/context'];
            // TODO: upsert org/user/course in DB; create short session
            // For now, return minimal HTML response
            const html = `<!doctype html>
<html><head><meta charset="utf-8"><title>LTI Launch</title></head>
<body>
  <h1>LTI launch OK</h1>
  <p>User: ${name || sub}</p>
  <p>Email: ${email}</p>
  <p>Roles: ${(roles || []).join(', ')}</p>
  <p>Course: ${context?.label || context?.title || ''}</p>
</body></html>`;
            reply.type('text/html').send(html);
        }
        catch (e) {
            req.log.error({ err: e }, 'LTI id_token verification failed');
            return reply.code(401).send({ error: 'invalid_token' });
        }
    });
}
