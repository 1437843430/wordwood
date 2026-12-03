// Wordwood drawing: one canvas, warm woodland, every word big enough to read.
import { W, H, TARGET_SCORE, MAX_MOVES, MAX_MISTAKES, PALETTE } from './config.js';
import { tileRect, parentWord } from './world.js';
import { childrenOf } from './words.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, weight = '700', align = 'center') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

function drawBackground(ctx, world) {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#dcefd2');
  sky.addColorStop(0.55, PALETTE.paper);
  sky.addColorStop(1, '#e8d9ae');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  // Canopy blobs along the top.
  ctx.fillStyle = PALETTE.canopy;
  for (const [x, y, r] of [[120, 26, 90], [330, 8, 110], [640, 22, 120], [950, 10, 105], [1180, 30, 95]]) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = PALETTE.canopyLight;
  for (const [x, y, r] of [[210, 44, 46], [520, 40, 52], [820, 44, 48], [1090, 46, 44]]) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  // Grass at the bottom.
  ctx.fillStyle = '#5d8f3e';
  ctx.fillRect(0, 648, W, 72);
  ctx.fillStyle = '#6fae4a';
  for (let x = 0; x < W; x += 46) {
    ctx.beginPath();
    ctx.moveTo(x, 648); ctx.lineTo(x + 10, 626); ctx.lineTo(x + 20, 648);
    ctx.closePath(); ctx.fill();
  }
  // Drifting pollen.
  ctx.fillStyle = 'rgba(232,169,28,0.5)';
  const t = world.pollen || 0;
  for (let i = 0; i < 14; i++) {
    const px = ((i * 173 + t * 12) % 1280);
    const py = 120 + ((i * 97) % 420);
    ctx.beginPath(); ctx.arc(px, py, 3, 0, Math.PI * 2); ctx.fill();
  }
  // Trunk.
  ctx.fillStyle = PALETTE.trunk;
  ctx.fillRect(618, 560, 44, 92);
  ctx.fillStyle = PALETTE.branch;
  ctx.fillRect(618, 560, 44, 10);
}

function drawTree(ctx, world) {
  // Branches first, then tiles.
  ctx.strokeStyle = PALETTE.branch;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  for (const n of world.nodes) {
    if (n.parentId === null) continue;
    const p = world.nodes.find((m) => m.id === n.parentId);
    if (!p) continue;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - 22);
    ctx.quadraticCurveTo((p.x + n.x) / 2, (p.y + n.y) / 2 - 30, n.x, n.y + 22);
    ctx.stroke();
  }
  for (const n of world.nodes) {
    const r = tileRect(n);
    const selected = n.id === world.selectedId && world.screen === 'play';
    ctx.fillStyle = n.dead ? '#e6ddc8' : PALETTE.tile;
    ctx.strokeStyle = n.golden ? PALETTE.gold : selected ? PALETTE.selected : PALETTE.tileEdge;
    ctx.lineWidth = selected || n.golden ? 4 : 2;
    roundRect(ctx, r.x, r.y, r.w, r.h, 12);
    ctx.fill(); ctx.stroke();
    if (n.bloom) {
      ctx.fillStyle = PALETTE.gold;
      ctx.beginPath(); ctx.arc(r.x + r.w - 8, r.y + 8, 9, 0, Math.PI * 2); ctx.fill();
      text(ctx, '✿', r.x + r.w - 8, r.y + 9, 13, '#7a4a21', '700');
    }
    if (n.dead) text(ctx, '✕', r.x + 14, r.y + 12, 12, PALETTE.wilt, '700');
    text(ctx, n.word.split('').join(' '), n.x, n.y + 1, 26, n.dead ? PALETTE.wilt : PALETTE.ink, '700');
  }
}

function drawHud(ctx, world) {
  ctx.fillStyle = 'rgba(43,33,24,0.85)';
  roundRect(ctx, 16, 12, 260, 56, 10); ctx.fill();
  text(ctx, `MOVES  ${world.moves}/${MAX_MOVES}`, 30, 30, 17, '#fffaf0', '700', 'left');
  let leaves = '';
  for (let i = 0; i < MAX_MISTAKES; i++) leaves += i < MAX_MISTAKES - world.mistakes ? '🍃' : '🥀';
  text(ctx, leaves, 30, 54, 17, '#fffaf0', '400', 'left');
  ctx.fillStyle = 'rgba(43,33,24,0.85)';
  roundRect(ctx, 490, 12, 300, 56, 10); ctx.fill();
  text(ctx, `SCORE  ${world.score}`, 640, 30, 24, '#ffd75e', '700');
  const prog = Math.min(1, world.score / TARGET_SCORE);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  roundRect(ctx, 520, 52, 240, 8, 4); ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  roundRect(ctx, 520, 52, 240 * prog, 8, 4); ctx.fill();
  ctx.fillStyle = 'rgba(43,33,24,0.85)';
  roundRect(ctx, 1004, 12, 260, 56, 10); ctx.fill();
  text(ctx, `✿ BLOOMS  ${world.blooms}`, 1140, 30, 17, '#ffd75e', '700');
  text(ctx, `BEST ${world.best} · HINTS ${world.hintsLeft}`, 1140, 54, 13, '#fffaf0', '400');
}

function drawInput(ctx, world) {
  const parent = parentWord(world);
  ctx.fillStyle = 'rgba(255,250,240,0.92)';
  ctx.strokeStyle = PALETTE.tileEdge;
  ctx.lineWidth = 2;
  roundRect(ctx, 390, 596, 500, 52, 12); ctx.fill(); ctx.stroke();
  const shown = world.typed ? world.typed.split('').join(' ') : '_ '.repeat(parent.word.length).trim();
  text(ctx, shown, 640, 614, 26, PALETTE.ink, '700');
  text(ctx, `growing off “${parent.word}” — change 1 letter, or add 1`, 640, 638, 13, PALETTE.muted, '400');
  if (world.hintWord) text(ctx, `Hint: try “${world.hintWord}”`, 640, 668, 14, PALETTE.green, '700');
}

function drawPanels(ctx, world) {
  // Golden-word clue, bottom left.
  ctx.fillStyle = 'rgba(255,250,240,0.9)';
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2;
  roundRect(ctx, 16, 596, 340, 52, 12); ctx.fill(); ctx.stroke();
  const g = world.golden || '??????';
  text(ctx, `Golden word: ${g.length} letters, starts with ${g[0]}`, 186, 614, 15, PALETTE.ink, '700');
  text(ctx, `Reach it for +${25} points`, 186, 636, 12, PALETTE.muted, '400');
  // Controls, bottom right.
  text(ctx, 'Click a word · Type · Enter plant · H hint · P pause · R restart', 1264, 622, 13, PALETTE.muted, '400', 'right');
  // Message line.
  if (world.message) text(ctx, world.message, 640, 84, 15, PALETTE.ink, '400');
  // Banner.
  if (world.banner) {
    const col = world.banner.kind === 'bad' ? PALETTE.red : world.banner.kind === 'gold' ? '#8a5a00' : PALETTE.green;
    ctx.fillStyle = world.banner.kind === 'bad' ? 'rgba(192,57,43,0.12)' : 'rgba(232,169,28,0.18)';
    roundRect(ctx, 440, 96, 400, 32, 10); ctx.fill();
    text(ctx, world.banner.text, 640, 113, 16, col, '700');
  }
}

function drawTitle(ctx, world) {
  ctx.fillStyle = 'rgba(43,33,24,0.55)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = PALETTE.paper;
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3;
  roundRect(ctx, 290, 110, 700, 470, 18); ctx.fill(); ctx.stroke();
  text(ctx, '🌳  WORDWOOD', 640, 160, 52, PALETTE.canopy, '700');
  text(ctx, 'Grow a tree of words.', 640, 210, 24, PALETTE.ink, '700');
  text(ctx, 'Start from one small root word. Every new word must grow', 640, 250, 17, PALETTE.ink, '400');
  text(ctx, 'off a word already on the tree — change exactly ONE letter,', 640, 274, 17, PALETTE.ink, '400');
  text(ctx, 'or add exactly ONE letter. Branch anywhere: that is the game.', 640, 298, 17, PALETTE.ink, '400');
  text(ctx, 'CAT  →  COT  →  COAT  →  COAST  →  COASTS ✿', 640, 344, 22, PALETTE.green, '700');
  text(ctx, '12 moves · 3 wilted leaves end the game · 100 points blooms the tree', 640, 384, 16, PALETTE.muted, '400');
  text(ctx, '6-letter words bloom (+15) · golden word (+25) · deep root x3 (+10)', 640, 408, 16, PALETTE.muted, '400');
  text(ctx, 'Click a word to select it · Type letters · Enter to plant', 640, 448, 16, PALETTE.ink, '700');
  text(ctx, 'Backspace delete · Esc clear · H hint (−5, 3 per game) · P pause · R restart', 640, 474, 16, PALETTE.ink, '400');
  text(ctx, 'Click or press Enter to start growing', 640, 528, 20, PALETTE.gold, '700');
  if (world.best > 0) text(ctx, `Best score: ${world.best}`, 640, 556, 15, PALETTE.muted, '400');
}

function drawPaused(ctx, world) {
  ctx.fillStyle = 'rgba(43,33,24,0.55)';
  ctx.fillRect(0, 0, W, H);
  text(ctx, 'Paused', 640, 330, 48, '#fffaf0', '700');
  text(ctx, 'Press P or click to keep growing', 640, 390, 18, '#fffaf0', '400');
}

function drawOver(ctx, world) {
  ctx.fillStyle = 'rgba(43,33,24,0.6)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = PALETTE.paper;
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3;
  roundRect(ctx, 340, 120, 600, 440, 18); ctx.fill(); ctx.stroke();
  const title = world.over === 'bloom' ? '🌸 The tree blooms!' : world.over === 'wilt' ? '🥀 The tree wilted' : '🌿 A fine young tree';
  text(ctx, title, 640, 170, 36, PALETTE.canopy, '700');
  text(ctx, `Final score: ${world.score}  (target ${TARGET_SCORE})`, 640, 220, 22, PALETTE.ink, '700');
  text(ctx, `Words grown: ${world.nodes.length} · Blooms: ${world.blooms} · Best: ${world.best}`, 640, 252, 16, PALETTE.muted, '400');
  const words = world.nodes.map((n) => n.word).join('  →  ');
  text(ctx, 'Your tree:', 640, 292, 15, PALETTE.muted, '400');
  // Word list, wrapped.
  ctx.fillStyle = PALETTE.ink;
  ctx.font = "700 17px Georgia, 'Times New Roman', serif";
  ctx.textAlign = 'center';
  const maxW = 520;
  const parts = words.split('  →  ');
  let line = '';
  let y = 322;
  for (const p of parts) {
    const test = line ? `${line} → ${p}` : p;
    if (ctx.measureText(test).width > maxW && line) { ctx.fillText(line, 640, y); y += 26; line = p; }
    else line = test;
  }
  if (line) ctx.fillText(line, 640, y);
  if (world.over === 'bloom') text(ctx, 'You beat the target — the garden remembers this tree.', 640, y + 44, 16, PALETTE.green, '700');
  else if (world.over === 'wilt') text(ctx, 'Three wilted leaves. The roots are still good — try again.', 640, y + 44, 16, PALETTE.red, '700');
  else text(ctx, 'Twelve moves, tree still standing. A few more blooms next time.', 640, y + 44, 16, PALETTE.muted, '400');
  text(ctx, 'Press R or click to grow again', 640, 520, 20, PALETTE.gold, '700');
}

export function draw(ctx, world) {
  drawBackground(ctx, world);
  drawTree(ctx, world);
  drawHud(ctx, world);
  if (world.screen === 'play' || world.screen === 'paused') {
    drawInput(ctx, world);
    drawPanels(ctx, world);
  }
  if (world.screen === 'title') drawTitle(ctx, world);
  else if (world.screen === 'paused') drawPaused(ctx, world);
  else if (world.screen === 'over') drawOver(ctx, world);
  // Dead-leaf hint: words with no children left show a wilt mark (drawn in drawTree).
  void childrenOf;
}
