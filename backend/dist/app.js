"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
// Load .env.local first if present, then default .env
dotenv_1.default.config({ path: '.env.local' });
dotenv_1.default.config();
const fastify_1 = __importDefault(require("fastify"));
const cors_1 = __importDefault(require("@fastify/cors"));
const helmet_1 = __importDefault(require("@fastify/helmet"));
const formbody_1 = __importDefault(require("@fastify/formbody"));
const env_1 = require("./config/env");
const health_1 = require("./routes/health");
const wellKnown_1 = require("./routes/wellKnown");
const ltiLogin_1 = require("./routes/ltiLogin");
const ltiLaunch_1 = require("./routes/ltiLaunch");
const root_1 = require("./routes/root");
async function buildServer() {
    const app = (0, fastify_1.default)({ logger: true });
    await app.register(cors_1.default, { origin: true });
    await app.register(helmet_1.default, { global: true });
    await app.register(formbody_1.default);
    // Routes
    (0, root_1.registerRootRoutes)(app);
    (0, health_1.registerHealthRoutes)(app);
    (0, wellKnown_1.registerWellKnownRoutes)(app);
    (0, ltiLogin_1.registerLtiLoginRoutes)(app);
    (0, ltiLaunch_1.registerLtiLaunchRoutes)(app);
    return app;
}
async function start() {
    const app = await buildServer();
    const port = env_1.env.PORT;
    const host = '0.0.0.0';
    try {
        await app.listen({ port, host });
        app.log.info({ port }, 'API listening on port');
    }
    catch (err) {
        app.log.error(err, 'Failed to start API');
        process.exit(1);
    }
}
start();
