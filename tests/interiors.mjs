// Node check of the interiors (no browser): rooms, collision, walk graphs, things to use, doors on a stand-in street, the indoor light
// hooks and the garrison's squads and roster. node tests/interiors.mjs   prints ok lines, FAIL lines, and exits 1 on any failure
import { register } from 'node:module';
const noop = () => {};
class El {
  constructor(tag) { this.tagName = tag.toUpperCase(); this.children = []; this.parent = null; this.style = {}; this.dataset = {}; this.attrs = {}; this.className = ''; this._t = ''; this.disabled = false; this.ls = {}; this.title = '';
    this.classList = { add: c => { if (!this.className.split(' ').includes(c)) this.className += ' ' + c; }, remove: c => { this.className = this.className.split(' ').filter(x => x !== c).join(' '); }, toggle: (c, on) => on ? this.classList.add(c) : this.classList.remove(c), contains: c => this.className.split(' ').includes(c) }; }
  appendChild(c) { c.parent = this; this.children.push(c); return c; }
  insertBefore(c, ref) {
    if (ref == null) return this.appendChild(c);
    if (!this.children.includes(ref)) throw new Error('Reference is not a child');
    if (c === ref) return c;
    c.remove();
    c.parent = this;
    this.children.splice(this.children.indexOf(ref), 0, c);
    return c;
  }
  remove() { if (this.parent) { this.parent.children = this.parent.children.filter(c => c !== this); this.parent = null; } }
  set textContent(v) { this.children.forEach(c => c.parent = null); this.children = []; this._t = String(v); }
  get textContent() { return this._t + this.children.map(c => c.textContent).join(' '); }
  setAttribute(k, v) { this.attrs[k] = String(v); } getAttribute(k) { return this.attrs[k]; }
  addEventListener(k, f) { (this.ls[k] ||= []).push(f); }
  get isConnected() { let e = this; while (e.parent) e = e.parent; return e === doc.body || e === doc.uiRoot || e === doc.head; }
  get offsetParent() { return this.isConnected ? this.parent : null; }
  get clientWidth() { return 320; } get clientHeight() { return 200; }
  all() { return this.children.flatMap(c => [c, ...c.all()]); }
  querySelectorAll(sel) { const a = this.all(); if (sel === '[data-k]') return a.filter(e => e.dataset.k); return a.filter(e => e.tagName === 'BUTTON' && !e.disabled); }
  contains(e) { return e === this || this.all().includes(e); }
  focus() { doc.activeElement = this; this.onfocus?.(); }
  click() { if (this.disabled) return; let stop = false; for (let e = this; e; e = e.parent) for (const f of e.ls.click || []) f({ target: this, stopPropagation: noop, preventDefault: noop }); this.onclick?.(); }
  closest(s) { for (let e = this; e; e = e.parent) if (e.tagName === 'BUTTON') return e; return null; }
  get firstChild() { return this.children[0]; } animate() {} getContext() { return null; } blur() {}
}
const doc = { activeElement: null, createElement: t => new El(t), head: new El('head'), body: new El('body'), uiRoot: new El('div'), addEventListener: noop, exitPointerLock: noop };
doc.getElementById = id => doc.uiRoot;

const root = new URL('../', import.meta.url);
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s, c, next) { if (s === 'three') return { url: ${JSON.stringify(new URL('js/vendor/three/build/three.module.min.js', root).href)}, shortCircuit: true }; return next(s, c); }`));
const ctx = () => new Proxy({}, { get: (t, k) => k in t ? t[k] : (k === 'measureText' ? () => ({ width: 10 }) : k === 'createLinearGradient' || k === 'createRadialGradient' ? () => ({ addColorStop: noop }) : k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : noop), set: (t, k, v) => { t[k] = v; return true; } });
const ce = doc.createElement; doc.createElement = t => { const e = ce(t); if (t === 'canvas') e.getContext = ctx; return e; };
globalThis.matchMedia = () => ({ matches: false, addEventListener: noop });
globalThis.document = doc; globalThis.window = globalThis; const keys = []; globalThis.addEventListener = (k, f) => { if (k === 'keydown') keys.push(f); }; globalThis.removeEventListener = (k, f) => { const i = keys.indexOf(f); if (i >= 0) keys.splice(i, 1); };
globalThis.innerWidth = 1280; globalThis.innerHeight = 720; globalThis.requestAnimationFrame = noop; globalThis.cancelAnimationFrame = noop; globalThis.devicePixelRatio = 1; globalThis.localStorage = { getItem: () => null, setItem: noop };
Object.defineProperty(globalThis, 'navigator', { value: { getGamepads: () => [], userAgent: 'node' }, configurable: true });

const { G, V3 } = await import(new URL('js/core.js', root)), W = await import(new URL('js/world.js', root)), { DISTRICTS, buildDistrict } = await import(new URL('js/districts.js', root));
const I = await import(new URL('js/interiors.js', root)), Life = await import(new URL('js/interiorlife.js', root)), S = await import(new URL('js/safehouse.js', root)), L = await import(new URL('js/liberation.js', root));
let bad = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };
const me = { pos: V3(0, 0, 0) }; G.player = me; G.handles = []; G.places = []; G.zone = 'city'; G.mode = 'foot'; G.credits = 2000; G.flags = {};
let radio = 0; G.api = { radio: () => radio++, save: () => {}, heal: () => {}, placeAt: () => null, talk: () => {}, cards: () => {} };
G.cam = { position: me.pos };
// Separate process: mount the actual city builders, providers and lift
// geometry and assert every required late-game post has been placed.
if (process.argv.includes('--assembled')) {
  const rootImport = f => import(new URL(`js/${f}.js`, root));
  const { linkNodes, initCrowd, populate, addNamed } = await rootImport('crowd');
  const { initFinds, reachable } = await rootImport('finds');
  const { initApronTransit } = await rootImport('apron-transit');
  const { initPierWalk } = await rootImport('surface-network');
  const deep = await rootImport('deeplevels');
  const { buildFootings, initFootLifts } = await rootImport('footings');
  const { buildAloft } = await rootImport('aloft');
  const { buildSilt } = await rootImport('silt');
  const { buildDeeps } = await rootImport('deeps');
  const { THREE } = await rootImport('core');
  const { placeLayer, layerOf, standing } = await rootImport('mapdata');
  initCrowd(new THREE.Scene());
  G.joined = true;
  for (const [i, d] of DISTRICTS.entries()) {
    const b = buildDistrict(d, { surfaceRoads: true }), x = (d.cx + .5) * 320, z = (d.cz + .5) * 320;
    const p = { ...d, ...b, x, z, pos: V3(x, d.y, z), seed: 11 + i * 7, zone: 'city' };
    W.roots.city.add(p.group);
    p.links = linkNodes(p.nodes, p.boxes); populate(p); G.places.push(p); addNamed(p);
    W.addProvider('city', (px, pz, r, out) => {
      if (Math.abs(px - x) < r + 170 && Math.abs(pz - z) < r + 170) for (const k of p.boxes)
        if (k.x1 > px - r && k.x0 < px + r && k.z1 > pz - r && k.z0 < pz + r) out.push(k);
    });
  }
  G.places.push(...buildAloft(), buildSilt(), buildDeeps(), ...deep.buildDeepLevels(), ...I.buildInteriors(), buildFootings());
  const at = id => G.places.find(p => p.id === id);
  initApronTransit(at('anchorage')); initPierWalk(at('pier'));
  const a = V3(), b = V3();
  for (const p of G.places) if (p.zone === 'city' && p.links) p.links = p.links.map((l, i) => {
    const [x, y, z] = p.nodes[i];
    const keep = l.filter(j => {
      const [xx, yy, zz] = p.nodes[j], len = Math.hypot(xx - x, zz - z) || 1;
      return Math.abs(yy - y) > .5 || [-.45, 0, .45].every(o => {
        const dx = (z - zz) * o / len, dz = (xx - x) * o / len;
        return W.lineClear(a.set(x + dx, y + .55, z + dz), b.set(xx + dx, yy + .55, zz + dz));
      });
    });
    return keep.length ? keep : l;
  });
  initFinds(); L.initLiberation(); S.initSafehouses(); initFootLifts(); deep.initDeepLevels(); I.initInteriors();
  for (const id of ['halden', 'glass', 'canopy', 'sump', 'anchorage', 'court']) {
    const count = L.postList().filter(q => q.town === id).length;
    ok(count === 3, `${id}: ${count}/3 actual mandatory liberation posts`);
  }
  for (const id of ['counterhall', 'quietannex']) {
    const r = at(id), atDoor = r.door?.front, p = r.door?.pl;
    const can = atDoor && p && reachable(p).some(n => Math.hypot(n[0] - atDoor.x, n[2] - atDoor.z) < 42 && Math.abs(n[1] - atDoor.y) < .5 &&
      W.lineClear(V3(n[0], n[1] + 1.1, n[2]), V3(atDoor.x, atDoor.y + 1.1, atDoor.z)));
    const shown = p && standing('city', r.spots.spawn, r, G.places);
    ok(shown?.place === p && shown.y === atDoor.y && shown.layer === layerOf('city', atDoor.y) && placeLayer('city', r, G.places) === shown.layer &&
      (id !== 'quietannex' || shown.layer === 'under'), `${id}: room map matches its actual door, not its generic recovery home`);
    ok(can && Math.abs(W.groundAt(atDoor.x, atDoor.y + .5, atDoor.z) - atDoor.y) < .1, `${id}: mounted exterior door at ${p?.id || 'missing'}; walker line and footing from actual district graph`);
  }
  for (const [id, keys] of [
    ['hollow', ['echo1', 'echo2', 'gallery']], ['stillwater', ['echo']], ['cross', ['tea', 'pump1', 'pump2', 'pump3']], ['counterhall', ['push', 'pull', 'cut', 'boss']],
    ['quietannex', ['intake', 'service', 'files', 'venn', 'damper']],
  ]) {
    const p = at(id);
    ok(p && keys.every(k => p.spots[k]), `${id}: all ${keys.length} mission-specific anchors exist in built geometry`);
  }
  process.exit(bad ? 1 : 0);
}
// stand-ins for the districts the doors open from: a deck, a long wall to the north, a row of walk nodes in front of it
const centres = {}, fakes = [];
for (const D of DISTRICTS) {
  const X = (D.cx + .5) * 320, Z = (D.cz + .5) * 320, y = D.y; centres[D.id] = [X, Z];
  const nodes = []; for (let x = -40; x <= 40; x += 4) nodes.push([X + x, y, Z + 4]); const links = nodes.map((_, i) => [i - 1, i + 1].filter(j => j >= 0 && j < nodes.length));
  const pl = { id: D.id, name: D.name, zone: 'city', x: X, y, z: Z, pos: V3(X, y, Z), spots: { spawn: V3(X, y, Z) }, npcs: [], parked: [], pads: [], nodes, links, group: { userData: { far: [] } }, boxes: [{ x0: X - 60, x1: X + 60, y0: y - 1, y1: y, z0: Z - 60, z1: Z + 60 }, { x0: X - 60, x1: X + 60, y0: y, y1: y + 12, z0: Z + 8, z1: Z + 12 }] };
  fakes.push(pl);
}
const reachBase = fakes.find(p => p.id === 'sump'), ax = -798 - reachBase.x, az = 1300 - reachBase.z, ay = -848 - reachBase.y;
const low = { ...reachBase, id: 'sumpward', name: 'Sumpward Reach', x: -798, y: -848, z: 1300,
  pos: V3(-798, -848, 1300), spots: { spawn: V3(-798, -848, 1300) },
  nodes: reachBase.nodes.map(([x, y, z]) => [x + ax, y + ay, z + az]), group: { userData: { far: [] } },
  boxes: reachBase.boxes.map(k => ({ x0: k.x0 + ax, x1: k.x1 + ax, y0: k.y0 + ay, y1: k.y1 + ay, z0: k.z0 + az, z1: k.z1 + az })),
};
fakes.push(low);
W.addProvider('city', (x, z, r, out) => { for (const pl of fakes) if (Math.abs(x - pl.x) < 80 + r && Math.abs(z - pl.z) < 80 + r) for (const k of pl.boxes) out.push(k); });
const rooms = I.buildInteriors(centres), byId = Object.fromEntries(rooms.map(r => [r.id, r]));
ok(rooms.length === 13 && ['hawser', 'kettles', 'drip', 'gristshed', 'cobbspares', 'garrison', 'counterhall', 'quietannex', ...S.HOUSES.map(h => 'home_' + h.id)].every(id => byId[id]), `existing eleven rooms and two campaign rooms: ${rooms.map(r => r.id).join(' ')}`);
let near = 1e9; for (const a of rooms) for (const b of rooms) if (a !== b) near = Math.min(near, Math.hypot(a.x - b.x, a.z - b.z));
ok(near > 330 && rooms.every(r => r.y === I.ALT && r.y > 5200 + 500), `rooms far apart (closest ${Math.round(near)} m) and above anything that flies`);
ok(rooms.every(r => r.under && r.home && !r.pads.length && r.zone === 'city'), 'every room is an under place with a home district and no pad');
// collision only while the player is up there
const sp = byId.hawser.spots.spawn; me.pos.set(sp.x, 0, sp.z);
ok(!W.solid(sp.x, sp.y + 1, sp.z, 30).length, 'from the street, no room box is returned');
me.pos.set(sp.x, sp.y + 1.1, sp.z);
for (const r of rooms) {
  me.pos.set(r.spots.spawn.x, r.y + 1.1, r.spots.spawn.z);
  if (r.id === 'counterhall') {
    const { gatePush, gatePull } = r.group.userData, z = r.z, q = h => W.solid(r.x, r.y + 1, z + h, .35, .7);
    G.flags.veyraCampaign = { started: 1 }; I.updateInteriors(.1);
    ok(q(7).includes(gatePush.box) && q(-6).includes(gatePull.box) && gatePush.mesh.visible && gatePull.mesh.visible, 'both playable Counterweight grilles begin visible and solid');
    G.flags.veyraCampaign.counterPush = 1; I.updateInteriors(.1);
    ok(!q(7).includes(gatePush.box) && q(-6).includes(gatePull.box) && !gatePush.mesh.visible, 'Push opens only the first grille, both mesh and collider');
    G.flags.veyraCampaign.counterPull = 1; I.updateInteriors(.1);
    ok(!q(-6).includes(gatePull.box) && !gatePull.mesh.visible, 'Pull opens the second grille');
  }
  const s = r.spots.spawn, floor = Object.entries(r.spots).filter(([, q]) => Math.abs(W.groundAt(q.x, q.y + .5, q.z) - q.y) > .05 || W.solid(q.x, q.y + 1, q.z, .3, .7).length).map(([k]) => k);
  const roof = W.raycast(V3(s.x, s.y + 1, s.z), V3(0, 1, 0), 40), walls = [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([x, z]) => W.raycast(V3(s.x, s.y + 1.4, s.z), V3(x, 0, z), 80) < 60);
  const seen = new Set(); let st = 0, bd = 1e9; r.nodes.forEach((n, i) => { const d = Math.hypot(n[0] - s.x, n[2] - s.z); if (r.links[i].length && d < bd) { bd = d; st = i; } }); seen.add(st); for (const i of seen) for (const j of r.links[i]) seen.add(j);
  const lost = r.nodes.length - seen.size, stuck = r.nodes.filter(n => W.solid(n[0], n[1] + 1, n[2], .35, .7).length).length;
  const reach = r.uses.filter(u => { const n = r.nodes.filter((_, i) => seen.has(i)).sort((a, b) => Math.hypot(a[0] - u.pos.x, a[2] - u.pos.z) - Math.hypot(b[0] - u.pos.x, b[2] - u.pos.z))[0]; return !n || Math.hypot(n[0] - u.pos.x, n[2] - u.pos.z) > 3.2 || !W.lineClear(V3(n[0], n[1] + 1, n[2]), V3(u.pos.x, u.pos.y + 1, u.pos.z)) || W.solid(u.pos.x, u.pos.y + 1, u.pos.z, .3, .7).length; }).map(u => typeof u.label === 'function' ? 'fn' : u.label);
  let tris = 0; r.group.traverse(m => { if (m.isMesh) tris += m.geometry.attributes.position.count / 3; });
  ok(!floor.length && roof < r.H + .1 && walls, `${r.id}: floor under every spot, a roof at ${roof.toFixed(1)} m, walls all round ${floor.join(',')}`);
  ok(r.nodes.length >= 6 && !lost && !stuck, `${r.id}: ${r.nodes.length} walk nodes in one piece, none in a wall (lost ${lost}, stuck ${stuck})`);
  ok(!reach.length && r.uses.some(u => r.spots.exit.distanceTo(u.pos) < .1), `${r.id}: ${r.uses.length} things to use, each beside the walk graph, one of them the way out ${reach.join(' | ')}`);
  ok(r.lamps.length >= 2 && r.lamps.length <= 8 && tris < 30000, `${r.id}: ${r.lamps.length} lamps, ${Math.round(tris)} triangles`);
  ok(r.seats.every(q => !W.solid(r.x + q.x, r.y + q.y + 1.2, r.z + q.z, .2, .3).length), `${r.id}: ${r.seats.length} figures, none inside furniture`);
}
for (const id of ['hawser', 'kettles', 'drip']) { const r = byId[id], roles = r.seats.map(q => q.role); ok(['keep', 'band', 'cards'].every(k => roles.includes(k)) && roles.filter(k => k === 'regular').length >= 2 && r.people?.length >= 4, `${id}: barkeep, musician, card player, two regulars and ${r.people?.length} standing patrons`); }
// the garrison's squads stand on the floor inside their own rooms
const g = byId.garrison; me.pos.set(g.spots.spawn.x, g.y + 1.1, g.spots.spawn.z);
ok(g.def.zones.every(z => z.at.every((_, i) => { const q = g.spots[z.id + i]; return q && Math.abs(W.groundAt(q.x, q.y + .5, q.z) - q.y) < .05 && !W.solid(q.x, q.y + 1, q.z, .4, .7).length && q.x > g.x + z.r[0] && q.x < g.x + z.r[1] && q.z > g.z + z.r[2] && q.z < g.z + z.r[3]; })), 'every garrison squad spot is clear floor inside its room');
// doors: safehouses first (as main.js does), then these
me.pos.set(0, 0, 0); G.places = [...fakes];
S.initSafehouses(); const homes = S.doorList().length; I.initInteriors();
const list = I.roomList(), street = list.filter(r => r.kind !== 'home');
ok(homes === 5 && list.every(r => r.door), `every room has a door (${list.filter(r => !r.door).map(r => r.id).join(',') || 'all'})`);
ok(street.every(r => { const f = V3(...r.door.front), pl = fakes.find(p => p.id === (r.id === 'quietannex' ? 'sumpward' : r.home)); return Math.abs(W.groundAt(f.x, f.y + .5, f.z) - pl.y) < .05 && Math.abs(r.door.out[1] + 1) < 1e-6; }), 'street doors stand on the deck, facing out from the wall');
ok(byId.quietannex.door?.pl.id === 'sumpward' && byId.counterhall.door?.pl.id === 'foundry', 'Annex access stays in Sumpward; third hall lives in the Foundry');
const ann = G.handles.find(h => h.pos === byId.quietannex.door.front);
ok(ann?.zone === '', 'Annex remains locked before the dossier is active');
G.flags.ug = { ch: 4, ingress: 'service' };
ok(ann?.zone === 'city', 'choosing an Annex approach unlocks its physical entry');
const fronts = [...street.map(r => V3(...r.door.front)), ...S.doorList().map(q => V3(...q.front))]; let gap = 1e9; for (const a of fronts) for (const b of fronts) if (a !== b && Math.abs(a.y - b.y) < 5) gap = Math.min(gap, a.distanceTo(b));
ok(gap >= 9, `doors keep 9 m apart, safehouse doors included (closest ${gap.toFixed(1)} m)`);
ok(list.filter(r => r.kind === 'home').every(r => S.doorList().some(q => V3(...q.front).distanceTo(V3(...r.door.front)) < .01)), 'each apartment opens from its safehouse door');
const handles = G.handles.length; ok(handles === 5 + street.length + rooms.reduce((n, r) => n + r.uses.length, 0), `${handles} handles: safehouse doors, street doors and one per thing to use`);
G.mode = 'fly'; ok(G.handles.every(h => h.zone === ''), 'no handle in flight'); G.mode = 'foot';
// inside and out
I.updateInteriors(.1); ok(!I.indoors() && rooms.every(r => !r.group.visible), 'outside: no room drawn, not indoors');
const probe = new (await import('three')).Object3D(); W.roots.city.add(probe);
const h = byId.hawser; me.pos.set(h.spots.spawn.x, h.y + 1.1, h.spots.spawn.z); I.updateInteriors(.1);
ok(I.indoors() === h && h.group.visible && rooms.filter(r => r.group.visible).length === 1 && h.rigs?.length === h.seats.length, 'in the Slack Hawser: only it is drawn, with its figures');
ok(!probe.visible, 'the street below is not drawn indoors');
const o = I.indoorPost({ haze: 1, shaft: .9, wet: .8, rain: .6, night: .4 }), lights = { sun: { intensity: 3 }, hemi: { intensity: 1, color: new (await import('three')).Color(), groundColor: new (await import('three')).Color() } }, ren = { toneMappingExposure: 1.3 }, sc = { fog: { density: .0004 } };
I.indoorLight(lights, ren, sc); ok(!o.haze && !o.wet && !o.rain && !o.shaft && lights.sun.intensity === 0 && !sc.fog.density && ren.toneMappingExposure === 1, 'indoors: no rain, wet, haze, sun or fog');
ok(Life.doorLabel(byId.drip) === 'Go into The Drip' && /Force the door/.test(Life.doorLabel(g)), 'door labels');
// the garrison: hall squad on entry, the rest as their rooms are walked into, then the roster
const ents0 = G.ents.length; me.pos.set(g.spots.spawn.x, g.y + 1.1, g.spots.spawn.z); I.updateInteriors(.1);
let F = Life.fortState(); ok(I.indoors() === g && F.woke.join() === 'hall' && F.foes === 2 && G.ents.filter(e => e.fort).every(e => e.angry && e.faction === 'dominion') && radio === 1, `walking in wakes the hall: ${JSON.stringify(F)}`);
ok(/locked/.test(Life.rosterLabel()), 'the terminal is locked while the garrison stands');
for (const z of g.def.zones) { me.pos.set(g.x + (z.r[0] + z.r[1]) / 2, g.y + 1.1, g.z + (z.r[2] + z.r[3]) / 2); I.updateInteriors(.1); }
F = Life.fortState(); ok(F.woke.length === 5 && F.foes === g.def.zones.reduce((n, z) => n + z.squad.length, 0), `every room wakes its own squad: ${JSON.stringify(F)}`);
for (const e of G.ents.filter(e => e.fort)) { e.hull = 0; e.alive = false; }
G.joined = true; const c0 = G.credits; ok(/Wipe/.test(Life.rosterLabel()), 'all down: the roster can be wiped');
try { Life.roster(g); } catch (e) { ok(false, 'roster threw ' + e.message); }
ok(G.ents.filter(e => e.fort).every(e => e.group.visible), 'figures that arrive indoors are drawn');
ok(Life.cleared(g) && G.credits === c0 + 500 && L.taken('ward', 2), 'wiping it clears the garrison for good and takes the Ward barracks post');
me.pos.set(0, 0, 0); I.updateInteriors(.1); ok(!I.indoors() && !Life.fortState() && probe.visible, 'leaving: back outside, the street drawn again, the garrison forgets the visit');
me.pos.set(g.spots.spawn.x, g.y + 1.1, g.spots.spawn.z); I.updateInteriors(.1); ok(Life.fortState().foes === 0, 'a cleared garrison stays quiet');
// Exercise the physical home's actual furniture callback and the resulting
// native sheet. houseOf() deliberately makes a fresh room descriptor, which
// used to enable the current home's own back-door destination.
{
  const {P,initPlayer}=await import(new URL('js/player.js',root));
  const {THREE}=await import(new URL('js/core.js',root));
  initPlayer(new THREE.PerspectiveCamera(),new THREE.Scene());
  G.flags.homes={own:['halden','sump','zenith'],gear:[],bag:[],coat:'rust'};
  G.mode='foot';G.zone='city';G.heat=0;P.alive=true;
  const rm=byId.home_halden, use=rm.uses.find(u=>u.label==='Look at the map of back doors');
  me.pos.copy(use.pos);P.pos.copy(use.pos);P.body.p.copy(use.pos);
  let saves=0;G.api.refresh=()=>{};G.api.save=()=>{saves++;};
  const handle=G.handles.find(k=>k.pos===use.pos&&k.zone==='city');
  ok(!!handle,'the actual home map table has an ordinary interaction handle');
  handle.f();
  const button=k=>doc.uiRoot.querySelectorAll('[data-k]').find(b=>b.dataset.k===k), text=()=>doc.uiRoot.textContent;
  const here=button('go-halden');
  ok(here?.disabled&&here?.textContent==='You are here','physical home map identifies current residence by ID');
  ok(button('go-sump')?.disabled===false&&button('go-glass')?.disabled===true&&!button('go-zenith'),'other owned city home remains usable, unowned and orbital travel remain unavailable');
  const same=P.pos.toArray().join(','), wallet=G.credits;here.onclick();
  ok(G.frozen&&P.pos.toArray().join(',')===same&&G.credits===wallet&&saves===0,'even a stale/direct current-home callback cannot move or charge the player');
  button('tab-room').click();
  ok(text().includes('Your residences (3)')&&text().includes('Room over the Bakery')&&text().includes('Boiler Loft')&&text().includes('Zenith Crown Suite')&&text().includes('Current residence')&&text().includes('Veyra orbit')&&!text().includes('Mirror Garret'),'actual room directory displays owned names, world and current home only');
  button('close').click();
  ok(!G.frozen&&G.credits===wallet&&saves===1,'closing the residence sheet restores controls and keeps the original save behavior');
}
console.log(bad ? `${bad} failed` : 'all passed'); process.exit(bad ? 1 : 0);
