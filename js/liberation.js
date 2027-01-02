// Dominion posts in the city's districts: a checkpoint, a comms mast and a barracks in each. Down the guards, change the
// flag, and the district is free once all three have fallen. G.flags.posts[place] holds a bit per post, so saves keep it.
// What changes: mast cut, fewer patrols answer a wanted level there; district free, none do, shops charge a tenth less,
// Kindling fighters walk the streets, the flags and the music turn. main.js calls initLiberation, updateLiberation and postMarkers.
import { THREE, G, V3, Kit, rng, pick } from './core.js';
import { roots, addProvider, solid, groundAt, lineClear } from './world.js';
import { spawnTroops, removeEnts } from './combat.js';
import { bindPostGuardShadows } from './crowd.js';
import { syncRigShadow, clearRigShadow } from './rig-shadow.js';
import { P } from './player.js';
import { reachable } from './finds.js';
import { bump, note } from './journal.js';
import { missions } from './missions.js';
import * as R from './rpg.js';
import { audio } from './audio.js';
import { ui } from './ui.js';
import { MARKETS, lasting } from './economy.js';
import { merchants } from './merchants.js';

export const TOWNS = ['halden', 'glass', 'canopy', 'sump', 'anchorage', 'foundry', 'pier', 'collegium', 'keelside', 'ward', 'court'];
const LAST = { court: 5 };          // how many other districts must be free before the garrison can fall
const KIND = [
  { id: 'checkpoint', name: 'Checkpoint', act: 'Take down the barrier', done: 'Checkpoint cleared', hx: 1.7, hz: 1, h: 2.5, guards: ['trooper', 'trooper', 'bulwark'] },
  { id: 'mast', name: 'Comms mast', act: 'Cut the relay', done: 'Comms mast cut. Patrols here will be slower to answer', hx: .8, hz: .8, h: 9, guards: ['trooper', 'marksman'] },
  { id: 'barracks', name: 'Barracks', act: 'Raise the Kindling flag', done: 'Barracks emptied', hx: 2.6, hz: 1.7, h: 3, guards: ['officer', 'bulwark', 'trooper', 'baton', 'trooper'] },
];
const NEAR = 95, FAR = 170, SHOW = 420, VIOLET = 0xa56bff, AMBER = 0xffa53d, ALL = 7;
const posts = [], a = V3(), b = V3(); let built = false, tick = 0, squad = [], here = null;

const flags = () => (G.flags.posts && typeof G.flags.posts === 'object' ? G.flags.posts : (G.flags.posts = {}));
export const taken = (town, k) => !!((flags()[town] | 0) & 1 << k);
export const isFree = town => (flags()[town] & ALL) === ALL;
export const freeCount = () => TOWNS.filter(isFree).length;
const count = town => KIND.filter((_, k) => taken(town, k)).length;
const locked = town => LAST[town] > freeCount();
export const status = town => !G.joined || !posts.some(p => p.town === town) ? '' : isFree(town) ? 'Free district.' : locked(town) ? `Dominion held. Free ${LAST[town]} other districts first (${freeCount()}).` : `Dominion posts cleared: ${count(town)} of ${KIND.length}.`;

function flag(k, x, z, h, free) {
  const c = free ? AMBER : VIOLET; k.cyl(x, h / 2, z, .05, .07, h, 0x2b2b35, { seg: 6 });
  k.box(x + .55, h - 1, z, 1, 1.7, .05, free ? 0x8a3a1c : 0x45217a).box(x + .55, h - 1, z, .5, .5, .09, c, { glow: 1.6 });
}
function shape(kind, free) {
  const k = new Kit(), g = free ? AMBER : VIOLET, D = 0x34343e, M = 0x565664;
  if (kind === 0) {
    k.box(-.8, 1.1, 0, 1.6, 2.2, 1.6, D).box(-.8, 2.3, 0, 1.9, .18, 1.9, M).box(-.8, 1.5, .82, 1.1, .5, .05, g, { glow: 1.4 });
    k.box(.4, .5, 0, .3, 1, .3, M); if (!free) k.box(1.1, 1, 0, 1.4, .12, .12, 0xb9b4c4).box(1.1, 1, .07, 1.1, .05, .03, g, { glow: 2 }); else k.box(.4, 1.6, 0, .12, 1.4, .12, 0xb9b4c4);
    flag(k, -1.5, -.6, 5, free);
  } else if (kind === 1) {
    k.box(0, .4, 0, 1.5, .8, 1.5, D); for (const [x, z] of [[-.4, -.4], [.4, -.4], [-.4, .4], [.4, .4]]) k.box(x * .7, 4.4, z * .7, .09, 7.4, .09, M);
    for (let y = 1.6; y < 8; y += 1.3) k.box(0, y, 0, .66, .06, .66, M); k.cyl(0, 8.8, 0, .04, .06, 2, M, { seg: 6 });
    k.cyl(.4, 6.4, .2, .6, .15, .3, 0x8f8f9c, { rz: -1.2 }).cyl(-.3, 7.4, -.3, .45, .1, .25, 0x8f8f9c, { rz: 1.2 }); k.sph(0, 9.9, 0, .3, .3, .3, g, { glow: free ? 1.2 : 3 }).box(0, .6, .77, .7, .25, .04, g, { glow: 1.6 });
  } else {
    k.box(0, 1.35, 0, 5.2, 2.7, 3.4, D).box(0, 2.8, 0, 5.5, .25, 3.7, M).box(0, 1, 1.72, 1.1, 2, .08, 0x1d1d24); for (const x of [-1.7, 1.7]) k.box(x, 1.7, 1.72, 1.1, .5, .05, g, { glow: 1.3 });
    k.box(0, 2.35, 1.74, 1.4, .12, .05, g, { glow: 2 }); flag(k, -2.4, 1.5, 6, free); flag(k, 1.4, 1.5, 6, free);
  }
  return k;
}
const models = {};
function model(kind, free) { const key = kind * 2 + free; return (models[key] ||= shape(kind, free).build()).clone(); }

// distance from a point to a walk link, flat
function clearOfLinks(pl, x, z, y, r) {
  for (let i = 0; i < pl.nodes.length; i++) for (const j of pl.links[i]) {
    if (j < i) continue; const p = pl.nodes[i], q = pl.nodes[j]; if (Math.min(p[1], q[1]) > y + 4 || Math.max(p[1], q[1]) < y - 4) continue;
    const dx = q[0] - p[0], dz = q[2] - p[2], L = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - p[0]) * dx + (z - p[2]) * dz) / L));
    if (Math.hypot(p[0] + dx * t - x, p[2] + dz * t - z) < r) return false;
  }
  return true;
}
function flatGround(x, y, z, hx, hz) {
  for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) if (Math.abs(groundAt(x + i * hx, y + .4, z + j * hz, .1) - y) > .15) return false;
  return !solid(x, y + 1.7, z, Math.max(hx, hz) + .3, 1.5).length;
}
export function initLiberation() {
  if (built) return; built = true;
  bindPostGuardShadows(preparePostGuardShadows);
  TOWNS.forEach((town, ti) => {
    const pl = G.places.find(q => q.id === town); if (!pl) return;
    const r = rng(5200 + ti * 173), nodes = reachable(pl), mine = [], keep = [...Object.values(pl.spots || {}), ...(pl.npcs || [])];
    for (const kind of [2, 0, 1]) { // the widest first, while there is most room
      const K = KIND[kind];
      for (let t = 0; t < 1500; t++) {
        const n = nodes[Math.floor(r() * nodes.length)], an = r() * 6.283, d = 3 + r() * 6, turn = r() < .5, hx = turn ? K.hz : K.hx, hz = turn ? K.hx : K.hz, x = n[0] + Math.sin(an) * d, z = n[2] + Math.cos(an) * d, y = n[1];
        const gap = t < 900 ? 40 : 24, room = t < 900 ? 11 : 6;
        if (mine.some(m => Math.hypot(m.pos.x - x, m.pos.z - z) < gap) || keep.some(s => Math.hypot(s.x - x, s.z - z) < room) || pl.pads?.some(p => Math.hypot(p.x - x, p.z - z) < 17)) continue;
        if (!flatGround(x, y, z, hx, hz) || !clearOfLinks(pl, x, z, y, Math.max(hx, hz) + .7) || !lineClear(a.set(n[0], y + 1, n[2]), b.set(x, y + 1, z))) continue;
        // face the walk it stands beside
        const yaw = turn ? (n[0] > x ? 1 : -1) * Math.PI / 2 : n[2] > z ? 0 : Math.PI, f = (turn ? hx : hz) + 1.1;
        mine.push({ town, kind, pl, pos: V3(x, y, z), yaw, node: n, box: { x0: x - hx, x1: x + hx, y0: y, y1: y + K.h, z0: z - hz, z1: z + hz }, front: V3(x + Math.sin(yaw) * f, y, z + Math.cos(yaw) * f), guards: null, shown: -1, g: null });
        break;
      }
    }
    posts.push(...mine.sort((p, q) => p.kind - q.kind));
  });
  addProvider('city', (x, z, r, out) => { if (G.joined) for (const p of posts) { const k = p.box; if (k.x1 > x - r && k.x0 < x + r && k.z1 > z - r && k.z0 < z + r) out.push(k); } });
  for (const p of posts) G.handles.push({ get zone() { return ready(p) ? 'city' : ''; }, pos: p.front, r: 3.2, get label() { return KIND[p.kind].act; }, f: () => take(p), remove() { } });
}
const beaten = p => !!p.guards && p.guards.every(e => !e.alive && e.hull <= 0);
const ready = p => G.joined && G.mode === 'foot' && !taken(p.town, p.kind) && beaten(p);

// Spots for the guards: around the front of the post, on the ground and in sight of it
function stations(p, n) {
  const out = [];
  for (let k = 0; k < 40 && out.length < n; k++) {
    const an = p.yaw + (k % 2 ? 1 : -1) * (k >> 1) * .35, d = 3.5 + (k % 3) * 1.6, x = p.front.x + Math.sin(an) * d, z = p.front.z + Math.cos(an) * d, y = groundAt(x, p.pos.y + .6, z);
    if (Math.abs(y - p.pos.y) > .5 || solid(x, y + 1, z, .5, .8).length || out.some(q => Math.hypot(q.x - x, q.z - z) < 1.3) || !lineClear(a.set(p.front.x, y + 1.2, p.front.z), b.set(x, y + 1.2, z))) continue;
    out.push({ x, y, z });
  }
  while (out.length < n) out.push({ x: p.node[0] + out.length * .6, y: p.node[1], z: p.node[2] });
  return out;
}
// Exact posed shadow batching for the measured Anchorage checkpoint only.
// Keep the original body, equipment, animation, collision and combat state;
// other post families retain their existing rendering until separately tested.
const shadowedGuards = new Set(), visibleGuardShadows = new Set();
const usesGuardShadow = p => p.town === 'anchorage' && p.kind === 0;
function clearGuardShadows(p) {
  if (!usesGuardShadow(p)) return;
  for (const e of p.guards || []) if (e.group) {
    clearRigShadow(e.group); shadowedGuards.delete(e.group);
  }
}
export function preparePostGuardShadows() {
  visibleGuardShadows.clear();
  if (G.zone === 'city') for (const p of posts) if (usesGuardShadow(p)) {
    for (const e of p.guards || []) if (e.zone === 'city' && e.group?.parent && e.group.visible) {
      syncRigShadow(e.group);
      if (e.group.getObjectByName('namedRigShadow')) visibleGuardShadows.add(e.group);
    }
  }
  // Combat can remove an expired body independently of the post scheduler.
  // Retire its owned shadow resource on the next render, idempotently.
  for (const group of shadowedGuards) if (!visibleGuardShadows.has(group)) clearRigShadow(group);
  shadowedGuards.clear();
  for (const group of visibleGuardShadows) shadowedGuards.add(group);
  visibleGuardShadows.clear();
}
function man(p) {
  const l = KIND[p.kind].guards, look = p.town === 'court' ? [...l, 'officer'] : l;
  p.guards = spawnTroops(look, 'dominion', stations(p, look.length), { alert: false }); for (const e of p.guards) { e.post = true; e.yaw = p.yaw; }
}
function dress(p) {
  const free = +taken(p.town, p.kind); if (p.shown === free && p.g) return;
  p.g?.removeFromParent(); p.g = model(p.kind, free); p.g.position.copy(p.pos); p.g.rotation.y = p.yaw; roots.city.add(p.g); p.shown = free;
}
// The Dominion takes one post back (js/territory.js). It stands again, and its guards muster on the next visit
export function losePost(town, k) {
  if (!taken(town, k)) return false; flags()[town] &= ~(1 << k);
  const p = posts.find(q => q.town === town && q.kind === k); if (p) { if (p.guards) { clearGuardShadows(p); removeEnts(p.guards.filter(e => e.alive)); } p.guards = null; if (p.g) dress(p); }
  tick = 0; return true;
}
export function takePost(town, k) { if (taken(town, k)) return; const p = posts.find(q => q.town === town && q.kind === k); if (p) take(p); else { const f = flags(); f[town] = (f[town] | 0) | 1 << k; } }
// what a free district changes for trade: its market's goods come cheaper for good, and shelves held back appear
function reopen(p) {
  const k = MARKETS.find(m => m.place === p.town), news = [];
  if (k) { for (const g in k.mul) lasting(G.flags, `free_${p.town}_${g}`, k.who, g, .92); news.push(`goods at ${k.name} come in cheaper`); }
  const shops = merchants().filter(m => m.place === p.town && m.stock.some(e => e[2]?.freed));
  if (shops.length) news.push(`new stock at ${shops.map(m => m.name).join(' and ')}`);
  if (news.length) { const text = `Trade: ${news.join('; ')}`; ui.toast(text, 'good'); note(text); }
}
function take(p) {
  const K = KIND[p.kind], f = flags(); f[p.town] = (f[p.town] | 0) | 1 << p.kind; clearGuardShadows(p); p.guards = null; dress(p);
  // taking back a post that fell pays nothing and counts nothing: the district was paid for once
  const lost = G.flags.turf?.lost;
  if (lost && lost[p.town] === p.kind) {
    delete lost[p.town]; audio.sfx('win'); ui.toast(`${K.done}. ${p.pl.name} is whole again`, 'good'); note(`${p.pl.name}: ${K.name.toLowerCase()} taken back`);
    if (isFree(p.town)) { ui.banner(`${p.pl.name} is free again`, 'The amber flag goes back up'); G.api.clearHeat(); }
    G.api.save(); return;
  }
  G.credits += 150; bump('posts'); bump('earned', 150); R.addXp(60, 'post'); audio.sfx('win'); ui.toast(`${K.done}  +150 cr`, 'good'); note(`${p.pl.name}: ${K.name.toLowerCase()} taken`);
  if (isFree(p.town)) {
    const n = freeCount(); G.credits += 800; bump('freed'); bump('earned', 800); R.addXp(250, 'liberation'); G.api.clearHeat();
    const s = R.stand('kindling', 8); R.stand('traders', 3); if (s) ui.toast(s, 'good');
    ui.banner(`${p.pl.name} is free`, n === TOWNS.length ? 'The last violet flag in Veyra is down' : 'Amber flags, shorter queues, better soup'); audio.sting('chapter'); ui.toast('+800 cr. Shops here charge a tenth less', 'good'); note(`${p.pl.name} is free (${n} of ${TOWNS.length})`);
    reopen(p);
    G.api.radio('Tamsin', pick(['They are taking the violet down with their bare hands. Come and see.', 'One more street that sleeps tonight. Well done.', 'Word travels faster than patrols do. The next one will be easier.']));
  } else if (count(p.town) === 1) ui.toast(`${p.pl.name}: two posts left`, 'info');
  G.api.save();
}

// Kindling fighters who walk a free district while the player is in it
function streetGuard(pl) {
  squad = squad.filter(e => e.alive && G.ents.includes(e));
  if (!pl || missions.hot()) { if (squad.length) { removeEnts(squad); squad = []; } return; }
  for (const e of squad) if (e.pos.distanceTo(P.pos) > 120) removeEnts([e]);
  if (squad.length >= 2 || G.mode !== 'foot') return;
  const ns = G.troopNodes(P.pos, 22, 60); if (ns.length) { const q = pick(ns); squad.push(...spawnTroops('rebel', 'kindling', [{ x: q[0], y: q[1], z: q[2] }], { alert: false })); }
}
export function updateLiberation(dt) {
  if (!built || (tick -= dt) > 0) return; tick = .25;
  const city = G.zone === 'city', pl = city ? G.api.placeAt(P.pos) : null; here = pl?.id || null;
  G.freeHere = !!here && isFree(here); G.mastCut = !!here && taken(here, 1);
  const hot = missions.hot();
  for (const p of posts) {
    const d = city ? P.pos.distanceTo(p.pos) : 1e9, on = G.joined && d < SHOW; if (on) dress(p); if (p.g) p.g.visible = on;
    // guards that were removed rather than beaten (the hero died, left or flew off) are replaced on the next visit
    if (p.guards && !beaten(p) && (d > FAR || p.guards.some(e => !e.alive && e.hull > 0))) { clearGuardShadows(p); removeEnts(p.guards.filter(e => e.alive)); p.guards = null; }
    if (p.guards && beaten(p) && d > FAR * 2) { clearGuardShadows(p); p.guards = null; }
    if (G.joined && !p.guards && d < NEAR && G.mode === 'foot' && P.alive && !hot && !taken(p.town, p.kind) && !locked(p.town)) man(p);
  }
  if (city) streetGuard(G.freeHere ? pl : null); else squad = [];
}
// Posts still standing in the district the player is in, for the HUD and radar
export function postMarkers() {
  if (!G.joined || !here || G.mode !== 'foot' || locked(here)) return [];
  return posts.filter(p => p.town === here && !taken(p.town, p.kind)).map(p => ({ pos: ready(p) ? p.front : p.pos, label: KIND[p.kind].name, kind: ready(p) ? 'job' : 'enemy' }));
}
// Read-only view for tests
export const postList = () => posts.map(p => ({ town: p.town, kind: KIND[p.kind].id, k: p.kind, x: p.pos.x, y: p.pos.y, z: p.pos.z, front: p.front.toArray(), node: p.node, taken: taken(p.town, p.kind), guards: p.guards }));
