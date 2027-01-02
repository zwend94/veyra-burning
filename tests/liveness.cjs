// Judges whether the game is alive from samples taken while it runs on its own frame loop (tests/live.cjs).
// Pure functions, so tests/infra.cjs can check them without a browser.
// A sample: { at: wall ms, frames: rAF callbacks the game has run, gtime: VB.G.time, frozen: VB.G.frozen (pause, map,
// character screen), loading: boot screen up or a fade running, hidden: document.hidden }.
//
// States over a window of samples:
//   running       frames and the game clock both advance
//   paused        frames advance, the clock does not, and the game says it is frozen (a menu is open): legitimate
//   loading       the boot screen or a fade covers the window: legitimate, but bounded by the caller's deadline
//   hidden        the page was hidden, so the browser may stop frames: no verdict
//   loop-stopped  no frame ran in the window: the production frame loop is dead (a freeze)
//   clock-stalled frames run but the clock stands still while nothing pauses it (a freeze)
//   slow          both advance, but slower than minFps (reported, judged by the caller)
// A stall longer than maxStallMs anywhere inside the window counts as a freeze, even if the counters moved overall.
const LEGIT = ['running', 'paused', 'loading', 'hidden', 'slow'], FROZEN = ['loop-stopped', 'clock-stalled'];

function classify(samples, o = {}) {
  const { minFps = 2, minWindowMs = 1500, maxStallMs = 1000 } = o;
  if (!Array.isArray(samples) || samples.length < 2) return { state: 'no-data', why: 'fewer than two samples' };
  for (const s of samples) for (const k of ['at', 'frames', 'gtime']) if (typeof s[k] !== 'number' || !Number.isFinite(s[k])) return { state: 'no-data', why: `sample without a valid ${k}` };
  const a = samples[0], z = samples[samples.length - 1], ms = z.at - a.at, frames = z.frames - a.frames, clock = z.gtime - a.gtime;
  const fps = ms > 0 ? frames / (ms / 1000) : 0, info = { ms, frames, clock: +clock.toFixed(3), fps: +fps.toFixed(1) };
  if (ms < minWindowMs) return { state: 'no-data', why: `window ${ms} ms, need ${minWindowMs}`, ...info };
  if (samples.some(s => s.hidden)) return { state: 'hidden', why: 'page hidden during the window', ...info };
  if (frames < 0 || clock < -1e-9) return { state: 'no-data', why: 'counters went backwards (page reloaded?)', ...info };
  if (frames === 0) return samples.every(s => s.loading) ? { state: 'loading', why: 'boot or fade the whole window', ...info } : { state: 'loop-stopped', why: `no frame in ${ms} ms`, ...info };
  if (clock <= 0) {
    if (samples.every(s => s.frozen)) return { state: 'paused', why: 'game frozen by a menu', ...info };
    if (samples.every(s => s.loading)) return { state: 'loading', why: 'boot or fade the whole window', ...info };
    return { state: 'clock-stalled', why: `${frames} frames but the game clock did not move, and nothing paused it`, ...info };
  }
  // a freeze inside the window: the longest run of samples with no new frame, or with a standing clock that nothing paused
  let loopGap = 0, clockGap = 0;
  for (let i = 1, f0 = a, c0 = a; i < samples.length; i++) {
    const s = samples[i];
    if (s.frames > f0.frames || s.loading) f0 = s; else loopGap = Math.max(loopGap, s.at - f0.at);
    if (s.gtime > c0.gtime || s.frozen || s.loading) c0 = s; else clockGap = Math.max(clockGap, s.at - c0.at);
  }
  info.loopGap = loopGap; info.clockGap = clockGap;
  if (loopGap > maxStallMs) return { state: 'loop-stopped', why: `no frame for ${loopGap} ms inside the window`, ...info };
  if (clockGap > maxStallMs) return { state: 'clock-stalled', why: `the clock stood still for ${clockGap} ms with nothing pausing it`, ...info };
  if (fps < minFps) return { state: 'slow', why: `${info.fps} frames a second, under ${minFps}`, ...info };
  return { state: 'running', why: '', ...info };
}

// Picture samples: { lum, con, hash } read from the canvas right after a frame drew. Rendering is continuous when the
// pictures are readable and change while the view moves.
function pictures(samples, o = {}) {
  const { minLum = .02, minCon = .01, minDistinct = 2 } = o;
  const ok = (samples || []).filter(s => s && typeof s.lum === 'number' && typeof s.hash === 'number');
  if (!ok.length) return { ok: false, why: 'no picture could be read' };
  const blank = s => s.lum < minLum || s.con < minCon, seen = ok.filter(s => !blank(s)), distinct = new Set(seen.map(s => s.hash)).size, dark = ok.length - seen.length;
  if (!seen.length) return { ok: false, why: `every picture blank or flat (${ok.length})`, distinct };
  if (dark > ok.length / 2) return { ok: false, why: `${dark} of ${ok.length} pictures blank or flat`, distinct };
  if (distinct < minDistinct) return { ok: false, why: `the picture did not change (${distinct} distinct of ${ok.length})`, distinct };
  return { ok: true, why: '', distinct, blank: dark };
}

// Telemetry the browser may not provide. Missing is reported as unavailable, never as a pass.
function telemetry(t) {
  const out = [];
  out.push(t && typeof t.heapMB === 'number' ? { name: 'heap', value: t.heapMB } : { name: 'heap', unavailable: 'performance.memory is not reported by this browser' });
  out.push(t && typeof t.fps === 'number' && t.fps > 0 ? { name: 'fps', value: t.fps } : { name: 'fps', unavailable: 'no frame rate could be measured' });
  return out;
}

module.exports = { classify, pictures, telemetry, LEGIT, FROZEN };
