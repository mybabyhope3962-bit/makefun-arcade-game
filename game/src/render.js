// Everything STARFORGE draws: the night sky over the forge, the rail, the
// cart with its crucible, the falling shards and ember-bombs, the HUD (score
// at the top, wave at the right, lives as flames in the top-left corner),
// and the title, pause and game-over screens.

import { CART, FIELD, HUD_HEIGHT, SHARD_COLORS } from './config.js';
import { KIND_BOMB, KIND_GOLD } from './world.js';
import { createRandom } from './random.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

const INK = '#eaf2ff';
const DIM = '#93a5cc';
const PANEL = 'rgba(10, 14, 34, 0.82)';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  // A fixed starfield, made once from its own seed so it never flickers
  // between frames: three depths, the far ones dimmer and smaller.
  const starRandom = createRandom(20261201);
  const stars = [];
  for (let i = 0; i < 110; i += 1) {
    stars.push({
      x: starRandom() * FIELD.width,
      y: HUD_HEIGHT + starRandom() * (FIELD.height - HUD_HEIGHT - 90),
      r: 0.7 + starRandom() * 1.6,
      depth: 0.3 + starRandom() * 0.7,
      twinkle: starRandom() * Math.PI * 2,
    });
  }

  function drawSky(state) {
    const gradient = ctx.createLinearGradient(0, 0, 0, FIELD.height);
    gradient.addColorStop(0, '#0a0e24');
    gradient.addColorStop(0.55, '#141038');
    gradient.addColorStop(1, '#241543');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    for (const star of stars) {
      const glow = 0.45 + 0.4 * Math.sin(state.time * (0.6 + star.depth) + star.twinkle);
      ctx.globalAlpha = Math.max(0.12, glow * star.depth);
      ctx.fillStyle = '#dfe9ff';
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // The far forge chimneys, silhouetted against the sky.
    ctx.fillStyle = '#0d0a22';
    ctx.beginPath();
    ctx.moveTo(0, FIELD.height);
    ctx.lineTo(0, 520);
    ctx.lineTo(90, 520);
    ctx.lineTo(104, 452);
    ctx.lineTo(150, 452);
    ctx.lineTo(162, 520);
    ctx.lineTo(760, 520);
    ctx.lineTo(778, 470);
    ctx.lineTo(838, 470);
    ctx.lineTo(852, 520);
    ctx.lineTo(FIELD.width, 520);
    ctx.lineTo(FIELD.width, FIELD.height);
    ctx.closePath();
    ctx.fill();
    // A moon, high right, kept clear of the HUD.
    ctx.fillStyle = '#f4ecd2';
    ctx.beginPath();
    ctx.arc(872, 108, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(160, 150, 110, 0.5)';
    ctx.beginPath();
    ctx.arc(862, 100, 6, 0, Math.PI * 2);
    ctx.arc(882, 118, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawRail() {
    ctx.fillStyle = '#2a2140';
    ctx.fillRect(0, CART.railY + 8, FIELD.width, FIELD.height - CART.railY);
    ctx.fillStyle = '#ffb347';
    ctx.fillRect(0, CART.railY, FIELD.width, 4);
    ctx.fillStyle = '#17102c';
    for (let x = 14; x < FIELD.width; x += 46) ctx.fillRect(x, CART.railY + 12, 22, 7);
  }

  function drawShard(item, state) {
    const color = item.kind === KIND_GOLD ? { fill: '#ffe9a8', glow: '#ffb347' } : SHARD_COLORS[item.color];
    const r = item.radius;
    ctx.save();
    ctx.translate(item.x, item.y);
    ctx.rotate(Math.sin(state.time * 2.2 + item.swayPhase) * 0.35);
    ctx.shadowColor = color.glow;
    ctx.shadowBlur = 16;
    ctx.fillStyle = color.fill;
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.lineTo(r * 0.72, 0);
    ctx.lineTo(0, r);
    ctx.lineTo(-r * 0.72, 0);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.45);
    ctx.lineTo(r * 0.3, 0);
    ctx.lineTo(0, r * 0.45);
    ctx.lineTo(-r * 0.3, 0);
    ctx.closePath();
    ctx.fill();
    if (item.kind === KIND_GOLD) {
      ctx.strokeStyle = '#fff3c4';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, r + 4 + Math.sin(state.time * 5 + item.swayPhase) * 1.5, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawBomb(item, state) {
    const r = item.radius;
    const pulse = 0.75 + 0.25 * Math.sin(state.time * 9 + item.swayPhase);
    ctx.save();
    ctx.translate(item.x, item.y);
    ctx.shadowColor = '#ff5a3c';
    ctx.shadowBlur = 20 * pulse;
    ctx.fillStyle = '#2b2320';
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    // Ember cracks across the shell.
    ctx.strokeStyle = `rgba(255, ${Math.floor(110 + 80 * pulse)}, 60, 0.95)`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-r * 0.6, -r * 0.2);
    ctx.lineTo(-r * 0.1, r * 0.1);
    ctx.lineTo(-r * 0.35, r * 0.55);
    ctx.moveTo(r * 0.55, -r * 0.45);
    ctx.lineTo(r * 0.15, -r * 0.05);
    ctx.lineTo(r * 0.5, r * 0.4);
    ctx.stroke();
    // Its sparking fuse.
    ctx.fillStyle = '#ffd23c';
    ctx.beginPath();
    ctx.arc(r * 0.25, -r - 3, 2.6 + pulse * 1.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawCart(state) {
    const x = state.cartX;
    const top = CART.y;
    // Wheels on the rail.
    ctx.fillStyle = '#0f0c1e';
    for (const offset of [-32, 32]) {
      ctx.beginPath();
      ctx.arc(x + offset, CART.railY - 4, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#8a93b8';
      ctx.beginPath();
      ctx.arc(x + offset, CART.railY - 4, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f0c1e';
    }
    // The cart body.
    ctx.fillStyle = '#3a2c58';
    ctx.fillRect(x - CART.width / 2, top + 16, CART.width, 16);
    ctx.fillStyle = '#54427c';
    ctx.fillRect(x - CART.width / 2, top + 16, CART.width, 4);
    // The crucible: a wide bowl whose melt glows with the current streak colour.
    const melt = state.streakColor >= 0 ? SHARD_COLORS[state.streakColor].fill : '#ffb347';
    ctx.fillStyle = '#241a3e';
    ctx.beginPath();
    ctx.moveTo(x - CART.width / 2 - 6, top);
    ctx.lineTo(x + CART.width / 2 + 6, top);
    ctx.lineTo(x + CART.width / 2 - 12, top + 18);
    ctx.lineTo(x - CART.width / 2 + 12, top + 18);
    ctx.closePath();
    ctx.fill();
    ctx.save();
    ctx.shadowColor = melt;
    ctx.shadowBlur = 18;
    ctx.fillStyle = melt;
    ctx.beginPath();
    ctx.ellipse(x, top + 1, CART.width / 2 + 2, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawEffects(state) {
    for (const p of state.particles) {
      ctx.globalAlpha = 1 - p.life / p.maxLife;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.textAlign = 'center';
    for (const f of state.floaters) {
      ctx.globalAlpha = Math.max(0, 1 - f.life / 1.1);
      ctx.font = '700 19px "Trebuchet MS", sans-serif';
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;
  }

  function drawFlame(x, y, lit) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = lit ? '#ffb347' : 'rgba(120, 130, 160, 0.35)';
    ctx.beginPath();
    ctx.moveTo(0, -11);
    ctx.quadraticCurveTo(8, -2, 6, 5);
    ctx.quadraticCurveTo(4, 11, 0, 11);
    ctx.quadraticCurveTo(-4, 11, -6, 5);
    ctx.quadraticCurveTo(-8, -2, 0, -11);
    ctx.fill();
    if (lit) {
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath();
      ctx.ellipse(0, 4, 3, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawHud(state, muted) {
    ctx.fillStyle = 'rgba(6, 8, 22, 0.72)';
    ctx.fillRect(0, 0, FIELD.width, HUD_HEIGHT);
    ctx.fillStyle = 'rgba(255, 179, 71, 0.5)';
    ctx.fillRect(0, HUD_HEIGHT - 2, FIELD.width, 2);
    // Lives, counted as flames in the top-left corner.
    for (let i = 0; i < 5; i += 1) drawFlame(30 + i * 26, 27, i < state.lives);
    ctx.fillStyle = DIM;
    ctx.font = '600 12px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('LIVES', 16, 49);
    // Score at the top, centred.
    ctx.textAlign = 'center';
    ctx.fillStyle = DIM;
    ctx.font = '600 12px "Trebuchet MS", sans-serif';
    ctx.fillText('SCORE', FIELD.width / 2, 17);
    ctx.fillStyle = INK;
    ctx.font = '700 27px "Courier New", monospace';
    ctx.fillText(String(state.score).padStart(6, '0'), FIELD.width / 2, 46);
    // Wave at the top right.
    ctx.textAlign = 'right';
    ctx.fillStyle = DIM;
    ctx.font = '600 12px "Trebuchet MS", sans-serif';
    ctx.fillText('WAVE', FIELD.width - 20, 17);
    ctx.fillStyle = INK;
    ctx.font = '700 27px "Courier New", monospace';
    ctx.fillText(String(state.wave), FIELD.width - 20, 46);
    // Streak pips under the score: fill toward a forged star.
    if (state.streakColor >= 0 && state.streak > 0) {
      for (let i = 0; i < 3; i += 1) {
        ctx.fillStyle = i < state.streak ? SHARD_COLORS[state.streakColor].fill : 'rgba(140, 150, 180, 0.3)';
        ctx.beginPath();
        ctx.arc(FIELD.width / 2 - 16 + i * 16, HUD_HEIGHT + 13, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (muted) {
      ctx.textAlign = 'right';
      ctx.fillStyle = DIM;
      ctx.font = '600 12px "Trebuchet MS", sans-serif';
      ctx.fillText('MUTED (M)', FIELD.width - 20, HUD_HEIGHT + 16);
    }
  }

  function drawBanner(state) {
    if (state.bannerTimer <= 0) return;
    const alpha = Math.min(1, state.bannerTimer / 0.6);
    ctx.globalAlpha = alpha;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe9a8';
    ctx.font = '800 44px "Trebuchet MS", sans-serif';
    ctx.fillText(state.banner, FIELD.width / 2, 168);
    ctx.globalAlpha = 1;
  }

  function panel(width, height) {
    const x = (FIELD.width - width) / 2;
    const y = (FIELD.height - height) / 2;
    ctx.fillStyle = PANEL;
    ctx.strokeStyle = 'rgba(255, 179, 71, 0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, 14);
    ctx.fill();
    ctx.stroke();
    return { x, y };
  }

  function drawTitle(state, best) {
    ctx.fillStyle = 'rgba(5, 6, 18, 0.45)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    const { y } = panel(620, 330);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffc857';
    ctx.font = '800 64px "Trebuchet MS", sans-serif';
    ctx.fillText('STARFORGE', FIELD.width / 2, y + 84);
    ctx.fillStyle = INK;
    ctx.font = '400 19px "Trebuchet MS", sans-serif';
    ctx.fillText('Catch the falling star-shards in your crucible.', FIELD.width / 2, y + 128);
    ctx.fillText('Three of a colour in a row forge a star — worth 90.', FIELD.width / 2, y + 156);
    ctx.fillText('Never catch an ember-bomb: it costs a life.', FIELD.width / 2, y + 184);
    ctx.fillStyle = '#ffe9a8';
    ctx.font = '700 21px "Trebuchet MS", sans-serif';
    ctx.fillText('Press SPACE or click to play', FIELD.width / 2, y + 238);
    ctx.fillStyle = DIM;
    ctx.font = '400 15px "Trebuchet MS", sans-serif';
    ctx.fillText('Steer with ← →, A/D, or the mouse · P pauses · M mutes', FIELD.width / 2, y + 270);
    if (best > 0) ctx.fillText(`Best score so far: ${best}`, FIELD.width / 2, y + 298);
  }

  function drawOver(state, best) {
    ctx.fillStyle = 'rgba(5, 6, 18, 0.55)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    const { y } = panel(560, 320);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ff8a70';
    ctx.font = '800 52px "Trebuchet MS", sans-serif';
    ctx.fillText('GAME OVER', FIELD.width / 2, y + 76);
    ctx.fillStyle = DIM;
    ctx.font = '600 14px "Trebuchet MS", sans-serif';
    ctx.fillText('FINAL SCORE', FIELD.width / 2, y + 118);
    ctx.fillStyle = INK;
    ctx.font = '700 46px "Courier New", monospace';
    ctx.fillText(String(state.score), FIELD.width / 2, y + 164);
    ctx.font = '400 18px "Trebuchet MS", sans-serif';
    ctx.fillStyle = INK;
    ctx.fillText(`Stars forged: ${state.forged} · Waves survived: ${state.wave}`, FIELD.width / 2, y + 204);
    ctx.fillStyle = DIM;
    ctx.fillText(state.score >= best && state.score > 0 ? 'A new best score!' : `Best: ${best}`, FIELD.width / 2, y + 232);
    ctx.fillStyle = '#ffe9a8';
    ctx.font = '700 20px "Trebuchet MS", sans-serif';
    ctx.fillText('Press SPACE or click to play again', FIELD.width / 2, y + 282);
  }

  function drawPaused() {
    ctx.fillStyle = 'rgba(5, 6, 18, 0.55)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = INK;
    ctx.font = '800 44px "Trebuchet MS", sans-serif';
    ctx.fillText('PAUSED', FIELD.width / 2, FIELD.height / 2);
    ctx.fillStyle = DIM;
    ctx.font = '400 17px "Trebuchet MS", sans-serif';
    ctx.fillText('Press P or SPACE to keep forging', FIELD.width / 2, FIELD.height / 2 + 34);
  }

  // Paint the whole frame. `screen` is one of the SCREEN_* constants.
  function draw(state, screen, best, muted) {
    ctx.save();
    if (state.shake > 0) {
      const mag = state.shake * 14;
      ctx.translate(Math.sin(state.time * 91) * mag, Math.cos(state.time * 83) * mag * 0.6);
    }
    drawSky(state);
    drawRail();
    for (const item of state.items) {
      if (item.kind === KIND_BOMB) drawBomb(item, state);
      else drawShard(item, state);
    }
    drawCart(state);
    drawEffects(state);
    drawHud(state, muted);
    drawBanner(state);
    if (state.flash > 0) {
      ctx.fillStyle = `rgba(255, 60, 30, ${state.flash * 0.28})`;
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    }
    ctx.restore();
    if (screen === SCREEN_TITLE) drawTitle(state, best);
    else if (screen === SCREEN_OVER) drawOver(state, best);
    else if (screen === SCREEN_PAUSED) drawPaused();
  }

  return { draw };
}
