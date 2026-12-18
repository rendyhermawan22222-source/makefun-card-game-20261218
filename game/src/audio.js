// audio.js — WebAudio synth, no files: each suit has its own little instrument.
let ctx = null, muted = false;
const SUIT_NOTES = {
  ember:   [220, 277, 330],   // warm low triad, sawtooth bite
  leaf:    [262, 330, 392],   // soft green major, triangle
  tide:    [196, 294, 392],   // open blue fifth, sine swell
  compass: [330, 415, 494],   // bright gold arpeggio, square sparkle
};
const SUIT_WAVE = { ember: 'sawtooth', leaf: 'triangle', tide: 'sine', compass: 'square' };

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }
function ensureCtx() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, at, dur, type, gain = 0.08) {
  const ac = ensureCtx(); if (!ac || muted) return;
  const osc = ac.createOscillator(), g = ac.createGain();
  osc.type = type; osc.frequency.value = freq;
  g.gain.setValueAtTime(0, ac.currentTime + at);
  g.gain.linearRampToValueAtTime(gain, ac.currentTime + at + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + at + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(ac.currentTime + at); osc.stop(ac.currentTime + at + dur + 0.05);
}
export function playSuit(suit, chain = 1) {
  const notes = SUIT_NOTES[suit] || SUIT_NOTES.compass;
  const lift = 1 + (Math.min(chain, 4) - 1) * 0.12; // surge raises the pitch
  notes.forEach((n, i) => tone(n * lift, i * 0.07, 0.32, SUIT_WAVE[suit], 0.055));
}
export function playCounter() { [523, 659, 784, 1047].forEach((n, i) => tone(n, i * 0.06, 0.4, 'triangle', 0.09)); }
export function playHurt() { tone(110, 0, 0.35, 'sawtooth', 0.09); tone(82, 0.08, 0.4, 'sawtooth', 0.07); }
export function playDraw() { tone(880, 0, 0.12, 'sine', 0.04); tone(1175, 0.05, 0.14, 'sine', 0.035); }
export function playFanfare(win = true) {
  const seq = win ? [392, 523, 659, 784, 1047] : [392, 330, 262, 196];
  seq.forEach((n, i) => tone(n, i * 0.16, 0.55, 'triangle', 0.1));
}
export function playClick() { tone(660, 0, 0.08, 'square', 0.03); }
