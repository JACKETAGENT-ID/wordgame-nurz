// Tidewords' view: every pixel the player sees is drawn here, from the
// game state and nothing else — the board, the word in progress, the chain,
// the history, the end screen, and the floating +points feedback.
import { BOARD, MIN_WORD } from './config.js';
import { doomedIndexes, finalRank, isChain, pickedWord, previewScore } from './world.js';

const $ = (id) => document.getElementById(id);

/** Build the 36 tile buttons once; render() only updates their faces. */
export function buildBoard(onTile) {
  const board = $('board');
  board.innerHTML = '';
  for (let i = 0; i < BOARD.cols * BOARD.rows; i += 1) {
    const tile = document.createElement('button');
    tile.className = 'tile';
    tile.type = 'button';
    tile.dataset.index = String(i);
    tile.addEventListener('click', () => onTile(i));
    board.appendChild(tile);
  }
}

/** Paint the whole screen from `game` (board, HUD, word, history, end). */
export function render(game) {
  const doomed = new Set(doomedIndexes(game));
  const tiles = document.querySelectorAll('#board .tile');
  game.tiles.forEach((tile, i) => {
    const el = tiles[i];
    el.textContent = tile.letter;
    const pts = document.createElement('span');
    pts.className = 'pts';
    pts.textContent = tile.points;
    el.appendChild(pts);
    if (tile.age >= 2) {
      const age = document.createElement('span');
      age.className = 'age';
      age.textContent = '~'.repeat(Math.min(3, tile.age - 1));
      el.appendChild(age);
    }
    el.classList.toggle('old', tile.age >= 2 && !doomed.has(i));
    el.classList.toggle('doomed', doomed.has(i));
    el.classList.toggle('picked', game.picked.includes(i));
    el.disabled = game.over;
    el.title = doomed.has(i)
      ? `${tile.letter} — the next tide washes this letter away`
      : `${tile.letter}, ${tile.points} points`;
  });

  $('score').textContent = String(game.score);
  $('wave').textContent = `${game.over ? 10 : game.wave} / 10`;

  const word = pickedWord(game);
  const current = $('current-word');
  if (word.length === 0) {
    current.innerHTML = '<span class="hint">Click letters or type</span>';
    $('word-score').textContent = '';
  } else {
    current.textContent = word;
    const preview = previewScore(game);
    $('word-score').textContent = preview > 0
      ? `worth ${preview} points${isChain(game, word) ? ' — 🔗 chain ×2!' : ''} — press Submit or Enter`
      : word.length < MIN_WORD
        ? `${MIN_WORD - word.length} more letter${MIN_WORD - word.length === 1 ? '' : 's'} for a word`
        : 'not a word the tide knows — keep building or clear it';
  }
  $('submit-btn').disabled = game.over || previewScore(game) === 0;

  const chain = $('chain');
  if (game.lastWord === null) {
    chain.innerHTML = '🔗 Chain: — <span>start a word with the last letter of your previous word for ×2</span>';
  } else {
    const next = game.lastWord.slice(-1);
    chain.innerHTML = `🔗 Chain: last word ended in <span class="on">${next}</span> — start with ${next} for ×2`;
  }

  const history = $('history');
  history.innerHTML = '';
  for (const entry of game.history.slice(-6).reverse()) {
    const li = document.createElement('li');
    const wordEl = document.createElement('b');
    wordEl.textContent = entry.word + (entry.chained ? ' 🔗' : '');
    const ptsEl = document.createElement('span');
    ptsEl.textContent = `+${entry.points}`;
    li.appendChild(wordEl);
    li.appendChild(ptsEl);
    history.appendChild(li);
  }

  $('message').textContent = game.message;
  $('status').textContent = game.message;

  const end = $('end');
  if (game.over) {
    end.classList.remove('hidden');
    $('final-score').textContent = String(game.score);
    const words = game.history.length;
    const longest = game.history.reduce((m, e) => Math.max(m, e.word.length), 0);
    $('final-words').textContent = `${words} word${words === 1 ? '' : 's'} found · longest word ${longest} letters · best chain ${game.history.filter((e) => e.chained).length} ×2`;
    $('final-rank').textContent = finalRank(game.score);
  } else {
    end.classList.add('hidden');
  }
}

/** A floating "+points" that rises off the board where the word was built. */
export function floatPoints(text) {
  const layer = $('float-layer');
  const el = document.createElement('div');
  el.className = 'floatpts';
  el.textContent = text;
  el.style.left = `${18 + Math.random() * 55}%`;
  el.style.top = '38%';
  layer.appendChild(el);
  setTimeout(() => el.remove(), 1500);
}

/** Show or hide the How to Play overlay. */
export function showHowTo(show) {
  $('howto').classList.toggle('hidden', !show);
}
