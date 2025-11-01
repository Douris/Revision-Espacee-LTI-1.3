"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerHealthRoutes = registerHealthRoutes;
function registerHealthRoutes(app) {
    app.get('/healthz', async () => ({ ok: true }));
    app.get('/readyz', async () => ({ ready: true }));
}
