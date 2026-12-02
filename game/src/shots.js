// Screenshot scenes behind ?shot=1|2|3|4. Each plays the real rules forward from a
// fresh seeded game, so the frame is what a short game really looks like and the
// same seed always gives the same frame.
//   1 = how-to-play (title) · 2 = mid-round, a few letters locked · 3 = streak after
//   a solve · 4 = end screen.
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './game.js';

function pickNextCorrect(game) {
  const { state } = game;
  const want = state.blend[2][state.typed.length];
  const i = state.rack.findIndex((t) => !t.used && t.ch === want);
  if (i === -1) return false;
  game.pickTile(i);
  return true;
}

function solveRound(game) {
  // Solve exactly one round: stop when the round index moves or the game ends.
  const startRound = game.state.round;
  let guard = 0;
  while (game.state.screen === SCREEN_PLAY && game.state.round === startRound && game.state.typed.length < game.state.blend[2].length && guard < 40) {
    if (!pickNextCorrect(game)) break;
    guard += 1;
  }
}

/**
 * Set `game` to the named scene (1..4; anything else is 1) and return the screen
 * to draw and the best score to show.
 */
export function stageShot(name, game) {
  const n = Number(name);
  if (n === 2 || n === 3 || n === 4) game.startGame();
  if (n === 2) {
    // Mid-round: lock the first three letters, leave the timer running.
    for (let i = 0; i < 3; i += 1) pickNextCorrect(game);
    game.state.timeLeft = 31;
    return { screen: SCREEN_PLAY, best: 0 };
  }
  if (n === 3) {
    // Streak: solve round 1, then lock two letters of round 2.
    solveRound(game);
    if (game.state.screen === SCREEN_PLAY) {
      pickNextCorrect(game);
      pickNextCorrect(game);
      game.state.timeLeft = 38;
    }
    return { screen: SCREEN_PLAY, best: game.state.score };
  }
  if (n === 4) {
    // End screen: solve rounds until the game ends (hearts intact, 10 solved).
    let guard = 0;
    while (game.state.screen === SCREEN_PLAY && guard < 12) {
      solveRound(game);
      guard += 1;
    }
    return { screen: SCREEN_OVER, best: game.state.score };
  }
  return { screen: SCREEN_TITLE, best: 0 };
}
