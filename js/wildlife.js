// Wild animals of the Sump underworld: three original creatures, kept to the places below the city.
//   lamp-moths      a glow of small flyers round each lamp; they scatter when someone walks through them
//   gutter-skitters low things that run along the walk graph and bolt from footsteps
//   drain-hounds    pale, blind-eyed dogs that keep a den: they watch, growl, then charge and bite
// Hounds are `beast` entries in G.ents with their own AI (combat.js hands them to `e.update`), so bolts and the
// blade hit them like anyone else. Everything is built from the place's own rng, so no layout stream moves.
import { THREE, G, V3, rng, clamp, mats, Kit } from './core.js';
import { roots, moveBody } from './world.js';
import { audio } from './audio.js';
import { ui } from './ui.js';
import { bump, CODEX, unlock } from './journal.js';
import { addXp, rollCorpseLoot } from './rpg.js';
import { attachCorpse, savedCorpse, retireCorpse } from './corpse-loot.js';
import { corpseKey } from './corpse-loot-state.js';
import { updatePlanetaryWildlife } from './planetary-wildlife.js';

// Where they live. The sealed interiors are `under` places too, so the list is explicit.
export const WILD_PLACES = ['footings', 'deeps', 'sumpward', 'cross', 'stillwater'];
const MOTHS = 16, SKITTERS = 5, HOUNDS = { footings: 2, deeps: 1, sumpward: 2, cross: 1, stillwater: 2 };

for (const [id, title, text] of [
  ['lampmoth', 'Lamp-moth', 'Pale flyers that gather round the few lamps the underworld still keeps lit. They are harmless, and the lamplighters say they are the reason any of the lamps are worth lighting.'],
  ['skitter', 'Gutter-skitter', 'A long-legged scavenger the size of a loaf, quick in the drains and quicker out of them. It lives on what falls from above and has never once been thanked.'],
  ['drainhound', 'Drain-hound', 'A hairless, pale hunter that works the dark by sound. It keeps a den and does not like visitors. It growls once, and means it. Stand your ground, or do not stand at all.'],
]) CODEX[id] = { id, cat: 'creatures', title, text };

// ---- shapes. One merged lit mesh and one glow mesh each, so a hound is two draw calls and a pack of skitters one.
const CORE = { skin: 0x8d8a86, belly: 0xa9a49a, dark: 0x3a3836, bone: 0xd8cfbc, lure: 0xffb050, eye: 0xff6a30 };
function houndGeo() {
  const k = new Kit(), s = CORE;
  k.sph(0, .62, -.1, .46, .42, 1.0, s.skin); k.sph(0, .6, .42, .44, .46, .5, s.skin); k.sph(0, .5, -.45, .4, .36, .4, s.belly);
  k.wedge(0, .66, .86, .26, .26, .5, .5, .55, s.skin, { dy: -.1 }); k.box(0, .52, .9, .2, .06, .4, s.bone);
  for (const x of [-.17, .17]) { k.cyl(x, .3, .5, .07, .09, .6, s.dark, { seg: 6 }); k.cyl(x, .3, -.5, .07, .1, .6, s.dark, { seg: 6 }); }
  k.cyl(0, .66, -.78, .02, .07, .6, s.dark, { rx: 1.2, seg: 5 });
  for (let i = 0; i < 5; i++) k.box(0, .86 - i * .01, .38 - i * .22, .05, .1, .08, s.dark);
  k.cyl(0, 1.1, .74, .015, .03, .3, s.dark, { rx: -.5, seg: 5 });
  const lure = new Kit(); lure.sph(0, 1.28, .84, .09, .09, .09, s.lure, { glow: 2.4 }); for (const x of [-.09, .09]) lure.sph(x, .74, 1.0, .035, .035, .035, s.eye, { glow: 2 });
  return { lit: k.litGeo(), glow: lure.glowGeo() };
}
function skitterGeo() {
  const k = new Kit(), s = CORE;
  k.sph(0, .1, 0, .16, .09, .3, s.dark); k.sph(0, .12, .16, .1, .07, .1, s.skin);
  for (const x of [-1, 1]) for (const z of [-.1, 0, .1]) k.box(x * .11, .05, z, .14, .015, .02, s.skin, { rz: x * .5 });
  for (const x of [-.03, .03]) k.box(x, .16, .28, .01, .01, .16, s.bone);
  return k.litGeo();
}
const mothGeo = new THREE.OctahedronGeometry(.045), mothMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffc070).multiplyScalar(2.2) });
let HG = null, SG = null;

// ---- one record per place, built the first time the player is there
const spots = new Map(); let cur = null, look = 0, tick = 0, dripT = 4;
const dummy = new THREE.Object3D(), pp = V3();
const dist2 = (a, x, z) => Math.hypot(a.x - x, a.z - z);
const place = () => { const q = G.api?.placeAt?.(G.player.pos); return q && WILD_PLACES.includes(q.id) && q.nodes?.length ? q : null; };

function awayFrom(pl, x, z, min) { // a node at least `min` from every spot the player arrives at (lifts, doors, stalls)
  const hot = [...Object.values(pl.spots || {}), ...(pl.pads || [])].filter(q => q && q.x !== undefined);
  return hot.every(q => Math.hypot(q.x - x, q.z - z) > min);
}
function build(pl) {
  const r = rng((pl.seed || 7) * 31 + 977), S = { pl, moths: [], skit: [], hounds: [] }, g = new THREE.Group(); S.group = g;
  const lamps = pl.lamps?.length ? pl.lamps : pl.nodes.filter((_, i) => i % 4 === 0).map(n => [n[0], n[1] + 3.2, n[2]]);
  for (let i = 0; i < MOTHS; i++) { const l = lamps[i % lamps.length]; S.moths.push({ x: l[0], y: l[1], z: l[2], a: r() * 6.28, w: .5 + r() * 1.1, R: .5 + r() * 1, h: (r() - .5) * 1.2, ph: r() * 6.28, push: 0, dx: 0, dz: 0 }); }
  S.mothMesh = new THREE.InstancedMesh(mothGeo, mothMat, MOTHS); S.mothMesh.frustumCulled = false; g.add(S.mothMesh);
  SG = SG || skitterGeo();
  const ok = pl.nodes.map((_, i) => i).filter(i => pl.links?.[i]?.length);
  for (let i = 0; i < SKITTERS && ok.length; i++) { const n = ok[Math.floor(r() * ok.length)], a = pl.nodes[n]; S.skit.push({ n, to: pl.links[n][0], t: r(), x: a[0], y: a[1], z: a[2], yaw: r() * 6.28, speed: 1.2 + r() * .6, flee: 0, rest: r() * 3 }); }
  S.skitMesh = new THREE.InstancedMesh(SG, mats.lit, SKITTERS); S.skitMesh.frustumCulled = false; S.skitMesh.castShadow = false; g.add(S.skitMesh);
  S.dens = []; const want = HOUNDS[pl.id] || 1;
  for (let tries = 0, ids = [...ok]; S.dens.length < want && tries < 60 && ids.length; tries++) {
    const n = ids.splice(Math.floor(r() * ids.length), 1)[0], a = pl.nodes[n]; if (!awayFrom(pl, a[0], a[2], 26) || S.dens.some(d => Math.hypot(d[0] - a[0], d[2] - a[2]) < 40)) continue; S.dens.push(a);
  }
  roots.city.add(g); spots.set(pl.id, S); return S;
}

function makeHound(den, S) {
  HG = HG || houndGeo();
  const g = new THREE.Group(), lit = new THREE.Mesh(HG.lit, mats.lit), glow = new THREE.Mesh(HG.glow, mats.glow); lit.castShadow = true; g.add(lit, glow);
  const p = V3(den[0], den[1], den[2]);
  const e = { id: 'hound' + Math.random().toString(36).slice(2, 7), kind: 'beast', type: 'drainhound', faction: 'wild', angry: true, name: 'Drain-hound', pos: V3(p.x, p.y + .6, p.z), b: { p: p.clone(), v: V3(), w: .4, h: .9, ground: true }, vel: null, r: .8, hull: 55, hullMax: 55, shield: 0, alive: true, group: g, zone: 'city',
    den: p.clone(), yaw: Math.random() * 6.28, st: 'rest', t: 0, bites: 0, cd: 0, grow: 0, S };
  e.vel = e.b.v; e.update = houndAI; e.corpseKey=corpseKey('hound',S.pl.id,S.dens.indexOf(den));
  e.hit = (dmg, own) => {
    if (!e.alive || !(dmg > 0)) return; e.hull -= dmg; e.flash = .12; audio.sfx('hurt', { vol: .3, pitch: .6 });
    if (own === G.player && e.st !== 'flee') e.st = 'charge';
    if (e.hull <= 0) { e.alive = false; if (own === G.player) { addXp(14, 'beast'); bump('beastKills'); ui.toast('Drain-hound down  +14 xp', 'good'); const body=attachCorpse(e,()=>rollCorpseLoot(e),e.corpseKey);if(body?.key)G.api?.save?.(); } }
    else if (e.hull < e.hullMax * .3 && e.st !== 'flee') e.st = 'flee';
  };
  g.position.copy(p); g.rotation.y = e.yaw; roots.city.add(g); G.ents.push(e);
  const prior=savedCorpse(e.corpseKey);
  if(prior?.type==='drainhound'&&prior.zone==='city'&&!prior.unreachable&&prior.drops.length){
    e.alive=false;e.b.ground=prior.grounded!==false;e.b.p.set(...prior.pos);e.pos.copy(e.b.p).add(V3(0,.6,0));g.position.copy(e.b.p);e.yaw=prior.yaw;g.rotation.y=e.yaw;
    attachCorpse(e,()=>[],e.corpseKey,{restoring:true});
  }
  return e;
}

function face(e, x, z, rate, dt) { const want = Math.atan2(x - e.b.p.x, z - e.b.p.z); let d = want - e.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); e.yaw += clamp(d, -rate * dt, rate * dt); }
function houndAI(e, dt) {
  const P = G.player, b = e.b, d = dist2(b.p, P.pos.x, P.pos.z), lvl = Math.abs(P.pos.y - b.p.y) < 5, near = P.alive && lvl && !G.safe;
  e.t += dt; e.cd = Math.max(0, e.cd - dt); e.flash = Math.max(0, (e.flash || 0) - dt); let sp = 0;
  const home = dist2(b.p, e.den.x, e.den.z);
  if (e.st === 'rest') { if (near && d < 15) { e.st = 'watch'; e.t = 0; unlock('drainhound'); } }
  else if (e.st === 'watch') { face(e, P.pos.x, P.pos.z, 2.2, dt); if (!near || d > 22) e.st = 'rest'; else if (d < 9) { e.st = 'warn'; e.t = 0; audio.sfx('growl', { vol: .6 }); } }
  else if (e.st === 'warn') { face(e, P.pos.x, P.pos.z, 4, dt); if (!near || d > 14) e.st = 'watch'; else if (d < 4.8 || e.t > 4) { e.st = 'charge'; e.t = 0; } else if (e.t % 1.6 < dt) audio.sfx('growl', { vol: .5 }); }
  else if (e.st === 'charge') {
    if (!near || d > 26 || e.bites >= 3) { e.st = 'flee'; }
    else {
      face(e, P.pos.x, P.pos.z, 7, dt); sp = d > 1.4 ? 6.8 : 0;
      if (d < 1.7 && e.cd <= 0) { e.cd = 1.1; e.bites++; const dir = V3(P.pos.x - b.p.x, 0, P.pos.z - b.p.z).normalize(); audio.sfx('bite'); P.hit(9, e, dir); }
    }
  } else if (e.st === 'flee') { face(e, e.den.x, e.den.z, 6, dt); sp = home > 1.5 ? 7 : 0; if (home <= 1.5) { e.st = 'rest'; e.bites = 0; e.hull = Math.min(e.hullMax, e.hull + 10); } }
  b.v.x = Math.sin(e.yaw) * sp; b.v.z = Math.cos(e.yaw) * sp; b.v.y = Math.max(-40, b.v.y - 22 * dt); moveBody(b, dt);
  e.pos.set(b.p.x, b.p.y + .6, b.p.z); e.group.position.copy(b.p); e.group.rotation.y = e.yaw;
  // a low crouch when warning, a little trot bob when running, a flat curl at rest
  const low = e.st === 'rest' ? .78 : e.st === 'warn' ? .88 : 1; e.group.scale.set(1, low + (sp ? Math.sin(e.t * 16) * .03 : 0), 1);
  if (e.group.children[0]) e.group.children[0].material = e.flash > 0 ? hot : mats.lit;
}
const hot = new THREE.MeshStandardMaterial({ vertexColors: true, emissive: 0xaa3010, emissiveIntensity: 1.2, roughness: .6 });

function leave() { // hounds go with the place they guard: they are made fresh, with full health, each visit
  if (!cur) return; cur.group.visible = false;
  for (const e of cur.hounds) { retireCorpse(e); e.alive = false; e.group.removeFromParent(); const i = G.ents.indexOf(e); if (i >= 0) G.ents.splice(i, 1); }
  cur.hounds = []; cur = null;
}
function enter(pl) {
  const S = spots.get(pl.id) || build(pl); cur = S; S.group.visible = true; unlock('lampmoth');
  if (!S.hounds.length) S.hounds = S.dens.map(d => makeHound(d, S));
}

// ---- the two ambient species
function moths(S, dt) {
  const P = G.player.pos, t = G.time;
  S.moths.forEach((m, i) => {
    m.a += m.w * dt; let x = m.x + Math.cos(m.a) * m.R, z = m.z + Math.sin(m.a) * m.R, y = m.y + m.h + Math.sin(t * 1.7 + m.ph) * .25;
    const d = Math.hypot(x - P.x, y - (P.y + 1.2), z - P.z);
    if (d < 2.6) { const k = (2.6 - d) / 2.6; m.dx += (x - P.x) / (d + .1) * k * 6 * dt; m.dz += (z - P.z) / (d + .1) * k * 6 * dt; }
    m.dx *= 1 - Math.min(1, 1.2 * dt); m.dz *= 1 - Math.min(1, 1.2 * dt); m.ox = (m.ox || 0) + m.dx; m.oz = (m.oz || 0) + m.dz; m.ox *= 1 - Math.min(1, .6 * dt); m.oz *= 1 - Math.min(1, .6 * dt);
    dummy.position.set(x + m.ox, y, z + m.oz); dummy.rotation.set(0, m.a * 3, Math.sin(t * 22 + m.ph) * .8); dummy.scale.setScalar(.8 + .35 * Math.sin(t * 25 + m.ph)); dummy.updateMatrix(); S.mothMesh.setMatrixAt(i, dummy.matrix);
  });
  S.mothMesh.instanceMatrix.needsUpdate = true;
}
function skitters(S, dt) {
  const pl = S.pl, P = G.player.pos; let bolted = false;
  S.skit.forEach((k, i) => {
    const a = pl.nodes[k.n], b = pl.nodes[k.to], len = Math.max(.5, Math.hypot(b[0] - a[0], b[2] - a[2])), d = Math.hypot(k.x - P.x, k.z - P.z) , lvl = Math.abs(P.y - k.y) < 3;
    if (lvl && d < 5.5 && k.flee <= 0) { k.flee = 2.2; bolted = true; unlock('skitter'); }
    k.flee = Math.max(0, k.flee - dt);
    if (k.rest > 0 && !k.flee) k.rest -= dt;
    else {
      k.t += (k.flee ? 6 : k.speed) * dt / len;
      if (k.t >= 1) { // at the far node: bolt along whichever link leads furthest from the player, or amble to any
        k.n = k.to; const ls = pl.links[k.n] || []; if (!ls.length) { k.t = 0; k.to = k.n; return; }
        k.to = k.flee ? ls.reduce((best, j) => dist2(P, pl.nodes[j][0], pl.nodes[j][2]) > dist2(P, pl.nodes[best][0], pl.nodes[best][2]) ? j : best, ls[0]) : ls[Math.floor(Math.random() * ls.length)];
        k.t = 0; if (!k.flee && Math.random() < .5) k.rest = 1 + Math.random() * 4;
      }
      const A = pl.nodes[k.n], B = pl.nodes[k.to]; k.x = A[0] + (B[0] - A[0]) * k.t; k.y = A[1] + (B[1] - A[1]) * k.t; k.z = A[2] + (B[2] - A[2]) * k.t; k.yaw = Math.atan2(B[0] - A[0], B[2] - A[2]);
    }
    dummy.position.set(k.x, k.y, k.z); dummy.rotation.set(0, k.yaw, 0); dummy.scale.setScalar(1); dummy.updateMatrix(); S.skitMesh.setMatrixAt(i, dummy.matrix);
  });
  if (bolted) audio.sfx('skitter', { vol: .5 });
  S.skitMesh.instanceMatrix.needsUpdate = true;
}

export function updateWildlife(dt) {
  updatePlanetaryWildlife(dt); // offworld habitat leases; existing Veyra underworld unchanged
  if (G.zone !== 'city' || !G.player) { if (cur) leave(); return; }
  look -= dt; if (look <= 0) { look = .5; const pl = place(); if (pl !== (cur && cur.pl)) { leave(); if (pl) enter(pl); } }
  if (!cur) return;
  moths(cur, dt); skitters(cur, dt);
  dripT -= dt; if (dripT <= 0) { dripT = 3 + Math.random() * 7; audio.sfx('drip', { vol: .6, pan: Math.random() * 1.6 - .8 }); }
}
// The place's current wildlife record, for the test
export const wild = () => cur;
// The hounds that are up right now, for the test
export const hounds = () => (cur ? cur.hounds.filter(e => e.alive) : []);
export const wildHere = () => cur && { id: cur.pl.id, moths: cur.moths.length, skitters: cur.skit.length, hounds: cur.hounds.filter(e => e.alive).length };
