// Wordwood staged screenshots: every shot is a state the real game reaches,
// built by playing real moves through world.js — never hand-placed fake words.
import { createWorld, plant, startGame, onTreeSet } from './world.js';
import { childrenOf } from './words.js';

// Plant `word` off the node whose word is `parentWord`.
function plantOff(world, parentWord, word) {
  const parent = world.nodes.find((n) => n.word === parentWord);
  if (!parent) return false;
  world.selectedId = parent.id;
  world.typed = word;
  return plant(world).ok;
}

// Greedy 12-move game: longest child of the newest word, else of any word.
function greedyGame(world) {
  startGame(world);
  let tip = world.nodes[0];
  while (world.moves < 12 && world.screen === 'play') {
    let next = null;
    let parent = null;
    for (const cand of childrenOf(tip.word, onTreeSet(world))) {
      if (!next || cand.length > next.length) { next = cand; parent = tip; }
    }
    if (!next) {
      for (const n of world.nodes) {
        for (const cand of childrenOf(n.word, onTreeSet(world))) {
          if (!next || cand.length > next.length) { next = cand; parent = n; }
        }
      }
    }
    if (!next || !parent) break;
    world.selectedId = parent.id;
    world.typed = next;
    if (!plant(world).ok) break;
    tip = world.nodes[world.nodes.length - 1];
  }
  return world;
}

export function stageShot(name, seed) {
  const world = createWorld(seed);
  if (name === 'start') return world;
  startGame(world);
  if (name === 'play') {
    // Two branches off the root, so the shot shows the tree forking:
    // CAT -> COT -> COAT -> BOAT on one side, CAT -> BAT -> BAG -> BANG on the other.
    plantOff(world, 'CAT', 'COT');
    plantOff(world, 'COT', 'COAT');
    plantOff(world, 'COAT', 'BOAT');
    plantOff(world, 'CAT', 'BAT');
    plantOff(world, 'BAT', 'BAG');
    plantOff(world, 'BAG', 'BANG');
    // Mid-typing preview: BANG selected, BANK typed (BANG -> BANK is 1 change).
    const bang = world.nodes.find((n) => n.word === 'BANG');
    if (bang) world.selectedId = bang.id;
    world.typed = 'BANK';
    world.message = '“BANG” can grow into “BANK” — press Enter to plant it.';
    return world;
  }
  if (name === 'bloom') {
    // COAT -> COAST is +1 letter, COAST -> COASTS is +1: the golden word blooms.
    plantOff(world, 'CAT', 'COT');
    plantOff(world, 'COT', 'COAT');
    plantOff(world, 'COAT', 'COAST');
    plantOff(world, 'COAST', 'COASTS');
    plantOff(world, 'COASTS', 'ROASTS');
    return world;
  }
  if (name === 'end') return greedyGame(world);
  return world;
}

export const SHOT_NAMES = ['start', 'play', 'bloom', 'end'];
