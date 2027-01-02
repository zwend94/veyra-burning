// Triangle lists from a Blender script -> the library's three-tier textureless
// GLBs. Shared by the CC0 intake and the original craft models.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { bake, encode } from '../forge/emit.mjs';
import { GLOW, MATTE, METAL } from '../forge/mesh.mjs';

const SLOTS = [MATTE, METAL, GLOW];   // the numbers the Blender scripts write
const triple = (list, i) => [0, 1, 2].map(k => list.slice(i + k * 3, i + k * 3 + 3));
const bounds = faces => [0, 1, 2].map(k => faces.reduce((r, [p]) => [Math.min(r[0], p[k], p[k + 3], p[k + 6]), Math.max(r[1], p[k], p[k + 3], p[k + 6])], [Infinity, -Infinity]));

export function blenderJson(script, args) {
  const blender = process.env.BLENDER;
  if (!blender) throw Error('set BLENDER to a Blender 4.2 LTS executable');
  const work = mkdtempSync(join(tmpdir(), 'tiers-')), out = join(work, 'out.json');
  try {
    execFileSync(blender, ['-b', '--factory-startup', '-P', script, '--', ...args, out], { stdio: 'pipe', timeout: 240000 });
    return JSON.parse(readFileSync(out));
  } finally { rmSync(work, { recursive: true, force: true }); }
}

// Writes (or with `check` compares) assets/<folder>/<id>[-medium|-high].glb and
// returns the number of files that differ. Every tier is fitted to the high
// tier's box, centred and standing on the floor, so a quality switch never
// moves, grows or lifts the model. `keep` writes only the named tiers (a model too small to cut). `slack` is how far a tier may be stretched
// to get there before it counts as a modelling mistake.
export async function writeTiers(id, folder, tiers, { check = false, grime = .12, slack = Infinity, keep } = {}) {
  const full = bounds(tiers.high ?? tiers.low), size = full.map(([a, b]) => b - a);
  const box = [[-size[0] / 2, size[0] / 2], [0, size[1]], [-size[2] / 2, size[2] / 2]];
  // Material slots must be the same at every tier.
  const present = SLOTS.map((_, s) => Object.values(tiers).every(f => f.some(t => t[2] === s)));
  const buckets = SLOTS.filter((_, s) => present[s]);
  if (!buckets.length) throw Error(id + ': no material is used by every tier');
  let differ = 0;
  for (const [tier, faces] of Object.entries(tiers)) {
    if (keep && !keep.includes(tier)) continue;
    const name = tier === 'low' ? id : id + '-' + tier, own = bounds(faces);
    own.forEach(([a, b], k) => { const off = Math.abs(b - a - size[k]) / size[k]; if (off > slack) throw Error(`${name}: axis ${k} is ${(off * 100).toFixed(1)}% off the high tier's box`); });
    const fit = (v, k) => own[k][1] - own[k][0] < 1e-6 ? box[k][0] : v === own[k][1] ? box[k][1] : box[k][0] + (v - own[k][0]) / (own[k][1] - own[k][0]) * (box[k][1] - box[k][0]);
    const mesh = { faces: faces.map(([p, c, slot]) => ({
      p: triple(p, 0).map(q => q.map(fit)), c: c.slice(0, 3), cc: triple(c, 0),
      m: present[slot] ? SLOTS[slot] : buckets[0], g: 0, crease: 50, soft: false, wear: 0, ao: true })) };
    const { bytes, triangles, warnings } = await encode(name, bake(mesh, { reach: Math.max(...size) * .45, grime, floor: 0, seed: id, shared: true }), buckets);
    const file = `assets/${folder}/${name}.glb`;
    if (check) { if (!readFileSync(file).equals(bytes)) { differ++; console.error(name + ': committed file is not what the builder makes'); } } else writeFileSync(file, bytes);
    console.log(JSON.stringify({ id: name, triangles, bytes: bytes.length, warnings, sizeM: size.map(v => +v.toFixed(2)) }));
  }
  return differ;
}
