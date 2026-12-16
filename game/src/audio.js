// WebAudio oscillator sounds: no audio files, everything is synthesized.
let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.16, when = 0, slideTo = null) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t = ac.currentTime + when;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export const sfx = {
  unlock() { ensure(); },
  get muted() { return muted; },
  toggleMute() { muted = !muted; return muted; },
  found(combo = 1) {
    const base = 660 + Math.min(combo, 6) * 60;
    tone(base, 0.14, 'sine', 0.18);
    tone(base * 1.5, 0.22, 'sine', 0.16, 0.07);
    tone(base * 2, 0.3, 'triangle', 0.1, 0.14);
  },
  wrong() { tone(190, 0.22, 'sawtooth', 0.09, 0, 110); },
  hint() { tone(1180, 0.16, 'sine', 0.12); tone(1560, 0.24, 'sine', 0.1, 0.1); },
  click() { tone(520, 0.07, 'triangle', 0.1); },
  levelWin() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.34, 'triangle', 0.16, i * 0.11)); },
  fanfare() {
    [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => tone(f, 0.42, 'triangle', 0.17, i * 0.14));
    tone(262, 1.1, 'sine', 0.1, 0.2);
  },
  tick() { tone(980, 0.05, 'square', 0.04); },
};
