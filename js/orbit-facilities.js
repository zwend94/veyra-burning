// Orbital facilities share chart, dock placement and access rules. Orbit content
// supplies the actual station/capital models and policies; no new geometry here.
import { G, V3 } from './core.js';
import { allOrbits, orbitFor } from './universe.js';
import { facilityAccess } from './access.js';
export { facilityAccess } from './access.js';

const own = (o, id) => o && Object.hasOwn(o, id) ? o[id] : undefined;
function find(kind, id, zone) {
  if (typeof id !== 'string') return null;
  const read = orbit => own(orbit?.[kind]?.(), id);
  const current = orbitFor(zone), local = read(current);
  if (local) return { orbit: current, asset: local };
  const matches = [...allOrbits()].flatMap(orbit => {
    const asset = read(orbit);
    return asset ? [{ orbit, asset }] : [];
  });
  return matches.length === 1 ? matches[0] : null; // never resolve an ambiguous cross-orbit ID
}
export const findOrbitalCapital = (id, zone) => find('capitals', id, zone);
export const findOrbitalLandmark = (id, zone) => find('landmarks', id, zone);

export function makeDockPlace(zone, id, c, def, options = {}) {
  const d = c?.dock;
  if (!d?.mouth || !d.pads?.length) return null;
  const w = p => V3(p[0] + c.pos.x, p[1] + c.pos.y, p[2] + c.pos.z);
  const fy = d.floorY + c.pos.y, pads = d.pads.map(w), spots = {}, npcs = [];
  pads.sort((a, b) => Math.abs(a.x - c.pos.x - d.mouth[0]) - Math.abs(b.x - c.pos.x - d.mouth[0]));
  for (const p of pads) p.y = fy;
  for (const k in d.spots || {}) {
    const s = d.spots[k];
    spots[k] = V3(s[0] + c.pos.x, fy, s[2] + c.pos.z);
    if (!/^(reactor|guard|brief)/.test(k)) npcs.push({ id: k, x: spots[k].x, y: fy, z: spots[k].z, yaw: s[3] || 0 });
  }
  spots.spawn = V3(pads[0].x + 9, fy, pads[0].z + 8);
  const lamp = options.lampColor ?? 0xffc48a;
  return { id, name: c.name, blurb: def?.blurb || '', zone, cap: c,
    x: c.pos.x + d.mouth[0], y: fy, z: c.pos.z + d.mouth[2] - 50, pos: c.pos,
    mouth: V3(c.pos.x + d.mouth[0], fy + 12, c.pos.z + d.mouth[2]),
    pads, spots, npcs, nodes: (d.nodes || []).map(n => [n[0] + c.pos.x, fy, n[1] + c.pos.z]),
    boxes: c.boxes || [], lamps: [[0, 12, 0], [-28, 10, -20], [28, 10, -20], [0, 4.5, -55], [0, 9, -95]]
      .map(l => [c.pos.x + d.mouth[0] + l[0], fy + l[1], c.pos.z + d.mouth[2] - 35 + l[2], lamp]),
    folk: options.folk ?? 26, seed: options.seed ?? 77, uniform: options.uniform ?? null,
    ...(def?.access ? { access: def.access } : {}),
    ...(def?.noHangar ? { noHangar: true } : {}),
    ...(def?.shipyard ? { shipyard: def.shipyard } : {}),
  };
}
// Spatial culling must use the current orbital pose of a moving private
// hull rather than its immutable deck/collision origin. While the player is
// physically aboard (including tactical/chase view), never hide that single
// mounted hull. Static traffic retains the original range exactly.
export function orbitalCapitalVisible(cap,eye,range,state=G){
  return !eye||(cap.ownedHull&&state.mode==='foot'&&state.api?.dockedAt?.()===cap.id)||eye.distanceToSquared(cap.at||cap.pos)<range**2;
}
// The signed chart point and collision/deck origin may differ on a moving
// hull. Keep approach geometry in that hull's own forward frame.
function facilityArrival(c, distance) {
  const p = c.at || c.pos;
  const arrival = c.dock && V3(c.dock.mouth[0], c.dock.mouth[1] + 40, c.dock.mouth[2] + distance);
  if (arrival) { if (c.at && c.group?.quaternion) arrival.applyQuaternion(c.group.quaternion); arrival.add(p); }
  return arrival;
}
export function chartFacility(id, c, def, options = {}) {
  if (!c?.alive) return null;
  const p = c.at || c.pos, distance = options.approachDistance ?? 950;
  const arrival = facilityArrival(c, distance), state = options.state || G;
  // Only an owned, physically mounted hull can move between opening a map
  // and emerging from Skip. Bind the exact live berth, not another ship
  // later assigned the same public ID or a berth from a different zone.
  const mounted = c.ownedHull && state.places?.find(pl => pl.id === id && pl.cap === c);
  const liveArrival = c.ownedHull && arrival ? () => {
    if (!mounted || state.zone !== mounted.zone || !state.places.includes(mounted) ||
        mounted.cap !== c || !c.alive || c.dying || !c.at) return null;
    const flag = state.armada?.flag;
    const speed = flag?.ref === c.ownedHull ? flag.vel?.length() || 0 : 0;
    // Reserve space inside the normal 1000m docking envelope for the
    // last fraction of a Skip exit. A stationary berth keeps its standard
    // approach; normal flying/docking rules remain unchanged after exit.
    const reserve = Math.min(220, speed * 1.75);
    return { p: c.at, arrival: facilityArrival(c, distance - reserve) };
  } : null;
  return { id, name:c.name, x:p.x,y:p.y,z:p.z,p,layer:'orbit',ship:true,
    blurb:def?.blurb||'',kind:options.kind||'place',skipRadius:c.r||1400,arrival,
    ...(liveArrival ? { liveArrival } : {}),
  };
}

// A dock can be hundreds of metres below the previously saved recovery
// berth. Retain the actual local deck while falling out of its containment;
// recovery destination and fall threshold are deliberately separate.
export function orbitalFootDeck(zone, current, previous) {
  const valid = p => p?.zone === zone && p.cap?.alive && !p.cap.dying && Number.isFinite(p.y);
  return valid(current) ? current : valid(previous) ? previous : null;
}

const allowed = () => ({ ok: true, why: '' });
const denied = why => ({ ok: false, why });
export function dockDecision(pl, state) {
  if (!pl?.cap?.alive || pl.cap.dying || !pl.pads?.length || !pl.mouth || (state.zone && state.zone !== pl.zone)) return denied('Dock unavailable.');
  const local = facilityAccess(pl.access, state);
  if (!local.ok) return local;
  const rule = orbitFor(pl.zone)?.dockPolicy;
  if (typeof rule !== 'function') return allowed();
  const decision = rule(pl, state);
  return typeof decision?.ok === 'boolean' ? decision : denied('Facility access unavailable.');
}
const PRESENTATION = {
  surface: Object.freeze({ orbital: false, radarRange: 900, structureRange: 600, verticalRange: 80 }),
  orbit: Object.freeze({ orbital: true, radarRange: 3000, structureRange: 3000, verticalRange: 600 }),
  surfaceFoot: Object.freeze({ orbital: false, radarRange: 55, structureRange: 55, verticalRange: 15 }),
  orbitFoot: Object.freeze({ orbital: true, radarRange: 55, structureRange: 55, verticalRange: 15 }),
};
export function orbitPresentation(zone, foot) {
  return orbitFor(zone) ? (foot ? PRESENTATION.orbitFoot : PRESENTATION.orbit)
    : (foot ? PRESENTATION.surfaceFoot : PRESENTATION.surface);
}
