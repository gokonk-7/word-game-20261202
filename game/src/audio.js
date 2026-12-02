// WordForge sound: tiny WebAudio blips, no audio files, created lazily on first
// user gesture so autoplay rules never block the game.
let ctx = null;
let muted = false;

function audio() {
  if (!ctx) {
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      return null;
    }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function blip(freq, dur, type = 'sine', gain = 0.12, when = 0) {
  const ac = audio();
  if (!ac || muted) return;
  const t = ac.currentTime + when;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export const sfx = {
  correct() { blip(660, 0.09, 'sine'); blip(880, 0.12, 'sine', 0.1, 0.07); },
  wrong() { blip(160, 0.18, 'square', 0.08); },
  solved() { [523, 659, 784, 1047].forEach((f, i) => blip(f, 0.14, 'triangle', 0.12, i * 0.08)); },
  lost() { [330, 262, 196].forEach((f, i) => blip(f, 0.2, 'sawtooth', 0.06, i * 0.12)); },
  hint() { blip(990, 0.08, 'sine', 0.08); },
  click() { blip(440, 0.05, 'sine', 0.06); },
  toggleMute() { muted = !muted; return muted; },
};
