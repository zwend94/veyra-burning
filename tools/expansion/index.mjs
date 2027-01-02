// Expansion recipes: original, dormant models built with the forge geometry
// kernel. Three tiers come from one recipe; low is a finished model of its own.
import { createMesh } from '../forge/mesh.mjs';
import { finish } from '../forge/inspect.mjs';
import { LOOKS } from './profiles.mjs';
import { shapes } from './shapes.mjs';
import { watch } from './recipes/watch.mjs';
import { refuge } from './recipes/refuge.mjs';
import { lesson } from './recipes/lesson.mjs';
import { seat } from './recipes/seat.mjs';
import { stair } from './recipes/stair.mjs';
import { drybed } from './recipes/drybed.mjs';
import { lagoon } from './recipes/lagoon.mjs';
import { rootfold } from './recipes/rootfold.mjs';
import { gallery } from './recipes/gallery.mjs';
import { yard } from './recipes/yard.mjs';
import { loom } from './recipes/loom.mjs';
import { lull } from './recipes/lull.mjs';
import { berth } from './recipes/berth.mjs';
import { convoy } from './recipes/convoy.mjs';
import { roost } from './recipes/roost.mjs';

export const FAMILIES = Object.freeze({ watch, refuge, lesson, seat, stair, drybed, lagoon, rootfold, gallery, yard, loom, lull, berth, convoy, roost });
export const RECIPES = Object.freeze(Object.fromEntries(Object.entries(FAMILIES).flatMap(([family, { assets }]) =>
  Object.entries(assets).map(([id, row]) => [id, Object.freeze({ family, reach: 1.2, grime: .14, minCut: .05, range: 40, profile: family, ...row })]))));
export const tierId = (id, tier) => id + ['', '-medium', '-high'][tier];

const limits = faces => [Math.min, Math.max].map((pick, i) => [0, 1, 2].map(k => faces.reduce((r, f) => f.hidden ? r : f.p.reduce((a, p) => pick(a, p[k]), r), i ? -Infinity : Infinity)));
const boxes = new Map();  // id -> the high tier's envelope
function shape(id, tier) {
  const row = RECIPES[id], mesh = createMesh(tier > 1 ? {} : { minCut: tier ? row.minCut : Infinity, coarse: true }), look = LOOKS[row.profile];
  row.build(mesh, look, shapes(mesh, look, tier, id));
  // Roots and footings stop at the ground the model stands on.
  for (const f of mesh.faces) for (const p of f.p) if (p[1] < 0) p[1] = 0;
  const left = finish(mesh.faces, { lift: Math.max(.002, row.range / 9000) });
  return { faces: mesh.faces, left: left.length };
}
// The high tier sets the envelope; the others are fitted to it, so a quality
// switch never grows, moves or lifts a model. A large misfit is a mistake.
export function envelope(id) {
  if (!boxes.has(id)) boxes.set(id, limits(shape(id, 2).faces));
  return boxes.get(id);
}
export function build(id, tier) {
  const made = shape(id, tier), [lo, hi] = envelope(id), [a, b] = limits(made.faces);
  for (let k = 0; k < 3; k++) {
    const off = Math.max(Math.abs(a[k] - lo[k]), Math.abs(b[k] - hi[k])) / (hi[k] - lo[k]);
    if (off > (RECIPES[id].slack ?? .035)) throw Error(`${tierId(id, tier)}: axis ${k} is ${(off * 100).toFixed(1)}% off the high tier`);
  }
  for (const f of made.faces) f.p = f.p.map(p => p.map((v, k) => v === b[k] ? hi[k] : lo[k] + (v - a[k]) / (b[k] - a[k]) * (hi[k] - lo[k])));
  return made;
}
