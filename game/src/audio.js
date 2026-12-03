// Wordwood sounds: synthesised WebAudio only, no audio files, created on gesture.
let ctx = null;
let muted = false;

export function ensureAudio() {
  if (!ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    } catch (e) { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function tone(freq, dur, type = 'sine', vol = 0.12, when = 0) {
  if (muted || !ctx) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function playPlant(depth) {
  ensureAudio();
  const base = 420 + depth * 40;
  tone(base, 0.18, 'sine', 0.12);
  tone(base * 1.5, 0.22, 'sine', 0.08, 0.07);
}

export function playBad() {
  ensureAudio();
  tone(140, 0.25, 'square', 0.07);
  tone(110, 0.3, 'square', 0.06, 0.08);
}

export function playBloom() {
  ensureAudio();
  [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.3, 'sine', 0.1, i * 0.09));
}

export function playGolden() {
  ensureAudio();
  [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.35, 'triangle', 0.09, i * 0.08));
}

export function playHint() {
  ensureAudio();
  tone(880, 0.12, 'sine', 0.06);
  tone(1175, 0.15, 'sine', 0.05, 0.08);
}

export function playOver(win) {
  ensureAudio();
  if (win) [523, 659, 784].forEach((f, i) => tone(f, 0.4, 'sine', 0.1, i * 0.12));
  else [330, 262, 196].forEach((f, i) => tone(f, 0.4, 'sine', 0.08, i * 0.14));
}
