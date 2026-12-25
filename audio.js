// All sounds are made on the fly, no audio files.
let A, out, noise, last = {};
export const audio = { on: true };
export function wake() {
  if (!A) { try {
    A = new (window.AudioContext || window.webkitAudioContext)(); out = A.createGain(); out.gain.value = .5;
    const c = A.createDynamicsCompressor(); out.connect(c); c.connect(A.destination);
    noise = A.createBuffer(1, A.sampleRate, A.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  } catch { A = null; } }
  if (A && A.state !== 'running') A.resume().catch(() => {});
}
const env = (g, t, v, d, a = .002) => { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, v), t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); };
function tone(f, d, v, type = 'sine', wait = 0, to = 0) {
  const t = A.currentTime + wait, o = A.createOscillator(), g = A.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
  env(g, t, v, d); o.connect(g); g.connect(out); o.start(t); o.stop(t + d + .05);
}
function hiss(d, v, f, q = 1, type = 'bandpass', wait = 0, to = 0) {
  const t = A.currentTime + wait, s = A.createBufferSource(), b = A.createBiquadFilter(), g = A.createGain(); s.buffer = noise; b.type = type; b.frequency.setValueAtTime(f, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + d); b.Q.value = q;
  env(g, t, v, d); s.connect(b); b.connect(g); g.connect(out); s.start(t, Math.random() * .5, d + .1);
}
const S = {
  tin(v) { const f = 700 + Math.random() * 500; [1, 1.58, 2.41, 3.37].forEach((k, i) => tone(f * k, .16 / (1 + i * .4), v * .2 / (1 + i), 'triangle')); hiss(.05, v * .4, 4200); },
  steel(v) { const f = 260 + Math.random() * 90; [1, 2.1, 3.3, 5.1].forEach((k, i) => tone(f * k, .4 / (1 + i * .4), v * .2 / (1 + i))); hiss(.06, v * .35, 1800); },
  wood(v) { tone(170 + Math.random() * 60, .09, v * .5, 'sine', 0, 90); hiss(.05, v * .4, 700); },
  glass() { for (let i = 0; i < 7; i++) tone(2200 + Math.random() * 4200, .12 + Math.random() * .2, .07, 'sine', Math.random() * .12); hiss(.22, .4, 6500, .7); },
  throw() { hiss(.22, .35, 500, 1.2, 'bandpass', 0, 1800); },
  boom() { tone(120, .6, .9, 'sine', 0, 32); hiss(.7, .8, 1100, .5, 'lowpass', 0, 120); },
  zap() { hiss(.12, .5, 5200, 3); tone(1800, .1, .12, 'sawtooth', 0, 200); },
  hole() { tone(60, 1.3, .5, 'sawtooth', 0, 240); hiss(1.3, .25, 200, 2, 'bandpass', 0, 1600); },
  tap() { tone(520, .06, .2, 'triangle', 0, 760); },
  no() { tone(190, .14, .25, 'square', 0, 130); },
  ticket(i = 0) { tone(880 * 2 ** ((i % 12) / 12), .07, .14, 'triangle'); hiss(.03, .1, 6000); },
  gem() { [0, 4, 7, 12, 16].forEach((n, i) => tone(1046 * 2 ** (n / 12), .4, .13, 'sine', i * .06)); },
  buy() { [0, 7, 12].forEach((n, i) => tone(523 * 2 ** (n / 12), .22, .2, 'triangle', i * .07)); hiss(.1, .2, 5000, 1, 'bandpass', .14); },
  down(i = 0) { tone(440 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24][Math.min(i, 10)] / 12), .16, .17, 'triangle'); },
  win() { [0, 4, 7, 12, 7, 12, 16].forEach((n, i) => { tone(392 * 2 ** (n / 12), .28, .2, 'square', i * .11); tone(196 * 2 ** (n / 12), .28, .22, 'triangle', i * .11); }); },
  lose() { [7, 6, 5, 0].forEach((n, i) => tone(262 * 2 ** (n / 12), .3, .2, 'triangle', i * .2)); },
  star(i = 0) { tone(660 * 2 ** (i * 4 / 12), .35, .25, 'triangle'); tone(1320 * 2 ** (i * 4 / 12), .35, .1); }
};
export function play(n, a, gap = 35) {
  if (!A || !audio.on || A.state !== 'running') return;
  const now = performance.now(); if (now - (last[n] || 0) < gap) return; last[n] = now;
  try { S[n](a); } catch {}
}
