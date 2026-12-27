// Existing adaptive resolution/quality policy, measured in elapsed render time,
// not the deliberately capped physics clock. Long individual stalls are
// bounded for recovery decisions; hidden and covered pages are not sampled.
export const newFrameBudget = () => ({ wall: 0, fps: 60, slow: 0, downgrades: 0 });
export function observeFrameBudget(state, elapsed, { eligible, playing, quality, scale }) {
  if (!(elapsed > 0) || !Number.isFinite(elapsed)) return null;
  const dt = Math.min(2, elapsed);
  state.wall += dt;
  const measured = 1 / Math.max(elapsed, .001);
  state.fps += (measured - state.fps) * (1 - Math.exp(-dt));
  if (!eligible || state.wall <= 6) { state.slow = 0; return null; }
  if (state.fps < 42) state.slow += dt;
  else state.slow = Math.max(0, state.slow - dt * .5);
  if (state.slow <= 3.5) return null;
  state.slow = 0;
  // Keep the established preset and scale bounds. A slow title may reduce
  // resolution, but only interactive play can change the quality preset.
  // A sustained severe stall moves straight to the existing scale floor
  // instead of waiting twice, and avoids a resolution spike on downgrade.
  if (scale > .720001) return { scale: state.fps < 15 ? .72 : Math.max(.72, scale - .14) };
  if (playing && quality > 0 && state.downgrades < 2) {
    state.downgrades++;
    return { quality: quality - 1, scale: state.fps < 15 ? .72 : 1 };
  }
  return null;
}
