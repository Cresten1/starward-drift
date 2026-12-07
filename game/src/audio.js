// Starward Drift — tiny synthesized sounds, no audio files.
// A scan ping that falls as the ring expands, a two-note discovery
// chime, and a dull thud for asteroid strikes. All guarded: if the
// browser refuses an AudioContext the game simply stays silent.

let ctx = null;

function ensureContext() {
  if (ctx) return ctx;
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
  } catch {
    ctx = null;
  }
  return ctx;
}

function tone(freqFrom, freqTo, seconds, type, volume, delay = 0) {
  const ac = ensureContext();
  if (!ac) return;
  const start = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqFrom, start);
  osc.frequency.exponentialRampToValueAtTime(Math.max(freqTo, 1), start + seconds);
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  osc.connect(gain).connect(ac.destination);
  osc.start(start);
  osc.stop(start + seconds + 0.05);
}

export function scanPing() {
  tone(1180, 340, 0.55, "sine", 0.12);
}

export function discoveryChime() {
  tone(660, 660, 0.14, "triangle", 0.14);
  tone(990, 990, 0.22, "triangle", 0.14, 0.12);
}

export function dockClunk() {
  tone(180, 90, 0.16, "square", 0.08);
}

export function asteroidThud() {
  tone(120, 45, 0.2, "sawtooth", 0.1);
}
