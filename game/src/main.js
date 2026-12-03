// Wordwood entry point: fixed-timestep loop, ?shot= staging, tab-blur pause.
import { createWorld } from './world.js';
import { draw } from './render.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';
import { W, H } from './config.js';

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
const ctx = canvas.getContext('2d');
canvas.width = W;
canvas.height = H;

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || '1') || 1;
const shot = params.get('shot');

let world;
if (shot) {
  world = stageShot(shot, seed);
} else {
  world = createWorld(seed);
}

attachInput(canvas, () => world, (w) => { world = w; });

document.addEventListener('visibilitychange', () => {
  if (document.hidden && world.screen === 'play') world.screen = 'paused';
});

let last = performance.now();
let pollen = 0;
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  pollen += dt;
  world.pollen = pollen;
  draw(ctx, world);
  if (statusEl) {
    statusEl.textContent = `Wordwood. Score ${world.score}, ${world.moves} of 12 moves, ${world.blooms} blooms. ${world.message || ''}`;
  }
  if (shot && !window.__shotReady) window.__shotReady = true;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
