"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerLtiLoginRoutes = registerLtiLoginRoutes;
const nanoid_1 = require("nanoid");
const qs_1 = __importDefault(require("qs"));
const env_1 = require("../config/env");
// For MVP we keep state/nonce in-memory; replace with Redis in next step
const stateStore = new Map();
const nonceStore = new Map();
function registerLtiLoginRoutes(app) {
    app.get('/lti/login-init', async (req, reply) => {
        const login_hint = req.query?.login_hint || 'dev';
        const state = (0, nanoid_1.nanoid)(16);
        const nonce = (0, nanoid_1.nanoid)(16);
        const now = Date.now();
        stateStore.set(state, now + 5 * 60000);
        nonceStore.set(nonce, now + 5 * 60000);
        const authorizeUrl = new URL((env_1.env.LTI_PLATFORM_AUTH_TOKEN_URL || '').replace('token.php', 'authorize.php'));
        const params = {
            response_type: 'id_token',
            response_mode: 'form_post',
            client_id: env_1.env.LTI_TOOL_CLIENT_ID,
            scope: 'openid',
            redirect_uri: env_1.env.LTI_REDIRECT_URI,
            login_hint,
            nonce,
            state,
            prompt: 'none',
            iss: env_1.env.LTI_TOOL_ISSUER,
            target_link_uri: env_1.env.LTI_REDIRECT_URI,
        };
        authorizeUrl.search = qs_1.default.stringify(params);
        return reply.redirect(authorizeUrl.toString());
    });
    app.decorate('ltiStateStore', stateStore);
    app.decorate('ltiNonceStore', nonceStore);
}
