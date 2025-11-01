"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.httpJson = httpJson;
const node_fetch_1 = __importDefault(require("node-fetch"));
async function httpJson(url, init) {
    const res = await (0, node_fetch_1.default)(url, init);
    if (!res.ok) {
        const text = await res.text();
        throw new Error(`HTTP ${res.status}: ${text}`);
    }
    return res.json();
}
