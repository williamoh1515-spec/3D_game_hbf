// All sound is made in the browser: plucked strings, the hum of the square, steps and signals.
let ctx, master, room, on = true, mood = 'night', next = 0, step = 0;
const CHORDS = { night: [[45, 52, 60, 64, 71], [41, 53, 60, 64, 69], [38, 50, 57, 62, 65], [40, 52, 59, 64, 67]], crisis: [[45, 52, 57, 60], [41, 48, 57, 60]], sun: [[48, 55, 64, 67, 71], [45, 52, 60, 64, 67], [41, 53, 60, 65, 69], [43, 55, 59, 62, 67]], sea: [[38, 50, 57, 64, 69], [43, 50, 59, 62, 66], [45, 52, 57, 61, 64], [38, 50, 54, 57, 66]], party: [[45, 57, 64, 69, 72], [43, 55, 62, 67, 71], [41, 53, 60, 65, 69], [40, 52, 59, 64, 68]], miracle: [[41, 53, 60, 64, 72], [48, 55, 64, 67, 76], [43, 55, 62, 67, 74], [48, 55, 60, 64, 72]] };
const strings = new Map(), hz = n => 440 * 2 ** ((n - 69) / 12);
function string(n) { // Karplus-Strong: noise going round a short loop sounds like a plucked string
  if (!strings.has(n)) { const r = ctx.sampleRate, len = r * 3, b = ctx.createBuffer(1, len, r), d = b.getChannelData(0), p = Math.round(r / hz(n)); let last = 0; for (let i = 0; i < p; i++) { last = last * 0.5 + (Math.random() * 2 - 1) * 0.5; d[i] = last; } for (let i = p; i < len; i++) d[i] = (d[i - p] + d[i - p + 1]) * 0.498; strings.set(n, b); }
  return strings.get(n);
}
const pluck = (n, at = ctx.currentTime, vol = 0.3) => { const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = string(n); g.gain.value = vol; s.connect(g); g.connect(master); g.connect(room); s.start(at); };
const tone = (f, at, len, vol, type = 'sine') => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, at + len); o.connect(g); g.connect(master); g.connect(room); o.start(at); o.stop(at + len); return o; };
const noise = (len, vol, freq) => { const b = ctx.createBuffer(1, ctx.sampleRate * len, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2; const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b; f.type = 'lowpass'; f.frequency.value = freq; g.gain.value = vol; s.connect(f); f.connect(g); g.connect(master); s.start(); };
const safe = f => (...a) => { if (ctx && on) f(...a); };
export const sound = {
  start() {
    if (ctx) return; const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return console.warn('No sound in this browser'); ctx = new AC(); master = ctx.createGain(); master.gain.value = on ? 0.7 : 0; master.connect(ctx.destination);
    const ir = ctx.createBuffer(2, ctx.sampleRate * 2.4, ctx.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3; } room = ctx.createConvolver(); room.buffer = ir; const g = ctx.createGain(); g.gain.value = 0.3; room.connect(g); g.connect(master);
    const nb = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate), nd = nb.getChannelData(0); let l = 0; for (let i = 0; i < nd.length; i++) { l = (l + 0.02 * (Math.random() * 2 - 1)) / 1.02; nd[i] = l * 3; } const s = ctx.createBufferSource(); s.buffer = nb; s.loop = true; const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420; const hum = ctx.createGain(); hum.gain.value = 0.16; s.connect(f); f.connect(hum); hum.connect(master); s.start();
  },
  toggle(v) { on = v; if (ctx) master.gain.value = on ? 0.7 : 0; }, mood(m) { mood = m; },
  tick: safe(() => { const t = ctx.currentTime; if (next < t) next = t + 0.1; while (next < t + 0.3) { const c = CHORDS[mood], beat = step % 8, ch = c[Math.floor(step / 8) % c.length]; if (beat === 0) pluck(ch[0], next, 0.28); else if (Math.random() < (mood === 'crisis' ? 0.25 : 0.62)) pluck(ch[1 + (beat * 2 + (step >> 3)) % (ch.length - 1)], next, 0.12 + Math.random() * 0.08); step++; next += mood === 'party' ? 0.2 : 0.36; } }),
  strum: safe(() => { const c = CHORDS[mood][Math.floor(Math.random() * CHORDS[mood].length)]; c.forEach((n, i) => pluck(n + 12, ctx.currentTime + i * 0.05, 0.34)); }),
  step: safe(() => noise(0.09, 0.14, 500 + Math.random() * 300)), thud: safe(() => { noise(0.16, 0.6, 300); tone(90, ctx.currentTime, 0.2, 0.35); }), flap: safe(() => { for (let i = 0; i < 6; i++) setTimeout(() => noise(0.06, 0.12, 1400), i * 60); }),
  low: safe(() => { tone(55, ctx.currentTime, 3.5, 0.4); tone(58, ctx.currentTime, 3.5, 0.25); }), siren: safe(() => { for (let i = 0; i < 6; i++) tone(i % 2 ? 580 : 435, ctx.currentTime + i * 0.55, 0.62, 0.05, 'triangle'); }),
  scream: safe(() => { const o = tone(720, ctx.currentTime, 0.9, 0.09, 'sawtooth'); o.frequency.linearRampToValueAtTime(980, ctx.currentTime + 0.25); o.frequency.linearRampToValueAtTime(560, ctx.currentTime + 0.9); }),
  spirit: safe(() => { [76, 79, 83, 88, 91].forEach((n, i) => tone(hz(n), ctx.currentTime + i * 0.13, 2.4, 0.035)); }),
  tock: safe(() => tone(880, ctx.currentTime, 0.07, 0.07)), // the beat to follow in the massage
  beat: safe(() => { tone(62, ctx.currentTime, 0.18, 0.5); noise(0.06, 0.16, 240); }),
  clap: safe(() => { noise(0.05, 0.5, 3200); noise(0.09, 0.2, 1500); }),
  // one long violin note, held while the clock stands still
  hold: safe(() => { for (const f of [659, 661.5, 329.6]) tone(f, ctx.currentTime, 7, 0.035, 'sawtooth'); }),
  word: safe(() => { [72, 76, 79].forEach((n, i) => pluck(n, ctx.currentTime + i * 0.09, 0.2)); }), pick: safe(() => pluck(67, ctx.currentTime, 0.22)),
};
