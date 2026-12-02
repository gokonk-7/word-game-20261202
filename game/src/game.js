// WordForge rules: pure state machine, no DOM here. render.js paints `state`.
import { BLENDS } from './data.js';
import {
  BASE_POINTS, DECOY_LETTERS, HINT_COST, MAX_WRONG_PER_ROUND,
  roundPoints, roundSeconds, START_HEARTS, TIME_BONUS_PER_SECOND,
  TIME_PENALTY_SECONDS, TOTAL_ROUNDS,
} from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

export const EVENT_NONE = 0;
export const EVENT_CORRECT = 1;
export const EVENT_WRONG = 2;
export const EVENT_SOLVED = 4;
export const EVENT_ROUND_LOST = 8;
export const EVENT_OVER = 16;
export const EVENT_HINT = 32;

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

function shuffle(list, random) {
  for (let i = list.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

export function createGame(random) {
  const state = {
    screen: SCREEN_TITLE,
    round: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    hearts: START_HEARTS,
    solved: 0,
    wrongTotal: 0,
    hintsUsed: 0,
    timeLeft: 0,
    blend: null,
    rack: [],
    typed: [],
    wrongInRound: 0,
    message: '',
    messageKind: '',
    order: [],
    lastGain: 0,
  };

  function setupRound() {
    const blend = BLENDS[state.order[state.round]];
    const letters = blend[2].split('');
    const decoys = [];
    while (decoys.length < DECOY_LETTERS) {
      const ch = LETTERS[Math.floor(random() * LETTERS.length)];
      if (!letters.includes(ch) && !decoys.includes(ch)) decoys.push(ch);
    }
    state.blend = blend;
    state.rack = shuffle(letters.map((ch) => ({ ch, used: false, locked: false }))
      .concat(decoys.map((ch) => ({ ch, used: false, locked: false, decoy: true }))), random);
    state.typed = [];
    state.wrongInRound = 0;
    state.timeLeft = roundSeconds(state.round);
    state.message = 'Spell the blend!';
    state.messageKind = '';
    state.lastGain = 0;
  }

  function startGame() {
    state.order = shuffle(BLENDS.map((_, i) => i), random).slice(0, TOTAL_ROUNDS);
    state.round = 0;
    state.score = 0;
    state.streak = 0;
    state.bestStreak = 0;
    state.hearts = START_HEARTS;
    state.solved = 0;
    state.wrongTotal = 0;
    state.hintsUsed = 0;
    state.screen = SCREEN_PLAY;
    setupRound();
  }

  function loseRound(reason) {
    state.hearts -= 1;
    state.streak = 0;
    state.message = `${reason} The blend was ${state.blend[2]}.`;
    state.messageKind = 'bad';
    if (state.hearts <= 0) {
      state.screen = SCREEN_OVER;
      return EVENT_ROUND_LOST | EVENT_OVER;
    }
    state.round += 1;
    if (state.round >= TOTAL_ROUNDS) {
      state.screen = SCREEN_OVER;
      return EVENT_ROUND_LOST | EVENT_OVER;
    }
    setupRound();
    return EVENT_ROUND_LOST;
  }

  function solveRound() {
    const gain = roundPoints(Math.ceil(state.timeLeft), state.streak);
    state.score += gain;
    state.lastGain = gain;
    state.solved += 1;
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    state.message = `+${gain} points! ${state.blend[2]} forged!`;
    state.messageKind = 'good';
    if (state.round + 1 >= TOTAL_ROUNDS) {
      state.screen = SCREEN_OVER;
      return EVENT_SOLVED | EVENT_OVER;
    }
    state.round += 1;
    setupRound();
    return EVENT_SOLVED;
  }

  /** Pick the tile at rack index `i`; returns an event bitmask. */
  function pickTile(i) {
    if (state.screen !== SCREEN_PLAY || !state.rack[i] || state.rack[i].used) return EVENT_NONE;
    const tile = state.rack[i];
    const want = state.blend[2][state.typed.length];
    if (tile.ch === want) {
      tile.used = true;
      tile.locked = true;
      state.typed.push(tile.ch);
      if (state.typed.length === state.blend[2].length) return solveRound();
      return EVENT_CORRECT;
    }
    tile.used = true;
    state.wrongInRound += 1;
    state.wrongTotal += 1;
    state.streak = 0;
    state.timeLeft = Math.max(0, state.timeLeft - TIME_PENALTY_SECONDS);
    state.message = `Nope — ${tile.ch} is not next. -${TIME_PENALTY_SECONDS}s!`;
    state.messageKind = 'bad';
    if (state.wrongInRound >= MAX_WRONG_PER_ROUND) return loseRound('Three wrong picks.');
    return EVENT_WRONG;
  }

  /** Type a letter from the keyboard; finds a matching unused rack tile. */
  function typeLetter(ch) {
    const upper = ch.toUpperCase();
    if (!/^[A-Z]$/.test(upper)) return EVENT_NONE;
    const i = state.rack.findIndex((t) => !t.used && t.ch === upper);
    if (i === -1) return EVENT_NONE;
    return pickTile(i);
  }

  function backspace() {
    if (state.screen !== SCREEN_PLAY || state.typed.length === 0) return EVENT_NONE;
    const ch = state.typed.pop();
    const tile = state.rack.find((t) => t.used && t.locked && t.ch === ch);
    if (tile) {
      tile.used = false;
      tile.locked = false;
    }
    return EVENT_NONE;
  }

  function hint() {
    if (state.screen !== SCREEN_PLAY) return EVENT_NONE;
    const next = state.typed.length;
    if (next >= state.blend[2].length || state.score < HINT_COST) return EVENT_NONE;
    const ch = state.blend[2][next];
    const tile = state.rack.find((t) => !t.used && t.ch === ch);
    if (!tile) return EVENT_NONE;
    state.score -= HINT_COST;
    state.hintsUsed += 1;
    tile.used = true;
    tile.locked = true;
    state.typed.push(ch);
    state.message = `Hint: ${ch} revealed (-${HINT_COST} pts).`;
    state.messageKind = 'hint';
    if (state.typed.length === state.blend[2].length) return EVENT_HINT | solveRound();
    return EVENT_HINT;
  }

  function tick(dt) {
    if (state.screen !== SCREEN_PLAY) return EVENT_NONE;
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      return loseRound("Time's up!");
    }
    return EVENT_NONE;
  }

  return { state, startGame, pickTile, typeLetter, backspace, hint, tick, loseRound, solveRound };
}

// Re-exported for render/tests that want the tuning numbers in one place.
export { BASE_POINTS, TIME_BONUS_PER_SECOND };
