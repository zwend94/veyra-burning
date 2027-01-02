// Townsfolk: hundreds of instanced, individually walking people per place, plus the named cast as full rigs.
import { THREE, G, V3, rng, pick, clamp, angDelta, rand } from './core.js';
import { roots, solid } from './world.js';
import { makePerson, animatePerson, namedLook } from './people.js';
import { createCrowdFigures, WEAR } from './crowd-figure.js';
import { PERFORMERS, createPerformer, crowdPerform } from './anim-player.js';
import { NAMES, JOBS, LINES } from './lines.js';
import { localCrowdProfile, regionalWorkGreeting } from './planetary-crowd.js';
import { mats } from './core.js';
import { env } from './city.js';
import { rpgState } from './rpg.js';
import { ui } from './ui.js';
import { audio } from './audio.js';
import { syncRigShadow, clearRigShadow } from './rig-shadow.js';
import { prepareHallShopShadows } from './shop-accessibility.js';
import { syncNamedCivilian, clearNamedCivilian } from './rig-batch.js';
import { routinePlan, supportsCivilianRoutines, seedCivilianRoutine, nextCivilianStop, recycledRoutine, civilGreeting, laneFor, prepareCrowdSpacing, spacedStep, occupiedStop } from './civilian-routines.js';
import { dutyPose } from './halden-activity-plan.js';
import { remark } from './deeds.js';
import { protectedCrew, advanceCrewDuty } from './capital-crew.js';
import './deeds-veyra.js';

const MAX = 230, SP = ['human', 'horned', 'crested', 'finned', 'automaton'], root = new THREE.Group(); let figures; export const crowdRoot = root, crowdFigures = () => figures;
// The same complexions the named cast has (LOOKS): dyed once now, where the old heads were tinted twice.
const SKIN = { human: [0xe0b08c, 0xb98562, 0x8a5a3e, 0x5f3d2c, 0xf0c8a8], horned: [0x9c5a44, 0xc08a58, 0x7d5648, 0xb8785a], crested: [0x8d9478, 0x8fb0a0, 0xa59a86, 0x9c8468], finned: [0x6f98a0, 0x8a9ab8, 0x9a8fb0, 0x5f8f86], automaton: [0xb0a898, 0x8f959c, 0xc4895a] };
const COAT = [0x6a4a3c, 0x3f5a60, 0x8a6a48, 0x5a3b4a, 0x9a8a70, 0x44505a, 0xa04a30, 0x6f7a58, 0xb58a50, 0x35404a, 0xc9b896], LEG = [0x2f3038, 0x45403c, 0x3a4650, 0x57493c];
export function initCrowd(scene) { figures = createCrowdFigures(root, MAX); scene.add(root); }
// Link the walk graph where straight lines are clear
export function linkNodes(nodes, boxes, maxD = 62, clearance = .45, candidates = null) {
  const L = nodes.map(() => []), n = boxes.length * 6, fat = new Float64Array(n); // x0 x1 y0 y1 z0 z1
  boxes.forEach((b, i) => fat.set([b.x0 - clearance, b.x1 + clearance, b.y0, b.y1, b.z0 - clearance, b.z1 + clearance], i * 6));
  // rayBoxes for one segment, asking only whether anything is in the way. A box
  // off the segment's own bounds cannot be, which settles nearly all of them.
  const blocked = (ox, oy, oz, dx, dy, dz, D) => {
    const ix = 1 / (dx || 1e-9), iy = 1 / (dy || 1e-9), iz = 1 / (dz || 1e-9), ex = ox + dx * D, ez = oz + dz * D, m = 1e-6;
    const x0 = Math.min(ox, ex) - m, x1 = Math.max(ox, ex) + m, z0 = Math.min(oz, ez) - m, z1 = Math.max(oz, ez) + m;
    for (let i = 0; i < n; i += 6) {
      if (fat[i] > x1 || fat[i + 1] < x0 || fat[i + 4] > z1 || fat[i + 5] < z0) continue;
      let t0 = 0, t1 = D, a = (fat[i] - ox) * ix, c = (fat[i + 1] - ox) * ix, t; if (a > c) { t = a; a = c; c = t; } if (a > t0) t0 = a; if (c < t1) t1 = c; if (t0 > t1) continue;
      a = (fat[i + 2] - oy) * iy; c = (fat[i + 3] - oy) * iy; if (a > c) { t = a; a = c; c = t; } if (a > t0) t0 = a; if (c < t1) t1 = c; if (t0 > t1) continue;
      a = (fat[i + 4] - oz) * iz; c = (fat[i + 5] - oz) * iz; if (a > c) { t = a; a = c; c = t; } if (a > t0) t0 = a; if (c < t1) t1 = c; if (t0 > t1) continue;
      if (t0 < D) return true;
    }
    return false;
  };
  const test = (i, j) => {
    const a = nodes[i], b = nodes[j]; if (Math.abs(a[1] - b[1]) > .7) return;
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], q = dx * dx + dy * dy + dz * dz; if (q > far || q < .2) return;
    const D = Math.sqrt(q); if (D > maxD || D < .5) return; const k = 1 / D;
    if (!blocked(a[0], a[1] + .8, a[2], dx * k, dy * k, dz * k, D)) { L[i].push(j); L[j].push(i); }
  }, far = maxD * maxD * 1.000001;
  for(let i=0;i<nodes.length;i++){
    if(candidates){for(const j of candidates[i])if(j>i)test(i,j);}
    else for(let j=i+1;j<nodes.length;j++)test(i,j);
  }
  return L;
}
export function populate(pl) {
  const r = rng(pl.seed || 5), ok = pl.links.map((l, i) => l.length ? i : -1).filter(i => i >= 0); pl.people = []; if (!ok.length) return;
  const count = Math.min(MAX, pl.cap ? pl.folk : Math.round(pl.folk * 3.6)), local = localCrowdProfile(pl.zone, pl.id);
  // Retain the verified eager Halden reference. Other native district plans
  // are only compiled when their existing crowd first becomes active.
  const plan=routinePlan(pl)||(pl.id==='halden'?routinePlan(pl,linkNodes):null);
  for (let i = 0; i < count; i++) {
    const s = pl.uniform ? 'human' : r() < .42 ? 'human' : SP[1 + Math.floor(r() * 4)], n = ok[Math.floor(r() * ok.length)], to = pl.links[n][Math.floor(r() * pl.links[n].length)], t = r(), a = pl.nodes[n], b = pl.nodes[to], ox = (r() - .5) * 2.6, oz = (r() - .5) * 2.6;
    pl.people.push({ sp: s, name: pick(NAMES[s] || NAMES.human, r), species: s, job: s === 'automaton' ? pick(local?.units || ['cargo automaton', 'street sweeper', 'courier unit', 'translator unit'], r) : pick(local?.jobs || JOBS, r), place: pl.id, n, to, x: a[0] + (b[0] - a[0]) * t, y: a[1], z: a[2] + (b[2] - a[2]) * t, ox, oz, sx: 0, sz: 0, yaw: r() * 6, v: .9 + r() * .9, ph: r() * 6, wait: r() < .3 ? r() * 20 : 0, sk: pick(SKIN[s], r), co: pl.uniform ? pick(pl.uniform, r) : pick(COAT, r), lg: pick(LEG, r), robe: s !== 'automaton' && r() < .26, h: .92 + r() * .16, k: 0, scare: 0 });
    const person = pl.people[pl.people.length - 1]; seedCivilianRoutine(plan, person, i); arm(person);
  }
}
// A ship's hand at a fixed post. They draw with the townsfolk, so they cost no extra mesh or draw call.
export function addStation(pl, { name, job, x, y, z, yaw = 0, seed = 1, coat }) {
  const r = rng(seed), sp = r() < .5 ? 'human' : SP[1 + Math.floor(r() * 3)];
  const a = { sp, name, species: sp, job, place: pl.id, n: 0, to: 0, x, y, z, ox: 0, oz: 0, sx: 0, sz: 0, yaw, v: 0, ph: r() * 6, wait: 0, sk: pick(SKIN[sp], r), co: coat ?? pick(COAT, r), lg: pick(LEG, r), robe: false, h: .96 + r() * .08, k: 0, scare: 0, stationary: [x, y, z] };
  arm(a); (pl.people ||= []).push(a); return a;
}
// Explicitly owned local-development stations are never actors in campaign
// interaction/combat lists. Their lease is scoped to the current live crowd.
const developmentStations = new Map();
export function hasDevelopmentStation(id) { return developmentStations.has(id); }
export function addDevelopmentStation(place, id, spec) {
  const loc=globalThis.location;
  if(!loc||!['http:','https:'].includes(loc.protocol)||!['localhost','127.0.0.1','[::1]'].includes(loc.hostname)||!/^dev-npc:[a-z][a-z0-9-]{0,39}$/.test(id)||G.mode!=='foot'||G.player?.alive!==true||G.crossing||G.frozen||G.prologueActive||place.hidden||place.alive===false)throw new Error('Development station requires a local live scene');
  if (developmentStations.size>=10 || developmentStations.has(id) || active !== place || !G.places.includes(place))
    throw new Error('Development station id or scene is already in use');
  const person = addStation(place, spec);
  person.developmentStation = id;
  person.id = id;
  person.hit=()=>{}; // a transient preview cannot affect health, crime or save state
  const entry = { place, person, zone:G.zone, scene:G.sceneRoot, flags:G.flags, player:G.player };
  let live = true;
  const handle = Object.freeze({ id, person, get active(){return live;}, remove(){
    if(!live)return false;live=false;
    const at=place.people.indexOf(person);if(at>=0)place.people.splice(at,1);
    if(developmentStations.get(id)===entry)developmentStations.delete(id);
    return true;
  }});
  entry.handle=handle;developmentStations.set(id,entry);return handle;
}
function pruneDevelopmentStations(place) {
  for(const entry of developmentStations.values())if(entry.place!==place||entry.zone!==G.zone||entry.scene!==G.sceneRoot||entry.flags!==G.flags||entry.player!==G.player||
    G.mode!=='foot'||G.crossing||G.frozen||G.prologueActive||G.player?.alive!==true||!G.places.includes(entry.place)||entry.place.alive===false||entry.place.hidden||!entry.place.people.includes(entry.person))entry.handle.remove();
}
export function addNamed(pl) {
  for (const n of pl.npcs) { if (G.npcs[n.id]?.group) continue; const g = makePerson(namedLook(n.id)); g.position.set(n.x, n.y, n.z); g.rotation.y = n.yaw || 0; roots[pl.zone].add(g); G.npcs[n.id] = { id: n.id, group: g, pos: V3(n.x, n.y, n.z), yaw: n.yaw || 0, place: pl.id, zone: pl.zone, talk: 0 }; armNamed(G.npcs[n.id]); if (PERFORMERS[n.id]) g.userData.perform = createPerformer(PERFORMERS[n.id], (Math.abs(n.x) + Math.abs(n.z)) % 29); }
}
let scareT = 0; const sp = V3();
export function scare(p) { sp.copy(p); scareT = 7; }
// Townsfolk and the named cast are not in G.ents, so no objective, power or AI counts them; each still takes hit(dmg, owner).
// Townsfolk fall and are replaced later; the cast only flinch. G.civHurt (combat.js) is the price.
const HP = 30, BACK = 30, SINK = 16, CRY = ['Get down!', 'Somebody help!', 'Run!', 'No, no, no!'], OW = ['Ow! What was that for?', 'Please, stop!'], NAMED = ['Hey! Watch it!', 'Put that away before you hurt someone.'];
let cryT = 0; const at = V3();
function cry(who, pool, p) { scare(p); audio.sfx('hurt', { vol: .25, pitch: 1.7 }); if (G.time < cryT) return; cryT = G.time + 2.5; ui.toast(`${who}: "${pick(pool)}"`, 'info'); }
function arm(a) {
  a.hp = HP; a.hurt = 0; a.down = 0;
  a.hit = (dmg, own) => {
    if (protectedCrew(a) || a.down || own !== G.player || !(dmg > 0)) return; const first = a.hp === HP; a.hp -= dmg; a.hurt = .45; a.talk = 0; a.wait = 0; at.set(a.x, a.y, a.z);
    if (a.hp <= 0) { a.down = G.time; cry(a.name, CRY, at); G.civHurt?.(a, true); } else { cry(a.name, OW, at); if (first) G.civHurt?.(a, false); }
  };
}
function armNamed(n) {
  Object.defineProperties(n, { x: { get: () => n.pos.x }, y: { get: () => n.pos.y }, z: { get: () => n.pos.z } }); n.hurt = 0; n.sore = -99;
  n.hit = (dmg, own) => { if (own !== G.player || !(dmg > 0)) return; n.hurt = .5; if (G.time < n.sore) return; n.sore = G.time + 12; n.talk = 3; cryT = 0; cry(n.name, NAMED, n.pos); G.civHurt?.(n, false); };
}
// How much of a place is out of doors: most streets empty at night, the market, the pier and the Sump fill up, and rain sends people in
const LATE = ['glass', 'pier', 'sump', 'foundry'];
export function outdoors(pl) {
  if (pl.cap || pl.under) return 1; const day = .5 + .5 * Math.cos(env.t * 6.283);
  return (LATE.includes(pl.id) ? 1 - .3 * day : .45 + .55 * day) * (1 - .3 * (env.rain || 0));
}
// Remarks when the stillblade is out, by what people have heard of its owner
const BLADE = { calm: ['That is the one who mends people. Let them by.', 'I thought those were a story. It is quieter than the story.'], fury: ['Do not look at it. Do not look at them.', 'That light. Walk. Do not run, walk.'], plain: ['Is that... no. Keep moving.', 'My grandmother drew one of those once. She burned the drawing.'] };
let bladeT = 0;
function mutter(a) { if (G.time < bladeT) return; bladeT = G.time + 45; const n = rpgState().align || 0; ui.toast(`${a.name}: "${pick(BLADE[n > 20 ? 'calm' : n < -20 ? 'fury' : 'plain'])}"`, 'info'); }
export function eachPerson(fn) {
  if (active && active.zone === G.zone) for (const a of active.people) if (!a.down && !a.in && !a.developmentStation) fn(a);
  for (const id in G.npcs) { const n = G.npcs[id]; if (n.zone === G.zone && !n.hidden && n.group.visible) fn(n); }
}
export function others(me, r) { let best = null; eachPerson(q => { if (!best && !protectedCrew(q) && q !== me && Math.abs(q.y - me.y) < 6 && Math.hypot(q.x - me.x, q.z - me.z) < r) best = q; }); return best; }
// First person along a ray (unit d, length L): {q, t} or null. min skips anyone nearer than that.
export function personOnRay(o, d, L, pad = 0, min = 0) {
  let best = null; const h2 = d.x * d.x + d.z * d.z;
  eachPerson(q => {
    if (protectedCrew(q)) return;
    const dx = q.x - o.x, dz = q.z - o.z; if (Math.abs(dx) > L + 2 || Math.abs(dz) > L + 2) return;
    const t = h2 > 1e-4 ? clamp((dx * d.x + dz * d.z) / h2, 0, L) : clamp((q.y + 1 - o.y) / (d.y || 1), 0, L), y = o.y + d.y * t - q.y;
    if (t >= min && y > -.1 && y < 1.85 * (q.h || 1) && Math.hypot(dx - d.x * t, dz - d.z * t) < .36 + pad && (!best || t < best.t)) best = { q, t };
  });
  return best;
}
// How a person is bent: hip and knee, shoulder and elbow for the left side then the right, lean, head turn, speech.
const pose = new Float32Array(11);
function posture(a, v, h, robe) {
  const sw = v > 0 ? Math.min(.95, .28 + v * .17) : 0, ph = a.ph, t = G.time, down = a.down, panic = !down && (a.hurt > 0 || (v > 3 && a.ox > 0)), still = a.kit?.stance ?? 0, bag = (a.kit?.mask ?? 0) & WEAR.satchel, run = clamp((v - 2) / 2, 0, 1);
  for (let k = 1, i = 0; k >= -1; k -= 2, i += 2) {
    const hip = -k * Math.sin(ph) * sw * (robe ? .8 : 1), swing = Math.max(0, k * Math.cos(ph)); pose[i] = hip - swing * sw * .22 - run * .12; pose[i + 1] = down ? .25 : .05 + swing * sw * (1.25 + run * .7) + run * .25;
    let arm = k * Math.sin(ph) * sw * .72, elbow = -.16 - sw * .32 - Math.max(0, -arm) * .5 - run * .9;
    if (panic) { arm = -2.6 + Math.sin(ph * 2 + k) * .35; elbow = -.75; }
    else if (a.talk > 0 && k > 0) { arm = -.42 + Math.sin(t * 2.3) * .14; elbow = -1.15 + Math.sin(t * 5) * .22; }
    else if (down) { arm = .2 * k; elbow = -.3; }
    else if (protectedCrew(a) && !v && !a.capitalDuty.route) { arm = -.55 + Math.sin(t * 2 + k + ph) * .10; elbow = -1.05 + Math.sin(t * 3 + k) * .12; }
    else if (robe && (still & 1)) { arm = -.40; elbow = -1.42; }                         // hands folded in the sleeves
    else if (bag && k > 0) { arm = -.30 + arm * .2; elbow = -1.75; }                     // a hand on the strap
    else if (!v && still === 1) { arm = -.30; elbow = -1.28; }                           // hands clasped in front
    else if (!v && still === 2 && k < 0) { arm = -.62 + Math.sin(t * .7 + a.ox * 9) * .03; elbow = -1.38; } // reading something held
    pose[4 + i] = arm; pose[5 + i] = elbow;
  }
  a.strap = bag && !panic && !down;
  pose[8] = down ? 0 : a.hurt > 0 ? -.4 : v > 3 ? .18 : .03; pose[9] = a.talk > 0 ? 0 : Math.sin(t * .5 + ph * .01 + a.ox * 7) * .35 * (v ? .3 : 1); pose[10] = a.talk > 0 ? Math.abs(Math.sin(t * 8.3 + Math.sin(t * 2.7) * 1.4)) : 0;
}
export let active = null; const near = [], fwd = V3();
export function updateCrowd(p, dt) {
  scareT = Math.max(0, scareT - dt); let pl = null, bd = 420;
  for (const q of G.places) if (q.zone === G.zone && q.people?.length && q.alive !== false) { const d = q.contains?.(p) ? 0 : Math.hypot(q.x - p.x, q.z - p.z) + Math.abs(q.y - p.y) * .5; if (d < bd) { bd = d; pl = q; } }
  pruneDevelopmentStations(pl);
  const fresh=active!==pl,share=pl?outdoors(pl):1;
  let plan=pl?routinePlan(pl):null;
  if(fresh&&pl&&pl.id!=='halden'&&!plan&&supportsCivilianRoutines(pl)){
    plan=routinePlan(pl,linkNodes);
    pl.people.forEach((a,i)=>seedCivilianRoutine(plan,a,i));
  }
  const drawn = G.flags.blade && G.player?.weapon === 3 && G.mode === 'foot' && !G.safe; let idx = 0; active = pl;
  root.visible = !!pl; near.length = 0; if (pl) figures.begin(dt, pl.zone);
  if (pl && !pl.cap) { G.cam.getWorldDirection(fwd); for (let i = 0; i < pl.nodes.length; i++) { const q = pl.nodes[i], dx = q[0] - p.x, dz = q[2] - p.z, d = Math.hypot(dx, dz); if (pl.links[i].length && !pl.full?.has(i) && d < 84 && (d > 66 || (d > 14 && dx * fwd.x + dz * fwd.z < 0) || G.time < 1)) near.push(i); } }
  if(plan)prepareCrowdSpacing(plan,pl.people);
  if (pl) for (const a of pl.people) {
    let pd = Math.hypot(p.x - a.x, p.z - a.z), gone = 0, tip = 0;
    // a fixed order of who goes home first; nobody comes or goes in plain sight
    const late = (idx++ * .618034) % 1; if ((fresh || pd > 45) && !a.down) a.in = late > share; if (a.in) continue;
    if (a.down) {
      const t = G.time - a.down; if (t > BACK) newcomer(pl, a, p); if (a.down) { if (t > SINK + 1.5) continue; gone = Math.max(0, t - SINK) * .25; tip = Math.min(1, t * t * 5) * 1.52; }
      pd = Math.hypot(p.x - a.x, p.z - a.z);
    }
    a.hurt = Math.max(0, a.hurt - dt);
    if (!a.down && !a.stationary && pd > 88 && !pl.cap && near.length && Math.random() < .05) {   // recycle distant walkers just out of sight so streets stay busy
      const k = near[Math.floor(Math.random() * near.length)], o = a.routine ? plan.links[k] : pl.links[k], q = pl.nodes[k];
      if(o.length){a.n = k; a.to = o[Math.floor(Math.random() * o.length)]; if(a.routine)laneFor(plan,a,a.n,a.to); const t = pl.nodes[a.to], u = Math.random() * .5; a.x = q[0] + (t[0] - q[0]) * u + a.ox; a.z = q[2] + (t[2] - q[2]) * u + a.oz; a.y = q[1]; a.wait = 0; recycledRoutine(a); pd = Math.hypot(p.x - a.x, p.z - a.z);}
    }
    const tgt = pl.nodes[a.to]; let v = 0;
    if (a.down || a.hurt > 0) { /* floored or flinching: stays put */ }
    else if (a.talk > 0) { a.talk -= dt; a.yaw += angDelta(a.yaw, Math.atan2(p.x - a.x, p.z - a.z)) * dt * 6; }
    else if(protectedCrew(a)){ v=advanceCrewDuty(a,p,dt); }
    else if(a.stationary){ /* Merchants keep their authored counter position. */ }
    else if (a.wait > 0 && !scareT) a.wait -= dt;
    // Scheduled errands use a collision-checked wide link and a bounded side lane. Turn
    // animation can lag, but never change the movement vector across a corner.
    // Fear/drawn-blade reactions still use the original ambient avoidance.
    else if (a.routine && !scareT && !(drawn && pd < 5)) {
      const dx = tgt[0] + a.ox - a.x, dz = tgt[2] + a.oz - a.z, D = Math.hypot(dx,dz);
      if (D < .18) {
        a.x = tgt[0] + a.ox; a.y = tgt[1]; a.z = tgt[2] + a.oz;
        const arrived = a.to, route = nextCivilianStop(plan, a, arrived, env.t);
        const edges = plan.links[arrived];
        a.to = route ? route.next : edges[Math.floor(Math.random() * edges.length)];
        a.n = arrived; laneFor(plan,a,a.n,a.to); a.wait = occupiedStop(plan,pl.people,a) ? 0 : (route?.dwell || 0); a.routine.delay=0;
      } else {
        const want = Math.atan2(dx, dz); a.yaw += angDelta(a.yaw, want) * Math.min(1, dt * 5);
        // Give the player a chance to talk / walk around rather than shove them.
        const blocked = pd < 1.1 && G.mode === 'foot' && (p.x-a.x)*dx+(p.z-a.z)*dz > 0;
        const freeStep = Math.min(D,a.v*dt), step = blocked ? 0 : spacedStep(plan,pl.people,a,dx,dz,D,freeStep);
        // A blocked lane never leaves a walker permanently wedged against a
        // stopped colleague. Turn back along the same proved edge after a
        // prolonged full stop; do not force past the player.
        a.routine.delay = !blocked && step < .001 ? a.routine.delay + dt : 0;
        if (a.routine.delay > 4) {
          const from=a.n;a.n=a.to;a.to=from;laneFor(plan,a,a.n,a.to);recycledRoutine(a);
        } else {
          a.x += dx / D * step; a.z += dz / D * step; a.y += (tgt[1] - a.y) * Math.min(1,dt*2);
          v = dt>0 ? step/dt : 0;
        }
      }
    }
    else {
      const tx = tgt[0] + a.ox, tz = tgt[2] + a.oz, dx = tx - a.x, dz = tz - a.z, D = Math.hypot(dx, dz); v = scareT && Math.hypot(a.x - sp.x, a.z - sp.z) < 60 ? 4.6 : a.v;
      if (D < 1.2) { const o = a.routine ? plan.links[a.to] : pl.links[a.to]; let nx = o[Math.floor(Math.random() * o.length)]; if (nx === a.n && o.length > 1) nx = o[Math.floor(Math.random() * o.length)]; if (scareT) { let far = -1; for (const k of o) { const q = pl.nodes[k], w = Math.hypot(q[0] - sp.x, q[2] - sp.z); if (w > far) { far = w; nx = k; } } } a.n = a.to; a.to = nx; if(a.routine)laneFor(plan,a,a.n,a.to); if (Math.random() < .22) a.wait = rand(2, 14); }
      const want = Math.atan2(dx, dz); a.yaw += angDelta(a.yaw, want) * Math.min(1, dt * 5); let sx = Math.sin(a.yaw) * v, sz = Math.cos(a.yaw) * v;
      if (pd < 1.1 && G.mode === 'foot') { sx += (a.x - p.x) / (pd || 1) * 2; sz += (a.z - p.z) / (pd || 1) * 2; }
      if (drawn && pd < 5 && Math.abs(a.y - p.y) < 3) { sx += (a.x - p.x) / (pd || 1) * 2.4; sz += (a.z - p.z) / (pd || 1) * 2.4; mutter(a); }
      a.x += sx * dt; a.z += sz * dt; a.y += (tgt[1] - a.y) * Math.min(1, dt * 2);
    }
    a.ph += dt * v * 3.4; const h = a.h * .985, step = Math.sin(a.ph) * (v > 0 ? Math.min(.95, .28 + v * .17) : 0), st = Math.sin(tip), cam = G.cam.position;
    const far = Math.hypot(cam.x - a.x, cam.y - a.y - 1, cam.z - a.z);
    posture(a, v, h, a.robe);
    if (a.duty && !a.down && !(a.hurt > 0) && !(a.talk > 0) && far < 55) dutyPose(a.duty.kind, a.duty.t, a.duty.stride, pose);
    else crowdPerform(pl.id, a, pose, v, dt, far); // the hips drop as the legs part; a fallen body swings back about the feet
    figures.add(a, a.x, a.y - gone - .83 * h * (1 - Math.cos(step)) * .8 + .13 * st, a.z, a.yaw, -tip, h, pose, far);
  }
  if (pl) figures.end(); else figures?.rest();
  for (const id in G.npcs) { const q = G.npcs[id]; const d = q.pos.distanceTo(p); q.group.visible = q.zone === G.zone && d < (q.pos.y < -250 ? 70 : 160) && !q.hidden; if (!q.group.visible) { q.group.userData.figure?.suspend?.(); clearRigShadow(q.group); clearNamedCivilian(q.group); q.haldenShadowBatch=false; q.haldenRigBatch=false; continue; } q.talk = Math.max(0, q.talk - dt); const near = d < 7; const ty = near ? Math.atan2(p.x - q.pos.x, p.z - q.pos.z) : q.yaw; q.group.rotation.y += angDelta(q.group.rotation.y, clamp(angDelta(q.yaw, ty), -1.3, 1.3) + q.yaw) * Math.min(1, dt * 4); q.hurt = Math.max(0, q.hurt - dt); animatePerson(q.group, { speed: 0, talk: q.talk > 0, lookYaw: near ? angDelta(q.group.rotation.y, ty) : 0, stagger: q.hurt > 0 }, dt);
    // Deep named actors are frequently close together in the sun's shadow map;
    // batch their exact posed shadow triangles without changing color geometry.
    // Central Halden's compatible rigid rigs share one exact posed shadow
    // buffer and one animated body batch. The two Listening Court actors
    // remain visible from the cantina beyond the ordinary 100m entry radius;
    // retain their exact existing body/shadow batching across that visible
    // approach, with a bounded two-actor 155/160m hysteresis. All other rigs,
    // visibility, animation and dialogue keep their original eligibility.
    const courtWide=id==='halden-listener-neret'||id==='halden-listener-sivi',halden=q.zone==='city'&&q.place==='halden';
    const enter=courtWide?155:100,stay=courtWide?160:125;
    q.haldenShadowBatch=halden&&d<(q.haldenShadowBatch?stay:enter);
    q.haldenRigBatch=halden&&d<(q.haldenRigBatch?stay:enter);
    if (q.zone==='city'&&q.pos.y < -250) syncRigShadow(q.group);
    else if(!q.haldenShadowBatch) clearRigShadow(q.group);
    if(q.haldenRigBatch) syncNamedCivilian(q.group);
    else clearNamedCivilian(q.group);
  }
}
// Current pose is needed once per actually rendered scene, not per catch-up
// simulation tick. Keep the exact existing idle/dialogue animation state.
let prepareStreetStallShadows = () => {}, preparePostGuardShadows = () => {};
// Registered by storefront initialization to avoid eagerly importing commerce
// interiors back through the crowd's boot dependency graph.
export function bindStreetStallShadows(prepare) { prepareStreetStallShadows = prepare; }
export function bindPostGuardShadows(prepare) { preparePostGuardShadows = prepare; }
export function prepareHaldenShadows() {
  prepareHallShopShadows();
  prepareStreetStallShadows();
  preparePostGuardShadows();
  if(G.zone!=='city')return;
  for(const id in G.npcs) {
    const q=G.npcs[id];
    if(q.haldenShadowBatch&&q.group.visible&&q.zone===G.zone)syncRigShadow(q.group);
  }
}
// someone else walks in from out of sight
function newcomer(pl, a, p) {
  if(a.stationary){const [x,y,z]=a.stationary;if(Math.hypot(x-p.x,z-p.z)<22)return;Object.assign(a,{x,y,z,hp:HP,down:0,hurt:0,wait:0,talk:0});return;}
  let pool = near; if (!pool.length) pool = pl.nodes.map((q, i) => pl.links[i].length && Math.hypot(q[0] - p.x, q[2] - p.z) > 22 ? i : -1).filter(i => i >= 0);
  const plan = a.routine ? routinePlan(pl) : null, links = plan ? plan.links : pl.links;
  if(plan)pool=pool.filter(i=>links[i].length);
  if (!pool.length) return; const k = pick(pool), q = pl.nodes[k];
  a.n = k; a.to = pick(links[k]); if(plan)laneFor(plan,a,a.n,a.to); a.x = q[0] + a.ox; a.y = q[1]; a.z = q[2] + a.oz; a.hp = HP; a.down = a.hurt = a.wait = a.talk = 0; a.name = pick(NAMES[a.sp] || NAMES.human); recycledRoutine(a);
}
export function lineFor(a) {
  if (!scareT && G.heat < 1 && a.place === 'halden' && G.flags.ibbForm && a.n % 3 === 0) {
    if (G.flags.watchPublic === true) return 'Six drivers just got their pay. First thing they did was buy Brannik a round.';
    if (!G.flags.watchSlip) return 'See the amber tabs on the fountain by the Compass? Lift Nine leaves its slips there.';
    if (!G.flags.watchChart) return 'The directories at Zenith still take paper corrections. Imagine that.';
    if (!G.flags.granted?.watchManifest) return 'Sallow keeps a table for the missing drivers at Cinder Dock.';
  }
  const local = localCrowdProfile(G.zone,a.place,G.flags,!!scareT);
  if(local)return (!scareT&&regionalWorkGreeting(a,G.zone,G.flags))||pick(local.lines);
  const pool = [...LINES.any, ...LINES.any.slice(0, 20), ...(LINES[a.species] || []), ...(LINES[a.species] || []), ...(LINES[a.place] || LINES.dock), ...(LINES[a.place] || LINES.dock)];
  // now and then somebody in this district mentions what the player did here
  if (!scareT && G.heat <= 1 && G.zone === 'city' && Math.random() < .3) { const deed = remark({ world: 'veyra', place: a.place, voice: 'street' }); if (deed) return deed; }
  if (scareT) return pick(LINES.scared); if (G.heat > 1 && Math.random() < .5) return pick(LINES.heat); if (G.flags.won && Math.random() < .5) return pick(LINES.won); if (G.joined && Math.random() < .2) return pick(LINES.joined); return civilGreeting(a, G.flags) ?? regionalWorkGreeting(a,G.zone,G.flags) ?? pick(pool);
}
