
'use strict';
function createSpeedLock({ engageAt = 50, releaseBelow = 45 } = {}) {
  if (!(releaseBelow < engageAt)) throw new Error('releaseBelow must be lower than engageAt');
  let locked = false;
  return {
    update(speedKmh) {
      if (typeof speedKmh === 'number' && Number.isFinite(speedKmh)) {
        if (speedKmh >= engageAt) locked = true;
        else if (speedKmh < releaseBelow) locked = false;
      }
      return { locked, speedKmh: typeof speedKmh === 'number' && Number.isFinite(speedKmh) ? speedKmh : null };
    },
    snapshot() { return { locked, engageAt, releaseBelow }; }
  };
}
module.exports = { createSpeedLock };
