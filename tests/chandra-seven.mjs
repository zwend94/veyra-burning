// Sevenbridge and Kite Harbour: the land, seven bridges, every building and
// path on foot, a drive from the capital, each story to each ending, saves,
// release, and the station. node tests/chandra-seven.mjs
import assert from 'node:assert/strict';
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s,c,next){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:next(s,c);}`));
const noop = () => {}, ctx = new Proxy({}, { get: (t, k) => k in t ? t[k] : k === 'measureText' ? () => ({ width: 10 }) : k === 'createLinearGradient' || k === 'createRadialGradient' ? () => ({ addColorStop: noop }) : k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : noop, set: (t, k, v) => (t[k] = v, true) });
globalThis.document = { createElement: () => ({ getContext: () => ctx, style: {} }) }; globalThis.matchMedia = () => ({ matches: false, addEventListener: noop }); globalThis.addEventListener = noop;
const { G, V3 } = await import('../js/core.js'), { surfaceFor, orbitFor, prepareZone } = await import('../js/universe.js'); await import('../js/chandra.js');
const S = await import('../js/chandra-seven-data.js'), D = await import('../js/chandra-data.js'), K = await import('../js/chandra-kite-harbour.js'), { applySevenTerms } = await import('../js/chandra-seven.js');
const { ui } = await import('../js/ui.js'), { groundAt, solid, zoneRoot } = await import('../js/world.js'), { rpgLoad, rpgSave, XP, CAP, def, itemCount } = await import('../js/rpg.js'), { journalLoad, journalSave, unlocked } = await import('../js/journal.js'), { value } = await import('../js/relations.js'), { merchant } = await import('../js/merchants.js'), { dayKey } = await import('../js/contracts.js'), { linkNodes } = await import('../js/crowd.js');
const {createSaves,stow,unstow}=await import('../js/saves.js'), {VEH}=await import('../js/ships.js');
const storage=new Map(),ls={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)};let slots=createSaves({ls,ships:VEH});
const snapshot=()=>stow({v:2,story:1,flags:G.flags,credits:G.credits,owned:['kestrel'],rpgx:{rpg:rpgSave(),journal:journalSave()}});
const reload=()=>{slots=createSaves({ls,ships:VEH});const s=unstow(slots.read(1),CAP,e=>def(e?.id)?.kind!=='quest');assert.equal(s.v,2);G.flags=s.flags;G.credits=s.credits;rpgLoad(s.rpgx.rpg);journalLoad(s.rpgx.journal);return s;};
const ok = m => console.log('ok    ' + m), planet = surfaceFor('chandra'), W = S.W, OLD = 900;

// ---- the land
{
  let dry = 0; for (let x = -700; x < 700; x += 6) for (let z = 860; z < 2100; z += 6) if (S.inValley(x, z) && Math.hypot(x, z) > OLD && !D.waterAt(x, z)) dry += 36; assert.ok(dry > 1.1e6, 'new dry land ' + dry);
  for (const road of S.SEVEN_ROADS) { let last = null; for (let i = 1; i < road.length; i++) { const [a, b] = road[i - 1], [c, d] = road[i], n = Math.ceil(Math.hypot(c - a, d - b)); for (let k = 0; k <= n; k++) { const x = a + (c - a) * k / n, z = b + (d - b) * k / n, y = D.height(x, z); assert.ok(!D.waterAt(x, z) && D.inBounds(x, z), `dry road ${x},${z}`); if (last != null) assert.ok(Math.abs(y - last) < .5, `smooth road at ${x.toFixed()},${z.toFixed()}: ${(y - last).toFixed(2)}`); last = y; } } }
  for (let i = 0; i < 1200; i++) { const a = i * 2.399, r = 300 + i * 2.4, p = V3(Math.cos(a) * r, 0, 600 + Math.sin(a) * r); D.fence(p); assert.ok(D.inBounds(p.x * .9995, (p.z - (p.z > 900 ? S.C[1] : 0)) * .9995 + (p.z > 900 ? S.C[1] : 0)), `walker held at ${p.x},${p.z}`); }
  const p = V3(1100, 200, 1476); D.fence(p, true); assert.ok(Math.abs(p.x - 700) < 1); const q = V3(500, 200, 1000); D.fence(q, true); assert.deepEqual([q.x, q.z], [500, 1000]);
  for (const c of S.CANALS) for (let t = .03; t < 1; t += .031) { const long = c.u1 - c.u0 > 40, u = long ? c.u0 + t * (c.u1 - c.u0) : 3, v = long ? c.v0 + 5 : c.v0 + t * (c.v1 - c.v0); if (!D.waterAt(...W(u, v))) continue; const [x, z] = W(u, v), b = V3(x, 1, z); assert.ok(S.ashore(b)); assert.ok(!D.waterAt(b.x, b.z) && b.y > S.STREET, `out of the water at ${u},${v}`); }
  ok(`${Math.round(dry / 1000) / 1000} km2 of new land, roads, limits and quays`);
}
// ---- the bridges: an Euler walk exists, and only from a bank with an odd number of them
{
  const walks = start => { let n = 0; const go = (bank, mask) => { if (mask === S.WALKED) return n++; S.BRIDGES.forEach((b, i) => { const k = b.banks.indexOf(bank); if (k >= 0) { const m = S.walkCross(mask, i); if (m != null) go(b.banks[1 - k], m); } }); }; go(start, 0); return n; };
  const n = [0, 1, 2, 3].map(walks); assert.ok(n[0] > 0 && n[3] > 0 && n[1] === 0 && n[2] === 0, 'walks by starting bank ' + n); assert.equal(S.walkCross(4, 2), null);
  for (const b of S.BRIDGES) { const e = b.ns ? [0, S.REACH + 2] : [S.REACH + 2, 0], a = [b.at[0] - e[0], b.at[1] - e[1]], c = [b.at[0] + e[0], b.at[1] + e[1]]; assert.deepEqual([S.bankOf(...a), S.bankOf(...c)], b.banks, b.name); } ok('seven bridges, solvable from two banks out of four');
}
// ---- mounting
let line = '', opts = [], shop = '', saves = 0, pos = V3(); const handles = [], banners = [];
Object.assign(G, { zone: 'chandra', mode: 'foot', flags: {}, credits: 5000, player: { alive: true, pos, hp: 100, maxHp: 100, focus: 60, focusMax: 60 }, places: planet.regions(), handles, vehicles: [], ents: [] }); rpgLoad(); journalLoad();
ui.choose = q => { opts = q.opts; line = [q.text].flat().join('\n'); }; ui.banner = (...a) => banners.push(a.join(' ')); ui.toast = m => banners.push(m); let docked = null;
G.api = { save() { saves++; assert.ok(slots.write(1,snapshot())); }, radio: noop, shop(id) { shop = id; }, heal: noop, playerPos: () => pos, dockedAt: () => docked, placeAtPoint(x, y, z) { pos.set(x, y, z); }, interact(d) { const h = { ...d, remove() { handles.splice(handles.indexOf(h), 1); } }; handles.push(h); return h; }, removeEnts: noop, ringSet: pts => ({ pts, next: 0, done: false, remove: noop }) };
await prepareZone('chandra'); planet.load(); const tick = (dt = 1 / 60) => planet.campaign.update(dt, pos), root = zoneRoot('chandra').children.find(c => c.name === 'Sevenbridge'), place = id => G.places.find(p => p.id === id);
tick(); assert.equal(root.children.length, 2, 'from Votive only the skyline and outland are mounted');
pos.set(0, 4, 640); let steps = 0; while (!place('chandra-sevenbridge').people.length && steps++ < 60) tick(); assert.ok(steps > 5 && steps < 60, 'the city builds over several frames: ' + steps);
const shown = o => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; }; let draws = 0, tris = 0; root.traverse(o => { if (o.isMesh && shown(o)) { draws++; tris += (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : 1); } });
assert.ok(draws <= 30, 'draws ' + draws); assert.ok(tris < 760000, 'triangles ' + tris); ok(`mounted in ${steps} frames: ${draws} draws, ${Math.round(tris / 1000)}k triangles`);
// ---- everything can be walked to from the avenue, by the player's own collision
{
  const cell = 2, key = (x, z) => Math.round(x / cell) + ',' + Math.round(z / cell), seen = new Map(), start = [0, 800], q = [[0, D.height(0, 800), 800]]; seen.set(key(...start), q[0][1]);
  const free = (x, y, z) => solid(x, y + 1, z, .36, .75).length === 0;
  for (let i = 0; i < q.length; i++) { const [x, y, z] = q[i]; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a * cell, Z = z + b * cell, k = key(X, Z); if (seen.has(k) || Z < 790 || !D.inBounds(X, Z) || D.waterAt(X, Z)) continue; const Y = groundAt(X, y + 1.1, Z); if (Y - y > 1.05 || !free(X, Y, Z) || !free((x + X) / 2, Math.max(y, Y), (z + Z) / 2)) continue; seen.set(k, Y); q.push([X, Y, Z]); } }
  const near = ([x, z]) => { for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (seen.has(key(x + a * 1.3, z + b * 1.3))) return true; return false; };
  for (const [k, p] of Object.entries(S.SPOTS)) { const [x, z] = W(...p), y = D.height(x, z); assert.ok(near([x, z]), 'walkable from the avenue: ' + k); assert.equal(solid(x, y + 1, z, .36, .75).length, 0, 'clear: ' + k); }
  for (const c of S.CHART) assert.ok(near(W(...c[3])), 'charted ' + c[0]); for (const b of S.BRIDGES) for (const t of [-18, -9, 0, 9, 18]) assert.ok(near(W(b.at[0] + (b.ns ? 0 : t), b.at[1] + (b.ns ? t : 0))), b.name);
  for (const d of S.PLACES) { const p = place(d.id), s = p.spots.spawn, a = p.pads[0]; assert.ok(near([s.x, s.z]), p.id + ' spawn'); assert.equal(solid(s.x, s.y + 1, s.z, .5, .75).length, 0); if (!a) continue; assert.equal(solid(a.x, a.y + 3, a.z, 6.5, 2.4).length, 0, p.id + ' pad'); assert.ok(planet.landable(a.x, a.z)); const hs = [[0, 0], [3, 3], [-3, 3], [3, -3], [-3, -3]].map(([i, j]) => groundAt(a.x + i, a.y + 1, a.z + j)); assert.ok(Math.max(...hs) - Math.min(...hs) < .9, p.id + ' level pad ' + hs.map(h => h.toFixed(2))); }
  for (const [n, p] of S.TRAM) { const y = D.height(...p); assert.equal(solid(p[0], y + 1, p[1], .4, .75).length, 0, 'tram stop ' + n); }
  const people = S.PLACES.reduce((n, d) => n + place(d.id).people.length, 0); assert.ok(people > 80, 'folk ' + people); assert.ok(place('chandra-sevenbridge').links.filter(l => l.length).length > 100); ok(`${q.length * cell * cell} m2 walked; every spot, bridge, chart point and pad reached; ${people} people out`);
}
// ---- the Civic Carriage drives from Votive's gate to the station square and over a bridge
{
  const { makeGround, driveGround } = await import('../js/ground.js'), { removeVehicle } = await import('../js/player.js'), ang = (x, z) => Math.atan2(-x, -z), route = [...S.AVENUE.slice(1), W(-7, -144), W(-7.5, -108), W(-26, -82.5), W(-58, -82), W(-58, -42), W(-124, -47)];
  const v = makeGround('civic-carriage', 'chandra', V3(route[0][0], D.height(...route[0]) + .74, route[0][1]), ang(route[1][0] - route[0][0], route[1][1] - route[0][1])), head = V3(); v.parked = false; let i = 1, n = 0;
  while (i < route.length && n++ < 12000) { const [x, z] = route[i], dx = x - v.pos.x, dz = z - v.pos.z, d = Math.hypot(dx, dz); if (d < 5) { i++; continue; } head.set(0, 0, -1).applyQuaternion(v.q); const e = ang(dx, dz) - ang(head.x, head.z), err = Math.atan2(Math.sin(e), Math.cos(e)); driveGround(v, 1 / 30, { steer: Math.max(-1, Math.min(1, -1.8 * err)), throttle: d < 14 ? .16 : .36 }); }
  if (i < route.length) console.log('note  drive stopped at', i, v.pos.x.toFixed(), v.pos.z.toFixed()); assert.equal(i, route.length, 'drive completed'); removeVehicle(v); ok(`carriage drove ${route.length} legs from the capital across Lantern Bridge`);
}
// ---- people and stories
const go = k => pos.copy(V3(S.spotXZ(k)[0], D.height(...S.spotXZ(k)), S.spotXZ(k)[1])), press = (k, label) => { go(k); tick(); const h = handles.filter(h => h.zone === 'chandra' && h.pos.distanceTo(pos) < h.r && (!label || h.label.includes(label))).sort((a, b) => a.pos.distanceTo(pos) - b.pos.distanceTo(pos))[0]; assert.ok(h, `prompt at ${k} ${label || ''}`); h.f(); }, pick = t => { const o = opts.find(o => o.t.includes(t)); assert.ok(o, `option "${t}" in ${opts.map(o => o.t).join(' | ')}`); assert.ok(!o.off, 'enabled: ' + t); o.f?.(); }, st = () => S.cleanSeven(G.flags.sevenbridge);
// Actual registered tea-house interaction: clean state, separate ordinary
// council choices via dialogue, real slot reload, read-only return/menu.
const checkMirabel = (expected,letter=false) => {
 const before=JSON.stringify(snapshot()),writes=saves;
 press('mirabel');assert.match(line,expected);assert.equal(line.includes('folded beside the till'),letter);
 assert.ok(opts.some(o=>o.t==='Browse the menu'));pick('Browse the menu');assert.equal(shop,'chandra-mirabel-tea');
 assert.equal(JSON.stringify(snapshot()),before,'return dialogue/menu prompt makes no RPG, economy, journal or flags change');
 assert.equal(saves,writes,'read-only greeting must not save');
};
{
 const original=structuredClone(snapshot());
 checkMirabel(/Sit anywhere/);assert.doesNotMatch(line,/kilns closed|fires go out|filter towers/);
 for(const [motion,member,promise,ballot,expect] of [
  ['close','hestia','air readings','kilns leave',/canal is clear/],
  ['keep','cosimo','Quiet on the water','pay for filters',/filter towers are humming/],
 ]){
  press('clerk');pick('Sit in the ninth');press(member);pick(promise);press('vote');pick(ballot);
  assert.equal(st().motion,motion);assert.equal(slots.read(1).flags.sevenbridge.motion,motion);reload();
  checkMirabel(expect);assert.ok(slots.write(1,original));reload();
 }
}
{
  const votes = {}; const ps = Object.keys(S.PROMISES); for (let i = 0; i < 81; i++) { let k = i; const p = {}; for (const q of ps) { p[q] = [null, 'a', 'b'][k % 3]; k = k / 3 | 0; } if (S.spent(p) <= S.PURSE) for (const m in S.MOTIONS) (votes[m] ??= new Set()).add(S.votes(p, m)); } for (const m in S.MOTIONS) { assert.ok(!votes[m].has(0)); assert.ok(Math.max(...votes[m]) >= 5, 'can carry ' + m); } assert.ok(votes.hours.has(9)); assert.ok(S.votes({}, 'close') < 5 && S.votes({}, 'hours') < 5 && S.votes({}, 'keep') < 5, 'nothing passes without bargaining');
  press('vote'); assert.equal(st().step, 0); press('clerk'); pick('Sit in the ninth'); assert.equal(st().step, 1); press('vote'); assert.ok(opts.filter(o => o.off).length === 3);
  press('nela'); pick('License the night boats'); press('cosimo'); assert.match(line, /count to nine without me/); pick('Repair the playhouse'); press('cosimo'); press('clerk'); assert.match(line, /of 9/); pick('Strike every promise'); assert.equal(Object.values(st().promises).filter(Boolean).length, 0);
  press('berit'); pick('wages'); press('hestia'); pick('air readings'); press('nela'); pick('Dredge'); press('hestia'); assert.ok(opts.find(o => o.t.includes('fuel fund')).off, 'the purse is finite'); const c0 = G.credits; press('vote'); const nine = opts.find(o => o.t.includes('day only')); assert.match(nine.t, /9 of 9/); pick('day only'); assert.equal(st().step, 2); assert.equal(st().motion, 'hours'); assert.ok(st().all); assert.equal(G.credits, c0 + 1750); assert.ok(value('chandra-hestia') > 0); assert.ok(Object.keys(G.flags.econ.lasting).some(k => k.startsWith('sevenbridge-vote')));
  reload();checkMirabel(/fires go out at dusk/);
  press('vote'); assert.equal(opts.length, 1); for (const k of ['clerk', 'berit', 'nela', 'cosimo', 'hestia']) { press(k); assert.ok(line.length > 40); }
  for (const m of ['close', 'keep']) { let s = S.cleanSeven({ step: 1 }); for (const [k, w] of m === 'close' ? [['hestia', 'a']] : [['cosimo', 'a']]) s = S.promise(s, k, w); const r = S.callVote(s, m); assert.equal(r.motion, m); const f = {}; applySevenTerms(f, r); applySevenTerms(f, r); assert.equal(Object.keys(f.econ.lasting).length, 2); } ok('The Borrowed Chair: bargaining, a finite purse, all three motions');
}
{
  go('letters'); tick(); assert.ok(!handles.some(h => h.zone === 'chandra' && h.label.includes('satchel')));
  press('anselm'); const staleAccept=opts.find(o=>o.t.includes('Take the four')).f, acceptedAt=saves;
  pick('Take the four');assert.equal(st().post,true);assert.equal(saves,acceptedAt+1);assert.equal(value('chandra-anselm',slots.read(1).flags),6);
  staleAccept();assert.equal(saves,acceptedAt+1);reload();assert.equal(value('chandra-anselm'),6);staleAccept();assert.equal(saves,acceptedAt+1);
  press('letters', 'letters in your satchel'); assert.match(line, /thumbprint/); const c0 = G.credits, xp0=G.rpg.xp;
  press('mirabel'); pick('Offer an undelivered'); pick('scented'); assert.match(line, /somebody else/); assert.equal(st().letters, 0);assert.equal(G.credits,c0);assert.equal(G.rpg.xp,xp0);checkMirabel(/fires go out at dusk/);assert.ok(opts.some(o=>o.t.includes('Offer an undelivered')));
  for (const [i,[k,t]] of [['mirabel','ring stain'],['berit','rattles'],['cosimo','scented'],['wren','thin one']].entries()) {
    const relationship=value('chandra-'+k),writes=saves,previousNotes=journalSave().log.filter(l=>/Delivered a letter/.test(l.text)).length;
    press(k);const oldOffer=opts.find(o=>o.t.includes('Offer an undelivered')).f;pick('Offer an undelivered');const oldDelivery=opts.find(o=>o.t.includes(t)).f;
    pick(t);assert.equal(saves,writes+1);assert.equal(G.credits,c0+120*(i+1));assert.equal(G.rpg.xp,xp0+45*(i+1));
    const earned=slots.read(1);assert.equal(earned.credits,G.credits);assert.equal(earned.flags.sevenbridge.letters,st().letters);assert.equal(earned.rpgx.rpg.xp,G.rpg.xp);
    assert.equal(value('chandra-'+k,earned.flags),Math.min(100,relationship+12));assert.equal(earned.rpgx.journal.log.filter(l=>/Delivered a letter/.test(l.text)).length,previousNotes+1);
    const stable=JSON.stringify(snapshot());oldOffer();oldDelivery();assert.equal(JSON.stringify(snapshot()),stable);assert.equal(saves,writes+1);
    reload();assert.equal(value('chandra-'+k),Math.min(100,relationship+12));assert.equal(G.rpg.xp,xp0+45*(i+1));
    oldOffer();oldDelivery();assert.equal(saves,writes+1);press(k);assert.ok(!opts.some(o=>o.t.includes('Offer an undelivered')));
    if(k==='mirabel')checkMirabel(/fires go out at dusk/,true);
  }
  assert.equal(st().letters, 15); assert.equal(G.credits, c0 + 480); press('anselm'); assert.equal(G.credits, c0 + 1000); assert.equal(G.rpg.xp,xp0+330);reload();
  press('anselm'); assert.equal(G.credits, c0 + 1000);assert.equal(G.rpg.xp,xp0+330);ok('Dead Letters: wrong hands refused; acceptance and each actual delivery persist XP, relationship, note and payment in one Format 2 save; no stale or repeated payment');
}
{
  press('wren'); pick('follow it up'); for (const k of ['post1', 'post2', 'post3']) press(k); assert.equal(st().wood.step, 2); press('post3'); const c0 = G.credits; press('glasstree'); pick('Just out for a walk'); assert.equal(st().wood.choice, 'keep'); assert.equal(G.credits, c0 + 260); press('glasstree'); assert.equal(opts.length, 1); press('wren'); assert.match(line, /seasonal/); assert.ok(unlocked('sevenbridge-goodnight')); assert.equal(S.woodAct({ wood: { step: 2, posts: 7 } }, 'choose', 'tell').wood.choice, 'tell'); ok('Three Times at Dusk: posts, the tree and both answers');
}
{
  const cross = (i, dir) => { const b = S.BRIDGES[i]; for (let t = -S.REACH - 2; t <= S.REACH + 2; t += 1.5) { const a = t * dir, [x, z] = W(b.at[0] + (b.ns ? 0 : a), b.at[1] + (b.ns ? a : 0)); pos.set(x, D.height(x, z), z); tick(.1); } }, id = k => S.BRIDGES.findIndex(b => b.id === k);
  press('plaque'); pick('Begin the walk'); cross(id('lantern'), 1); assert.match(planet.campaign.objective().text, /1 of 7/); cross(id('lantern'), -1); assert.match(banners.at(-1), /twice/);
  press('plaque'); pick('Begin the walk'); const c0 = G.credits; for (const [k, d] of [['lantern', 1], ['copper', -1], ['overture', 1], ['quarrel', -1], ['cooper', 1], ['letter', -1], ['last', 1]]) cross(id(k), d); assert.ok(st().walk.done && st().walk.best > 0); assert.equal(G.credits, c0 + 260 + 300); assert.ok(S.walkPay(140, 0).credits > S.walkPay(140, 2).credits);
  // Length of that route at a sprint: gold is quick but honest.
  ok('The Seven Bridge Walk: a repeat breaks it, the full walk pays');
}
{
  for (let d = 0; d < 6; d++) { const q = S.sceneFor(d); assert.ok(q.lines.length === 3 && q.lines[q.right]); } assert.equal(new Set([0, 1, 2, 3, 4, 5].map(d => S.sceneFor(d).play)).size, 6); const c0 = G.credits, q = S.sceneFor(dayKey()); press('prompter'); pick(q.lines[q.right]); assert.equal(G.credits, c0 + 180); press('prompter'); assert.equal(opts.length, 1);
  const ids=['sevenbridge-first-white','sevenbridge-high-water','sevenbridge-star-trap','sevenbridge-drowned-crane'];
  const titles=['The First White','The High Water Mark','The Star Trap','The Drowned Crane'];
  const credits=G.credits, xp=G.rpg.xp, candy=itemCount('glass_candy');
  for(const [i,k] of S.FINDS.entries()){
    const previousSaves=saves;
    press(k);assert.equal(st().finds,(1<<(i+1))-1);assert.equal(saves,previousSaves+1,'one atomic discovery save');
    assert.equal(G.credits,credits+(i===3?340:0));assert.equal(G.rpg.xp,xp+XP.discovery*(i+1)+(i===3?80:0));
    const saved=slots.read(1);assert.equal(saved.flags.sevenbridge.finds,st().finds);assert.equal(saved.credits,G.credits);assert.equal(saved.rpgx.rpg.xp,G.rpg.xp);
    assert.ok(saved.rpgx.journal.log.some(l=>l.text==='Discovered '+titles[i]));
    ids.forEach((id,n)=>assert.equal(saved.rpgx.journal.codex.includes(id),n<=i,'unobserved entries stay locked'));
    reload();assert.equal(G.credits,credits+(i===3?340:0));assert.equal(G.rpg.xp,saved.rpgx.rpg.xp);assert.equal(itemCount('glass_candy'),candy+(i===3?3:0));
    const stable=JSON.stringify(snapshot()),n=saves;press(k);assert.equal(saves,n);assert.equal(JSON.stringify(snapshot()),stable,'repeat visit adds no note, XP or reward');
    if(i===0){
      // Reproduce a legacy orphan from the old ordering: the real earned bit
      // was saved, but its journal entry and observation XP were not.
      const legacy=slots.read(1);legacy.rpgx.journal.codex=legacy.rpgx.journal.codex.filter(id=>id!==ids[0]);legacy.rpgx.journal.log=legacy.rpgx.journal.log.filter(l=>l.text!=='Discovered '+titles[0]);
      legacy.rpgx.rpg.xp-=XP.discovery;assert.ok(slots.write(1,legacy));reload();assert.ok(!unlocked(ids[0]));
      const beforeRepair=G.rpg.xp, logBefore=JSON.stringify(journalSave().log), funds=G.credits, repairs=saves;
      press(k);assert.ok(unlocked(ids[0]));assert.equal(G.rpg.xp,beforeRepair);assert.equal(G.credits,funds);assert.equal(JSON.stringify(journalSave().log),logBefore);assert.equal(saves,repairs+1);
      assert.ok(slots.read(1).rpgx.journal.codex.includes(ids[0]));assert.equal(slots.read(1).flags.sevenbridge.finds,1);
      reload();ids.slice(1).forEach(id=>assert.ok(!unlocked(id)));
      press(k);assert.equal(saves,repairs+1);
      // Resume the original freshly-earned scenario for the other three.
      assert.ok(slots.write(1,saved));reload();
    }
  }
  assert.equal(st().finds,15);assert.equal(G.credits,credits+340);assert.equal(itemCount('glass_candy'),candy+3);
  ok('Four field discoveries save note/Codex/XP, final payout once, true reload and legacy rescue without retrogrant');
 for (const [k, id] of [['jun', 'chandra-lantern-stalls'], ['tilework', 'chandra-osk-tiles'], ['ferrywoman', 'chandra-quist-boats']]) { press(k); assert.equal(shop, id); assert.ok(merchant(id)); } press('mirabel'); pick('Browse the menu'); assert.equal(shop, 'chandra-mirabel-tea'); press('notice'); press('flat'); assert.match(opts.map(o => o.t).join(), /2,?100/);
  G.credits = 5000; press('tram'); pick('Lakecrest'); assert.ok(Math.hypot(pos.x - 336, pos.z + 166) < 1); tick(); const h = handles.find(h => h.label.includes('tram to Sevenbridge') && h.pos.distanceTo(pos) < 3); h.f(); pick('Ride to Sevenbridge'); assert.ok(Math.hypot(pos.x - S.spotXZ('tram')[0], pos.z - S.spotXZ('tram')[1]) < 1); assert.equal(G.credits, 5000 - 24); ok('playhouse, discoveries, four merchants, a home and the tram');
}
// ---- saves: hostile values cannot break it, ordinary ones survive
{
  const s = structuredClone(G.flags.sevenbridge); assert.deepEqual(S.cleanSeven(JSON.parse(JSON.stringify(s))), s); for (const bad of [null, 7, [], 'x', { step: 9, motion: '__proto__' }, { step: 2 }, { promises: { berit: 'z' }, letters: 99, wood: { step: 3 }, walk: { best: Infinity } }]) { const c = S.cleanSeven(bad); assert.ok(c.step <= 1 && c.letters <= 15 && c.wood.step <= 2 && c.walk.best === 0); } ok('saves');
}
// ---- whatever was promised comes due, once, three ways
{
  const kept = G.flags, met = (promises, motion) => S.callVote({ step: 1, promises }, motion), C0 = 2000;
  // Which promise runs short follows from the promises themselves.
  assert.equal(S.dueWho(met({ berit: 'a', cosimo: 'b' }, 'keep')), 'berit'); assert.equal(S.dueWho(met({ cosimo: 'a' }, 'keep')), 'cosimo'); assert.equal(S.dueWho({ step: 1, promises: { berit: 'a' } }), null);
  assert.equal(S.cleanSeven({ ...met({ cosimo: 'a' }, 'keep'), due: { who: 'berit', how: 'paid' } }).due, null, 'a due record for somebody never promised is dropped');
  assert.equal(S.settleDue(met({ cosimo: 'a' }, 'keep'), 'sold'), null);
  for (const [how, promises, motion, who, choice, cost, sign] of [
    ['paid', { berit: 'a', cosimo: 'b' }, 'keep', 'berit', 'Pay the difference', S.DUE_COST, 1],
    ['renegotiated', { nela: 'b', hestia: 'b' }, 'hours', 'hestia', 'smaller promise', 0, 1],
    ['dropped', { cosimo: 'a' }, 'keep', 'cosimo', 'set it aside', 0, -1],
  ]) {
    G.flags = { sevenbridge: met(promises, motion) }; G.credits = 100; rpgLoad(); journalLoad();
    press('clerk'); pick('how the promises are going'); press(who);
    assert.equal(opts.find(o => o.t.startsWith('Pay the difference')).off, true, 'cannot pay what you do not have');
    assert.equal(planet.campaign.objective().title, 'A Promise Comes Due');
    G.credits = C0; press(who); const again = opts.find(o => o.t.includes(choice)).f, before = value('chandra-' + who), candy = itemCount('glass_candy');
    pick(choice); assert.equal(st().due.who, who); assert.equal(st().due.how, how); assert.equal(G.credits, C0 - cost); assert.equal(Math.sign(value('chandra-' + who) - before), sign);
    assert.equal(itemCount('glass_candy'), candy + (how === 'paid' ? 2 : 0));
    again(); assert.equal(G.credits, C0 - cost, 'a held choice cannot be taken twice'); assert.equal(itemCount('glass_candy'), candy + (how === 'paid' ? 2 : 0));
    reload(); assert.equal(st().due.how, how); press(who); assert.ok(!opts.some(o => o.t.startsWith('Pay the difference'))); press('clerk'); assert.ok(!opts.some(o => o.t.includes('how the promises')));
  }
  G.flags = kept; ok('a promise comes due: paid, renegotiated or set aside, once, and kept in the save');
}
// ---- release
pos.set(0, 0, 40); tick(); tick(); assert.equal(root.children.length, 2, 'released behind the visitor'); assert.equal(place('chandra-sevenbridge').people.length, 0); planet.unload(); assert.equal(zoneRoot('chandra').children.filter(c => c.name === 'Sevenbridge').length, 0); assert.equal(handles.length, 0); ok('released and unloaded');
// ---- Kite Harbour
{
  const o = orbitFor('chandra-orbit'); G.zone = 'chandra-orbit'; o.init({ linkNodes }); o.load(); docked = K.KITE.id; const pl = place(K.KITE.id); assert.ok(pl.people.length > 5);
  const seen = new Set(), s = pl.spots.spawn, q = [[s.x, s.y, s.z]], key = (x, z) => Math.round(x) + ',' + Math.round(z); for (let i = 0; i < q.length && i < 40000; i++) { const [x, y, z] = q[i]; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Z = z + b; if (seen.has(key(X, Z))) continue; const Y = groundAt(X, y + 1, Z); if (Math.abs(Y - y) > 1 || solid(X, Y + 1, Z, .36, .75).length) continue; seen.add(key(X, Z)); q.push([X, Y, Z]); } } for (const [k, p] of Object.entries(K.KITE_SPOT)) assert.ok(seen.has(key(p.x, p.z)), 'walkable from the hangar: ' + k);
  for (const c of K.COURSES) for (const p of c.gates) assert.equal(solid(p.x, p.y, p.z, 40, 40).length, 0, 'clear gate');
  const at = k => { pos.copy(K.KITE_SPOT[k]); const h = handles.filter(h => h.zone === 'chandra-orbit' && h.pos.distanceTo(pos) < h.r).sort((a, b) => a.pos.distanceTo(pos) - b.pos.distanceTo(pos))[0]; h.f(); }, race = secs => { let ring; const set = G.api.ringSet; G.api.ringSet = pts => (ring = set(pts)); at('master'); pick('Race ' + K.COURSES[Math.min(2, K.cleanKite(G.flags.chandraKite).won)].rival); G.api.ringSet = set; o.update(.1); ring.next = 1; for (let t = 0; t < secs; t += .5) o.update(.5); ring.done = true; o.update(0); };
  at('store'); assert.equal(shop, 'kite-harbour-loft'); at('board'); G.credits = 0; race(200); assert.equal(K.cleanKite(G.flags.chandraKite).won, 0); assert.ok(G.credits < 100, 'losing pays little: ' + G.credits); for (const [i, c] of K.COURSES.entries()) { const b = G.credits; race(c.time - 5); assert.equal(K.cleanKite(G.flags.chandraKite).won, i + 1); assert.equal(G.credits - b, c.pay); } assert.ok(unlocked('kite-harbour')); assert.equal(K.cleanKite({ won: 9, best: 'x' }).won, 0);
  o.unload(); assert.equal(handles.length, 0); ok('Kite Harbour: loft, survey desk, and three races against a kite that sails the course');
}
console.log('PASS  Sevenbridge');
