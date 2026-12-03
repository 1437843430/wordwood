// Wordwood input: click a word to select it, type to grow, Enter to plant.
import { nodeAt, plant, hint, startGame, restart } from './world.js';
import { ensureAudio, toggleMute, playPlant, playBad, playHint, playOver } from './audio.js';

export function attachInput(canvas, getWorld, setWorld) {
  function scale(e) {
    const r = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * 1280,
      y: ((e.clientY - r.top) / r.height) * 720,
    };
  }

  canvas.addEventListener('click', (e) => {
    ensureAudio();
    const world = getWorld();
    const p = scale(e);
    if (world.screen === 'title') { startGame(world); return; }
    if (world.screen === 'over') { setWorld(restart(world)); return; }
    if (world.screen === 'paused') { world.screen = 'play'; return; }
    const node = nodeAt(world, p.x, p.y);
    if (node) {
      world.selectedId = node.id;
      world.typed = '';
      world.hintWord = null;
      world.message = `Growing off "${node.word}" — change 1 letter, or add 1.`;
    }
  });

  window.addEventListener('keydown', (e) => {
    const world = getWorld();
    if (e.key === 'm' || e.key === 'M') { toggleMute(); return; }
    if (world.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) { ensureAudio(); startGame(world); return; }
    if (world.screen === 'over' && (e.key === 'r' || e.key === 'R' || e.key === 'Enter')) { setWorld(restart(world)); return; }
    if (world.screen === 'paused' && (e.key === 'p' || e.key === 'P')) { world.screen = 'play'; return; }
    if (world.screen !== 'play') return;
    if (e.key === 'p' || e.key === 'P') { world.screen = 'paused'; return; }
    if (e.key === 'r' || e.key === 'R') { setWorld(restart(world)); return; }
    if (e.key === 'h' || e.key === 'H') { const h = hint(world); if (h) playHint(); return; }
    if (e.key === 'Escape') { world.typed = ''; world.hintWord = null; return; }
    if (e.key === 'Backspace') { world.typed = world.typed.slice(0, -1); return; }
    if (e.key === 'Enter') {
      const before = world.moves;
      const res = plant(world);
      if (res.ok) {
        playPlant(world.nodes[world.nodes.length - 1].depth);
        const last = world.nodes[world.nodes.length - 1];
        if (last.bloom) playBloomSoon();
        if (last.golden) playGoldenSoon();
        if (world.screen === 'over') playOver(world.over === 'bloom');
      } else if (world.moves === before) {
        playBad();
        if (world.screen === 'over') playOver(false);
      }
      return;
    }
    if (/^[a-zA-Z]$/.test(e.key) && world.typed.length < 6) {
      ensureAudio();
      world.typed = (world.typed + e.key).toUpperCase();
    }
  });
}

import { playBloom, playGolden } from './audio.js';
function playBloomSoon() { setTimeout(playBloom, 120); }
function playGoldenSoon() { setTimeout(playGolden, 250); }
