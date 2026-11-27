
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { createTelemetryBridge } = require('../src/telemetry-bridge.cjs');

test('bridge accepts authenticated, normalized telemetry and rejects invalid requests', async t => {
  const token = 'torvex-test-token-0123456789abcdef0123456789abcdef';
  const bridge = createTelemetryBridge({ token, port: 0 });
  await bridge.start();
  t.after(() => bridge.stop());
  const port = bridge.getState().port;
  const base = `http://127.0.0.1:${port}`;

  const health = await fetch(`${base}/health`);
  assert.equal(health.status, 200);
  assert.equal((await health.json()).connected, false);

  const unauthorized = await fetch(`${base}/api/v1/telemetry`, {
    method: 'POST', headers: {'content-type':'application/json'}, body: JSON.stringify({schemaVersion:1})
  });
  assert.equal(unauthorized.status, 401);

  const invalid = await fetch(`${base}/api/v1/telemetry`, {
    method: 'POST', headers: {'content-type':'application/json', authorization:`Bearer ${token}`},
    body: JSON.stringify({schemaVersion:99})
  });
  assert.equal(invalid.status, 400);

  const accepted = await fetch(`${base}/api/v1/telemetry`, {
    method: 'POST', headers: {'content-type':'application/json', authorization:`Bearer ${token}`},
    body: JSON.stringify({
      schemaVersion:1, source:'test-adapter', game:'ets2',
      truck:{speedKmh:82.4,rpm:1450,gear:12,fuelPercent:67.2}
    })
  });
  assert.equal(accepted.status, 202);
  const state = bridge.getState();
  assert.equal(state.connected, true);
  assert.equal(state.lastTelemetry.truck.speedKmh, 82.4);
  assert.equal(state.lastTelemetry.truck.gear, 12);
});
