
'use strict';
const http = require('http');
const crypto = require('crypto');

const MAX_BODY = 64 * 1024;
const FRESH_MS = 3000;

function finiteOrNull(value, min = -1e9, max = 1e9) {
  return typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max ? value : null;
}
function normalizeTelemetry(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('JSON object required');
  if (input.schemaVersion !== 1) throw new Error('Unsupported schemaVersion');
  const truck = input.truck && typeof input.truck === 'object' ? input.truck : {};
  const navigation = input.navigation && typeof input.navigation === 'object' ? input.navigation : {};
  const gameState = input.gameState && typeof input.gameState === 'object' ? input.gameState : {};
  return {
    schemaVersion: 1,
    source: typeof input.source === 'string' ? input.source.slice(0, 40) : 'unknown',
    game: typeof input.game === 'string' ? input.game.slice(0, 20) : 'ets2',
    gameVersion: typeof input.gameVersion === 'string' ? input.gameVersion.slice(0, 40) : null,
    receivedAt: Date.now(),
    truck: {
      speedKmh: finiteOrNull(truck.speedKmh, 0, 300),
      rpm: finiteOrNull(truck.rpm, 0, 20000),
      gear: finiteOrNull(truck.gear, -30, 30),
      fuelPercent: finiteOrNull(truck.fuelPercent, 0, 100),
      fuelLiters: finiteOrNull(truck.fuelLiters, 0, 10000),
      engineOn: typeof truck.engineOn === 'boolean' ? truck.engineOn : null,
      cruiseControlOn: typeof truck.cruiseControlOn === 'boolean' ? truck.cruiseControlOn : null,
      brandId: typeof truck.brandId === 'string' ? truck.brandId.slice(0, 64) : null,
      truckId: typeof truck.truckId === 'string' ? truck.truckId.slice(0, 128) : null,
      truckName: typeof truck.truckName === 'string' ? truck.truckName.slice(0, 64) : null
    },
    navigation: {
      speedLimitKmh: finiteOrNull(navigation.speedLimitKmh, 0, 300),
      distanceMeters: finiteOrNull(navigation.distanceMeters, 0, 1e9)
    },
    gameState: { paused: typeof gameState.paused === 'boolean' ? gameState.paused : null }
  };
}
function safeEqual(a, b) {
  const aa = Buffer.from(String(a || ''));
  const bb = Buffer.from(String(b || ''));
  return aa.length === bb.length && crypto.timingSafeEqual(aa, bb);
}
function createTelemetryBridge({ token, port = 17650, onTelemetry = () => {} }) {
  if (!token || String(token).length < 32) throw new Error('A 32+ character bridge token is required');
  let latest = null;
  let started = false;
  const server = http.createServer(async (req, res) => {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    const send = (status, body) => { res.writeHead(status); res.end(JSON.stringify(body)); };
    if (req.method === 'GET' && req.url === '/health') {
      return send(200, { ok: true, service: 'TORVEX Telemetry Bridge', schemaVersion: 1, connected: !!latest && Date.now() - latest.receivedAt <= FRESH_MS });
    }
    if (req.method !== 'POST' || req.url !== '/api/v1/telemetry') return send(404, { ok: false, error: 'not_found' });
    if (!safeEqual(req.headers.authorization?.replace(/^Bearer\s+/i, ''), token)) return send(401, { ok: false, error: 'unauthorized' });
    try {
      let body = '';
      for await (const chunk of req) {
        body += chunk;
        if (Buffer.byteLength(body) > MAX_BODY) return send(413, { ok: false, error: 'payload_too_large' });
      }
      const parsed = JSON.parse(body);
      latest = normalizeTelemetry(parsed);
      onTelemetry(latest);
      return send(202, { ok: true, receivedAt: latest.receivedAt });
    } catch (err) {
      return send(400, { ok: false, error: 'invalid_payload', message: err.message });
    }
  });
  return {
    server,
    start: () => new Promise((resolve, reject) => {
      if (started) return resolve();
      server.once('error', reject);
      server.listen(port, '127.0.0.1', () => { started = true; resolve(); });
    }),
    stop: () => new Promise(resolve => {
      if (!started) return resolve();
      server.close(() => { started = false; resolve(); });
    }),
    getState: () => ({
      listening: started,
      port: server.address()?.port || port,
      connected: !!latest && Date.now() - latest.receivedAt <= FRESH_MS,
      lastTelemetry: latest
    })
  };
}
module.exports = { createTelemetryBridge, normalizeTelemetry, FRESH_MS };
