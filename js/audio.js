// Procedural WebAudio only: every sound is synthesised here, no assets.
const MAX_VOICES = 24, THROTTLE = 0.035, MUSIC_FADE = 1.5, PLACE_FADE = 3.5;
const MAX_MUSIC = 40; // music has its own budget; a whole bar is queued at once, so most of these are not sounding yet
const AMB_GAIN = 0.7, ENG_GAIN = 0.6;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const rnd = (a, b) => a + Math.random() * (b - a);
const pickOf = arr => arr[(Math.random() * arr.length) | 0];
const hz = m => 440 * Math.pow(2, (m - 69) / 12);
const hidden = () => typeof document !== 'undefined' && document.hidden;

let ctx = null, noiseBuf = null, master = null, sfxBus = null, musBus = null, ambBus = null, engBus = null, verbIn = null;
let musDuck = null, musLp = null, musPause = null, stingBus = null, tensBus = null, bladeBus = null;
let vol = 0.7, active = 0, timer = null, nextHorn = 0, bedKind = 'off';
let musLive = 0, tension = 0, nextPulse = 0, paused = false, duckUntil = 0;
const lastPlay = {}, engines = {}, beds = {}, tracks = [];

// ---------------------------------------------------------------- voices
// A voice is a bag of nodes that is disconnected once its last source has ended.
function open(dst) { return { dst, nodes: [], live: 0, t0: 0, f: 1, v: 1, send: null, onDone: null }; }

function src(V, s, at, end, off = 0) {
  V.live++;
  V.nodes.push(s);
  s.onended = () => {
    if (--V.live > 0) return;
    V.nodes.forEach(n => n.disconnect());
    if (V.onDone) V.onDone();
  };
  s.start(at, off);
  s.stop(end);
}

// Envelope gain (plus optional filter) feeding the voice destination. Returns the node a source should feed.
function chain(V, t, d, amp, atk, filt, rel) {
  const c = ctx, g = c.createGain(), hi = Math.max(amp * V.v, 0.0001), a = Math.max(atk, 0.002);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(hi, t + a);
  g.gain.setValueAtTime(hi, t + Math.max(a, d - rel));
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  g.connect(V.dst);
  V.nodes.push(g);
  if (!filt) return g;
  const f = c.createBiquadFilter();
  f.type = filt.type;
  f.Q.value = filt.q || 0.7;
  f.frequency.setValueAtTime(filt.f, t);
  if (filt.to) f.frequency.exponentialRampToValueAtTime(filt.to, t + (filt.sw || d));
  f.connect(g);
  V.nodes.push(f);
  return f;
}

// Oscillator voice. f/to in Hz (f scaled by V.f), t offset from V.t0, rel = seconds of decay before end (default: full exponential).
function tone(V, o) {
  const c = ctx, t = V.t0 + (o.t || 0), d = o.d, s = c.createOscillator();
  s.type = o.type || 'sine';
  s.frequency.setValueAtTime(o.f * V.f, t);
  if (o.to) s.frequency.exponentialRampToValueAtTime(o.to * V.f, t + (o.sw || d));
  if (o.det) s.detune.value = o.det;
  s.connect(chain(V, t, d, o.amp, o.atk || 0.003, o.filt, o.rel ?? d));
  src(V, s, t, t + d + 0.05);
}

// Noise voice from the shared 2 s buffer.
function nz(V, o) {
  const c = ctx, t = V.t0 + (o.t || 0), d = o.d, s = c.createBufferSource();
  s.buffer = noiseBuf;
  s.loop = true;
  s.connect(chain(V, t, d, o.amp, o.atk || 0.002, o.filt, o.rel ?? d));
  src(V, s, t, t + d + 0.05, Math.random() * 1.5);
}

function irBuffer(c) {
  const n = Math.floor(c.sampleRate * 1.8), b = c.createBuffer(2, n, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = b.getChannelData(ch);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
  }
  return b;
}

// ---------------------------------------------------------------- sound effects
// Original recipes: body + transient + noise tail, weapons built from plucks and filtered noise.
const SFX = {
  blaster(V) { // quick chirp-up crack
    tone(V, { f: 300, to: 470, sw: 0.03, type: 'triangle', d: 0.11, amp: 0.2, atk: 0.002, filt: { type: 'lowpass', f: 2600 } });
    tone(V, { f: 940, type: 'square', d: 0.06, amp: 0.04, filt: { type: 'bandpass', f: 1500, q: 1.2 } });
    nz(V, { d: 0.03, amp: 0.2, atk: 0.001, filt: { type: 'highpass', f: 3000 } });
  },
  laser(V) { // woody pluck plus filtered-noise thwip
    tone(V, { f: 196, type: 'triangle', d: 0.24, amp: 0.3, atk: 0.002, filt: { type: 'lowpass', f: 1400, to: 500, sw: 0.2, q: 2 } });
    tone(V, { f: 588, d: 0.08, amp: 0.07, atk: 0.001 });
    nz(V, { d: 0.14, amp: 0.22, atk: 0.002, filt: { type: 'bandpass', f: 1800, to: 900, sw: 0.12, q: 4 } });
    nz(V, { d: 0.012, amp: 0.25, atk: 0.001, filt: { type: 'highpass', f: 4000 } });
  },
  domlaser(V) { // low dissonant double-tap buzz (semitone clash)
    for (const [t, f] of [[0, 98], [0.08, 110]]) {
      tone(V, { t, f, type: 'sawtooth', d: 0.1, amp: 0.2, atk: 0.003, filt: { type: 'lowpass', f: 600, q: 5 } });
      tone(V, { t, f: f * 1.0595, type: 'sawtooth', d: 0.1, amp: 0.16, atk: 0.003, filt: { type: 'lowpass', f: 600, q: 5 } });
    }
    nz(V, { d: 0.19, amp: 0.08, atk: 0.005, filt: { type: 'bandpass', f: 350, q: 3 } });
  },
  missile(V) {
    nz(V, { d: 0.8, amp: 0.3, atk: 0.08, filt: { type: 'lowpass', f: 300, to: 2400, sw: 0.7, q: 1.2 } });
    tone(V, { f: 80, to: 130, sw: 0.6, d: 0.7, amp: 0.35, atk: 0.02 });
    nz(V, { d: 0.25, amp: 0.1, atk: 0.002, filt: { type: 'bandpass', f: 4000, q: 2 } });
  },
  explode(V) {
    nz(V, { d: 0.8, amp: 0.5, atk: 0.002, filt: { type: 'lowpass', f: 2000, to: 180, sw: 0.7, q: 0.8 } });
    tone(V, { f: 70, to: 38, sw: 0.45, d: 0.5, amp: 0.5, atk: 0.003 });
    nz(V, { d: 0.03, amp: 0.4, atk: 0.001, filt: { type: 'highpass', f: 2500 } });
  },
  bigexplode(V) {
    V.send.gain.value = 0.5;
    nz(V, { d: 1.6, amp: 0.6, atk: 0.002, filt: { type: 'lowpass', f: 1500, to: 120, sw: 1.4, q: 0.8 } });
    tone(V, { f: 60, to: 30, sw: 1.2, d: 1.4, amp: 0.7, atk: 0.003 });
    tone(V, { f: 48, d: 3, amp: 0.6, atk: 0.01 }); // 3 s sub-bass tail
    nz(V, { t: 0.05, d: 2.5, amp: 0.12, atk: 0.05, filt: { type: 'lowpass', f: 300, q: 0.7 } });
    nz(V, { d: 0.04, amp: 0.5, atk: 0.001, filt: { type: 'highpass', f: 2000 } });
  },
  hit(V) {
    tone(V, { f: 900, type: 'triangle', d: 0.05, amp: 0.18, atk: 0.001 });
    nz(V, { d: 0.03, amp: 0.12, filt: { type: 'highpass', f: 2500 } });
  },
  shield(V) {
    tone(V, { f: 1320, d: 0.5, amp: 0.1, atk: 0.02 });
    tone(V, { f: 1980, d: 0.4, amp: 0.06, atk: 0.03, det: 6 });
  },
  drip(V) { // one drop into standing water
    tone(V, { f: 1500, to: 620, sw: 0.05, d: 0.14, amp: 0.1, atk: 0.001, filt: { type: 'bandpass', f: 1200, q: 3 } });
    tone(V, { f: 2300, to: 900, sw: 0.04, d: 0.09, amp: 0.04, atk: 0.001 });
  },
  skitter(V) { // quick claws on wet stone
    for (let i = 0; i < 4; i++) nz(V, { d: 0.02, amp: 0.1, atk: 0.001, t: i * 0.045, filt: { type: 'bandpass', f: 3200 + i * 300, q: 2 } });
  },
  growl(V) { // low and rough, a dog that does not like the look of you
    tone(V, { f: 74, to: 58, sw: 0.5, type: 'sawtooth', d: 0.7, amp: 0.2, atk: 0.06, filt: { type: 'lowpass', f: 420, q: 4 } });
    nz(V, { d: 0.6, amp: 0.1, atk: 0.05, filt: { type: 'bandpass', f: 260, q: 2.5 } });
  },
  bite(V) { // a snap and a thud
    nz(V, { d: 0.05, amp: 0.3, atk: 0.001, filt: { type: 'highpass', f: 1800 } });
    tone(V, { f: 130, to: 70, sw: 0.08, d: 0.14, amp: 0.3, atk: 0.002 });
  },
  hurt(V) {
    tone(V, { f: 160, to: 110, sw: 0.15, d: 0.16, amp: 0.4, atk: 0.003 });
    nz(V, { d: 0.1, amp: 0.2, filt: { type: 'lowpass', f: 600 } });
  },
  step(V) {
    nz(V, { d: 0.06, amp: 0.25, atk: 0.002, filt: { type: 'lowpass', f: 900, q: 0.8 } });
    tone(V, { f: 110, to: 70, sw: 0.05, d: 0.05, amp: 0.2, atk: 0.002 });
  },
  jump(V) {
    tone(V, { f: 260, to: 420, sw: 0.12, type: 'triangle', d: 0.13, amp: 0.15, atk: 0.005 });
    nz(V, { d: 0.06, amp: 0.08, atk: 0.01, filt: { type: 'bandpass', f: 1500, q: 1 } });
  },
  land(V) {
    tone(V, { f: 140, to: 90, sw: 0.1, d: 0.12, amp: 0.35, atk: 0.002 });
    nz(V, { d: 0.08, amp: 0.2, filt: { type: 'lowpass', f: 500 } });
  },
  pack(V) {
    nz(V, { d: 0.45, amp: 0.15, atk: 0.1, filt: { type: 'bandpass', f: 2000, to: 4000, sw: 0.4, q: 1.5 } });
    tone(V, { f: 380, d: 0.3, amp: 0.08, atk: 0.05 });
  },
  ui(V) { tone(V, { f: 880, d: 0.05, amp: 0.12, atk: 0.003 }); },
  uiopen(V) {
    tone(V, { f: 660, d: 0.08, amp: 0.1, atk: 0.003 });
    tone(V, { t: 0.06, f: 990, d: 0.1, amp: 0.1, atk: 0.003 });
  },
  buy(V) {
    tone(V, { f: 1318, d: 0.3, amp: 0.1, atk: 0.002 });
    tone(V, { t: 0.07, f: 1976, d: 0.3, amp: 0.08, atk: 0.002 });
  },
  deny(V) {
    for (const t of [0, 0.14]) tone(V, { t, f: 140, type: 'square', d: 0.12, amp: 0.1, atk: 0.003, filt: { type: 'lowpass', f: 800 } });
  },
  lock(V) {
    tone(V, { f: 1500, d: 0.06, amp: 0.1, atk: 0.002 });
    tone(V, { t: 0.09, f: 1800, d: 0.06, amp: 0.1, atk: 0.002 });
  },
  skip(V) {
    nz(V, { d: 1.2, amp: 0.25, atk: 0.3, filt: { type: 'bandpass', f: 200, to: 3000, sw: 1.2, q: 2 } });
    tone(V, { f: 50, to: 90, sw: 1.2, d: 1.2, amp: 0.3, atk: 0.2 });
  },
  dock(V) {
    tone(V, { f: 90, d: 0.15, amp: 0.35, atk: 0.003 });
    nz(V, { d: 0.1, amp: 0.2, filt: { type: 'lowpass', f: 300 } });
    tone(V, { t: 0.1, f: 2200, type: 'triangle', d: 0.03, amp: 0.05 });
  },
  radio(V) {
    nz(V, { d: 0.12, amp: 0.15, atk: 0.01, filt: { type: 'bandpass', f: 1800, q: 1 } });
    tone(V, { t: 0.04, f: 900, type: 'triangle', d: 0.04, amp: 0.08 });
    tone(V, { t: 0.09, f: 1000, type: 'triangle', d: 0.04, amp: 0.08 });
  },
  heat(V) {
    for (const t of [0, 0.18]) {
      tone(V, { t, f: 520, type: 'square', d: 0.1, amp: 0.12, atk: 0.005, filt: { type: 'lowpass', f: 1400 } });
      tone(V, { t, f: 526, d: 0.1, amp: 0.08, atk: 0.005 });
    }
  },
  win(V) { [523, 659, 784, 1047].forEach((f, i) => tone(V, { t: i * 0.11, f, type: 'triangle', d: 0.35, amp: 0.12, atk: 0.003 })); },
  ring(V) {
    tone(V, { f: 1200, d: 1.2, amp: 0.15, atk: 0.003 });
    tone(V, { f: 1200 * 2.76, d: 0.5, amp: 0.05, atk: 0.002 });
  },
  // Original brief electrical signature for the private Measure transmission.
  // Bounded one-shot existing synth voices, no recorded material or new loop.
  malekNotice(V) {
    [0,.19,.51].forEach((t,i)=>{tone(V,{t,f:[114,139,109][i],type:'sine',d:.2+i*.035,amp:.13,atk:.018});nz(V,{t,d:.035,amp:.045,filt:{type:'bandpass',f:750+i*170,q:2}});});
  },
  empty(V) {
    nz(V, { d: 0.012, amp: 0.25, filt: { type: 'highpass', f: 4000 } });
    tone(V, { f: 1800, d: 0.02, amp: 0.05 });
  },
  dice(V) {
    for (let i = 0; i < 6; i++) nz(V, { t: i * rnd(0.04, 0.07), d: 0.02, amp: 0.2, atk: 0.001, filt: { type: 'bandpass', f: 3000, q: 2 } });
  },
  pickup(V) {
    tone(V, { f: 700, d: 0.08, amp: 0.12, atk: 0.003 });
    tone(V, { t: 0.06, f: 1050, d: 0.12, amp: 0.12, atk: 0.003 });
  },
  // stillblade and the Hush: struck glass, air and low pressure
  bladeOn(V) {
    glass(V, 1175, 0.9, 0.11);
    tone(V, { f: 73, to: 147, sw: 0.5, type: 'triangle', d: 0.7, amp: 0.2, atk: 0.18, rel: 0.4 });
    tone(V, { f: 110, to: 220, sw: 0.5, d: 0.6, amp: 0.08, atk: 0.22, rel: 0.3 });
  },
  bladeOff(V) {
    glass(V, 880, 0.4, 0.06);
    tone(V, { f: 147, to: 65, sw: 0.3, type: 'triangle', d: 0.35, amp: 0.16, atk: 0.01 });
  },
  swing(V) {
    nz(V, { d: 0.22, amp: 0.3, atk: 0.08, filt: { type: 'bandpass', f: 800 * V.f, to: 2600 * V.f, sw: 0.18, q: 1.6 } });
    tone(V, { f: 2350, to: 2800, sw: 0.18, d: 0.24, amp: 0.025, atk: 0.06 });
    tone(V, { f: 3520, to: 3900, sw: 0.18, d: 0.2, amp: 0.015, atk: 0.07 });
  },
  clash(V) {
    glass(V, 1900, 0.6, 0.16);
    nz(V, { d: 0.035, amp: 0.3, atk: 0.001, filt: { type: 'highpass', f: 3500 } });
    tone(V, { f: 140, to: 55, sw: 0.12, d: 0.16, amp: 0.45, atk: 0.002 });
  },
  deflect(V) {
    tone(V, { f: 3100, to: 1750, sw: 0.09, d: 0.35, amp: 0.16, atk: 0.001 });
    tone(V, { f: 4650, to: 2900, sw: 0.07, d: 0.14, amp: 0.06, atk: 0.001 });
    nz(V, { d: 0.015, amp: 0.22, atk: 0.001, filt: { type: 'highpass', f: 5000 } });
  },
  push(V) {
    tone(V, { f: 95, to: 38, sw: 0.35, d: 0.45, amp: 0.55, atk: 0.004 });
    nz(V, { d: 0.55, amp: 0.25, atk: 0.1, filt: { type: 'lowpass', f: 250 * V.f, to: 1500 * V.f, sw: 0.22, q: 1 } });
  },
  pull(V) {
    nz(V, { d: 0.36, amp: 0.25, atk: 0.3, rel: 0.05, filt: { type: 'bandpass', f: 300 * V.f, to: 1800 * V.f, sw: 0.34, q: 1.4 } });
    tone(V, { f: 55, to: 150, sw: 0.34, d: 0.36, amp: 0.2, atk: 0.28, rel: 0.05 });
    tone(V, { t: 0.33, f: 110, to: 42, sw: 0.15, d: 0.22, amp: 0.5, atk: 0.003 });
  },
  // learned powers: glass for the quiet ones, low pressure for the angry ones
  sense(V) {
    glass(V, 1480, 1.1, 0.07);
    tone(V, { f: 370, to: 740, sw: 0.6, d: 0.9, amp: 0.08, atk: 0.2, rel: 0.4 });
  },
  slow(V) {
    tone(V, { f: 520, to: 65, sw: 0.7, type: 'triangle', d: 1, amp: 0.3, atk: 0.01, rel: 0.3 });
    nz(V, { d: 0.9, amp: 0.14, atk: 0.05, filt: { type: 'lowpass', f: 3000, to: 200, sw: 0.8, q: 1.5 } });
    glass(V, 660, 1.4, 0.05);
  },
  sway(V) {
    tone(V, { f: 330, to: 392, sw: 0.4, d: 0.7, amp: 0.14, atk: 0.12, rel: 0.3 });
    tone(V, { f: 333, to: 494, sw: 0.4, d: 0.8, amp: 0.1, atk: 0.2, rel: 0.3 });
    glass(V, 990, 0.7, 0.05);
  },
  ward(V) {
    tone(V, { f: 130, to: 196, sw: 0.25, type: 'triangle', d: 0.6, amp: 0.3, atk: 0.06, rel: 0.3 });
    glass(V, 784, 1, 0.09);
  },
  wardBreak(V) {
    glass(V, 1320, 0.5, 0.14);
    glass(V, 987, 0.4, 0.1);
    nz(V, { d: 0.18, amp: 0.25, atk: 0.001, filt: { type: 'highpass', f: 2800 } });
  },
  mend(V) {
    [523.25, 659.25, 783.99].forEach((f, i) => tone(V, { t: i * 0.11, f, d: 0.8, amp: 0.1, atk: 0.04, rel: 0.4 }));
  },
  pacify(V) {
    [392, 493.88, 587.33].forEach(f => tone(V, { f, d: 1.6, amp: 0.07, atk: 0.35, rel: 0.7 }));
    nz(V, { d: 1.2, amp: 0.06, atk: 0.4, filt: { type: 'lowpass', f: 900, q: 0.8 } });
  },
  crush(V) {
    tone(V, { f: 120, to: 34, sw: 0.3, type: 'sawtooth', d: 0.4, amp: 0.4, atk: 0.003, filt: { type: 'lowpass', f: 500, q: 3 } });
    nz(V, { d: 0.2, amp: 0.3, atk: 0.02, filt: { type: 'bandpass', f: 1200, to: 200, sw: 0.18, q: 2 } });
    nz(V, { t: 0.14, d: 0.05, amp: 0.35, atk: 0.001, filt: { type: 'highpass', f: 1800 } });
  },
  arc(V) {
    for (let i = 0; i < 7; i++) nz(V, { t: i * rnd(0.03, 0.05), d: 0.035, amp: 0.3, atk: 0.001, filt: { type: 'bandpass', f: rnd(1800, 5200), q: 5 } });
    tone(V, { f: 1100, to: 220, sw: 0.25, type: 'square', d: 0.3, amp: 0.05, atk: 0.002, filt: { type: 'lowpass', f: 2400 } });
    glass(V, 2100, 0.35, 0.06);
  },
  focus(V) {
    tone(V, { f: 880, d: 0.7, amp: 0.07, atk: 0.02 });
    tone(V, { t: 0.09, f: 1318.5, d: 0.9, amp: 0.06, atk: 0.02 });
    tone(V, { t: 0.18, f: 1760, d: 0.8, amp: 0.03, atk: 0.02 });
  },
};

// inharmonic partials of a struck pane
function glass(V, f, d, amp) {
  [[1, 1], [2.32, 0.55], [4.25, 0.25]].forEach(([r, a], i) => tone(V, { f: f * r, d: d / (1 + i * 0.6), amp: amp * a, atk: 0.001 }));
}

// ---------------------------------------------------------------- stillblade drone
let bladeRig = null;
function makeBladeRig() {
  const c = ctx, out = c.createGain(), lfo = c.createOscillator(), depth = c.createGain(), shim = c.createGain(), oscs = [lfo], nodes = [out, depth, shim];
  out.gain.value = 0;
  out.connect(bladeBus);
  shim.connect(out);
  lfo.frequency.value = 3.1; depth.gain.value = 0.35; lfo.connect(depth); depth.connect(shim.gain);
  for (const [f, amp, dst] of [[146.8, 0.5, out], [587.3, 0.22, out], [589.6, 0.18, out], [1363, 0.09, shim], [2496, 0.035, shim]]) {
    const o = c.createOscillator(), g = c.createGain();
    o.frequency.value = f; g.gain.value = amp; o.connect(g); g.connect(dst);
    oscs.push(o); nodes.push(o, g);
  }
  oscs.forEach(o => o.start());
  lfo.onended = () => [lfo, ...nodes].forEach(n => n.disconnect());
  return { out, lfo, oscs };
}

// ---------------------------------------------------------------- engines
const ENG = { ship: { f: 52, cut: 420, nz: 700 }, car: { f: 38, cut: 260, nz: 350 }, bike: { f: 64, cut: 620, nz: 1100 } };

function engRig(k) {
  const c = ctx, out = c.createGain(), lp = c.createBiquadFilter(), o1 = c.createOscillator(), o2 = c.createOscillator();
  const g2 = c.createGain(), ns = c.createBufferSource(), bp = c.createBiquadFilter(), ng = c.createGain();
  out.gain.value = 0;
  out.connect(engBus);
  lp.type = 'lowpass'; lp.frequency.value = k.cut; lp.Q.value = 3; lp.connect(out);
  o1.type = 'sawtooth'; o1.frequency.value = k.f; o1.connect(lp);
  o2.type = 'square'; o2.frequency.value = k.f * 2.01; g2.gain.value = 0.3; o2.connect(g2); g2.connect(lp);
  ns.buffer = noiseBuf; ns.loop = true;
  bp.type = 'bandpass'; bp.frequency.value = k.nz; bp.Q.value = 0.9;
  ng.gain.value = 0.5; ns.connect(bp); bp.connect(ng); ng.connect(out);
  o1.start(); o2.start(); ns.start(0, Math.random());
  return { ...k, out, lp, o1, o2 };
}

// ---------------------------------------------------------------- ambience beds
const BEDS = { city: 0.5, space: 0.55, interior: 0.45, kharuun: 0.4, underworld: 0.5 };

function buildBeds() {
  const c = ctx;
  const bed = name => { const g = c.createGain(); g.gain.value = 0; g.connect(ambBus); beds[name] = g; return g; };
  const osc = (f, dst, amp) => { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f; g.gain.value = amp; o.connect(g); g.connect(dst); o.start(); };
  const lfo = (rate, depth, param) => { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = rate; g.gain.value = depth; o.connect(g); g.connect(param); o.start(); };
  const noise = dst => { const s = c.createBufferSource(); s.buffer = noiseBuf; s.loop = true; s.connect(dst); s.start(0, Math.random()); };
  const filt = (type, f, q, dst) => { const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; fl.connect(dst); return fl; };
  const gain = (v, dst) => { const g = c.createGain(); g.gain.value = v; g.connect(dst); return g; };

  const city = bed('city'), cityLp = filt('lowpass', 260, 0.7, city);
  osc(52, cityLp, 0.25);
  osc(78.5, cityLp, 0.08);
  const wind = gain(0.12, city);
  lfo(0.09, 0.07, wind.gain);
  noise(filt('bandpass', 650, 0.5, wind));

  const space = bed('space'), spaceLp = filt('lowpass', 380, 0.8, space);
  osc(36, spaceLp, 0.3);
  osc(54.2, spaceLp, 0.14);
  osc(72.6, spaceLp, 0.08);
  lfo(0.03, 120, spaceLp.frequency);
  noise(filt('highpass', 5000, 0.7, gain(0.008, space)));

  const inter = bed('interior');
  osc(110, inter, 0.16);
  osc(220.5, inter, 0.05);
  const vent = gain(0.12, inter);
  lfo(0.15, 0.06, vent.gain);
  noise(filt('bandpass', 320, 2.5, vent));

  const dust = bed('kharuun'), dustGain = gain(0.22, dust);   // a dry, gusting wind, no city hum under it
  lfo(0.045, 0.1, dustGain.gain);
  noise(filt('bandpass', 420, 0.6, dustGain));
  noise(filt('highpass', 2400, 0.5, gain(0.02, dust)));

  // the underworld: no sky, so no wind. A low pump-hum under water seeping through stone, and slow pipe-creak
  const under = bed('underworld'), humLp = filt('lowpass', 150, 0.9, under);
  osc(41, humLp, 0.34); osc(61.7, humLp, 0.16); osc(82.4, humLp, 0.07);
  lfo(0.05, 40, humLp.frequency);
  const seep = gain(0.1, under); lfo(0.11, 0.05, seep.gain); noise(filt('bandpass', 1900, 1.6, seep));
  const creak = gain(0.012, under); lfo(0.07, 0.01, creak.gain); noise(filt('bandpass', 310, 9, creak));
}

function horn(t) {
  const c = ctx, o = c.createGain(), s = c.createGain(), V = open(o);
  s.gain.value = 0.6;
  o.connect(ambBus); o.connect(s); s.connect(verbIn);
  V.nodes.push(o, s);
  V.t0 = t; V.v = rnd(0.5, 0.9);
  const f = pickOf([174.6, 146.8, 220]);
  tone(V, { f, type: 'sawtooth', d: 2.8, amp: 0.05, atk: 0.5, rel: 1.8, det: 5, filt: { type: 'lowpass', f: 700, q: 2 } });
  tone(V, { f: f * 1.5, type: 'sawtooth', d: 2.2, amp: 0.025, atk: 0.6, rel: 1.4, filt: { type: 'lowpass', f: 900, q: 2 } });
}

// ---------------------------------------------------------------- music
// Original generative score. Each bar is generated just ahead of time by the lookahead pump.
const TITLE_PROG = [[57, 60, 64], [55, 59, 62], [53, 57, 60], [52, 56, 59]]; // Am G F E
const LEAD = [69, 71, 72, 74, 76, 77, 79, 81];
const BASS = [[33, 33, 45, 33, 40, 38, 33, 31], [33, 36, 33, 45, 40, 33, 38, 36]];

// The Hush: a rising fifth, a half step down, then a long fall. [beats after the start, midi note]
const HUSH = [[0, 76], [0.75, 83], [1.5, 82], [3, 71]];

// One voice of the score or a sting; dropped when the budget is spent unless forced.
function play(dst, t, fn, force) {
  if (!force && musLive >= MAX_MUSIC) return;
  const V = open(dst); V.t0 = t;
  musLive++;
  V.onDone = () => { musLive--; };
  fn(V);
}

function hush(dst, t, beat, amp, force) {
  for (const [at, m] of HUSH) play(dst, t + at * beat, V => glass(V, hz(m), 2.4, amp), force);
}

function pad(T, t, d, notes, amp, type = 'sawtooth', cut = 900) {
  play(T.out, t, V => {
    for (const m of notes) tone(V, { f: hz(m), type, d, amp, atk: 1.2, rel: 2.2, det: rnd(-6, 6), filt: { type: 'lowpass', f: cut, q: 0.5 } });
  });
}

function bell(T, t, m, amp) {
  play(T.out, t, V => {
    tone(V, { f: hz(m), d: 2.8, amp, atk: 0.006 });
    tone(V, { f: hz(m) * 2.76, d: 1.1, amp: amp * 0.3, atk: 0.004 });
  });
}

function titleBar(T, t, n, b) {
  pad(T, t, b + 2.5, TITLE_PROG[n & 3].map(m => m - 12), 0.05);
  for (let j = 0; j < 3; j++) {
    if (Math.random() < 0.55) {
      T.deg = clamp(T.deg + pickOf([-2, -1, -1, 1, 1, 2, 3, -3, 0]), 0, LEAD.length - 1);
      bell(T, t + (j / 3) * b + rnd(0, 0.12), LEAD[T.deg], 0.07);
    }
  }
}

// The on-foot and flight score, one theme per district id. `_` covers open sky, orbit and districts added later.
// prog: a chord per two bars. mel: [notes, waveform, length, level, lowpass, chance per step]. hush: bars between motifs.
const THEMES = {
  _: { bpm: 84, steps: 8, hush: 16, pad: ['sawtooth', 900, 0.045], // D Dorian
    prog: [[50, 53, 57], [46, 50, 53], [48, 52, 55], [45, 48, 52]],
    mel: [[62, 64, 65, 67, 69, 71, 72, 74], 'triangle', 0.9, 0.12, 2400, 0.3] },
  halden: { bpm: 92, steps: 8, hush: 24, pad: ['sawtooth', 750, 0.04], drum: [[0, 2.5], 95], // warm D Mixolydian
    prog: [[50, 54, 57], [48, 52, 55], [43, 47, 50], [50, 54, 57]],
    mel: [[62, 66, 67, 69, 72, 74, 78], 'triangle', 0.7, 0.12, 1900, 0.35] },
  glass: { bpm: 108, steps: 8, hush: 24, pad: ['triangle', 1600, 0.06], shake: 8, // bustling E Phrygian dominant
    prog: [[52, 56, 59], [53, 57, 60], [52, 56, 59], [50, 53, 57]],
    mel: [[64, 65, 68, 69, 71, 72, 74, 76], 'square', 0.28, 0.05, 2600, 0.55] },
  free: { bpm: 88, steps: 8, hush: 24, pad: ['triangle', 1200, 0.05], drum: [[0, 2.5], 90], // a garrison after the flags change: G major, unhurried
    prog: [[43, 47, 50], [48, 52, 55], [50, 54, 57], [43, 47, 50]],
    mel: [[62, 64, 67, 69, 71, 74, 76], 'triangle', 0.8, 0.12, 2000, 0.35] },
  court: { bpm: 66, steps: 4, hush: 16, pad: ['square', 520, 0.03], drum: [[0, 1, 2, 3], 70], // stiff C minor march
    prog: [[48, 51, 55], [44, 48, 51], [41, 44, 48], [43, 46, 50]],
    mel: [[55, 60, 62, 63, 67], 'sawtooth', 0.8, 0.06, 800, 0.3] },
  canopy: { bpm: 72, steps: 6, hush: 16, pad: ['sine', 2000, 0.08], ring: true, // airy F Lydian bells
    prog: [[53, 57, 60], [55, 59, 62], [52, 55, 59], [57, 60, 64]],
    mel: [[72, 74, 76, 79, 81, 83, 84], 'sine', 1.8, 0.07, 6000, 0.3] },
  sump: { bpm: 76, steps: 8, hush: 24, pad: ['sawtooth', 420, 0.06], drum: [[0, 1.75], 60], drip: 0.3, // murky B Locrian
    prog: [[47, 50, 53], [48, 52, 55], [47, 50, 53], [45, 48, 52]],
    mel: [[47, 48, 50, 53, 55, 59], 'sawtooth', 0.45, 0.11, 650, 0.35] },
  anchorage: { bpm: 88, steps: 4, hush: 24, pad: ['triangle', 1100, 0.07], chime: true, // open fifths and boarding chimes
    prog: [[48, 55, 62], [53, 60, 67], [46, 53, 60], [51, 58, 65]],
    mel: [[60, 62, 65, 67, 70, 72], 'sine', 1.3, 0.1, 3000, 0.45] },
  hollow: { bpm: 48, steps: 4, hush: 4, pad: ['sine', 1200, 0.08], ring: true, // sparse whole tones
    prog: [[40, 46, 50], [38, 44, 48], [42, 48, 52], [40, 46, 50]],
    mel: [[64, 66, 68, 70, 72, 74], 'sine', 2.8, 0.05, 5000, 0.12] },
  foundry: { bpm: 100, steps: 8, hush: 24, pad: ['sawtooth', 480, 0.045], drum: [[0, 1, 2, 3], 80], anvil: true, // heavy E Aeolian
    prog: [[40, 47, 52], [36, 43, 48], [38, 45, 50], [40, 47, 52]],
    mel: [[52, 55, 57, 59, 62, 64], 'square', 0.22, 0.06, 900, 0.4] },
  pier: { bpm: 116, steps: 6, hush: 24, pad: ['triangle', 1300, 0.06], oompah: true, // lilting B flat fairground
    prog: [[46, 50, 53], [51, 55, 58], [53, 57, 60], [46, 50, 53]],
    mel: [[70, 72, 74, 75, 77, 79, 81, 82], 'square', 0.3, 0.045, 2200, 0.65] },
};
const themeId = id => (Object.hasOwn(THEMES, id) ? id : '_');

function placeBar(T, t, n, b) {
  const H = THEMES[T.theme], beat = b / 4, chord = H.prog[(n >> 1) & 3], [notes, type, d, amp, cut, p] = H.mel;
  if (n % 2 === 0) pad(T, t, 2 * b + 1.5, chord, H.pad[2], H.pad[0], H.pad[1]);
  for (let j = 0; j < H.steps; j++) {
    if (Math.random() >= p) continue;
    const f = hz(pickOf(notes));
    play(T.out, t + (j * b) / H.steps + rnd(0, 0.02), V => {
      tone(V, { f, type, d, amp, atk: 0.003, filt: { type: 'lowpass', f: cut } });
      if (H.ring) tone(V, { f: f * 2.76, d: d * 0.4, amp: amp * 0.25, atk: 0.003 });
    });
  }
  if (H.drum) for (const at of H.drum[0]) {
    const f = H.drum[1];
    play(T.out, t + at * beat, V => tone(V, { f: f * 1.5, to: f * 0.7, sw: 0.14, d: 0.24, amp: 0.2, atk: 0.003 }));
  }
  if (H.shake) for (let j = 0; j < H.shake; j++) play(T.out, t + (j * b) / H.shake, V => nz(V, { d: 0.05, amp: j % 2 ? 0.05 : 0.025, atk: 0.008, filt: { type: 'highpass', f: 5500 } }));
  if (H.drip && Math.random() < H.drip * 2) play(T.out, t + rnd(0, b), V => tone(V, { f: rnd(700, 1300), to: 2200, sw: 0.07, d: 0.1, amp: 0.05, atk: 0.002 }));
  if (H.chime && n % 4 === 1) [[0, 79], [0.6, 74]].forEach(([at, m]) => bell(T, t + at * beat, m, 0.07));
  if (H.anvil) for (const at of [1, 3]) play(T.out, t + at * beat, V => glass(V, 523, 0.25, 0.08));
  if (H.oompah) for (let j = 0; j < 4; j++) {
    const m = j % 2 ? chord[1] : chord[0] - 12;
    play(T.out, t + j * beat, V => tone(V, { f: hz(m), type: 'triangle', d: j % 2 ? 0.14 : 0.3, amp: j % 2 ? 0.09 : 0.18, atk: 0.004 }));
  }
  if (n % H.hush === H.hush - 1) hush(T.out, t, beat * 0.75, 0.045);
}

// 5-against-4: five kicks spread over the four-beat bar, against four beats of snare and hats; bass ostinato in eighths.
function combatBar(T, t, n, b) {
  for (let k = 0; k < 5; k++) play(T.out, t + (k * b) / 5, V => tone(V, { f: 120, to: 42, sw: 0.12, d: 0.26, amp: 0.45, atk: 0.002 }));
  for (let k = 0; k < 4; k++) {
    play(T.out, t + (k * b) / 4, V => {
      if (k % 2 === 1) nz(V, { d: 0.14, amp: 0.22, filt: { type: 'bandpass', f: 1100, q: 1 } });
      nz(V, { d: 0.03, amp: 0.05, atk: 0.001, filt: { type: 'highpass', f: 7000 } });
    });
  }
  const pat = BASS[n & 1];
  for (let j = 0; j < 8; j++) play(T.out, t + (j * b) / 8, V => tone(V, { f: hz(pat[j]), type: 'sawtooth', d: 0.2, amp: 0.12, atk: 0.004, filt: { type: 'lowpass', f: 260, q: 3 } }));
}

// bpm sets the beat; each bar is four beats. calm takes its bpm from the theme.
const SCORE = {
  title: { bpm: 60, gain: 0.42, bar: titleBar },
  calm: { gain: 0.4, bar: placeBar },
  combat: { bpm: 132, gain: 0.5, bar: combatBar },
};

function startTrack(name, theme, fade) {
  const now = ctx.currentTime, out = ctx.createGain();
  out.gain.setValueAtTime(0, now);
  out.gain.linearRampToValueAtTime(SCORE[name].gain, now + fade);
  out.connect(musDuck);
  const bpm = SCORE[name].bpm || THEMES[theme].bpm;
  tracks.push({ name, theme, bpm, out, next: now + 0.1, bar: 0, deg: 3, dead: false });
}

function stopTrack(T, fade) {
  const now = ctx.currentTime;
  T.dead = true;
  T.out.gain.cancelScheduledValues(now);
  T.out.gain.setValueAtTime(T.out.gain.value, now);
  T.out.gain.linearRampToValueAtTime(0, now + fade);
  setTimeout(() => {
    T.out.disconnect();
    const i = tracks.indexOf(T);
    if (i >= 0) tracks.splice(i, 1);
  }, fade * 1000 + 200);
}

// ---------------------------------------------------------------- tension
// A throb on the beat of whatever is playing: quarters, then eighths with a tick as things get worse.
function pulse(now) {
  const T = tracks.find(k => !k.dead), beat = 60 / (T ? T.bpm : 84), step = tension > 0.5 ? beat / 2 : beat;
  if (nextPulse < now || nextPulse > now + 2 * beat) nextPulse = now + 0.05;
  const root = T?.name === 'calm' ? THEMES[T.theme].prog[0][0] : 45, f = hz(36 + (root % 12));
  while (nextPulse < now + 0.4) {
    play(tensBus, nextPulse, V => {
      tone(V, { f: f * 2, to: f, sw: 0.08, type: 'triangle', d: 0.2, amp: 0.3, atk: 0.004 });
      tone(V, { f: f * 4, type: 'sawtooth', d: 0.12, amp: 0.05, atk: 0.004, filt: { type: 'lowpass', f: 500 + 900 * tension, q: 4 } });
      if (tension > 0.7) nz(V, { t: step / 2, d: 0.03, amp: 0.08, atk: 0.001, filt: { type: 'highpass', f: 6000 } });
    });
    nextPulse += step;
  }
}

const STINGS = {
  hush(t) { hush(stingBus, t, 0.45, 0.16, true); return 3; },
  level(t) {
    [64, 71, 76, 83, 88].forEach((m, i) => play(stingBus, t + i * 0.09, V => glass(V, hz(m), 1.4, 0.13), true));
    return 1.4;
  },
  chapter(t) {
    hush(stingBus, t, 0.35, 0.14, true);
    play(stingBus, t + 1.5, V => {
      for (const m of [52, 59, 64, 68]) tone(V, { f: hz(m), type: 'triangle', d: 2.8, amp: 0.09, atk: 0.3, rel: 2 });
    }, true);
    play(stingBus, t + 1.7, V => glass(V, hz(80), 2.6, 0.1), true);
    return 3.8;
  },
};
const lastSting = {};

// ---------------------------------------------------------------- scheduler
function pump() {
  if (!ctx || ctx.state !== 'running' || hidden()) return;
  const now = ctx.currentTime;
  for (const T of tracks) {
    if (T.dead) continue;
    const b = 240 / T.bpm;
    if (T.next < now) T.next = now + 0.05;
    while (T.next < now + 0.4) { SCORE[T.name].bar(T, T.next, T.bar++, b); T.next += b; }
  }
  if (tension > 0.05 && !paused) pulse(now);
  if (bedKind === 'city' && !paused && now > nextHorn) { horn(now + 0.05); nextHorn = now + rnd(7, 16); }
}

// ---------------------------------------------------------------- public API
export const audio = {
  init() {
    if (ctx) { if (ctx.state === 'suspended' && !hidden()) ctx.resume().catch(() => {}); return; }
    const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AC) return;
    try {
      const c = new AC();
      noiseBuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
      const nd = noiseBuf.getChannelData(0);
      for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;

      master = c.createGain(); master.gain.value = vol;
      const comp = c.createDynamicsCompressor();
      comp.threshold.value = -14; comp.knee.value = 10; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.25;
      master.connect(comp); comp.connect(c.destination);

      sfxBus = c.createGain(); sfxBus.connect(master);
      bladeBus = c.createGain(); bladeBus.connect(sfxBus);
      musBus = c.createGain(); musBus.gain.value = 0.8; musBus.connect(master);
      ambBus = c.createGain(); ambBus.gain.value = AMB_GAIN; ambBus.connect(master);
      engBus = c.createGain(); engBus.gain.value = ENG_GAIN; engBus.connect(master);

      verbIn = c.createGain();
      const conv = c.createConvolver(), verbOut = c.createGain();
      conv.buffer = irBuffer(c); verbOut.gain.value = 0.5;
      verbIn.connect(conv); conv.connect(verbOut); verbOut.connect(master);

      // music: tracks and pulse -> duck (stings) -> muffle and level (menus) -> bus; reverb is fed after both
      musDuck = c.createGain();
      musLp = c.createBiquadFilter(); musLp.type = 'lowpass'; musLp.Q.value = 0; musLp.frequency.value = 18000;
      musPause = c.createGain();
      const musSend = c.createGain(); musSend.gain.value = 0.2;
      musDuck.connect(musLp); musLp.connect(musPause); musPause.connect(musBus); musPause.connect(musSend); musSend.connect(verbIn);
      tensBus = c.createGain(); tensBus.gain.value = 0; tensBus.connect(musDuck);
      stingBus = c.createGain(); stingBus.gain.value = 0.8; stingBus.connect(master);
      const stingSend = c.createGain(); stingSend.gain.value = 0.35;
      stingBus.connect(stingSend); stingSend.connect(verbIn);

      ctx = c;
      timer = setInterval(pump, 80);
      if (typeof document !== 'undefined') {
        document.addEventListener('visibilitychange', () => {
          if (document.hidden) ctx.suspend().catch(() => {}); else ctx.resume().catch(() => {});
        });
      }
      if (!hidden()) c.resume().catch(() => {});
    } catch (e) {
      ctx = null;
    }
  },

  setVolume(v) {
    vol = clamp(+v || 0, 0, 1);
    if (master) master.gain.setTargetAtTime(vol, ctx.currentTime, 0.05);
  },

  sfx(name, o = {}) {
    const R = SFX[name];
    if (!ctx || ctx.state !== 'running' || !R || active >= MAX_VOICES) return;
    const now = ctx.currentTime;
    if (lastPlay[name] !== undefined && now - lastPlay[name] < THROTTLE) return;
    lastPlay[name] = now;

    const c = ctx, pan = c.createStereoPanner ? c.createStereoPanner() : c.createGain(), send = c.createGain();
    if (pan.pan) pan.pan.value = clamp(o.pan || 0, -1, 1);
    send.gain.value = 0.12;
    pan.connect(sfxBus); pan.connect(send); send.connect(verbIn);

    const V = open(pan);
    V.nodes.push(pan, send);
    V.send = send;
    V.t0 = now + 0.005;
    V.f = (o.pitch || 1) * (1 + rnd(-0.03, 0.03));
    V.v = o.vol ?? 1;
    V.onDone = () => { active--; };
    active++;
    R(V);
    if (V.live === 0) { active--; V.nodes.forEach(n => n.disconnect()); }
  },

  engine(on, throttle = 0, kind = 'ship') {
    if (!ctx) return;
    const k = ENG[kind] ? kind : 'ship';
    if (!engines[k]) { if (!on) return; engines[k] = engRig(ENG[k]); }
    const e = engines[k], t = ctx.currentTime, x = on ? clamp(throttle, 0, 1) : 0;
    e.o1.frequency.setTargetAtTime(e.f * (1 + 1.1 * x), t, 0.1);
    e.o2.frequency.setTargetAtTime(e.f * 2.01 * (1 + 1.1 * x), t, 0.1);
    e.lp.frequency.setTargetAtTime(e.cut * (0.5 + 2 * x), t, 0.2);
    e.out.gain.setTargetAtTime(on ? 0.04 + 0.12 * x : 0, t, on ? 0.25 : 0.2);
  },

  blade(on, speed = 0) {
    if (!ctx || (!on && !bladeRig)) return;
    const B = bladeRig || (bladeRig = makeBladeRig()), t = ctx.currentTime, x = clamp(+speed || 0, 0, 1);
    if (!on) {
      B.out.gain.setTargetAtTime(0, t, 0.05);
      B.oscs.forEach(o => o.stop(t + 0.35));
      bladeRig = null;
      return;
    }
    for (const o of B.oscs) if (o !== B.lfo) o.detune.setTargetAtTime(220 * x, t, 0.07);
    B.out.gain.setTargetAtTime(0.03 + 0.035 * x, t, 0.08);
  },

  ambience(kind = 'off') {
    if (!ctx) return;
    if (!beds.city) buildBeds();
    bedKind = kind in BEDS ? kind : 'off';
    const t = ctx.currentTime;
    for (const k in beds) beds[k].gain.setTargetAtTime(k === bedKind ? BEDS[k] : 0, t, 1.2);
  },

  // name: 'title' | 'calm' | 'combat' | 'off'. place is a district id and picks the calm theme.
  music(name = 'off', { place } = {}) {
    if (!ctx) return;
    const want = SCORE[name] ? name : null, theme = want === 'calm' ? themeId(place) : '_';
    const live = tracks.filter(T => !T.dead);
    if (live.length === 1 && live[0].name === want && live[0].theme === theme) return;
    const fade = live[0]?.name === want ? PLACE_FADE : MUSIC_FADE;
    live.forEach(T => stopTrack(T, fade));
    if (want) startTrack(want, theme, fade);
  },

  // One-shot 'hush' | 'level' | 'chapter' over briefly ducked music.
  sting(name) {
    if (!ctx || ctx.state !== 'running' || !Object.hasOwn(STINGS, name)) return;
    const now = ctx.currentTime;
    if (now - (lastSting[name] ?? -9) < 0.5) return;
    lastSting[name] = now;
    duckUntil = Math.max(duckUntil, now + STINGS[name](now + 0.02));
    musDuck.gain.cancelScheduledValues(now);
    musDuck.gain.setTargetAtTime(0.3, now, 0.08);
    musDuck.gain.setTargetAtTime(1, duckUntil, 0.5);
  },

  tension(k = 0) {
    if (!ctx) return;
    tension = clamp(+k || 0, 0, 1);
    tensBus.gain.setTargetAtTime(tension > 0.05 ? 0.35 + 0.65 * tension : 0, ctx.currentTime, 0.6);
  },

  // Menus: music low and muffled, ambience low, engines and the stillblade silent.
  pause(on) {
    if (!ctx) return;
    paused = !!on;
    const t = ctx.currentTime, set = (p, v) => p.setTargetAtTime(v, t, 0.08);
    set(musPause.gain, paused ? 0.35 : 1);
    set(musLp.frequency, paused ? 500 : 18000);
    set(ambBus.gain, paused ? AMB_GAIN * 0.25 : AMB_GAIN);
    set(engBus.gain, paused ? 0 : ENG_GAIN);
    set(bladeBus.gain, paused ? 0 : 1);
  },
};
