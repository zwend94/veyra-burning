// Opening cue sheets use seconds in the current dialogue page. They never
// advance dialogue, alter a save checkpoint, or touch the gameplay camera.
export const smoothCue = n => n * n * (3 - 2 * n);
const clamp = n => Math.min(1, Math.max(0, n));
const mix = (a, b, u) => a + (b - a) * u;

export function sampleTrack(frames, seconds, out) {
  const next = frames.findIndex(frame => frame[0] > seconds);
  if (next < 0) return out.fromArray(frames.at(-1)[1]);
  if (next === 0) return out.fromArray(frames[0][1]);
  const [from, a] = frames[next - 1], [to, b] = frames[next];
  const before = frames[next - 2], after = frames[next + 1], span = to - from;
  const u = (seconds - from) / span, vv = u * u, vvv = vv * u;
  const coordinate = i => {
    // Match velocity on each side of a key. End keys settle rather than
    // stopping and restarting at every point. Tangents are in metres/second.
    const incoming = before ? (b[i] - before[1][i]) / (to - before[0]) : 0;
    const outgoing = after ? (after[1][i] - a[i]) / (after[0] - from) : 0;
    return (2 * vvv - 3 * vv + 1) * a[i] + (vvv - 2 * vv + u) * span * incoming +
      (-2 * vvv + 3 * vv) * b[i] + (vvv - vv) * span * outgoing;
  };
  return out.set(coordinate(0), coordinate(1), coordinate(2));
}

// Sound and picture use the same clock. A cut abandons the remaining cues.
export function createOpeningTimeline(onCue) {
  let seconds = 0, cursor = 0, cues = [], paused = false;
  return {
    get seconds() { return seconds; },
    pause(value) { paused = !!value; },
    cut(next) { seconds = cursor = 0; cues = next; },
    step(dt) {
      if (paused || !(dt > 0) || !Number.isFinite(dt)) return seconds;
      seconds += dt;
      while (cursor < cues.length && cues[cursor].at <= seconds) {
        const cue = cues[cursor++];
        try { onCue?.(cue); } catch { /* Keep rendering if sound is unavailable. */ }
      }
      return seconds;
    },
  };
}

export const REVEAL_RAIL = [
  [0, [280, 98, -222]],
  [2.85, [231, 75, -244]],
  [5.8, [132, 54, -204]],
];
export const REVEAL_AIM = [
  [0, [-5, 5, 14]],
  [2.85, [-10, 4, 3]],
  [5.8, [-6, 6, -5]],
];

// The Finch clears the transit deck and accelerates forward through the cut.
export const CUTTER_TRACK = [
  [0, [-44, -15, 33]],
  [1.1, [-61, -16, 25]],
  [2.45, [-79, -19, 3]],
  [4.0, [-86, -22, -21]],
  [6.4, [-92, -30, -124]],
];
export const CUTTER_CAMERA_AT = 2.45;
export const CUTTER_CAMERA = [[0, [-47, 17, -45]], [1.8, [-31, 12, -34]], [3.95, [-24, 10, -23]]];

const QUILL_WALK = 2.65;
export function quillBlocking(seconds, out) {
  const u = clamp(seconds / QUILL_WALK), motion = smoothCue(u);
  out.set(mix(3.15, 1.23, motion), 0, mix(-2.01, -2.57, motion));
  return {
    yaw: mix(-1.85, -.36, smoothCue(clamp((u - .62) / .38))),
    speed: 6 * u * (1 - u) * Math.hypot(1.92, .56) / QUILL_WALK,
    cycleTime: motion * 1.55,
    arrived: u === 1,
  };
}

export const OPENING_CUES = Object.freeze({
  reveal: [{ at: 1.35, name: 'drivePass', volume: .27, channel: 'effects' }],
  wide: [{ at: .42, name: 'deckChime', volume: .38, channel: 'interface' }],
  desk: [{ at: .22, name: 'radio', volume: .46, channel: 'effects' }],
  dispatch: [{ at: .63, name: 'servoShift', volume: .32, channel: 'effects' }],
  launch: [{ at: .28, name: 'dock', volume: .39, channel: 'effects' }, { at: CUTTER_CAMERA_AT, name: 'drivePass', volume: .66, channel: 'effects' }],
  late: [{ at: .23, name: 'radio', volume: .46, channel: 'effects' }],
  reports: [{ at: .76, name: 'servoShift', volume: .27, channel: 'effects' }],
  last: [{ at: 1.8, name: 'sense', volume: .19, channel: 'effects' }],
  arrival: [{ at: 1.65, name: 'drivePass', volume: .3, channel: 'effects' }],
});
