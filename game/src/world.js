// Tidewords' rules, as pure state: the board, the tide, the scoring.
// Nothing here touches the DOM, so the screenshot scenes and the tests
// can drive a whole game by calling these functions alone.
import {
  BOARD, CHAIN_MULTIPLIER, LETTER_POINTS, LETTER_WEIGHTS, MIN_WORD,
  RANKS, TIDE_IN, TIDE_OUT, WAVES,
} from './config.js';
import { mulberry32, weightedPick } from './random.js';
import { isWord } from './words.js';

/** One board tile: its letter, its point value, and how many waves it has survived. */
function makeTile(letter, age) {
  return { letter, points: LETTER_POINTS[letter] ?? 1, age };
}

/**
 * A fresh game. `seed` fixes the tide's draws, so the same seed always
 * deals the same letters; without one the seed comes from the clock.
 */
export function newGame(seed) {
  const usedSeed = seed ?? Math.floor(Math.random() * 0xffffffff);
  const rand = mulberry32(usedSeed);
  const tiles = [];
  for (let i = 0; i < BOARD.cols * BOARD.rows; i += 1) {
    tiles.push(makeTile(weightedPick(LETTER_WEIGHTS, rand), 0));
  }
  return {
    seed: usedSeed,
    rand,
    tiles,
    wave: 1,
    score: 0,
    picked: [], // indexes into tiles, in the order the player chose them
    history: [], // { word, points, chained } newest last
    lastWord: null,
    over: false,
    message: 'Welcome to the shore. The tide is in — build your first word!',
  };
}

/** The word the player has picked so far, as a string. */
export function pickedWord(game) {
  return game.picked.map((i) => game.tiles[i].letter).join('');
}

/** Points the picked word would score right now (0 when it is not a word yet). */
export function previewScore(game) {
  const word = pickedWord(game);
  if (word.length < MIN_WORD || !isWord(word)) return 0;
  return scoreWord(game, word);
}

/** The score for `word`: letter points × (length − 2), doubled on a chain. */
export function scoreWord(game, word) {
  let base = 0;
  for (const letter of word) base += LETTER_POINTS[letter] ?? 1;
  let points = base * Math.max(1, word.length - MIN_WORD + 1);
  if (isChain(game, word)) points *= CHAIN_MULTIPLIER;
  return points;
}

/** True when `word` starts with the last letter of the previous word. */
export function isChain(game, word) {
  return game.lastWord !== null && word.length > 0 && word[0] === game.lastWord.slice(-1);
}

/**
 * Submit the picked word. Returns { ok, points, chained, reason }.
 * A valid word scores, its tiles are spent, and the tide rolls: the
 * oldest tiles wash away, fresh letters wash in, and the wave advances.
 * The game ends after the last wave.
 */
export function submitWord(game) {
  const word = pickedWord(game);
  if (word.length < MIN_WORD) return { ok: false, reason: `A word needs at least ${MIN_WORD} letters — keep building!` };
  if (!isWord(word)) return { ok: false, reason: `"${word}" is not in the tide's dictionary — try another word.` };
  const points = scoreWord(game, word);
  const chained = isChain(game, word);
  game.score += points;
  game.history.push({ word, points, chained });
  game.lastWord = word;
  // Spend the picked tiles: they leave empty holes the tide fills.
  const spent = new Set(game.picked);
  game.tiles = game.tiles.filter((_, i) => !spent.has(i));
  game.picked = [];
  rollTide(game);
  return { ok: true, points, chained };
}

/** Pass the wave without a word: no points, but the tide still rolls. */
export function passWave(game) {
  game.picked = [];
  rollTide(game);
  return { ok: true, points: 0, chained: false };
}

/**
 * The tide rolls at the end of a wave: every surviving tile ages one wave,
 * the TIDE_OUT oldest tiles wash away, TIDE_IN fresh letters wash in, and
 * the wave counter advances. After the last wave the game is over.
 */
export function rollTide(game) {
  for (const tile of game.tiles) tile.age += 1;
  // Oldest first (ties: the earliest position on the board).
  const doomed = game.tiles
    .map((tile, i) => ({ tile, i }))
    .sort((a, b) => b.tile.age - a.tile.age || a.i - b.i)
    .slice(0, TIDE_OUT)
    .map(({ i }) => i);
  const doomedSet = new Set(doomed);
  game.tiles = game.tiles.filter((_, i) => !doomedSet.has(i));
  while (game.tiles.length < BOARD.cols * BOARD.rows) {
    game.tiles.push(makeTile(weightedPick(LETTER_WEIGHTS, game.rand), 0));
  }
  if (game.wave >= WAVES) {
    game.over = true;
  } else {
    game.wave += 1;
  }
}

/** The TIDE_OUT oldest tile indexes — the ones the next tide will wash away. */
export function doomedIndexes(game) {
  return game.tiles
    .map((tile, i) => ({ tile, i }))
    .sort((a, b) => b.tile.age - a.tile.age || a.i - b.i)
    .slice(0, TIDE_OUT)
    .map(({ i }) => i);
}

/** The rank line for a finished game, by final score. */
export function finalRank(score) {
  for (const rank of RANKS) if (score >= rank.min) return rank.title;
  return RANKS[RANKS.length - 1].title;
}

/**
 * Find the best-scoring word the board can spell right now (letter
 * multiset match, each tile once). Used by the screenshot autopilot and
 * by the play scene: it plays the way a sharp player would.
 */
export function bestWordOnBoard(game, dictionary) {
  const counts = {};
  for (const tile of game.tiles) counts[tile.letter] = (counts[tile.letter] ?? 0) + 1;
  let best = null;
  for (const word of dictionary) {
    if (word.length < MIN_WORD) continue;
    const need = {};
    let possible = true;
    for (const letter of word) {
      need[letter] = (need[letter] ?? 0) + 1;
      if (need[letter] > (counts[letter] ?? 0)) { possible = false; break; }
    }
    if (!possible) continue;
    const points = scoreWord(game, word);
    if (best === null || points > best.points) best = { word, points };
  }
  return best;
}

/**
 * Spell `word` with the board's tiles, returning the tile indexes in
 * order (each tile once), or null when the board cannot spell it.
 */
export function spellWord(game, word) {
  const used = new Set();
  const picks = [];
  for (const letter of word) {
    let found = -1;
    for (let i = 0; i < game.tiles.length; i += 1) {
      if (!used.has(i) && game.tiles[i].letter === letter) { found = i; break; }
    }
    if (found === -1) return null;
    used.add(found);
    picks.push(found);
  }
  return picks;
}
