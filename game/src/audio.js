// Tiny WebAudio sound kit: every sound is synthesized, nothing is loaded.
// The context is created lazily on the first user gesture so the page
// never tries to make noise before the player has clicked anything.

let ctx = null;
let muted = false;

function ensure() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.08, when = 0, slide = 0) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  if (ac.state === 'suspended') ac.resume();
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise(dur, gain = 0.05, when = 0, low = 400) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  if (ac.state === 'suspended') ac.resume();
  const t0 = ac.currentTime + when;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buf;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = low;
  const g = ac.createGain();
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(g).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  click() { tone(660, 0.06, 'triangle', 0.05); },
  hover() { tone(880, 0.03, 'sine', 0.015); },
  pickup() { tone(523, 0.12, 'triangle', 0.07); tone(784, 0.16, 'triangle', 0.07, 0.07); },
  deny() { tone(160, 0.18, 'square', 0.045, 0, -60); },
  keyTurn() { noise(0.08, 0.06, 0, 2400); tone(320, 0.1, 'triangle', 0.06, 0.05, 140); },
  unlock() {
    noise(0.1, 0.07, 0, 1800);
    tone(392, 0.14, 'triangle', 0.08, 0.08);
    tone(587, 0.2, 'triangle', 0.08, 0.16);
    tone(880, 0.3, 'sine', 0.07, 0.24);
  },
  dialTick() { noise(0.03, 0.04, 0, 3000); tone(1200, 0.03, 'square', 0.02); },
  dialSet() { tone(440, 0.1, 'triangle', 0.07); tone(660, 0.14, 'triangle', 0.07, 0.06); },
  beep() { tone(1046, 0.07, 'sine', 0.055); },
  safeOpen() { noise(0.5, 0.06, 0, 300); tone(98, 0.55, 'sine', 0.09, 0, 40); },
  doorOpen() { noise(0.8, 0.05, 0, 500); tone(196, 0.7, 'triangle', 0.07, 0.1, 98); },
  bell() {
    tone(659, 1.6, 'sine', 0.09);
    tone(1318, 1.1, 'sine', 0.035);
    tone(494, 1.8, 'sine', 0.07, 0.45);
    tone(988, 1.2, 'sine', 0.03, 0.45);
  },
  rain() { noise(1.4, 0.012, 0, 900); },
  toggleMute() { muted = !muted; return muted; },
  get muted() { return muted; },
};
