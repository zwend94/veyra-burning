// Corrowmere: the isle can be reached, walked, driven, landed on and played to the end.
// node tests/corrowmere.mjs
import assert from 'node:assert/strict';
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s,c,next){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:next(s,c);}`));
const noop = () => {}, ctx = new Proxy({}, { get: (t, k) => k in t ? t[k] : k === 'measureText' ? () => ({ width: 10 }) : k === 'createLinearGradient' || k === 'createRadialGradient' ? () => ({ addColorStop: noop }) : k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : noop, set: (t, k, v) => (t[k] = v, true) });
globalThis.document = { createElement: () => ({ getContext: () => ctx, style: {} }) }; globalThis.matchMedia = () => ({ matches: false }); globalThis.addEventListener = noop;
const { G, V3, THREE } = await import('../js/core.js'), { surfaceFor } = await import('../js/universe.js'); await import('../js/habes.js');
const D = await import('../js/corrowmere-data.js'), H = await import('../js/habes-data.js'), { ui } = await import('../js/ui.js'), { groundAt, solid, moveBody, zoneRoot } = await import('../js/world.js');
const { mazePlan, MAZE } = await import('../js/corrowmere-scene.js'), { applyIsleTerms, treatmentPrice } = await import('../js/corrowmere.js'), { rpgLoad, rpgSave, addItem, itemCount, XP } = await import('../js/rpg.js'), { journalLoad, journalSave, unlocked } = await import('../js/journal.js'), { value } = await import('../js/relations.js'), { buyPrice } = await import('../js/economy.js'), { merchant } = await import('../js/merchants.js'), { dayKey } = await import('../js/contracts.js');
const ok = m => console.log('ok    ' + m), W = (u, v) => D.W(u, v), planet = surfaceFor('habes'), handles = [];

// ---- shape of the land
{
  let dry = 0; for (let x = 700; x < 2150; x += 6) for (let z = 200; z < 1300; z += 6) if (D.isleDry(x, z) && Math.hypot(x, z) > H.EDGE) dry += 36;
  assert.ok(dry > 900000, 'over 0.9 square kilometres of new dry ground: ' + dry); assert.ok(dry / (Math.PI * H.EDGE ** 2) > .4); ok(`${Math.round(dry / 1000) / 1000} km2 of new land`);
  // Every road is continuous, dry, and never steeper than a runabout can take.
  for (const road of D.ISLE_ROADS) for (let i = 1; i < road.length; i++) { const [a, b] = road[i - 1], [c, d] = road[i], n = Math.ceil(Math.hypot(c - a, d - b)); let last = null; for (let k = 0; k <= n; k++) { const x = a + (c - a) * k / n, z = b + (d - b) * k / n, y = H.height(x, z); assert.ok(D.isleDry(x, z), `dry road ${x},${z}`); if (last != null) assert.ok(Math.abs(y - last) < .5, `smooth road at ${x.toFixed()},${z.toFixed()}: ${(y - last).toFixed(2)}`); last = y; } }
  // Limits: a walker cannot leave dry land, a flyer can cross the strait but not run off to sea.
  for (let i = 0; i < 900; i++) { const a = i * 2.399, r = 400 + i * 2.6, p = V3(Math.cos(a) * r, 0, Math.sin(a) * r); H.fence(p); assert.ok(H.dryGround(p.x, p.z), `walker held at ${p.x},${p.z}`); }
  const p = V3(1100, 200, 800); H.fence(p, true); assert.deepEqual([p.x, p.z], [1100, 800]); const q = V3(6000, 200, -900); H.fence(q, true); assert.ok(Math.hypot(q.x, q.z) < 2700); ok('roads, shore and flight limits');
}
// ---- the maze has exactly one connected space and its heart can be reached
{
  const { n } = MAZE, walls = mazePlan(), blocked = new Set(); for (const [ax, line, a, b] of walls) for (let k = a; k < b; k++) blocked.add(`${ax},${line},${k}`);
  const seen = new Set(['5,0']), q = [[5, 0]]; while (q.length) { const [i, j] = q.pop(); for (const [a, b, key] of [[i + 1, j, `v,${i + 1},${j}`], [i - 1, j, `v,${i},${j}`], [i, j + 1, `u,${j + 1},${i}`], [i, j - 1, `u,${j},${i}`]]) if (a >= 0 && b >= 0 && a < n && b < n && !blocked.has(key) && !seen.has(a + ',' + b)) { seen.add(a + ',' + b); q.push([a, b]); } }
  assert.equal(seen.size, n * n); assert.ok(!blocked.has('u,0,5')); ok('maze solved from its gate');
}
// ---- mounting
let line = '', opts = [], shop = '', saves = 0; const banners = [];
Object.assign(G, { zone: 'habes', mode: 'foot', flags: {}, credits: 5000, player: { alive: true, pos: V3(), hp: 100, maxHp: 100, focus: 60, focusMax: 60 }, places: planet.regions(), handles, vehicles: [], ents: [] }); rpgLoad(); journalLoad();
ui.choose = q => { opts = q.opts; line = [q.text].flat().join('\n'); }; ui.banner = (...a) => banners.push(a.join(' ')); ui.toast = noop;
G.api = { save() { saves++; }, radio: noop, shop(id) { shop = id; }, heal(n) { G.player.hp = Math.min(G.player.maxHp, G.player.hp + n); }, placeAtPoint(x, y, z) { G.player.pos.set(x, y, z); }, interact(d) { const h = { ...d, remove() { handles.splice(handles.indexOf(h), 1); } }; handles.push(h); return h; }, removeEnts: noop };
await (await import('../js/universe.js')).prepareZone('habes');
planet.load(); const home = handles.length, tick = (dt = 1 / 60) => planet.campaign.update(dt), root = zoneRoot('habes').children.find(c => c.name === 'Corrowmere');
tick(); assert.equal(root.children.length, 1, 'from Glassmere only the skyline is mounted'); assert.ok(root.children[0].visible);
// The original Habes seabed is the sole native visible bottom at the former
// overlapping sites: neither distant nor detailed Corrowmere redraws it.
const sharedBottom=zoneRoot('habes').getObjectByName('Habes ground');zoneRoot('habes').updateMatrixWorld(true);
function checkSharedSeabed(name){const local=root.getObjectByName(name);assert.ok(local,name);
 for(const [x,z] of [[1020,200],[2170,1050],[2050,1140]]){
  const ray=new THREE.Raycaster(V3(x,100,z),V3(0,-1,0),0,180);
  assert.ok(ray.intersectObject(sharedBottom).some(h=>Math.abs(h.point.y+34)<.02),'main substrate retained');
  assert.equal(ray.intersectObject(local).filter(h=>h.point.y<=D.SEA-10).length,0,'no second deep ocean floor '+name);
 }
}
checkSharedSeabed('Corrowmere far ground');

G.player.pos.set(480, 0, 335); let steps = 0; const place = id => G.places.find(p => p.id === id); while (!place('lanthorn').people.length && steps++ < 60) tick(); assert.ok(steps > 5 && steps < 60, 'the isle builds over several frames as you approach: ' + steps);
const shown = o => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; }; let draws = 0, tris = 0; root.traverse(o => { if (o.isMesh && shown(o)) { draws++; tris += (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : 1); } });
assert.ok(draws <= 22, 'draws ' + draws); assert.ok(tris < 400000, 'triangles ' + tris); ok(`mounted in ${steps} frames: ${draws} draws, ${Math.round(tris / 1000)}k triangles`);
zoneRoot('habes').updateMatrixWorld(true);checkSharedSeabed('Corrowmere ground');
// ---- every spot can be stood on, and reached on foot from the mole by the player's own mover
{
  const cell = 2, key = (x, z) => Math.round(x / cell) + ',' + Math.round(z / cell), seen = new Map(), start = W(-860, -425), q = [[start[0], H.height(...start), start[1]]]; seen.set(key(start[0], start[1]), q[0][1]);
  const free = (x, y, z) => solid(x, y + 1, z, .36, .75).length === 0;
  for (let i = 0; i < q.length; i++) { const [x, y, z] = q[i]; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a * cell, Z = z + b * cell, k = key(X, Z); if (seen.has(k) || !D.isleDry(X, Z)) continue; const Y = groundAt(X, y + 1.1, Z); if (Y - y > 1.05 || !free(X, Y, Z) || !free((x + X) / 2, Math.max(y, Y), (z + Z) / 2)) continue; seen.set(k, Y); q.push([X, Y, Z]); } }
  const near = ([x, z]) => { for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (seen.has(key(x + a * cell / 1.5, z + b * cell / 1.5))) return true; return false; };
  for (const [k, p] of Object.entries(D.SPOTS)) { const [x, z] = W(...p), y = D.isleHeight(x, z); assert.ok(near([x, z]), 'walkable from the mole: ' + k); assert.equal(solid(x, y + 1, z, .36, .75).length, 0, 'clear: ' + k); }
  for (const l of D.LAMPS) assert.ok(near(W(l.at[0] + 2.4, l.at[1])) || near(W(l.at[0] - 2.4, l.at[1])), 'lamp ' + l.id);
  for (const p of G.places.filter(p => D.ISLE_PLACES.some(q => q.id === p.id))) { const s = p.spots.spawn, a = p.pads[0]; assert.ok(near([s.x, s.z]), p.id + ' spawn'); assert.equal(solid(a.x, a.y + 3, a.z, 6.5, 2.4).length, 0, p.id + ' pad'); assert.ok(planet.landable(a.x, a.z)); const hs = [[0, 0], [2, 2], [-2, 2], [2, -2], [-2, -2]].map(([i, j]) => groundAt(a.x + i, a.y + 1, a.z + j)); assert.ok(Math.max(...hs) - Math.min(...hs) < .7, p.id + ' level pad'); }
  ok(`${q.length * cell * cell} m2 walked, every spot, lamp and pad reached`);
}
// ---- the terrace walls stop a walker, the ramps and stairs do not
{
  const walk = (u, v, du, dv, t) => { const [x, z] = W(u, v), b = { p: V3(x, D.isleHeight(x, z) + 1, z), v: V3(), r: .36, hh: .9 }; return b; };
  const levels = [[-450, -30, -19], [-431, -30, -12.5], [-385, -30, -6], [-320, -30, 1]]; for (const [u, v, y] of levels) assert.equal(D.isleHeight(...W(u, v)), y); assert.ok(solid(...((p) => [p[0], -17, p[1]])(W(-438, -34)), .4, .8).length, 'retaining wall'); walk(0, 0);
  for (const c of [-94, 15, 118]) for (let u = -478; u < -330; u += 1) assert.equal(solid(W(u, c)[0], D.isleHeight(...W(u, c)) + 1.15, W(u, c)[1], .4, .75).length, 0, `way up at ${u},${c}`); ok('terraces and the three ways up');
}
// ---- a runabout drives from Tessivar's road over the mole and up to the lamp
{
  const { makeGround, driveGround } = await import('../js/ground.js'), { removeVehicle } = await import('../js/player.js');
  const ang = (x, z) => Math.atan2(-x, -z), drive = (route, name) => { const [a, b] = route, v = makeGround('rover', 'habes', V3(a[0], H.height(...a) + .74, a[1]), ang(b[0] - a[0], b[1] - a[1])); v.parked = false; const head = V3(); let i = 1, n = 0;
    while (i < route.length && n++ < 12000) { const [x, z] = route[i], dx = x - v.pos.x, dz = z - v.pos.z, d = Math.hypot(dx, dz); if (d < 5) { i++; continue; } head.set(0, 0, -1).applyQuaternion(v.q); const e = ang(dx, dz) - ang(head.x, head.z), err = Math.atan2(Math.sin(e), Math.cos(e)); driveGround(v, 1 / 30, { steer: Math.max(-1, Math.min(1, -1.8 * err)), throttle: d < 14 ? .16 : .36 }); }
    assert.equal(i, route.length, `${name}: stopped before leg ${i} at ${v.pos.toArray().map(q => q.toFixed(1))}`); removeVehicle(v); };
  drive([[430, 345], [540, 345], [560, 330], W(-700, -349.5), W(-490, -250), W(-446, -182), W(-431, -110), W(-431, -94), W(-388, -94), W(-340, -94), W(-315.5, -88), W(-315.5, -40), W(-311, -20), W(-311, 48), W(-290, 54), W(-262, 54), W(-240, 57)], 'mole and town');
  drive([W(-262, 54), ...D.ISLE_ROADS[3]], 'Lampfell road'); drive([W(-262, 54), ...D.ISLE_ROADS[2]], 'south road');
  ok('runabout drives the mole, the town, Lampfell and the south road');
}
// ---- story
const at = k => { const [x, z] = D.spotXZ(k); G.player.pos.set(x, D.isleHeight(x, z), z); tick(); }, use = (k, label) => { at(k); line = ''; opts = []; const h = handles.find(h => h.zone === 'habes' && h.pos.distanceTo(G.player.pos) < 1 && (!label || h.label.includes(label))); assert.ok(h, 'prompt at ' + k); h.f(); return h; }, pick = t => { const o = opts.find(o => o.t.includes(t)); assert.ok(o, `option "${t}" in ${opts.map(o => o.t)}`); assert.ok(!o.off, t + ' available'); o.f?.(); }, S = () => G.flags.corrowmere;
function lampStory(choice, words) {
  use('ansa'); pick('Offer'); assert.equal(S().step, 1); assert.match(planet.campaign.objective().text, /levy roll/); use('dead'); assert.equal(opts.length, 1, 'the dead lamp says nothing before its time');
  use('roll'); pick('Copy'); use('glass'); pick('harbour'); assert.equal(S().step, 2, 'a lit lamp is not the answer'); pick('again'); pick('East'); assert.equal(S().step, 3);
  use('dead'); pick('Copy the seal'); use('study'); pick('Copy'); use('imre'); pick('Take the account'); use('ansa'); pick(words); assert.equal(S().step, 7); assert.equal(S().choice, choice);
  const before = G.credits; use('dead'); pick('Light'); assert.equal(S().step, 8); assert.equal(G.credits, before + 1450); assert.ok(unlocked('dark-lamp')); use('dead'); assert.equal(G.credits, before + 1450, 'paid once');
}
const lumen = buyPrice(G.flags, 'habes-lanthorn-chandlery', 'lumen'); lampStory('audit', 'Publish'); assert.ok(buyPrice(G.flags, 'habes-lanthorn-chandlery', 'lumen') < lumen, 'lasting price'); assert.ok(value('habes-imre') < 0 && value('habes-perrin') > 0);
G.player.hp = 20; use('imre'); pick('40 cr'); assert.equal(G.player.hp, 100); assert.equal(treatmentPrice({ step: 8, choice: 'trust' }), 0); ok('The Dark Lamp, published: lamp lit, cheaper lumen, beds charged');
const flames = root.getObjectByName('shore lamps'); tick(); assert.ok(flames.instanceMatrix.array[4 * 16] > .5, 'the fifth lamp burns');
// ---- the lamp round
{
  use('warden'); pick('Run the lamp round'); assert.match(planet.campaign.objective().text, /0 of 5/); const before = G.credits; for (const l of D.LAMPS) { G.player.pos.set(...(([x, z]) => [x, D.isleHeight(x, z), z])(W(...l.at))); tick(30); const h = handles.find(h => h.zone === 'habes' && h.label === 'Trim the ' + l.name); assert.ok(h, l.name); h.f(); tick(); }
  assert.equal(planet.campaign.objective()?.title === 'The lamp round', false); assert.ok(G.credits > before + 200, 'gold pay ' + (G.credits - before)); assert.equal(S().round.n, 1); assert.ok(S().round.best > 140 && S().round.best < 160); use('warden'); pick('Run'); use('warden'); pick('Give up'); ok('lamp round paid, timed and abandoned');
}
// ---- the day's work, the skiff, the lamp calls, the finds, the ferry, the shops
{
  const day = D.blendDay(dayKey()); let c = G.credits; use('blend'); opts[day.right].f(); assert.equal(G.credits, c + 170); use('blend'); assert.equal(opts.length, 1, 'one order a day');
  for (let d = 0; d < 400; d++) { const q = D.blendDay(d); assert.equal(new Set(q.casks.map(String)).size, 3); assert.ok(q.right >= 0); }
  use('tully'); pick('Ask what'); use('wreck'); pick('Take the nameplate'); use('tully'); assert.equal(opts.length, 1, 'needs resin'); addItem('dock_resin', 2); use('tully'); pick('ferry run'); assert.equal(S().skiff.choice, 'ferry'); assert.equal(itemCount('dock_resin'), 0);
  c = G.credits; use('ferry'); pick('free'); assert.equal(G.credits, c); assert.ok(Math.hypot(G.player.pos.x, G.player.pos.z) < H.EDGE, 'ashore at Tessivar'); assert.equal(solid(G.player.pos.x, G.player.pos.y + 1, G.player.pos.z, .4, .8).length, 0); tick(); const back = handles.find(h => h.label === 'Take the ferry to Corrowmere'); assert.ok(back.pos.distanceTo(G.player.pos) < 3); back.f(); pick('free'); assert.ok(Math.hypot(G.player.pos.x - D.C[0], G.player.pos.z - D.C[1]) < 700); ok('blend, skiff and ferry');
  for (let k = 0; k < D.LESSONS; k++) { use('ines'); pick('Learn call'); const chain = line.split('\n').slice(1, -1).map(s => D.CALLS.indexOf(s.replace(/^\d+\. |\.$/g, ''))); assert.equal(chain.length, 3 + k); pick('Repeat'); if (!k) { opts[(chain[0] + 1) % 4].f(); assert.equal(S().lesson, 0, 'a wrong call teaches nothing'); pick('Try a new'); chain.splice(0, 9, ...line.split('\n').slice(1, -1).map(s => D.CALLS.indexOf(s.replace(/^\d+\. |\.$/g, '')))); pick('Repeat'); } for (const n of chain) opts[n].f(); assert.equal(S().lesson, k + 1); }
  c = G.credits;
  // Capture the same synchronous Format-2 disk checkpoint as production at
  // the actual native discovery callback, not a later synthetic save.
  const {createSaves,stow,unstow}=await import('../js/saves.js'),{CAP,def}=await import('../js/inventory.js');
  const storage=new Map(),disk=createSaves({ls:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},ships:{kestrel:1}});
  const snap=()=>stow({v:2,story:4,last:'lanthorn',lastZone:'habes',credits:G.credits,flags:G.flags,rpgx:{rpg:rpgSave(),journal:journalSave()}});
  const restore=raw=>{const saved=unstow(JSON.parse(JSON.stringify(raw)),CAP,e=>def(e?.id)?.kind!=='quest');G.flags=saved.flags;G.credits=saved.credits;rpgLoad(saved.rpgx.rpg);journalLoad(saved.rpgx.journal);};
  const oldSave=G.api.save;G.api.save=()=>{oldSave();assert.ok(disk.write(1,snap()));};
  const bit=k=>1<<D.FINDS.indexOf(k),codex={maze:'ashvale-maze-heart',struckline:'struck-names',etched:'wardens-tally'};
  const assertFind=(saved,k,xp)=>{assert.ok(saved.flags.corrowmere.finds&bit(k),k+' bit is saved');assert.ok(saved.rpgx.journal.codex.includes(codex[k]),k+' Codex and flag are saved together');assert.equal(saved.rpgx.rpg.xp,xp,k+' XP is saved with discovery');};
  let xp=G.rpg.xp,saveCount=saves;use('maze');let saved=disk.read(1);assertFind(saved,'maze',xp+XP.discovery);assert.equal(saves,saveCount+1,'one complete discovery write');
  assert.ok(saved.rpgx.journal.log.some(l=>l.text.includes('Lost Child')), 'the discovery note is persisted');
  restore(saved);saveCount=saves;use('maze');assert.equal(saves,saveCount,'reloading/revisiting a complete discovery is read only');assert.equal(G.rpg.xp,xp+XP.discovery);
  // The old put()-before-unlock checkpoint can contain a true observation
  // bit but no Codex/note/XP. Restore one such authentic Format-2 shape.
  const orphan=snap();orphan.flags.corrowmere={...orphan.flags.corrowmere,finds:S().finds|bit('struckline')};assert.ok(disk.write(1,orphan));restore(disk.read(1));assert.ok(!unlocked(codex.struckline));
  xp=G.rpg.xp;saveCount=saves;use('struckline');saved=disk.read(1);assertFind(saved,'struckline',xp+XP.discovery);assert.equal(saves,saveCount+1);use('struckline');assert.equal(saves,saveCount+1,'legacy repair cannot replay');assert.equal(G.rpg.xp,xp+XP.discovery);
  use('grotto');assert.equal(S().finds,31^bit('etched'));const four=disk.read(1),salts=itemCount('quiet_salts');xp=G.rpg.xp;saveCount=saves;use('etched');saved=disk.read(1);
  assertFind(saved,'etched',xp+XP.discovery+90);assert.equal(saved.flags.corrowmere.finds,31);assert.equal(saved.credits,c+380);assert.equal(saved.flags.granted['habes-corrowmere-finds'],1);assert.equal(saves,saveCount+1,'final Codex, XP, one-time bonus, and flag share a single checkpoint');assert.equal(itemCount('quiet_salts'),salts+2);
  // Separate recovery scenario: the fifth bit persisted but the bonus and
  // final Codex did not. Repair both once, then verify a second visit pays none.
  const lastOrphan=JSON.parse(JSON.stringify(four));lastOrphan.flags.corrowmere.finds=31;assert.ok(disk.write(1,lastOrphan));restore(disk.read(1));assert.ok(!unlocked(codex.etched));assert.ok(!G.flags.granted['habes-corrowmere-finds']);
  saveCount=saves;use('etched');saved=disk.read(1);assertFind(saved,'etched',xp+XP.discovery+90);assert.equal(saved.credits,c+380);assert.equal(saved.flags.granted['habes-corrowmere-finds'],1);assert.equal(saves,saveCount+1);use('etched');assert.equal(saves,saveCount+1);assert.equal(G.credits,c+380);assert.equal(itemCount('quiet_salts'),salts+2,'legacy final recovery cannot duplicate the bonus items');
  G.api.save=oldSave;ok('Corrowmere partial/final discoveries, legacy orphan recovery, exact disk checkpoint and once-only reward');
  for (const k of D.FINDS) use(k); assert.equal(S().finds, 31); assert.equal(G.credits, c + 380); use('maze'); assert.equal(G.credits, c + 380); use('bell'); assert.ok(unlocked('corrowmere')); ok('lamp calls and five finds');
  for (const [k, id] of [['chandlery', 'habes-lanthorn-chandlery'], ['cellar', 'habes-sallow-cellar']]) { use(k); assert.equal(shop, id); assert.ok(merchant(id).stock.length > 3); } use('inn'); pick('Browse'); assert.equal(shop, 'habes-roll-and-kettle'); G.player.hp = 40; use('baths'); pick('Soak'); assert.equal(G.player.hp, 100); for (const k of ['perrin', 'cathal', 'linnet', 'vesna', 'board', 'study', 'glass', 'roll', 'infirmary'].slice(0, 8)) use(k); ok('shops, baths and everyone else');
}
// ---- leaving releases everything; saves are cleaned; the other endings hold
G.player.pos.set(0, 0, 90); tick(); assert.equal(root.children.length, 1, 'detail released from Glassmere'); assert.equal(place('lanthorn').people.length, 0);
assert.deepEqual(D.cleanIsle({ step: 99, choice: 'x', finds: -3, round: 7, blend: { day: 'a' }, lesson: 40, skiff: { step: 3 } }), { step: 0, choice: null, finds: 0, round: { day: 0, n: 0, best: 0 }, blend: { day: 0, good: 0 }, lesson: 0, skiff: { step: 2, choice: null } }); assert.equal(D.cleanIsle({ step: 8 }).step, 6); assert.deepEqual(D.cleanIsle(JSON.parse(JSON.stringify(S()))), S(), 'save round trip');
const kept = S(); planet.unload(); assert.equal(handles.length, 0, 'no prompt left behind'); assert.ok(!zoneRoot('habes').children.some(c => c.name === 'Corrowmere'));
for (const [id, words] of [['trust', 'Split'], ['quiet', 'leave the book shut']]) { G.flags = {}; planet.load(); at('ansa'); lampStory(id, words); planet.unload(); } G.flags = { corrowmere: kept }; planet.load(); at('ansa'); assert.equal(S().step, 8); assert.ok(saves > 10); planet.unload(); applyIsleTerms({}, D.cleanIsle(null)); ok('released, reloaded, all three endings');
console.log('PASS Corrowmere ' + home + ' prompts on Habes');
