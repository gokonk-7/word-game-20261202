// Boot and the one loop: input is read on events, the world advances in real time
// (the timer ticks down each frame), and the renderer repaints what is there.
// Screens: title, play, game over.
//
// ?seed=N fixes the blend order and rack shuffles. ?shot=1|2|3|4 (with &seed=N)
// stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { BEST_KEY, STEP } from './config.js';
import { createGame, EVENT_CORRECT, EVENT_HINT, EVENT_OVER, EVENT_ROUND_LOST, EVENT_SOLVED, EVENT_WRONG, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './game.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';
import { sfx } from './audio.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

// mulberry32: the same seed gives the same game, which makes screenshots repeatable.
function createRandom(seedValue) {
  let a = seedValue | 0;
  return function random() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const app = document.getElementById('app');
const status = document.getElementById('status');
const game = createGame(createRandom(seed));
const renderer = createRenderer(app);

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, game);
  let painted = 0;
  function paint() {
    renderer.draw(game.state, scene.best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let best = readBest();
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    game.startGame();
    sfx.click();
    announce(`Playing. Round 1 of 10. ${game.state.blend[0]} plus ${game.state.blend[1]}.`);
  }

  function endGame() {
    if (game.state.score > best) {
      best = game.state.score;
      saveBest(best);
    }
    announce(`Game over. Score ${game.state.score}. Best ${best}.`);
  }

  function handleEvent(events) {
    if (events & EVENT_CORRECT) sfx.correct();
    if (events & EVENT_WRONG) sfx.wrong();
    if (events & EVENT_HINT) sfx.hint();
    if (events & EVENT_SOLVED) sfx.solved();
    if (events & EVENT_ROUND_LOST) sfx.lost();
    if (events & EVENT_OVER) endGame();
  }

  renderer.bind({
    start: () => {
      if (game.state.screen === SCREEN_TITLE || game.state.screen === SCREEN_OVER) startGame();
    },
    confirm: () => {
      if (game.state.screen === SCREEN_TITLE || game.state.screen === SCREEN_OVER) startGame();
    },
    pick: (i) => handleEvent(game.pickTile(i)),
    type: (ch) => handleEvent(game.typeLetter(ch)),
    backspace: () => game.backspace(),
    hint: () => handleEvent(game.hint()),
  });

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, STEP * 5);
    last = now;
    if (game.state.screen === SCREEN_PLAY) handleEvent(game.tick(dt));
    renderer.draw(game.state, best);
  }

  // Leaving the tab pauses the clock rather than letting the timer run unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) last = performance.now();
  });

  announce('WordForge. Press Enter or click Start forging to play.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
