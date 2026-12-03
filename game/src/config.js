// Every tuning number and colour for Tidewords, in one place.
// The board is a fixed 6x6 grid; the renderer scales it to the window,
// so no rule below depends on the screen size.

/** Fixed simulation step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Board size and the tide's rhythm. */
export const BOARD = { cols: 6, rows: 6 };
export const TIDE_IN = 3; // new letters each wave
export const TIDE_OUT = 3; // oldest letters washed away each wave
export const WAVES = 10; // waves per game
export const MIN_WORD = 3; // shortest word that scores

/** Letter point values by rarity: common letters 1, Q and Z 10. */
export const LETTER_POINTS = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8,
  K: 5, L: 1, M: 3, N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1,
  U: 1, V: 4, W: 4, X: 8, Y: 4, Z: 10,
};

/**
 * How often each letter washes in, as weights (English letter frequency,
 * rounded): E is the most common driftwood, Q and Z the rarest shells.
 */
export const LETTER_WEIGHTS = {
  A: 82, B: 15, C: 28, D: 43, E: 127, F: 22, G: 20, H: 61, I: 70,
  J: 2, K: 8, L: 40, M: 24, N: 67, O: 75, P: 19, Q: 1, R: 60,
  S: 63, T: 91, U: 28, V: 10, W: 24, X: 2, Y: 20, Z: 1,
};

/** Chain bonus: a word starting with the previous word's last letter scores x2. */
export const CHAIN_MULTIPLIER = 2;

/** End-of-game ranks by final score. */
export const RANKS = [
  { min: 400, title: '🏆 Tide Master — the sea itself spells for you!' },
  { min: 280, title: '🐚 Shell Collector — a fine haul from the shore!' },
  { min: 170, title: '🦀 Beachcomber — solid words, steady tide!' },
  { min: 90, title: '🐟 Minnow — the tide was kind, keep practising!' },
  { min: 0, title: '🌊 Driftwood — the sea took your letters, try again!' },
];

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'tidewords.best';

export const PALETTE = {
  sea: '#0e7c86',
  seaDeep: '#0a5a66',
  sand: '#f2e3c6',
  sandDark: '#e0c99a',
  foam: '#eafaf7',
  ink: '#20303a',
  coral: '#e8734a',
  gold: '#f2b705',
  tile: '#fff8e7',
  tileOld: '#e8d5a8',
  tilePick: '#ffd166',
  text: '#20303a',
  muted: '#5a6a72',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
