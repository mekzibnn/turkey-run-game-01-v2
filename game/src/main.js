// Turkey Run v2 — game loop, font loading, screenshot mode wiring.
import { CFG } from './config.js';
import { createWorld, updateWorld } from './world.js';
import { drawWorld } from './render.js';
import { createAudio } from './audio.js';
import { createInput } from './input.js';
import { createFx } from './particles.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CFG.W;
canvas.height = CFG.H;

const audio = createAudio();
const input = createInput();
const fx = createFx();
input.attachPointer(canvas);

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = parseInt(params.get('seed') || '1', 10) || 1;

async function boot() {
  try {
    await document.fonts.load('32px "Luckiest Guy"');
    await document.fonts.load('96px "Luckiest Guy"');
    await document.fonts.load('96px "Bungee"');
    await document.fonts.ready;
  } catch (err) {
    // Fall back to system fonts; the game still plays.
  }
  const w = createWorld(seed);
  if (shot) {
    applyShot(w, shot, seed, fx);
    fx.update(0.016);
    drawWorld(ctx, w, fx);
    document.title = 'Turkey Run — ' + shot;
    return;
  }
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.033, Math.max(0.001, (now - last) / 1000));
    last = now;
    updateWorld(w, input, dt, audio, fx);
    fx.update(dt);
    drawWorld(ctx, w, fx);
    input.endFrame();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

boot();
