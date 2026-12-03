// Tidewords' boot: build the board, start a fresh game, wire the
// controls, and paint the first frame. A ?shot=cover|play|end query stages
// a screenshot scene instead of a live game; ?seed= fixes the tide's
// draws, so a scene (or a replay) always deals the same letters.
import { buildBoard, render, showHowTo } from './render.js';
import { bindControls, loadBest } from './input.js';
import { newGame } from './world.js';
import { stageShot } from './shots.js';
import { seedFromString } from './random.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = params.get('seed');

function startGame() {
  const seed = seedParam !== null
    ? (Number.isInteger(Number(seedParam)) ? Number(seedParam) : seedFromString(seedParam))
    : undefined;
  let game;
  let howtoOpen = true;
  if (shot !== null) {
    const staged = stageShot(shot);
    game = staged.game;
    howtoOpen = staged.howto;
    game.message = staged.message;
  } else {
    game = newGame(seed);
  }

  const bestEl = document.getElementById('best');
  bestEl.textContent = String(loadBest());

  const controls = bindControls(game, () => render(game));
  buildBoard(controls.onTile);
  render(game);
  showHowTo(howtoOpen);
  // In a staged scene the How to Play overlay is the cover; in live play
  // it opens once, over the fresh board, and the player closes it to start.
}

startGame();
