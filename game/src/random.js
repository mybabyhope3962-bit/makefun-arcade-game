// A small seeded random source (mulberry32), so a game played from a seed —
// every screenshot scene, for one — falls the same way every time.

// Returns a function giving the next number in [0, 1) on each call.
export function createRandom(seed) {
  let state = seed >>> 0;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A random number in [min, max) from a createRandom source.
export function range(random, min, max) {
  return min + random() * (max - min);
}

// A random integer in [0, count) from a createRandom source.
export function pick(random, count) {
  return Math.floor(random() * count);
}
