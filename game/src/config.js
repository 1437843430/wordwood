// Wordwood tuning: one place for every number the game plays by.
export const W = 1280;
export const H = 720;
export const MAX_MOVES = 12;
export const MAX_MISTAKES = 3;
export const MAX_HINTS = 3;
export const HINT_COST = 5;
export const TARGET_SCORE = 100;
export const BLOOM_BONUS = 15;
export const GOLDEN_BONUS = 25;
export const DEEP_ROOT_BONUS = 10;
export const MIN_WORD = 3;
export const MAX_WORD = 6;
// Score: length x 5, +2 per depth, rare letters on top.
export const RARE_LETTERS = { J: 4, Q: 4, X: 4, Z: 4, K: 2, V: 2, W: 2, Y: 2 };
// Roots and the seeds they belong to. Seed 1 is the screenshot seed.
export const ROOTS = { 1: 'CAT', 2: 'SUN', 3: 'DOG', 4: 'BAT', 5: 'PIG' };
export const PALETTE = {
  paper: '#f7efdc',
  paperDark: '#efe3c2',
  canopy: '#2e6b34',
  canopyLight: '#4c9a4f',
  leaf: '#7ec850',
  trunk: '#7a4a21',
  branch: '#8a5a2b',
  tile: '#fffaf0',
  tileEdge: '#c9a86a',
  ink: '#2b2118',
  muted: '#6d5b43',
  gold: '#e8a91c',
  goldLight: '#ffd75e',
  red: '#c0392b',
  green: '#2e7d32',
  selected: '#e8a91c',
  wilt: '#9a8f7a',
};
