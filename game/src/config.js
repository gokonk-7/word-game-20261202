// WordForge — The Portmanteau Lab: every tunable number lives here.
export const TOTAL_ROUNDS = 10;
export const START_HEARTS = 3;
export const MAX_WRONG_PER_ROUND = 3;
export const TIME_PENALTY_SECONDS = 3;
export const HINT_COST = 25;
export const BASE_POINTS = 100;
export const TIME_BONUS_PER_SECOND = 2;
export const STREAK_BONUS_PER_STREAK = 10;
export const DECOY_LETTERS = 5;
export const BEST_KEY = 'wordforge-best';
export const STEP = 1 / 60;

/** Seconds on the clock for a round (0-based): 45 down to 27. */
export function roundSeconds(roundIndex) {
  return Math.max(20, 45 - roundIndex * 2);
}

/** Points for solving a round with `secondsLeft` left and a `streak` going. */
export function roundPoints(secondsLeft, streak) {
  return BASE_POINTS + secondsLeft * TIME_BONUS_PER_SECOND + streak * STREAK_BONUS_PER_STREAK;
}
