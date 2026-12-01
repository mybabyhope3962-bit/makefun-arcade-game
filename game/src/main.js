// STARFORGE's boot and one loop: input is read every frame, the world
// advances in fixed steps, events become sound, and the renderer paints.
// Screens: title (over an attract game), play, paused, game over.
//
// ?seed=N fixes the fall pattern. ?shot=title|play|end (with &seed=N) stages
// that scene instead of running the loop, paints it twice and sets
// window.__shotReady — that is how the entry's screenshots are taken.

import { BEST_KEY, FIELD, STEP } from './config.js';
import { createRandom } from './random.js';
import {
  createWorld,
  EVENT_BOMB,
  EVENT_CATCH,
  EVENT_FORGE,
  EVENT_GOLD,
  EVENT_LOST,
  EVENT_OVER,
  EVENT_WAVE,
} from './world.js';
import { ACTION_CONFIRM, ACTION_MUTE, ACTION_PAUSE, createInput } from './input.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { createSound } from './sound.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25; // a longer stall (a hidden tab) is dropped, not replayed

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const sound = createSound();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.best, false);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const toFieldX = (clientX) => {
    const rect = canvas.getBoundingClientRect();
    return ((clientX - rect.left) / rect.width) * FIELD.width;
  };
  const input = createInput(canvas, toFieldX);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    sound.unlock();
    world.reset();
    accumulator = 0;
    screen = SCREEN_PLAY;
    announce(`Playing. ${world.state.lives} lives. Catch the shards, dodge the ember-bombs.`);
  }

  function endGame() {
    screen = SCREEN_OVER;
    if (world.state.score > best) {
      best = world.state.score;
      saveBest(best);
    }
    sound.gameOver();
    announce(`Game over. Final score ${world.state.score}. Best ${best}.`);
  }

  function playEvents(events) {
    if (events & EVENT_FORGE) sound.forgeStar();
    else if (events & EVENT_GOLD) sound.goldShard();
    else if (events & EVENT_CATCH) sound.catchShard(world.state.streak);
    if (events & EVENT_BOMB) sound.bombHit();
    if (events & EVENT_LOST) sound.shardLost();
    if (events & EVENT_WAVE) sound.waveStart(world.state.wave);
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_MUTE) {
      sound.unlock();
      announce(sound.toggleMute() ? 'Sound off.' : 'Sound on.');
    }
    if (actions & ACTION_CONFIRM && (screen === SCREEN_TITLE || screen === SCREEN_OVER)) startGame();
    else if (actions & ACTION_PAUSE && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    } else if (actions & (ACTION_PAUSE | ACTION_CONFIRM) && screen === SCREEN_PAUSED) {
      screen = SCREEN_PLAY;
      announce('Playing.');
    }
  }

  function control() {
    const dir = input.direction();
    return { dir, targetX: dir === 0 ? input.mouseTarget() : null };
  }

  function stepOnce() {
    if (screen === SCREEN_TITLE) {
      world.step(STEP, { dir: 0, targetX: FIELD.width / 2 }, true);
      return;
    }
    const events = world.step(STEP, control(), false);
    playEvents(events);
    if (events & EVENT_BOMB && !world.state.over) {
      announce(world.state.lives === 1 ? 'Ember! 1 life left.' : `Ember! ${world.state.lives} lives left.`);
    }
    if (events & EVENT_OVER) endGame();
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    if (screen === SCREEN_TITLE || screen === SCREEN_PLAY) {
      sound.tickMusic(STEP);
      while (accumulator >= STEP && (screen === SCREEN_TITLE || screen === SCREEN_PLAY)) {
        stepOnce();
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }
    renderer.draw(world.state, screen, best, sound.isMuted());
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  announce('Starforge. Press Space or click to play.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
