// audio.js — tiny WebAudio synth: one plucked note per suit, a thud for
// damage, a chime for counters and victories. No audio files.
const SUIT_NOTE = { ember: 392, tide: 294, leaf: 330, compass: 440 };
let ctx = null;
export let muted = false;
export const toggleMute = () => (muted = !muted);

function tone(freq, dur = 0.16, type = 'triangle', gain = 0.08, slide = 0) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), ctx.currentTime + dur);
    g.gain.setValueAtTime(gain, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    o.connect(g).connect(ctx.destination);
    o.start(); o.stop(ctx.currentTime + dur);
  } catch { /* sound is decoration; never break the game for it */ }
}
export const sfx = {
  play: (suit) => tone(SUIT_NOTE[suit] || 330, 0.18),
  hurt: () => tone(120, 0.2, 'sine', 0.12, -60),
  shield: () => tone(520, 0.12, 'sine', 0.05),
  counter: () => { tone(659, 0.14); setTimeout(() => tone(988, 0.22), 90); },
  turn: () => tone(262, 0.1, 'sine', 0.04),
  win: () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.3), i * 130)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.32, 'sine', 0.07), i * 160)),
};
