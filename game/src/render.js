// WordForge DOM renderer + input: builds the page once, repaints `state` every
// frame, and turns clicks and keys into game calls. No canvas: big readable tiles.
import { HINT_COST, MAX_WRONG_PER_ROUND, TOTAL_ROUNDS } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './game.js';

function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function createRenderer(app) {
  const hud = el('div', 'hud');
  const scoreBox = el('div', 'hud-item', 'Score 0');
  const roundBox = el('div', 'hud-item', 'Round 1/10');
  const heartsBox = el('div', 'hud-item hearts', '♥♥♥');
  const streakBox = el('div', 'hud-item', 'Streak 0');
  const timerBox = el('div', 'hud-item timer', '45s');
  hud.append(scoreBox, roundBox, heartsBox, streakBox, timerBox);

  const parents = el('div', 'parents');
  const wordA = el('div', 'parent-word');
  const plus = el('div', 'plus', '+');
  const wordB = el('div', 'parent-word');
  parents.append(wordA, plus, wordB);

  const definition = el('p', 'definition');
  const slots = el('div', 'slots');
  const rack = el('div', 'rack');
  const controls = el('div', 'controls');
  const hintBtn = el('button', 'btn hint-btn', `Hint (−${HINT_COST} pts)`);
  const backBtn = el('button', 'btn', '⌫ Undo');
  controls.append(hintBtn, backBtn);
  const message = el('p', 'message');
  const wrongBox = el('div', 'wrong', '');

  const play = el('div', 'screen play');
  play.append(hud, parents, definition, slots, rack, controls, wrongBox, message);

  const title = el('div', 'screen title-screen');
  title.innerHTML = `<h1>⚒️ WordForge</h1><h2>The Portmanteau Lab</h2>
    <p class="tagline">Two words walk into a lab. One brand-new word walks out.</p>
    <div class="howto"><h3>How to play</h3><ul>
    <li>Each round shows <b>two parent words</b> and a cheeky definition of their blend.</li>
    <li>Click the letter tiles — or type on your keyboard — to spell the <b>blend word</b> (e.g. BREAKFAST + LUNCH → <b>BRUNCH</b>).</li>
    <li>Right letter locks in green. Wrong pick costs <b>3 seconds</b> and breaks your streak; 3 wrong picks in a round lose a heart.</li>
    <li>Beat the shrinking timer, chain solves into a <b>streak multiplier</b>, and guard your <b>3 hearts</b> across ${TOTAL_ROUNDS} rounds.</li>
    <li>Stuck? <b>Hint</b> reveals the next letter for ${HINT_COST} points.</li></ul>
    <p class="controls-line">Controls: mouse / touch to tap tiles · keyboard to type · Backspace to undo · H for hint · Enter to start</p></div>
    <button class="btn big start-btn">▶ Start forging</button>
    <p class="best-line"></p>`;

  const over = el('div', 'screen over-screen');
  over.innerHTML = `<h1>🔥 Forge complete!</h1>
    <p class="final-score"></p><p class="final-stats"></p>
    <p class="final-best"></p>
    <button class="btn big again-btn">↻ Play again</button>`;

  app.append(play, title, over);
  const bestLine = title.querySelector('.best-line');
  const startBtn = title.querySelector('.start-btn');
  const againBtn = over.querySelector('.again-btn');
  const finalScore = over.querySelector('.final-score');
  const finalStats = over.querySelector('.final-stats');
  const finalBest = over.querySelector('.final-best');

  let handlers = {};

  function draw(state, best) {
    const playing = state.screen === SCREEN_PLAY;
    play.classList.toggle('hidden', !playing);
    title.classList.toggle('hidden', state.screen !== SCREEN_TITLE);
    over.classList.toggle('hidden', state.screen !== SCREEN_OVER);
    if (state.screen === SCREEN_TITLE) {
      bestLine.textContent = best > 0 ? `Best score: ${best}` : 'No score yet — be the first forger!';
      return;
    }
    if (state.screen === SCREEN_OVER) {
      finalScore.textContent = `Score: ${state.score}`;
      finalStats.textContent = `Solved ${state.solved}/${TOTAL_ROUNDS} blends · best streak ${state.bestStreak} · hints used ${state.hintsUsed}`;
      finalBest.textContent = best > 0 ? `Best score: ${best}` : '';
      return;
    }
    // Play screen.
    scoreBox.textContent = `Score ${state.score}`;
    roundBox.textContent = `Round ${Math.min(state.round + 1, TOTAL_ROUNDS)}/${TOTAL_ROUNDS}`;
    heartsBox.textContent = '♥'.repeat(Math.max(0, state.hearts)) + '♡'.repeat(Math.max(0, 3 - state.hearts));
    streakBox.textContent = `Streak ${state.streak}${state.streak >= 2 ? ' 🔥' : ''}`;
    const secs = Math.ceil(state.timeLeft);
    timerBox.textContent = `${secs}s`;
    timerBox.classList.toggle('low', state.timeLeft <= 10);
    wordA.textContent = state.blend[0];
    wordB.textContent = state.blend[1];
    definition.textContent = `“${state.blend[3]}”`;
    // Answer slots.
    while (slots.children.length > state.blend[2].length) slots.removeChild(slots.lastChild);
    for (let i = 0; i < state.blend[2].length; i += 1) {
      let slot = slots.children[i];
      if (!slot) {
        slot = el('div', 'slot');
        slots.appendChild(slot);
      }
      slot.textContent = state.typed[i] ?? '';
      slot.classList.toggle('filled', i < state.typed.length);
    }
    // Tile rack.
    while (rack.children.length > state.rack.length) rack.removeChild(rack.lastChild);
    state.rack.forEach((tile, i) => {
      let node = rack.children[i];
      if (!node) {
        node = el('button', 'tile');
        node.addEventListener('click', () => handlers.pick?.(i));
        rack.appendChild(node);
      }
      node.textContent = tile.ch;
      node.classList.toggle('used', tile.used);
      node.classList.toggle('locked', tile.locked);
      node.disabled = tile.used;
    });
    hintBtn.disabled = state.score < HINT_COST || state.typed.length >= state.blend[2].length;
    backBtn.disabled = state.typed.length === 0;
    message.textContent = state.message;
    message.className = `message ${state.messageKind}`;
    wrongBox.textContent = `Wrong picks this round: ${'✖'.repeat(state.wrongInRound)}${'·'.repeat(MAX_WRONG_PER_ROUND - state.wrongInRound)}`;
  }

  function bind(h) {
    handlers = h;
    startBtn.addEventListener('click', () => handlers.start?.());
    againBtn.addEventListener('click', () => handlers.start?.());
    hintBtn.addEventListener('click', () => handlers.hint?.());
    backBtn.addEventListener('click', () => handlers.backspace?.());
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') handlers.confirm?.();
      else if (e.key === 'Backspace') { e.preventDefault(); handlers.backspace?.(); }
      else if (e.key === 'h' || e.key === 'H') handlers.hint?.();
      else if (/^[a-zA-Z]$/.test(e.key)) handlers.type?.(e.key);
    });
  }

  return { draw, bind };
}
