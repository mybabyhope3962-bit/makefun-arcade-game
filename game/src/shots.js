// The screenshot scenes behind ?shot=title|play|end. Each plays the real
// rules forward from a fresh world, steered by an autopilot, so a scene is a
// frame a real game honestly reaches — and a fixed seed makes it the same
// frame every time. The title and play pilots steer well; the end pilot is
// deliberately half-asleep, so the embers eventually catch it, as they do a
// distracted keeper.

import { CART, FIELD, STEP } from './config.js';
import { EVENT_OVER, KIND_BOMB, KIND_GOLD, KIND_SHARD } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const TITLE_SECONDS = 4;
// The play scene runs at least this long, then keeps going until a step
// where the sky is busy (at least BUSY_ITEMS falls in flight), so the frame
// shows the game in full swing; the cap keeps the scene bounded regardless.
const PLAY_MIN_SECONDS = 15;
const PLAY_MAX_SECONDS = 45;
const BUSY_ITEMS = 6;
const END_LIMIT_SECONDS = 900;

/** Seconds until an item reaches the crucible's mouth. */
function timeToCart(item) {
  return (CART.y - item.y) / Math.max(1, item.vy);
}

/**
 * Where a careful keeper steers: under the soonest shard worth catching,
 * unless an ember-bomb is about to land where the cart stands or wants to be.
 */
function carefulControl(state) {
  let target = null;
  let soonest = Infinity;
  for (const item of state.items) {
    if (item.kind !== KIND_SHARD && item.kind !== KIND_GOLD) continue;
    const t = timeToCart(item);
    if (t > 0 && t < soonest) {
      soonest = t;
      target = item.x;
    }
  }
  if (target === null) target = FIELD.width / 2;
  for (const item of state.items) {
    if (item.kind !== KIND_BOMB) continue;
    const t = timeToCart(item);
    if (t > 0 && t < 0.55 && Math.abs(item.x - target) < 105) {
      target = item.x + (target >= item.x ? 190 : -190);
    }
  }
  return { dir: 0, targetX: Math.max(60, Math.min(FIELD.width - 60, target)) };
}

/** A keeper who only notices what is already close: fine early, fatal later. */
function sleepyControl(state) {
  let target = state.cartX;
  let soonest = Infinity;
  for (const item of state.items) {
    if (item.kind === KIND_BOMB) continue;
    const t = timeToCart(item);
    if (t > 0 && t < 0.45 && t < soonest) {
      soonest = t;
      target = item.x;
    }
  }
  return { dir: 0, targetX: target };
}

/**
 * Set `world` to the named scene and return the screen to draw over it and
 * the best score to show. Any name but play/end is the title.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'end') {
    const steps = Math.floor(TITLE_SECONDS / STEP);
    for (let i = 0; i < steps; i += 1) world.step(STEP, carefulControl(world.state), true);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'play') {
    const minSteps = Math.floor(PLAY_MIN_SECONDS / STEP);
    const maxSteps = Math.floor(PLAY_MAX_SECONDS / STEP);
    for (let i = 0; i < maxSteps; i += 1) {
      if (world.step(STEP, carefulControl(world.state), false) & EVENT_OVER) break;
      if (i >= minSteps && world.state.items.length >= BUSY_ITEMS) break;
    }
    return { screen: SCREEN_PLAY, best: 0 };
  }
  const limit = Math.floor(END_LIMIT_SECONDS / STEP);
  for (let i = 0; i < limit; i += 1) {
    if (world.step(STEP, sleepyControl(world.state), false) & EVENT_OVER) break;
  }
  return { screen: SCREEN_OVER, best: world.state.score };
}
