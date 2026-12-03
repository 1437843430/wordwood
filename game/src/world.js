// Wordwood state: pure logic, no DOM, so Node can test it and the browser can run it.
import {
  MAX_MOVES, MAX_MISTAKES, MAX_HINTS, HINT_COST, TARGET_SCORE,
  BLOOM_BONUS, GOLDEN_BONUS, DEEP_ROOT_BONUS, MIN_WORD, MAX_WORD,
  RARE_LETTERS, ROOTS,
} from './config.js';
import { isWord, diffKind, childrenOf, goldenWord } from './words.js';

export function diffCount(a, b) {
  if (a.length !== b.length) return -1;
  let d = 0;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) d++;
  return d;
}

export function scoreFor(word, depth) {
  let s = word.length * 5 + depth * 2;
  for (const ch of word) s += RARE_LETTERS[ch] || 0;
  return s;
}

export function createWorld(seed) {
  const root = ROOTS[seed] || ROOTS[1];
  const world = {
    seed,
    root,
    golden: goldenWord(root),
    nodes: [{ id: 0, word: root, parentId: null, depth: 0, x: 640, y: 545, bloom: false, golden: false, dead: false }],
    nextId: 1,
    selectedId: 0,
    typed: '',
    hintWord: null,
    score: 0,
    moves: 0,
    mistakes: 0,
    hintsLeft: MAX_HINTS,
    blooms: 0,
    chain: 0,
    lastId: 0,
    screen: 'title', // title | play | paused | over
    over: null, // bloom | grown | wilt
    message: 'Click a word, then type a new one.',
    banner: null,
    best: 0,
  };
  layout(world);
  updateDead(world);
  return world;
}

export function onTreeSet(world) {
  return new Set(world.nodes.map((n) => n.word));
}

export function layout(world) {
  const byDepth = new Map();
  let maxDepth = 0;
  for (const n of world.nodes) {
    maxDepth = Math.max(maxDepth, n.depth);
    if (!byDepth.has(n.depth)) byDepth.set(n.depth, []);
    byDepth.get(n.depth).push(n);
  }
  // Vertical step shrinks as the tree grows tall, so the top word always stays
  // below the HUD and message lines (top of the tree never goes above y~150).
  const vStep = Math.min(62, 400 / Math.max(1, maxDepth));
  for (const [depth, list] of byDepth) {
    const n = list.length;
    const step = n <= 1 ? 0 : Math.min(210, 900 / (n - 1));
    list.forEach((node, i) => {
      node.x = 640 + (i - (n - 1) / 2) * step;
      node.y = 560 - depth * vStep;
    });
  }
}

export function updateDead(world) {
  const onTree = onTreeSet(world);
  for (const n of world.nodes) n.dead = childrenOf(n.word, onTree).length === 0;
}

export function tileRect(node) {
  const w = node.word.length * 34 + 26;
  return { x: node.x - w / 2, y: node.y - 22, w, h: 44 };
}

export function nodeAt(world, x, y) {
  for (let i = world.nodes.length - 1; i >= 0; i--) {
    const r = tileRect(world.nodes[i]);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return world.nodes[i];
  }
  return null;
}

export function parentWord(world) {
  return world.nodes.find((n) => n.id === world.selectedId) || world.nodes[0];
}

function fail(world, reason) {
  world.mistakes += 1;
  world.message = reason;
  world.banner = { text: reason, kind: 'bad' };
  if (world.mistakes >= MAX_MISTAKES) finish(world, 'wilt');
  return { ok: false, reason };
}

// Plant the typed word off the selected parent. Returns { ok, reason? }.
export function plant(world) {
  const word = world.typed.trim().toUpperCase();
  const parent = parentWord(world);
  if (world.screen !== 'play') return { ok: false, reason: 'Not playing' };
  if (word.length < MIN_WORD) return fail(world, 'Too short — 3 letters at least.');
  if (word.length > MAX_WORD) return fail(world, 'Too long — 6 letters max.');
  if (!isWord(word)) return fail(world, `"${word}" is not a word I know.`);
  if (onTreeSet(world).has(word)) return fail(world, `"${word}" is already on the tree.`);
  const kind = diffKind(parent.word, word);
  if (kind === 'other') {
    if (word.length === parent.word.length) {
      return fail(world, `That changed ${diffCount(parent.word, word)} letters — change only 1.`);
    }
    return fail(world, 'Add exactly 1 letter, or change 1.');
  }
  const depth = parent.depth + 1;
  let gained = scoreFor(word, depth);
  const node = {
    id: world.nextId++, word, parentId: parent.id, depth,
    x: 640, y: 545, bloom: word.length === 6, golden: word === world.golden, dead: false,
  };
  world.nodes.push(node);
  world.moves += 1;
  world.score += gained;
  world.hintWord = null;
  world.typed = '';
  // Deep root: three plants in a row off the newest word.
  world.chain = parent.id === world.lastId ? world.chain + 1 : 1;
  world.lastId = node.id;
  world.selectedId = node.id;
  let extra = '';
  if (node.bloom) {
    world.blooms += 1;
    world.score += BLOOM_BONUS;
    extra += ` Bloom! +${BLOOM_BONUS}.`;
  }
  if (node.golden) {
    world.score += GOLDEN_BONUS;
    extra += ` Golden word! +${GOLDEN_BONUS}.`;
  }
  if (world.chain === 3) {
    world.score += DEEP_ROOT_BONUS;
    extra += ` Deep root! +${DEEP_ROOT_BONUS}.`;
    world.chain = 0;
  }
  world.message = `"${word}" planted off "${parent.word}" — +${gained} points.${extra}`;
  world.banner = { text: `"${word}" +${gained}${extra}`, kind: node.bloom || node.golden ? 'gold' : 'good' };
  layout(world);
  updateDead(world);
  if (world.moves >= MAX_MOVES) finish(world, world.score >= TARGET_SCORE ? 'bloom' : 'grown');
  return { ok: true, word, gained };
}

export function hint(world) {
  if (world.screen !== 'play') return null;
  if (world.hintsLeft <= 0) {
    world.message = 'No hints left.';
    return null;
  }
  const parent = parentWord(world);
  const kids = childrenOf(parent.word, onTreeSet(world)).sort((a, b) => b.length - a.length);
  if (!kids.length) {
    world.message = `"${parent.word}" has no children left — branch from another word.`;
    return null;
  }
  world.hintsLeft -= 1;
  world.score = Math.max(0, world.score - HINT_COST);
  world.hintWord = kids[0];
  world.message = `Hint: "${parent.word}" can grow into "${kids[0]}" (-${HINT_COST} points).`;
  return kids[0];
}

export function finish(world, kind) {
  world.screen = 'over';
  world.over = kind;
  world.best = Math.max(world.best, world.score);
  world.banner = null;
}

export function startGame(world) {
  if (world.screen === 'title' || world.screen === 'over') world.screen = 'play';
}

export function restart(world) {
  const fresh = createWorld(world.seed);
  fresh.best = world.best;
  return fresh;
}
