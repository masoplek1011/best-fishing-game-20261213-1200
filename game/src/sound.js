// Procedural WebAudio: cast whoosh, plip, bite alarm, reel clicks, splash,
// landing chime. No audio files, nothing loaded over the network.
let audioContext = null;
let muted = false;

export function setMuted(value) { muted = value; }

function ensureContext() {
  if (!audioContext) {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (Ctor) audioContext = new Ctor();
  }
  if (audioContext && audioContext.state === 'suspended') audioContext.resume();
  return audioContext;
}

function tone(freqFrom, freqTo, seconds, type, volume) {
  if (muted) return;
  const ctx = ensureContext();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const now = ctx.currentTime;
  osc.type = type;
  osc.frequency.setValueAtTime(freqFrom, now);
  osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqTo), now + seconds);
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
  osc.connect(gain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + seconds + 0.02);
}

function noiseBurst(seconds, volume, filterFreq) {
  if (muted) return;
  const ctx = ensureContext();
  if (!ctx) return;
  const buffer = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = filterFreq;
  const gain = ctx.createGain();
  gain.gain.value = volume;
  source.connect(filter).connect(gain).connect(ctx.destination);
  source.start();
}

export const sound = {
  cast() { noiseBurst(0.35, 0.12, 1800); },
  plip() { tone(620, 210, 0.16, 'sine', 0.16); },
  nibble() { tone(880, 760, 0.07, 'triangle', 0.06); },
  bite() { tone(1180, 1180, 0.12, 'square', 0.07); tone(1560, 1560, 0.18, 'square', 0.06); },
  hook() { noiseBurst(0.22, 0.2, 2600); tone(300, 720, 0.18, 'triangle', 0.12); },
  reelClick() { tone(1900, 1500, 0.03, 'square', 0.025); },
  splash(big) { noiseBurst(big ? 0.55 : 0.3, big ? 0.3 : 0.16, 1200); },
  snap() { tone(1400, 120, 0.22, 'sawtooth', 0.14); },
  landed() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, f, 0.28, 'triangle', 0.12), i * 110)); },
  coin() { tone(1320, 1760, 0.14, 'triangle', 0.1); },
  denied() { tone(220, 160, 0.2, 'square', 0.06); },
};
