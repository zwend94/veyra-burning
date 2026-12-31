// The shared sky: where every registered planet stands, how large it looks from another world's orbit, and the one
// star that lights them all. Planets opt in with `celestial` in registerPlanet; nothing here names one.
// Pure maths over the registry (no three.js), so `node tests/celestial.mjs` can check it.
import { allPlanets, orbitFor } from './universe.js';

const unit = (x, y, z) => { const k = 1 / Math.hypot(x, y, z); return Object.freeze({ x: x * k, y: y * k, z: z * k }); };
export const STAR = Object.freeze({ dir: unit(.74, .17, .65), color: 0xfff0dc });
export const smoothstep = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

// `celestial`: { position, radius, air, dusk, glow, paint(x, y, z, color) -> night light 0..1 }. Positions are
// system coordinates, and an orbit zone's own coordinates are system coordinates, so a planet's local scene sits
// around its position. Radius is in the same units and only sets how large the planet looks from elsewhere.
const complete = c => !!c && [c.position?.x, c.position?.y, c.position?.z, c.radius].every(Number.isFinite) && c.radius > 0 &&
  typeof c.paint === 'function' && [c.air, c.dusk, c.glow].every(v => v?.length === 3 && v.every(Number.isFinite));

export const celestialBodies = () => [...allPlanets()].filter(p => complete(p.celestial));
export const homeBody = orbit => orbitFor(orbit) ? celestialBodies().find(p => p.orbit === orbit) ?? null : null;

// Every planet seen from an orbit that is not its own. Far enough to be a fixed point in that sky: the direction
// is taken between the worlds, not from the ship, so flying around the orbit never slides or reaches a planet.
export function sightings(orbit) {
  const home = homeBody(orbit);
  if (!home) return [];
  const o = home.celestial.position, out = [];
  for (const body of celestialBodies()) {
    if (body.orbit === orbit) continue;
    const c = body.celestial, x = c.position.x - o.x, y = c.position.y - o.y, z = c.position.z - o.z, distance = Math.hypot(x, y, z);
    if (!(distance > 0)) continue;
    const dir = { x: x / distance, y: y / distance, z: z / distance };
    out.push({ id: body.id, body, dir, distance, angle: Math.asin(Math.min(.6, c.radius / distance)),
      lit: (1 - (dir.x * STAR.dir.x + dir.y * STAR.dir.y + dir.z * STAR.dir.z)) / 2 });
  }
  return out;
}

// Where a marker for `pos` belongs as seen from `from`: a point on the line to the planet as it is drawn, when
// `pos` is a remote planet's position, and `pos` itself for everything else. Writes and returns `out`.
export function apparentPoint(orbit, pos, from, out) {
  // the HUD asks for every marker each frame, so nothing is worked out until a position names a planet
  for (const body of allPlanets()) {
    const c = body.celestial?.position;
    if (!c || Math.abs(pos.x - c.x) > 1 || Math.abs(pos.y - c.y) > 1 || Math.abs(pos.z - c.z) > 1) continue;
    const s = sightings(orbit).find(q => q.body === body);
    if (!s) break;
    const d = Math.hypot(c.x - from.x, c.y - from.y, c.z - from.z);
    return out.set(from.x + s.dir.x * d, from.y + s.dir.y * d, from.z + s.dir.z * d);
  }
  return out.set(pos.x, pos.y, pos.z);
}

// The skip drive: the destination swells while the drive spools, and the world just left shrinks away behind.
export const SKIP_SWELL = 1.5;
export function skipSwell(skip, orbit, id) {
  if (!skip?.transferPlanet) return 1;
  if (!skip.done) return skip.from === orbit && skip.transferPlanet.id === id ? 1 + SKIP_SWELL * smoothstep(1.4, 3.6, skip.t) : 1;
  return skip.transferPlanet.orbit === orbit && homeBody(skip.from)?.id === id ? 1 + SKIP_SWELL * (1 - smoothstep(3.6, 4.4, skip.t)) : 1;
}

// Equirectangular surface map from a planet's paint function: RGB is the surface, A the settlement light. The same
// function can colour a planet's local globe, so near and far agree. `write` turns linear colour into bytes.
// A paint may also set `color.terrain`, a smooth height from 0 to 1 with sea level at .5; `relief` collects it
// for the local globe's coast and slopes, and is null for a paint that does not say.
export function paintMap(celestial, width, color, write, relief = false) {
  const height = width / 2, data = new Uint8Array(width * height * 4);
  let terrain = relief ? new Uint8Array(width * height) : null;
  const cos = new Float64Array(width), sin = new Float64Array(width);
  for (let i = 0; i < width; i++) {
    const lon = ((i + .5) / width - .5) * Math.PI * 2;
    cos[i] = Math.cos(lon);
    sin[i] = Math.sin(lon);
  }
  for (let j = 0, k = 0; j < height; j++) {
    const lat = ((j + .5) / height - .5) * Math.PI, y = Math.sin(lat), r = Math.cos(lat);
    for (let i = 0; i < width; i++, k += 4) {
      color.terrain = undefined;
      const light = celestial.paint(cos[i] * r, y, sin[i] * r, color);
      write(color, data, k);
      if (terrain) {
        if (color.terrain !== undefined) terrain[k / 4] = Math.round(Math.max(0, Math.min(1, color.terrain)) * 255);
        else terrain = null;
      }
      data[k + 3] = Math.round(Math.max(0, Math.min(1, light || 0)) * 255);
    }
  }
  return { data, width, height, terrain };
}
