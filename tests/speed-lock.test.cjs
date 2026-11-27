
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { createSpeedLock } = require('../src/speed-lock.cjs');

test('SpeedLock engages at 50 km/h and releases below 45 km/h', () => {
  const lock = createSpeedLock();
  assert.equal(lock.update(49.9).locked, false);
  assert.equal(lock.update(50).locked, true);
  assert.equal(lock.update(48).locked, true);
  assert.equal(lock.update(45).locked, true);
  assert.equal(lock.update(44.9).locked, false);
});
test('SpeedLock stays engaged when telemetry is missing or invalid', () => {
  const lock = createSpeedLock();
  assert.equal(lock.update(51).locked, true);
  assert.equal(lock.update(null).locked, true);
  assert.equal(lock.update(NaN).locked, true);
  assert.equal(lock.update(47).locked, true);
});
test('SpeedLock configuration rejects invalid hysteresis', () => {
  assert.throws(() => createSpeedLock({ engageAt: 40, releaseBelow: 45 }));
});
