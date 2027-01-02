// Existing adaptive rendering policy measured in elapsed render time, not the
// deliberately capped physics clock. Hidden/covered/cinematic pages don't vote.
export const newFrameBudget = () => ({ wall: 0, fps: 60, slow: 0, severe: 0, fast: 0, downgrades: 0 });
export function clearFramePressure(state) { state.slow = state.severe = state.fast = 0; }
export function observeFrameBudget(state, elapsed, { eligible, playing, quality, scale, finish = false }) {
  if (!(elapsed > 0) || !Number.isFinite(elapsed)) return null;
  const dt = Math.min(2, elapsed);
  state.wall += dt;
  const measured = 1 / Math.max(elapsed, .001);
  state.fps += (measured - state.fps) * (1 - Math.exp(-dt));
  if (!eligible) { clearFramePressure(state); return null; }

  // Real severe renderer pressure deserves a responsive emergency mode, not
  // a minutes-long wait for the capped physics clock. Default presets and the
  // normal .72 ladder remain intact; emergency resolution is temporary, only
  // after actual sustained slow frames, and the HTML HUD stays full-resolution.
  state.severe = state.fps < 12 ? state.severe + dt : Math.max(0, state.severe - dt);
  state.fast = state.fps > 55 ? state.fast + dt : 0;
  if (state.fast >= 8 && scale < .999) {
    clearFramePressure(state);
    return { scale: Math.min(1, scale + .14) };
  }
  // Low's finishing pass goes before any resolution does: a phone that cannot afford it draws exactly as it did without one.
  const drop = playing && quality === 0 && finish;
  if (state.severe >= 3.5) {
    clearFramePressure(state);
    if (drop) return { finish: false, scale: Math.min(scale, .5) };
    if (scale > .500001) return { scale: .5 };
    if (playing && quality > 0 && state.downgrades < 3) {
      state.downgrades++;
      return { quality: quality - 1, scale };
    }
    if (state.fps < 4 && scale > .400001) return { scale: .4 };
    return null;
  }
  if (state.wall <= 6) { state.slow = 0; return null; }
  if (state.fps < 42) state.slow += dt;
  else state.slow = Math.max(0, state.slow - dt * .5);
  if (state.slow <= 3.5) return null;
  state.slow = 0;
  if (drop) return { finish: false, scale };
  if (scale > .720001) return { scale: Math.max(.72, scale - .14) };
  if (playing && quality > 0 && state.downgrades < 3) {
    state.downgrades++;
    return { quality: quality - 1, scale: scale < .72 ? scale : 1 };
  }
  return null;
}

// Do not announce the rendered title as ready while its initial GPU commands
// are still queued. A bounded nonblocking fence avoids a gl.finish() stall.
// A slow first actual frame seeds the same governor on the next natural RAF;
// deterministic callers that pause RAF retain the exact default render setup.
export async function awaitInitialGpuFrame(gl, {
  timeoutMs = 4000, now = () => performance.now(),
  sleep = ms => new Promise(resolve => setTimeout(resolve, ms)),
} = {}) {
  if (!gl?.fenceSync || gl.isContextLost?.()) return 0;
  const start = now(); let fence;
  try {
    fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    if (!fence) return 0;
    gl.flush();
    for (let i = 0; i < Math.ceil(timeoutMs / 16) && now() - start < timeoutMs; i++) {
      const status = gl.clientWaitSync(fence, 0, 0);
      if (status === gl.ALREADY_SIGNALED || status === gl.CONDITION_SATISFIED) return now() - start;
      if (status === gl.WAIT_FAILED || gl.isContextLost?.()) return 0;
      await sleep(16);
    }
    return now() - start;
  } catch { return 0; } finally { if (fence) gl.deleteSync(fence); }
}
export function seedMeasuredGpuFrame(state, ms) {
  if (!Number.isFinite(ms) || ms < 500) return;
  state.fps = Math.min(state.fps, 1000 / ms);
  state.severe = Math.min(3.5, ms / 1000);
}
