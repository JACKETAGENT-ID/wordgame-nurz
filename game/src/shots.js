// The screenshot scenes behind ?shot=cover|play|end. Each one plays the
// real rules forward from a fresh seeded game, so the frame is what a
// short game really looks like and the same seed always gives the same
// frame. No scene edits the DOM by hand: every move goes through the
// world's own submitWord / passWave, the way a player's would.
import { WORDS } from './words.js';
import { bestWordOnBoard, newGame, passWave, scoreWord, spellWord, submitWord } from './world.js';
import { floatPoints } from './render.js';

/** The seed every scene uses, so the screenshots are reproducible. */
export const SHOT_SEED = 20261203;

/**
 * Stage the named scene on a fresh game and return what the screen should
 * show: which overlay is open and the message to display. Any other name
 * is the cover.
 */
export function stageShot(name) {
  const game = newGame(SHOT_SEED);
  if (name === 'play') return stagePlay(game);
  if (name === 'end') return stageEnd(game);
  return { game, howto: true, message: 'Welcome to the shore. The tide is in — build your first word!' };
}

/**
 * Mid-game: play two waves with the autopilot (a real word, then a chain
 * word when the board allows one), then leave a third word half-built on
 * the board so the shot shows letters picked, points previewed and the
 * chain alive.
 */
function stagePlay(game) {
  playBestWord(game, false);
  playBestWord(game, true);
  const best = bestWordOnBoard(game, WORDS);
  if (best !== null) {
    const picks = spellWord(game, best.word);
    if (picks !== null) game.picked = picks.slice(0, 3);
  }
  game.message = 'Mid-game: two words banked, a third half-built — the tide is coming for the orange letters!';
  return { game, howto: false, message: game.message };
}

/** The end screen: play all ten waves with the autopilot, then stop. */
function stageEnd(game) {
  while (!game.over) playBestWord(game, false);
  game.message = `The tide goes out — final score ${game.score}.`;
  return { game, howto: false, message: game.message };
}

/**
 * Play one wave: spell the best word and submit it (a chain word when
 * asked and one exists); when the board holds no word at all, pass the
 * wave and let the tide refresh the letters.
 */
function playBestWord(game, preferChain = false) {
  if (game.over) return;
  let best = bestWordOnBoard(game, WORDS);
  if (preferChain && game.lastWord !== null) {
    const chainStart = game.lastWord.slice(-1);
    let chained = null;
    for (const word of WORDS) {
      if (word[0] !== chainStart || word.length < 3) continue;
      if (spellWord(game, word) === null) continue;
      const points = scoreWord(game, word);
      if (chained === null || points > chained.points) chained = { word, points };
    }
    if (chained !== null) best = chained;
  }
  if (best === null) {
    passWave(game);
    return;
  }
  const picks = spellWord(game, best.word);
  if (picks === null) {
    passWave(game);
    return;
  }
  game.picked = picks;
  const result = submitWord(game);
  if (result.ok) floatPoints(`+${result.points}${result.chained ? ' 🔗' : ''}`);
}
