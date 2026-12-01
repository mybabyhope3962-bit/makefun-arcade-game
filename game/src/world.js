// The STARFORGE simulation: the cart on its rail, the shards and ember-bombs
// falling through the night, streaks, forging, waves, lives and score.
// It knows nothing about drawing or sound; step() returns event bits and the
// main loop turns them into noise and announcements.

import {
  BOMB_BASE_SHARE,
  BOMB_MAX_SHARE,
  BOMB_SHARE_PER_WAVE,
  CART,
  FIELD,
  FORGE_POINTS,
  FORGE_STREAK,
  FORGES_PER_EXTRA_LIFE,
  GOLD_CHANCE,
  GOLD_POINTS,
  MAX_LIVES,
  SHARD_COLORS,
  SHARD_POINTS,
  START_LIVES,
  waveClearBonus,
  waveFallCount,
  waveFallSpeed,
} from './config.js';
import { pick, range } from './random.js';

export const KIND_SHARD = 'shard';
export const KIND_GOLD = 'gold';
export const KIND_BOMB = 'bomb';

export const EVENT_CATCH = 1;
export const EVENT_FORGE = 2;
export const EVENT_GOLD = 4;
export const EVENT_BOMB = 8;
export const EVENT_LOST = 16;
export const EVENT_WAVE = 32;
export const EVENT_OVER = 64;

const ITEM_RADIUS = { shard: 13, gold: 13, bomb: 15 };
const GROUND_Y = CART.railY;
const WAVE_BANNER_SECONDS = 1.8;

export function createWorld(random) {
  const state = {
    time: 0,
    cartX: FIELD.width / 2,
    items: [],
    particles: [],
    floaters: [],
    score: 0,
    lives: START_LIVES,
    wave: 1,
    streak: 0,
    streakColor: -1,
    forged: 0,
    fallsSpawned: 0,
    fallsTotal: waveFallCount(1),
    spawnTimer: 0.4,
    banner: 'WAVE 1',
    bannerTimer: WAVE_BANNER_SECONDS,
    shake: 0,
    flash: 0,
    over: false,
  };

  function spawnInterval() {
    return Math.max(0.34, 0.82 - state.wave * 0.045);
  }

  function spawnItem(attract) {
    const bombShare = Math.min(BOMB_MAX_SHARE, BOMB_BASE_SHARE + state.wave * BOMB_SHARE_PER_WAVE);
    const roll = random();
    let kind = KIND_SHARD;
    if (!attract && roll < bombShare) kind = KIND_BOMB;
    else if (!attract && roll > 1 - GOLD_CHANCE) kind = KIND_GOLD;
    const speed = waveFallSpeed(state.wave) * range(random, 0.85, 1.22);
    state.items.push({
      kind,
      color: kind === KIND_SHARD ? pick(random, SHARD_COLORS.length) : -1,
      baseX: range(random, 36, FIELD.width - 36),
      x: 0,
      y: -20,
      vy: kind === KIND_BOMB ? speed * 1.06 : speed,
      swayPhase: range(random, 0, Math.PI * 2),
      radius: ITEM_RADIUS[kind],
      active: true,
    });
    const item = state.items[state.items.length - 1];
    item.x = item.baseX;
  }

  function burst(x, y, color, count, power) {
    for (let i = 0; i < count; i += 1) {
      const angle = range(random, 0, Math.PI * 2);
      const speed = range(random, 30, power);
      state.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 40,
        life: 0,
        maxLife: range(random, 0.3, 0.7),
        color,
        size: range(random, 2, 4.5),
      });
    }
  }

  function floater(x, y, text, color) {
    state.floaters.push({ x, y, text, color, life: 0 });
  }

  function catchShard(item) {
    state.score += SHARD_POINTS;
    burst(item.x, CART.y, SHARD_COLORS[item.color].fill, 8, 130);
    if (item.color === state.streakColor) state.streak += 1;
    else {
      state.streak = 1;
      state.streakColor = item.color;
    }
    if (state.streak >= FORGE_STREAK) {
      state.streak = 0;
      state.streakColor = -1;
      state.forged += 1;
      state.score += FORGE_POINTS;
      burst(item.x, CART.y - 14, '#ffffff', 20, 220);
      floater(item.x, CART.y - 34, `FORGED +${FORGE_POINTS}`, '#ffe9a8');
      if (state.forged % FORGES_PER_EXTRA_LIFE === 0 && state.lives < MAX_LIVES) {
        state.lives += 1;
        floater(state.cartX, CART.y - 64, 'EXTRA LIFE', '#8dff9a');
      }
      return EVENT_FORGE;
    }
    return EVENT_CATCH;
  }

  function catchItem(item) {
    if (item.kind === KIND_BOMB) {
      state.lives -= 1;
      state.streak = 0;
      state.streakColor = -1;
      state.shake = 0.5;
      state.flash = 0.55;
      burst(item.x, CART.y, '#ff5a3c', 26, 260);
      floater(item.x, CART.y - 34, 'EMBER!', '#ff8a70');
      if (state.lives <= 0) {
        state.over = true;
        return EVENT_BOMB | EVENT_OVER;
      }
      return EVENT_BOMB;
    }
    if (item.kind === KIND_GOLD) {
      state.score += GOLD_POINTS;
      burst(item.x, CART.y, '#ffe9a8', 16, 190);
      floater(item.x, CART.y - 34, `+${GOLD_POINTS}`, '#ffe9a8');
      return EVENT_GOLD;
    }
    return catchShard(item);
  }

  function groundItem(item) {
    if (item.kind === KIND_SHARD) {
      burst(item.x, GROUND_Y, SHARD_COLORS[item.color].glow, 6, 90);
      state.streak = 0;
      state.streakColor = -1;
      return EVENT_LOST;
    }
    if (item.kind === KIND_BOMB) burst(item.x, GROUND_Y, '#7a2a1a', 10, 120);
    return 0;
  }

  function moveCart(dt, control) {
    let velocity = 0;
    if (control.dir !== 0) velocity = control.dir * CART.speed;
    else if (control.targetX !== null && control.targetX !== undefined) {
      const delta = control.targetX - state.cartX;
      velocity = Math.max(-CART.speed, Math.min(CART.speed, delta * 14));
      if (Math.abs(delta) < 2) velocity = 0;
    }
    state.cartX += velocity * dt;
    const half = CART.width / 2;
    state.cartX = Math.max(half, Math.min(FIELD.width - half, state.cartX));
  }

  function updateEffects(dt) {
    for (const p of state.particles) {
      p.life += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 320 * dt;
    }
    state.particles = state.particles.filter((p) => p.life < p.maxLife);
    for (const f of state.floaters) {
      f.life += dt;
      f.y -= 34 * dt;
    }
    state.floaters = state.floaters.filter((f) => f.life < 1.1);
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt);
    if (state.flash > 0) state.flash = Math.max(0, state.flash - dt);
    if (state.bannerTimer > 0) state.bannerTimer = Math.max(0, state.bannerTimer - dt);
  }

  // Advance the world by one fixed step. `control` is {dir, targetX};
  // `attract` runs the title-screen demo: things fall and shatter, nothing scores.
  function step(dt, control, attract) {
    let events = 0;
    state.time += dt;
    moveCart(dt, control);

    state.spawnTimer -= dt;
    const maySpawn = attract || state.fallsSpawned < state.fallsTotal;
    if (state.spawnTimer <= 0 && maySpawn) {
      spawnItem(attract);
      if (!attract) state.fallsSpawned += 1;
      state.spawnTimer = spawnInterval() * range(random, 0.55, 1.3);
    }

    for (const item of state.items) {
      if (!item.active) continue;
      item.y += item.vy * dt;
      item.x = item.baseX + Math.sin(state.time * 1.6 + item.swayPhase) * 11;
      const caught =
        item.y + item.radius >= CART.y &&
        item.y <= CART.y + CART.height &&
        Math.abs(item.x - state.cartX) <= CART.width / 2 + item.radius * 0.35;
      if (caught && !attract) {
        item.active = false;
        events |= catchItem(item);
        if (state.over) break;
      } else if (item.y - item.radius >= GROUND_Y) {
        item.active = false;
        if (!attract) events |= groundItem(item);
        else burst(item.x, GROUND_Y, '#5a6a8a', 4, 70);
      }
    }
    state.items = state.items.filter((item) => item.active);

    if (!attract && !state.over && state.fallsSpawned >= state.fallsTotal && state.items.length === 0) {
      const bonus = waveClearBonus(state.wave);
      state.score += bonus;
      state.wave += 1;
      state.fallsSpawned = 0;
      state.fallsTotal = waveFallCount(state.wave);
      state.spawnTimer = 1.1;
      state.banner = `WAVE ${state.wave}`;
      state.bannerTimer = WAVE_BANNER_SECONDS;
      floater(FIELD.width / 2, 210, `WAVE CLEAR +${bonus}`, '#cfe8ff');
      events |= EVENT_WAVE;
    }

    updateEffects(dt);
    return events;
  }

  function reset() {
    state.time = 0;
    state.cartX = FIELD.width / 2;
    state.items = [];
    state.particles = [];
    state.floaters = [];
    state.score = 0;
    state.lives = START_LIVES;
    state.wave = 1;
    state.streak = 0;
    state.streakColor = -1;
    state.forged = 0;
    state.fallsSpawned = 0;
    state.fallsTotal = waveFallCount(1);
    state.spawnTimer = 0.4;
    state.banner = 'WAVE 1';
    state.bannerTimer = WAVE_BANNER_SECONDS;
    state.shake = 0;
    state.flash = 0;
    state.over = false;
  }

  return { state, step, reset };
}
