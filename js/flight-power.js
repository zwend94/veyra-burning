// Power and shield allocation for the craft you fly. Six pips are shared between engines, weapons and
// shields; 2/2/2 leaves every figure exactly as the hull defines it. No engine imports.
export const SYSTEMS = Object.freeze(['eng', 'wpn', 'shd']);
export const FACES = Object.freeze(['even', 'fore', 'aft']);
export const PIPS = 6, MOST = 4;
export const FLARES = 4, FLARE_GAP = 2, FLARE_REACH = 900;
export const balanced = () => ({ eng: 2, wpn: 2, shd: 2, face: 'even' });
// A saved table, or anything else, becomes a legal allocation.
export function cleanPower(value) {
  const out = balanced(); if (!value || typeof value !== 'object') return out;
  if (FACES.includes(value.face)) out.face = value.face;
  const pips = SYSTEMS.map(k => value[k]);
  if (pips.every(n => Number.isInteger(n) && n >= 0 && n <= MOST) && pips.reduce((a, n) => a + n) === PIPS) SYSTEMS.forEach((k, i) => { out[k] = pips[i]; });
  return out;
}
// One more pip to a system, taken from whichever other system holds the most (the later one on a tie).
export function feed(power, to) {
  const next = { ...power };
  if (!SYSTEMS.includes(to) || next[to] >= MOST) return next;
  const from = SYSTEMS.filter(k => k !== to && next[k] > 0).sort((a, b) => next[b] - next[a] || SYSTEMS.indexOf(b) - SYSTEMS.indexOf(a))[0];
  if (from) { next[from]--; next[to]++; }
  return next;
}
export const nextFace = face => FACES[(FACES.indexOf(face) + 1) % FACES.length];
// Multipliers on the hull's own figures. cool is how fast the guns shed heat.
export function ratings(power) {
  const e = power.eng - 2, w = power.wpn - 2, s = power.shd - 2;
  return { speed: 1 + .07 * e, accel: 1 + .16 * e, charge: 1 + .2 * e, cool: 1 + .25 * w, regen: 1 + .35 * s };
}
// Share of a shot the shields take. front: true from ahead, false from behind, null when unknown.
export const faceScale = (face, front) => face === 'even' || front == null ? 1 : (face === 'fore') === front ? .65 : 1.35;
