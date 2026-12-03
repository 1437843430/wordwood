[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/1437843430/wordwood/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/1437843430/wordwood/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# Wordwood — Grow a Tree of Words

A small, complete, original word game. You grow a living word tree from one
small root word. Every new word must grow off a word already on the tree, by
changing exactly ONE letter, or by adding exactly ONE letter. You can branch
off ANY word on the tree, not just the last one — choosing where to branch is
the game.

## How to play

1. Click any word on the tree to select it as the parent.
2. Type a new word (3–6 letters).
3. Press Enter to plant it. A valid word sprouts as a new branch.

Example, from the root CAT:

```
CAT → COT → COAT → COAST → COASTS ✿
```

- CAT → COT: one letter changed.
- COT → COAT: one letter added.
- COAT → COAST: one letter added.
- COAST → COASTS: one letter added — a 6-letter word blooms.

## Rules

- 12 moves per game. 3 wilted leaves (invalid attempts) end the game.
- Score 100 points to bloom the tree and win.
- A planted word scores its length × 5, +2 per depth, plus rare letters
  (J/Q/X/Z +4, K/V/W/Y +2).
- A 6-letter word BLOOMS: +15 and a gold flower on that branch.
- Every seed has a hidden golden word (6 letters, reachable from the root);
  reaching it scores +25. The clue panel shows its length and first letter.
- Three plants in a row off the newest word is a Deep Root: +10.
- Hints (H) show one valid child of the selected word: −5 points, 3 per game.
- A word with no children left is a dead leaf, marked ✕ — branch elsewhere.

## Controls

Click a word to select it · Type letters · Enter plant · Backspace delete ·
Esc clear · H hint · P pause · M mute · R restart · Click / Enter to start.

## Screenshots

1. `1-start.jpg` — title screen over the sapling, root CAT.
2. `2-play.jpg` — mid-game, 7 words planted, FOAL typed off COAL.
3. `3-bloom.jpg` — COASTS bloomed (the golden word), ROASTS bloomed too.
4. `4-end.jpg` — game over after 12 moves, final score 522, tree in bloom.

## Run it

Serve `game/` with any static server and open `index.html` in desktop Chrome:

```
node serve.ts        # then open http://localhost:8080
```

No install, no network, no build step. All words live in
`game/src/words.js` (1,537 common English words, 3–6 letters); the game is
deterministic per seed (`?seed=1`, `?shot=start|play|bloom|end`).
