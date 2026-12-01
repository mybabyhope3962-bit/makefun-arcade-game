// STARFORGE tuning: the field, the cart, the falling things and the score table.
// Everything the other modules need to agree on lives here, so a balance change
// is a one-file edit.

// The logical play field. The renderer scales it to whatever canvas it gets.
export const FIELD = { width: 960, height: 640 };

// Height of the HUD band across the top: score, wave and lives live inside it.
export const HUD_HEIGHT = 54;

// The forge-cart the player drives along the bottom rail.
export const CART = {
  width: 104,
  height: 34,
  y: 566, // top edge of the crucible
  speed: 640, // px per second at full tilt
  railY: 618, // the rail the wheels sit on
};

// One physics step, in seconds. The world never advances by any other amount.
export const STEP = 1 / 60;

export const START_LIVES = 3;
export const MAX_LIVES = 5;
// Forging this many stars earns a spare life (up to MAX_LIVES).
export const FORGES_PER_EXTRA_LIFE = 4;

// The three shard colours. A catch scores SHARD_POINTS; catching the colour of
// the previous catch grows the streak, and a streak of FORGE_STREAK forges a
// star worth FORGE_POINTS. A golden shard is rare and always rich.
export const SHARD_COLORS = [
  { name: 'amber', fill: '#ffc857', glow: '#ff9d2e' },
  { name: 'teal', fill: '#3fd9c0', glow: '#17a58c' },
  { name: 'violet', fill: '#b78cff', glow: '#8a5cf6' },
];
export const SHARD_POINTS = 10;
export const FORGE_STREAK = 3;
export const FORGE_POINTS = 90;
export const GOLD_POINTS = 50;
export const GOLD_CHANCE = 0.045;

// Ember-bombs: catching one costs a life. Their share of a wave's falls and
// the fall speed both grow with the wave number, in world.js.
export const BOMB_BASE_SHARE = 0.1;
export const BOMB_SHARE_PER_WAVE = 0.012;
export const BOMB_MAX_SHARE = 0.3;

// A wave is a fixed count of falls; clearing one pays a bonus and starts the next.
export function waveFallCount(wave) {
  return 24 + wave * 5;
}
export function waveClearBonus(wave) {
  return 25 * wave;
}
// Fall speed (px/s) of an ordinary shard on a given wave, before its own jitter.
export function waveFallSpeed(wave) {
  return 168 + wave * 22;
}

export const BEST_KEY = 'starforge-best-score';
