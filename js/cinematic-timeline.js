// Time is supplied by the renderer. Pausing never changes scene time and
// revisiting a caption creates a fresh clock and a fresh set of cue handles.
export function createCinematicTimeline(events, emit) {
  let elapsed = 0, next = 0, paused = false, closed = false;
  const live = [];
  function advance(dt) {
    if (closed || paused) return elapsed;
    elapsed += Number.isFinite(dt) ? Math.min(.1, Math.max(0, dt)) : 0;
    while (next < events.length && events[next].at <= elapsed + 1e-8) {
      const event = events[next++];
      try {
        const stop = emit(event);
        if (typeof stop === 'function') live.push(stop);
      } catch { /* a failed sound cannot hold the film */ }
    }
    return elapsed;
  }
  function stopSounds() {
    for (const stop of live.splice(0)) {
      try { stop(); } catch { /* still release the other cues */ }
    }
  }
  return {
    advance,
    pause(value) {
      paused = !!value;
      if (paused) stopSounds();
    },
    close() { closed = true; stopSounds(); },
  };
}
