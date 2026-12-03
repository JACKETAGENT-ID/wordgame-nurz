// Tidewords' controls: mouse clicks on tiles and keyboard typing, wired
// to the world. One word per wave; Enter submits, Backspace undoes a
// letter, Escape clears the word, H opens How to Play.
import { BEST_KEY } from './config.js';
import { floatPoints, render, showHowTo } from './render.js';
import { passWave, pickedWord, previewScore, submitWord } from './world.js';

/** Read the saved best score (this browser only). */
export function loadBest() {
  try {
    return Number(localStorage.getItem(BEST_KEY) ?? 0) || 0;
  } catch {
    return 0;
  }
}

/** Save a new best score. */
export function saveBest(score) {
  try {
    localStorage.setItem(BEST_KEY, String(score));
  } catch {
    // Private mode or no storage: the game still plays.
  }
}

/** Wire every button and key to `game`; `onChange` repaints after each move. */
export function bindControls(game, onChange) {
  const submitBtn = document.getElementById('submit-btn');
  const clearBtn = document.getElementById('clear-btn');
  const skipBtn = document.getElementById('skip-btn');
  const againBtn = document.getElementById('again-btn');
  const howtoBtn = document.getElementById('howto-btn');
  const howtoClose = document.getElementById('howto-close');

  function submit() {
    if (game.over) return;
    const word = pickedWord(game);
    const result = submitWord(game);
    if (!result.ok) {
      game.message = result.reason;
    } else {
      game.message = result.chained
        ? `🔗 "${word}" scores ${result.points} — chain ×2! The tide rolls in…`
        : `"${word}" scores ${result.points}! The tide rolls in…`;
      floatPoints(`+${result.points}${result.chained ? ' 🔗' : ''}`);
      if (game.over) {
        game.message = `The tide goes out — final score ${game.score}.`;
        if (game.score > loadBest()) saveBest(game.score);
      }
    }
    onChange();
  }

  function clear() {
    game.picked = [];
    game.message = 'Word cleared — build another one.';
    onChange();
  }

  function skip() {
    if (game.over) return;
    passWave(game);
    game.message = game.over
      ? 'The tide goes out — final score ' + game.score + '.'
      : 'No word this wave — the tide rolls in with fresh letters…';
    if (game.over && game.score > loadBest()) saveBest(game.score);
    onChange();
  }

  submitBtn.addEventListener('click', submit);
  clearBtn.addEventListener('click', clear);
  skipBtn.addEventListener('click', skip);
  againBtn.addEventListener('click', () => window.location.reload());
  howtoBtn.addEventListener('click', () => showHowTo(true));
  howtoClose.addEventListener('click', () => showHowTo(false));

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      showHowTo(false);
      clear();
      return;
    }
    if (document.getElementById('howto').classList.contains('hidden') === false) {
      if (event.key === 'Enter') showHowTo(false);
      return;
    }
    if (game.over) {
      if (event.key === 'Enter') window.location.reload();
      return;
    }
    if (event.key === 'Enter') { submit(); return; }
    if (event.key === 'Backspace') {
      game.picked.pop();
      game.message = 'Last letter removed.';
      onChange();
      return;
    }
    if (/^[a-zA-Z]$/.test(event.key)) {
      const letter = event.key.toUpperCase();
      const index = game.tiles.findIndex((tile, i) => tile.letter === letter && !game.picked.includes(i));
      if (index !== -1) {
        game.picked.push(index);
        onChange();
      }
      return;
    }
    if (event.key === 'h' || event.key === 'H') showHowTo(true);
  });

  return {
    /** Pick or unpick tile `index` by clicking it. */
    onTile(index) {
      if (game.over) return;
      const at = game.picked.indexOf(index);
      if (at !== -1) {
        game.picked.splice(at, 1);
      } else {
        game.picked.push(index);
      }
      game.message = pickedWord(game).length > 0
        ? `Building "${pickedWord(game)}" — ${previewScore(game) > 0 ? 'ready to submit!' : 'keep going…'}`
        : 'Welcome to the shore. The tide is in — build your first word!';
      onChange();
    },
    submit,
    clear,
    skip,
  };
}
