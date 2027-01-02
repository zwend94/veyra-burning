// Capital ships at war. Every hull in a fight, yours, an escort or an enemy, is the same kind of vessel:
// systems you can shoot off it (the native battle stations of combat.js), a shield on each side, guns with
// their own ranges and arcs, and handling that fails with its engines. What decides a fight is which side
// you show, what you shoot at and who is beside you, not one long health bar.
// This module owns vessels and their guns. Wings are capital-wings.js, orders are fleet-command.js.
import { G, THREE, V3, clamp, rand } from './core.js';
import { mountCapitalBattleStations, hostile, COL, NAVIES } from './combat.js';
import { zoneRoot } from './world.js';
import { bolt, flash, explode, debris, smoke } from './fx.js';
import { audio } from './audio.js';
import { capitalHandling } from './capital-helm.js';
import { capitalProfile } from './capital-command.js';
import { applyAttackCorvetteMounts } from './attack-corvette-definitions.js';
import { fleetModel } from './fleet-models.js';
import { deck } from './capital-frame.js';
import { ORDNANCE, PRIMARY_COMMAND } from './flagship-ordnance.js';

// small: only at craft. big: only at capital ships. arc: how far off its own outward line a gun may fire.
export const WEAPONS = Object.freeze({
  turret: Object.freeze({ range: 1900, speed: 640, cd: 1.7, dmg: 12, shots: 2, arc: -.35, spread: .016, w: 1, len: 20 }),
  battery: Object.freeze({ range: 2600, speed: 560, cd: 6, dmg: 58, shots: 3, arc: .3, spread: .012, w: 2.2, len: 34, big: true }),
  flak: Object.freeze({ range: 720, speed: 900, cd: .5, dmg: 5, shots: 1, arc: -.6, spread: .03, w: .5, len: 10, small: true }),
});
// Per tier, corvette through strategic supercarrier. Batteries are counted a side.
const FIT = Object.freeze({ turret: [2, 2, 3, 4, 5, 6], battery: [0, 1, 1, 2, 3, 3], flak: [1, 2, 2, 3, 4, 4], shield: [1, 1, 1, 2, 2, 3], sensor: [0, 1, 1, 1, 1, 1], hangar: [0, 1, 1, 1, 1, 1], engine: [1, 1, 2, 2, 2, 2] });
const HULL = Object.freeze({ turret: [170, 230, 300, 380, 460, 560], battery: [0, 320, 420, 520, 640, 780], flak: [90, 120, 150, 180, 210, 260], shield: [240, 320, 460, 520, 640, 850], sensor: [0, 220, 280, 340, 400, 500], hangar: [0, 340, 480, 640, 820, 1100], engine: [300, 460, 520, 680, 860, 1200], core: [1000, 2000, 3600, 7500, 14000, 22000] });
const RADIUS = Object.freeze({ turret: 12, battery: 14, flak: 9, shield: 15, sensor: 12, hangar: 18, engine: 17 });
export const FACE_SHIELD = Object.freeze([280, 520, 860, 1500, 2500, 3500]);
export const FACES = Object.freeze(['bow', 'stern', 'port', 'starboard']);
const LABEL = { turret: 'turret', battery: 'broadside battery', flak: 'point defence', shield: 'shield emitter', sensor: 'sensor mast', hangar: 'hangar deck', engine: 'main drive', core: 'hull' };
const GUNS = ['turret', 'battery', 'flak'], UP = V3(0, 1, 0), REGEN = .03, QUIET = 6;

// ---------------------------------------------------------------- where the systems of a hull stand
// Reads the hull's own outline: for each slice along it, how high the deck is and how far out the side.
export function outline(root, slices = 24) {
  root.updateWorldMatrix(true, true);
  const back = root.matrixWorld.clone().invert(), m4 = new THREE.Matrix4(), v = V3(), pts = [], box = new THREE.Box3();
  root.traverse(m => {
    const p = m.isMesh && !m.isInstancedMesh && !m.material?.transparent && m.geometry?.attributes.position; if (!p) return;
    m4.multiplyMatrices(back, m.matrixWorld);
    for (let i = 0; i < p.count; i += p.count > 4000 ? 3 : 1) { v.fromBufferAttribute(p, i).applyMatrix4(m4); pts.push(v.x, v.y, v.z); box.expandByPoint(v); }
  });
  const c = box.getCenter(V3()), size = box.getSize(V3()), bins = Array.from({ length: slices }, () => ({ top: -Infinity, low: Infinity, side: 0 }));
  for (let i = 0; i < pts.length; i += 3) {
    const b = bins[Math.min(slices - 1, Math.floor((pts[i + 2] - box.min.z) / size.z * slices))], x = Math.abs(pts[i] - c.x);
    if (x < size.x * .16) { b.top = Math.max(b.top, pts[i + 1]); b.low = Math.min(b.low, pts[i + 1]); }
    if (Math.abs(pts[i + 1] - c.y) < size.y * .3) b.side = Math.max(b.side, x);
  }
  const mid = (key, d) => { const l = bins.map(b => b[key]).filter(Number.isFinite).sort((a, b) => a - b); return l.length ? l[l.length >> 1] : d; };
  const top = mid('top', box.max.y), low = mid('low', box.min.y), side = Math.max(mid('side', size.x / 2), size.x * .2);
  const slice = f => bins[clamp(Math.floor(f * slices), 0, slices - 1)];
  return { box, centre: c, size, half: V3(side * .92, Math.max(6, (top - low) / 2 * .9), size.z / 2 * .96), mid: V3(c.x, (top + low) / 2, c.z),
    topAt: f => { const t = slice(f).top; return Number.isFinite(t) ? Math.min(t, top + size.y * .22) : top; }, sideAt: f => Math.max(slice(f).side, side * .55), z: f => box.min.z + size.z * f };
}
export function battleStations(rank, shape, { toughness = 1, mouth = null } = {}) {
  const i = clamp(rank, 1, FACE_SHIELD.length) - 1, out = [], { centre: c, half } = shape;
  const add = (kind, n, name, pos) => out.push({ id: kind === 'core' ? 'core' : kind + '-' + n, kind, name, hull: Math.round(HULL[kind][i] * toughness), radius: kind === 'core' ? Math.max(20, half.y) : RADIUS[kind] * (.8 + i * .15), pos: pos.map(v => Math.round(v * 10) / 10) });
  const along = (n, a, b) => Array.from({ length: n }, (_, k) => (n === 1 ? (a + b) / 2 : a + (b - a) * k / (n - 1)));
  add('core', 0, LABEL.core, [shape.mid.x, shape.mid.y, shape.mid.z]);
  along(FIT.turret[i], .14, .74).forEach((f, k) => add('turret', k + 1, 'turret ' + (k + 1), [c.x + (k % 2 ? 1 : -1) * half.x * .22, shape.topAt(f) + 2, shape.z(f)]));
  along(FIT.battery[i], .3, .66).forEach((f, k) => { for (const s of [-1, 1]) add('battery', (s < 0 ? 'p' : 's') + (k + 1), `${s < 0 ? 'port' : 'starboard'} battery ${k + 1}`, [c.x + s * shape.sideAt(f), shape.mid.y, shape.z(f)]); });
  along(FIT.flak[i], .24, .86).forEach((f, k) => add('flak', k + 1, 'point defence ' + (k + 1), [c.x + (k % 2 ? 1 : -1) * half.x * .7, shape.mid.y + (k % 4 < 2 ? 1 : -1) * half.y, shape.z(f)]));
  along(FIT.shield[i], .5, .8).forEach((f, k) => add('shield', k + 1, LABEL.shield + (FIT.shield[i] > 1 ? ' ' + (k + 1) : ''), [c.x, shape.topAt(f) + 4, shape.z(f)]));
  if (FIT.sensor[i]) add('sensor', 1, LABEL.sensor, [c.x, shape.topAt(.3) + 6, shape.z(.3)]);
  if (FIT.hangar[i]) add('hangar', 1, LABEL.hangar, mouth ? [mouth[0], mouth[1] + 26, mouth[2] - 4] : [c.x, shape.mid.y - half.y, shape.z(.72)]);
  for (let k = 0, n = FIT.engine[i]; k < n; k++) add('engine', k + 1, LABEL.engine + (n > 1 ? (k ? ' 2' : ' 1') : ''), [c.x + (n > 1 ? (k ? 1 : -1) : 0) * half.x * .55, shape.mid.y - half.y * .35, shape.box.max.z - 6]);
  return out;
}

// ---------------------------------------------------------------- one vessel
const _a = V3(), _b = V3(), _c = V3(), _d = V3(), _q = new THREE.Quaternion();
let serial = 0;
const share = list => { let a = 0, n = 0; for (const e of list) { n++; if (e.alive) a++; } return n ? a / n : 1; };

export function createCapitalBattle({ zone = () => G.zone, onEvent = () => {} } = {}) {
  const vessels = [], wrecks = [], forts = [];
  let craft = [], hot = false;

  // def: { name, rank, model, paint, faction, pos (its middle), heading, mods, kit, ref, berth }
  function add(def) {
    const berth = def.berth || null, lease = berth ? null : fleetModel(def.model, def.paint);
    const group = berth ? berth.cap.group : lease.group, shape = berth ? (berth.outline ||= flatOutline(berth)) : outlineOf(def.model, lease);
    const profile = capitalProfile(def.hull || def.model, def.mods || def.kit?.mods || [], shape.size.z), rank = clamp(def.rank || profile.rank || 1, 1, FACE_SHIELD.length);
    const drive = capitalHandling(def.hull || def.model, shape.size.z), full = FACE_SHIELD[rank - 1] * profile.shield * (def.tough || 1);
    const v = {
      id: def.id || 'vessel-' + ++serial, name: def.name, rank, faction: def.faction, angry: def.angry ?? !(['player', 'kindling', 'civil'].includes(def.faction) || NAVIES.has(def.faction)), ref: def.ref ?? null, berth, lease, group, shape, profile, model: def.model, paint: def.paint,
      parts: applyAttackCorvetteMounts(def.hull || def.model,battleStations(rank, shape, { toughness: profile.toughness * (def.tough || 1), mouth: berth ? berth.cap.dock.mouth : lease.mouth })),
      at: V3(), q: new THREE.Quaternion(), heading: def.heading || 0, speed: 0, vel: V3(), roll: 0, r: Math.hypot(shape.half.x, shape.half.z),
      max: drive.max * profile.speed * (def.pace || 1), ease: drive.ease * profile.speed, turn: drive.turn * profile.turn,
      faces: [full, full, full, full], faceMax: full, faceHit: [99, 99, 99, 99], sinceHit: 99,
      order: def.order || 'escort', role: def.role || null, goal: null, want: 0, target: null, focus: null, hold: false, manned: false, volley: 0, primaryVolley: 0, ordnance: {}, think: rand(0, .6),
      stations: null, alive: true, dying: 0, disabled: false, struck: false, saved: def.kit?.dmg ? { ...def.kit.dmg } : def.damage || null, wing: def.wing || [], drill: def.drill || 1, power: 1, dirty: false,
    };
    if (berth) follow(v, 0); else { v.at.copy(def.pos); pose(v, 0); zoneRoot(zone()).add(group); }
    vessels.push(v);
    status(v); if (hot || def.armed) arm(v);
    return v;
  }
  const outlines = new Map();
  const outlineOf = (model, lease) => { let o = outlines.get(model); if (!o) outlines.set(model, o = outline(lease.group)); return o; };
  // The flagship's own hull, measured square to its berth whatever way she is pointing now.
  function flatOutline(berth) {
    const g = berth.cap.group, kids = g.children.filter(m => m === berth.cap.fore || m === berth.cap.aft), holder = { updateWorldMatrix: () => g.updateWorldMatrix(true, true), get matrixWorld() { return g.matrixWorld; }, traverse: f => kids.forEach(k => k.traverse(f)) };
    return outline(holder);
  }
  function pose(v, dt) {
    v.q.setFromAxisAngle(UP, v.heading);
    v.group.quaternion.copy(v.q).multiply(_q.setFromAxisAngle(_a.set(0, 0, 1), v.roll));
    v.group.position.copy(v.at).sub(_a.copy(v.shape.mid).applyQuaternion(v.q));
    if (dt > 0) v.vel.set(-Math.sin(v.heading), 0, -Math.cos(v.heading)).multiplyScalar(v.speed);
  }
  // The flagship is moved by her helm; the fight only reads where she is.
  function follow(v) { v.heading = deck.heading; v.q.copy(deck.q); v.at.copy(v.shape.mid).applyQuaternion(deck.q).add(deck.at); v.vel.copy(deck.vel); v.speed = deck.vel.length(); }

  // ---------------------------------------------------------------- systems, shields and damage
  function arm(v) {
    if (v.stations || !v.alive) return;
    const saved = v.saved ? Object.fromEntries(v.parts.filter(p => Number.isFinite(v.saved[p.id])).map(p => [p.id, v.saved[p.id] * p.hull])) : null;
    v.cap = { group: v.group, name: v.name, vessel: v };
    v.stations = mountCapitalBattleStations({ id: v.id, cap: v.cap, zone: zone(), faction: v.faction, stations: v.parts, saved, hostileToPlayer: v.angry,
      onChange: () => { v.dirty = true; if (!core(v)?.alive && v.alive) sink(v); }, rules: { absorb, think: fire, mark: v.faction !== 'player' } });
    if (!v.stations) return;
    for (const e of v.stations.list()) {
      e.vessel = v; e.weapon = WEAPONS[e.type] || null; e.cd = rand(.5, e.weapon?.cd || 1);
      if (e.type === 'core') { e.hits = (p, d, L, w) => bodyHit(v, p, d, L, w); e.near = p => bodyGap(v, p); }
    }
    if (!core(v)?.alive) { v.alive = false; v.dying = 0; }
    status(v);
  }
  function disarm(v) { if (!v.stations) return; v.saved = shares(v); v.stations.dispose(); v.stations = null; }
  const core = v => v.stations?.get('core');
  const of = (v, ...kinds) => v.stations ? v.stations.list().filter(e => kinds.includes(e.type)) : [];
  // What a ledger keeps: the share of each damaged system that still works.
  function shares(v) {
    if (!v.stations) return v.saved ? { ...v.saved } : {};
    const out = {}; for (const p of v.parts) { const e = v.stations.get(p.id); if (e.hull < p.hull) out[p.id] = Math.round(e.hull / p.hull * 1000) / 1000; }
    return out;
  }
  function local(v, p, out) { return out.copy(p).sub(v.at).applyQuaternion(_q.copy(v.q).invert()); }
  function bodyHit(v, p, d, L, w) {
    local(v, p, _a); _b.copy(d).applyQuaternion(_q.copy(v.q).invert());
    let t0 = 0, t1 = L;
    for (const k of ['x', 'y', 'z']) {
      const h = v.shape.half[k] + w;
      if (Math.abs(_b[k]) < 1e-6) { if (Math.abs(_a[k]) > h) return -1; continue; }
      let a = (-h - _a[k]) / _b[k], b = (h - _a[k]) / _b[k]; if (a > b) [a, b] = [b, a];
      t0 = Math.max(t0, a); t1 = Math.min(t1, b); if (t0 > t1) return -1;
    }
    return t0;
  }
  const bodyGap = (v, p) => { local(v, p, _a); const h = v.shape.half; return Math.hypot(Math.max(0, Math.abs(_a.x) - h.x), Math.max(0, Math.abs(_a.y) - h.y), Math.max(0, Math.abs(_a.z) - h.z)); };
  // Which side a blow falls on, from where it came.
  function faceOf(v, from) {
    local(v, from, _a); const h = v.shape.half;
    return Math.abs(_a.x) / h.x * .5 > Math.abs(_a.z) / h.z * .5 || Math.abs(_a.z) < h.z ? (_a.x < 0 ? 2 : 3) : _a.z < 0 ? 0 : 1;
  }
  function absorb(e, dmg, own, dir, ordnance) {
    const v = e.vessel; if (!v || !v.alive) return 0;
    if (own?.craftRole) dmg *= own.craftRole.ship;
    if (dir) _c.copy(e.pos).addScaledVector(dir, -4000); else _c.copy(own?.pos || e.pos);
    const f = faceOf(v, _c); v.sinceHit = 0; v.faceHit[f] = 0;
    if (own) { v.by = own.vessel || (own === G.player ? G.player : own.home || own); v.byAt = G.time; }
    if (dmg > 0 && !v.angry && NAVIES.has(v.faction) && (own === G.player || own?.faction === 'player')) onEvent('provocation', v);
    if (v.faces[f] > 0) {
      const factor = ordnance === 'ion' ? 2.6 : 1;
      const took = Math.min(v.faces[f], dmg * factor); v.faces[f] -= took; dmg -= took / factor;
      if (Math.random() < .5) flash(e.pos, e.r * .9, 0x7fc8ff, .16);
      if (v.faces[f] <= 0) { onEvent('face', v, f); audio.sfx('hit', { vol: .3 }); }
    }
    if (ordnance === 'ion') {
      if (dmg > 0 && e.type !== 'core') e.cd = Math.max(e.cd, 2.4);
      dmg *= e.type === 'core' ? .12 : .32;
    }
    // Your crews shoot a prize to stop her, not to sink her: a blow on the hull tells mostly on what they aim at. (You, in your own craft, can still kill her.)
    if (v.prize && e.type === 'core' && dmg > 0 && own && own !== G.player && own.faction === 'player') { const s = systemOf(own.vessel || own, v, e.pos); if (s) s.hit(dmg * .5, own); dmg *= .2; }
    return dmg;
  }
  // What the damage has left the ship able to do.
  function status(v) {
    if (!v.stations) {
      // At peace the same answers come from the ledger.
      const s = v.saved || {}, up = (...kinds) => share(v.parts.filter(p => kinds.includes(p.kind)).map(p => ({ alive: (s[p.id] ?? 1) > 0 })));
      v.power = up('engine'); v.eyes = up('sensor'); v.hangar = up('hangar'); v.emitters = up('shield'); v.guns = up('turret', 'battery'); v.hullShare = s.core ?? 1; return;
    }
    v.power = share(of(v, 'engine')); v.eyes = share(of(v, 'sensor')); v.hangar = share(of(v, 'hangar')); v.emitters = share(of(v, 'shield')); v.guns = share(of(v, 'turret', 'battery'));
    const c = core(v); v.hullShare = c.hull / c.hullMax;
    const was = v.disabled; v.disabled = v.alive && v.power === 0 && (v.guns < .4 || v.hullShare < .25);
    if (v.disabled && !was) onEvent('disabled', v);
  }

  // ---------------------------------------------------------------- guns
  // Nobody wastes shells on a ship that can no longer fight, unless told to finish her.
  const spent = (v, o) => o.struck || (o.disabled && !(v.target === o && v.focus === 'core'));
  // A picket of the orbit itself (space.js), with its own systems and guns, seen as a ship the fleet can fight.
  // It is nobody's enemy until your fleet is told to fire on it.
  function fort(cap) {
    const list = () => cap.subs, up = kind => share(cap.subs.filter(e => e.type === kind));
    return { fort: true, id: 'fort-' + cap.id, cap, name: cap.name, faction: cap.faction, rank: 2, at: cap.pos, r: cap.r, q: new THREE.Quaternion(), vel: V3(), heading: 0, speed: 0, max: 0, roll: 0, faces: [0, 0, 0, 0], faceMax: 1, profile: { jam: 1, fighters: 0 }, shape: { half: V3(50, 40, cap.length / 2), mid: V3() },
      stations: { list, get: id => id === 'core' ? cap.subs.find(e => e.type === 'core') : null }, wing: [], angry: false, struck: false, disabled: false, eyes: 1, hangar: 1, emitters: 0, power: 1,
      get alive() { return cap.alive && !cap.dying && cap.subs.length > 0; }, get guns() { return up('turret'); }, get hullShare() { const c = this.stations.get('core'); return c ? Math.max(0, c.hull / c.hullMax) : 1; } };
  }
  const foes = v => { const l = vessels.filter(o => o.alive && o.stations && !spent(v, o) && hostile(v, o)); if (v.faction === 'player') for (const o of forts) if (o.angry && o.alive) l.push(o); return l; };
  const FOCUS = { guns: ['battery', 'turret'], shields: ['shield'], engines: ['engine'], hangar: ['hangar'], core: ['core'], sensors: ['sensor'] };
  // The system on that ship to aim at: what was asked for while any stands, then the nearest, then the hull.
  function systemOf(v, target, from) {
    // Somebody's people are aboard a prize: crews take her drives, then her guns, and never fire on the hull itself.
    const save = target.prize && v.faction === 'player', want = FOCUS[save ? (target.power > 0 ? 'engines' : 'guns') : v.focus]; let best = null, bd = Infinity;
    for (const e of target.stations?.list() || []) { if (!e.alive || (want ? !want.includes(e.type) : e.type === 'core' && target.guns > 0)) continue; const d = e.pos.distanceToSquared(from) * (target.eyes ? 1 : .9); if (d < bd) { bd = d; best = e; } }
    return best || (!save && core(target)?.alive ? core(target) : null);
  }
  const reach = (v, w) => w.range * v.profile.reach * (v.eyes ? 1 : .65) * (v.scouted ? 1.1 : 1);
  function bears(e, p, w) { _d.copy(p).sub(e.pos).normalize(); return _d.dot(e.out) > w.arc; }
  function aimStation(v) {
    if (!v.target?.alive || !v.target.stations || spent(v, v.target)) return null;
    if (!v.aim?.alive || v.aim.vessel !== v.target || v.aimFocus !== v.focus) {
      v.aim = systemOf(v, v.target, v.at);
      v.aimFocus = v.focus;
    }
    return v.aim;
  }
  function mark(e, v, w) {
    const range = reach(v, w);
    if (!w.small) {
      if (v.target?.alive && v.target.stations && !spent(v, v.target)) {
        const s = aimStation(v);
        if (s && s.pos.distanceTo(e.pos) < range && bears(e, s.pos, w)) return s;
      }
      let best = null, bd = range; for (const o of foes(v)) { const d = o.at.distanceTo(e.pos) - o.shape.half.x; if (d < bd) { const s = systemOf(v, o, e.pos); if (s && bears(e, s.pos, w)) { bd = d; best = s; } } }
      if (best || w.big) return best;
    }
    let best = null, bd = Math.min(range, w.small ? range : 1000);
    for (const o of craft) if (o.alive && hostile(e, o)) { const d = o.pos.distanceTo(e.pos); if (d < bd && bears(e, o.pos, w)) { bd = d; best = o; } }
    const p = G.player; if (p?.alive && G.mode === 'fly' && !G.safe && hostile(e, p)) { const d = p.pos.distanceTo(e.pos); if (d < bd && bears(e, p.pos, w)) best = p; }
    return best;
  }
  function fire(e, dt) {
    const v = e.vessel, w = e.weapon; if (!w || !v?.alive) return;
    if ((e.cd -= dt) > 0) return;
    if (v.hold || v.struck || v.disabled || G.safe || (v.manned && (w.big ? v.volley <= 0 : !w.small && v.primaryVolley <= 0))) return;
    const manual = v.manned && e.type === 'turret' && v.primaryVolley > 0;
    // Manual fire follows the selected contact or the ship's forward aim, not
    // an unrelated AI-selected opponent. Unmanned batteries keep their independent targeting.
    const selected = !manual ? null : v.manualCraft?.alive ? v.manualCraft :
      aimStation(v);
    const t = manual ? (selected?.alive && selected.pos.distanceTo(e.pos) < reach(v, w) &&
      bears(e, selected.pos, w) ? selected : null) : mark(e, v, w);
    if (t) {
      const d = t.pos.distanceTo(e.pos);
      _a.copy(t.pos).addScaledVector(t.vessel ? t.vessel.vel : t.vel || _b.set(0, 0, 0), d / w.speed * (t.vessel ? 1 : rand(.8, 1.1))).sub(e.pos).normalize();
    } else if (manual) {
      _a.set(0, 0, -1).applyQuaternion(v.q);
      if (_a.dot(e.out) <= w.arc) return;
    } else { e.cd = .35; return; }
    const jam = t?.vessel ? t.vessel.profile.jam : 1;
    const spread = w.spread * v.profile.aim * jam * (v.eyes ? 1 : 1.8) * (t === G.player ? 1.6 : 1);
    const col = manual ? PRIMARY_COMMAND.color : COL[v.faction] ?? COL.civil;
    const dmg = w.dmg * (w.big ? v.profile.heavy : 1) * (t === G.player ? .5 : 1) * (manual ? PRIMARY_COMMAND.damage : 1);
    const scale = manual ? PRIMARY_COMMAND.scale : 1;
    for (let i = 0; i < w.shots; i++) {
      _b.copy(e.pos).addScaledVector(e.out, e.r * .8); if (w.shots > 1) _b.addScaledVector(_c.crossVectors(_a, UP).normalize(), (i - (w.shots - 1) / 2) * e.r * .5);
      _c.copy(_a).add(_d.set(rand(-spread, spread), rand(-spread, spread), rand(-spread, spread))).normalize();
      bolt(_b, _c, w.speed, { dmg, own: e, fac: v.faction, col, core: manual, w: w.w * scale, len: w.len * scale, life: Math.min(5, reach(v, w) * 1.15 / w.speed) });
    }
    if (w.big) flash(e.pos, e.r * 1.4, col, .14);
    e.cd = w.cd * (v.drill || 1) * rand(.85, 1.15) / (w.small ? v.profile.flak : 1);
    const ear = e.pos.distanceTo(G.cam.position); if (ear < 1600) audio.sfx(w.big ? 'missile' : v.faction === 'dominion' ? 'domlaser' : 'laser', { vol: (w.big ? .5 : .22) * (1 - ear / 1600), pitch: w.big ? .5 : .6 });
  }
  function secondary(v, key, target = null, shoot = false) {
    const w = ORDNANCE[key];
    const type = WEAPONS[w.mount], cooldown = Math.max(0, (v.ordnance[key] || 0) - G.time);
    if (!v.parts.some(part => part.kind === w.mount)) return { why: 'No compatible mount' };
    if (cooldown) return { why: `Cycling ${cooldown.toFixed(1)}s` };
    const guns = of(v, w.mount).filter(e => e.alive);
    if (!guns.length) return { why: 'Mounts disabled' };
    const bore = V3(0, 0, -1).applyQuaternion(v.q);
    const toward = e => {
      if (!target) return bore;
      const direction = target.pos.clone().sub(e.pos);
      if (target.vel) direction.addScaledVector(target.vel, .1);
      return direction.normalize();
    };
    const gun = guns.find(e => (!target || target.pos.distanceTo(e.pos) <= reach(v, w)) && toward(e).dot(e.out) > type.arc);
    if (!gun) return { why: 'Turn to bear' };
    if (!shoot) return { why: '' };
    const dir = toward(gun), point = gun.pos.clone().addScaledVector(gun.out, gun.r * .8);
    bolt(point, dir, w.speed, { dmg: w.damage, own: gun, fac: v.faction, col: w.color, w: w.width, len: w.length,
      vel: v.vel, life: w.range * 1.18 / w.speed, home: w.turn && target ? target : null,
      turn: w.turn, trail: w.turn ? w.color : 0, ordnance: key, core: key === 'ion' });
    v.ordnance[key] = G.time + w.cooldown;
    flash(point, gun.r * .9, w.color, .16);
    audio.sfx(w.sound, { vol: .44, pitch: w.pitch });
    return { why: '' };
  }
  // How ready the guns that bear on the target are: 1 is loaded. For the helm.
  function readiness(v, mount, craft = null) {
    const w = WEAPONS[mount], guns = of(v, mount).filter(e => e.alive);
    const t = v.target?.alive && v.target.stations ? v.target : null;
    const out = { fitted: v.parts.some(p => p.kind === mount), guns: guns.length, bearing: 0, ready: 0, range: false };
    if (!(t || craft?.alive) || !guns.length) return out;
    const s = craft?.alive ? craft : systemOf(v, t, v.at) || core(t); out.range = Boolean(s && s.pos.distanceTo(v.at) < reach(v, w));
    for (const e of guns) if (s && bears(e, s.pos, w)) { out.bearing++; out.ready += e.cd <= 0 ? 1 : clamp(1 - e.cd / w.cd, 0, .99); }
    out.ready = out.bearing ? out.ready / out.bearing : 0;
    return out;
  }
  const broadside = v => readiness(v, 'battery');
  const primary = (v, craft) => readiness(v, 'turret', craft);

  // ---------------------------------------------------------------- handling
  const turnTo = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from));
  function drive(v, dt) {
    const run = v.power * (v.disabled ? 0 : 1); let want = 0, bearing = v.heading;
    if (v.goal && run > 0) {
      _a.copy(v.goal).sub(v.at); const flat = Math.hypot(_a.x, _a.z), stop = Math.max(60, v.r * .3);
      // Clear of everything solid: other hulls first, then the facilities of the orbit.
      let px = 0, pz = 0;
      const shy = (p, r) => { const dx = v.at.x - p.x, dz = v.at.z - p.z, d = Math.hypot(dx, dz) || 1, room = r + v.r + 160; if (d < room) { const k = (room - d) / room * 2.2; px += dx / d * k; pz += dz / d * k; } };
      for (const o of vessels) if (o !== v && !o.gone) shy(o.at, o.r); for (const c of statics) shy(c.pos, c.r * .8);
      let dx = flat > stop ? _a.x / flat : 0, dz = flat > stop ? _a.z / flat : 0; dx += px; dz += pz;
      if (Math.hypot(dx, dz) > .12) { bearing = Math.atan2(-dx, -dz); want = v.max * clamp(v.want || 1, .2, v.rush || 1.15) * (px || pz ? 1 : clamp((flat - stop) / 380, .15, 1)); }
      else if (v.face != null) bearing = v.face;
      if (v.match != null && flat < 700 && !(px || pz)) want = Math.max(want * .6, Math.min(v.match, v.max * (v.rush || 1.15)));   // keeping station on a moving ship
      v.at.y += clamp(v.goal.y - v.at.y, -1, 1) * Math.min(8, Math.abs(v.goal.y - v.at.y)) * dt * .8;
    }
    const off = turnTo(v.heading, bearing), step = v.turn * (.25 + .75 * v.power) * (run > 0 ? 1 : .08) * dt;
    const turned = clamp(off, -step, step); v.heading += turned; v.roll += (clamp(-turned / (dt || 1) * .5, -.12, .12) + (v.disabled ? .16 : 0) - v.roll) * Math.min(1, dt * .8);
    want *= run * Math.max(.15, Math.cos(clamp(off, -1.5, 1.5)));
    const ease = v.ease * v.max * (v.rush ? 2 : 1); v.speed += clamp(want - v.speed, -ease * 1.6 * dt, ease * dt);
    _b.set(-Math.sin(v.heading), 0, -Math.cos(v.heading)); v.at.addScaledVector(_b, v.speed * dt); pose(v, dt);
  }

  // ---------------------------------------------------------------- the end of a ship
  function sink(v) {
    v.alive = false; v.dying = 5; v.hullShare = 0; v.goal = null; v.saved = { ...shares(v), core: 0 };
    explode(v.at, 5 + v.rank * 1.4, true); onEvent('destroyed', v, v.by);
  }
  function burn(v, dt) {
    v.dying -= dt; const h = v.shape.half;
    if (Math.random() < dt * (3 + v.rank)) { _a.set(rand(-h.x, h.x), rand(-h.y, h.y), rand(-h.z, h.z)).applyQuaternion(v.q).add(v.at); explode(_a, rand(1.5, 3 + v.rank * .7), Math.random() < .4); }
    if (v.berth) return;
    v.roll += dt * .05; v.at.y -= dt * 5; pose(v, 0);
    if (v.dying > 0) return;
    explode(v.at, 9 + v.rank * 2, true); debris(v.at, 24, 60, 5, 6);
    if (!v.screen) { wrecks.push({ at: v.at.clone(), rank: v.rank, name: v.name, faction: v.faction, left: 150 }); if (wrecks.length > 6) wrecks.shift(); }
    remove(v);
  }
  function remove(v) {
    const i = vessels.indexOf(v); if (i < 0) return;
    vessels.splice(i, 1); v.gone = true; disarm(v); v.lease?.release();
    for (const o of vessels) { if (o.target === v) o.target = null; if (o.aim?.vessel === v) o.aim = null; }
  }

  // ---------------------------------------------------------------- the clock
  let statics = [], look = 0;
  function update(dt) {
    if ((look -= dt) <= 0) { look = 1; statics = Object.values(battle.obstacles()).filter(c => c.alive !== false && c.pos && c.r); }
    craft = G.ents.filter(e => e.kind === 'ship' && e.alive);
    for (const v of [...vessels]) {
      if (!v.alive) { if (v.dying > 0) burn(v, dt); if (v.berth) follow(v); continue; }
      if (v.berth) follow(v); else drive(v, dt);
      v.sinceHit += dt; v.volley = Math.max(0, v.volley - dt); v.primaryVolley = Math.max(0, v.primaryVolley - dt);
      for (let f = 0; f < 4; f++) { v.faceHit[f] += dt; if (v.faceHit[f] > QUIET && v.emitters > 0 && !v.disabled) v.faces[f] = Math.min(v.faceMax, v.faces[f] + v.faceMax * REGEN * v.profile.recharge * v.emitters * dt); }
      if (!v.stations) continue;
      v.stations.sync();
      // Aim points are drawn on the marked ship and on whatever is close, not across the whole battle.
      if (v.faction !== 'player') { const show = v === battle.marked || v.at.distanceToSquared(G.cam.position) < 8.1e5; for (const e of v.stations.list()) e.group.visible = show && e.alive; }
      // Batteries look straight out of the side they are built into.
      for (const e of v.stations.list()) { e.vel.copy(v.vel); if (e.type === 'battery') e.out.set(Math.sign(e.local.x - v.shape.mid.x) || 1, 0, 0).applyQuaternion(v.q); }
      if (v.dirty) { v.dirty = false; status(v); onEvent('damage', v); }
      // Damage control brings a broken system back to a working half, never the hull.
      if (v.profile.mends && v.sinceHit > 12) for (const e of v.stations.list()) if (e.alive && e.type !== 'core' && e.hull < e.hullMax * .5) e.hull = Math.min(e.hullMax * .5, e.hull + e.hullMax * .006 * dt);
      if (v.hullShare < .5 && Math.random() < dt * 7 * (1 - v.hullShare)) { const h = v.shape.half; _a.set(rand(-h.x, h.x), h.y, rand(-h.z, h.z) * .9).applyQuaternion(v.q).add(v.at); if (Math.random() < .5) smoke(_a.x, _a.y, _a.z, rand(-3, 3), rand(3, 9), rand(-3, 3), 0x4a4038, 26, 2.4, .5); else flash(_a, rand(8, 20), 0xff7a2a, .3); }
    }
    for (let i = wrecks.length - 1; i >= 0; i--) if ((wrecks[i].left -= dt) <= 0) wrecks.splice(i, 1); else if (Math.random() < dt * 2) smoke(wrecks[i].at.x + rand(-80, 80), wrecks[i].at.y + rand(-30, 30), wrecks[i].at.z + rand(-80, 80), 0, rand(1, 4), 0, 0x3c3530, 34, 3, .4);
  }
  // While nothing hostile is about, hulls sail without targets or guns and cost next to nothing.
  function setHot(on) { if (on === hot) return; hot = on; for (const v of vessels) (on ? arm : disarm)(v); }
  // A craft against the outside of a hull.
  function pushOut(pos, r) {
    for (const v of vessels) {
      if (v.gone || v.berth || pos.distanceToSquared(v.at) > (v.r + r) ** 2 * 1.2) continue;
      local(v, pos, _a); const h = v.shape.half, x = h.x + r - Math.abs(_a.x), y = h.y + r - Math.abs(_a.y), z = h.z + r - Math.abs(_a.z);
      if (x <= 0 || y <= 0 || z <= 0) continue;
      const k = x < y && x < z ? 'x' : y < z ? 'y' : 'z', depth = k === 'x' ? x : k === 'y' ? y : z, n = V3(); n[k] = Math.sign(_a[k]) || 1; n.applyQuaternion(v.q);
      pos.addScaledVector(n, depth); return { depth, n };
    }
    return null;
  }
  const battle = { vessels, wrecks, forts, fort: cap => { let f = forts.find(o => o.cap === cap); if (!f) forts.push(f = fort(cap)); return f; }, add, remove, arm, disarm, update, setHot, shares, core, of, foes, systemOf, broadside, primary, secondary, pushOut, faceOf, status, turnTo,
    obstacles: () => ({}), marked: null, get hot() { return hot; }, get craft() { return craft; },
    clear() { for (const v of [...vessels]) remove(v); wrecks.length = forts.length = 0; hot = false; } };
  return battle;
}
