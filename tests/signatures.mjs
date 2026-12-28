// Build signatures without a browser: each technique's rules, the named pieces, how they are granted, and that
// ordinary rolls are exactly what they were. node tests/signatures.mjs
import assert from 'node:assert/strict';
import { register } from 'node:module';
import { createHash } from 'node:crypto';
// the fight's scenery is stubbed for signatures.js only; the rules under test are the real ones
const stubs = {
  './combat.js': `export const hostile=(e)=>!e.friend;export const breakGuard=e=>{e.guard=0;e.broke=(e.broke||0)+1}`,
  './world.js': `export const lineClear=()=>true`, './fx.js': `export const flash=()=>{},sparks=()=>{}`,
  './audio.js': `export const audio={sfx(){}}`, './ui.js': `export const ui={toast:t=>globalThis.toasts.push(t)}`,
};
register('data:text/javascript,' + encodeURIComponent(`const stubs=${JSON.stringify(stubs)};
export async function resolve(s,c,n){if(c.parentURL?.endsWith('/js/signatures.js')&&stubs[s])return{url:'data:text/javascript,'+encodeURIComponent(stubs[s]),shortCircuit:true};
return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:n(s,c)}`));
globalThis.toasts = [];
const { G } = await import('../js/core.js'), R = await import('../js/rpg.js'), S = await import('../js/signatures.js'), E = await import('../js/combat-events.js');

// ---- ordinary rolls, against the values taken before the named pieces were added
const rolls = []; for (let s = 0; s < 300; s++) for (const k of ['blade', 'grip', 'gun', 'coat', 'ship']) rolls.push(R.rollItem(k, s, s % 4));
assert.equal(createHash('sha256').update(JSON.stringify(rolls)).digest('hex'), '2a2e49ba1b52f8046b092e12efede401b7f1e38a01951a32fe2bdbb5b89fffc4');

const V = (x = 0, y = 0, z = 0) => ({ x, y, z, distanceTo(o) { return Math.hypot(x - o.x, y - o.y, z - o.z); } });
let P;
const foe = (x, z = 0, o = {}) => { const e = { kind: 'troop', alive: true, alert: true, pos: V(x, 0, z), hull: 1000, hits: [], hit(d) { this.hits.push(d); this.hull -= d; }, ...o }; G.ents.push(e); return e; };
const step = (s = .1) => { for (let i = 0; i < Math.round(s * 60); i++) S.updateSignatures(1 / 60); };
function fresh(trees = {}, flags = {}) {
  R.rpgLoad(undefined); G.flags = { blade: 1, hush: 1, ...flags }; G.ents = []; G.zone = 'city'; G.mode = 'foot'; G.safe = G.prologueActive = false; G.time = 0;
  P = G.player = { alive: true, hp: 100, maxHp: 100, ward: 0, wardMax: 0, focus: 0, weapon: 0, energy: 0, hot: false, camYaw: Math.PI, pos: V() }; // camYaw PI looks along +z
  // spend points straight into a tree, one node at a time
  for (const [t, n] of Object.entries(trees)) { let left = n; for (const node of R.TREES[t]) { const k = Math.min(left, node.max); if (k) R.rpgState().skills[node.id] = k; left -= k; } assert.equal(R.treePoints(t), n); }
  S.resetSignatures(); step(); globalThis.toasts.length = 0;
}
const wear = id => { const it = R.give(id); assert.ok(it && R.equip(it.uid), id + ' equips'); };
const cut = (e, kind = 0, o = {}) => { E.emit('bladeHit', { e, kind, dmg: 1, ...o }); step(.3); };
const shot = (e, weapon = 0) => { E.emit('gunHit', { e, weapon, dmg: 1 }); step(.2); };

// ---- below six points nothing happens
fresh({ blade: 5, gunhand: 3, hush: 3 });
assert.deepEqual(R.techniques(), []);
{ const e = foe(0, 3); P.energy = .9;
  for (let i = 0; i < 8; i++) cut(e); cut(e, 'heavy'); assert.equal(e.hits.length, 0); assert.equal(E.damageFactor('blade', e), 1); assert.equal(E.damageFactor('gun', e), 1);
  E.emit('cast', { id: 'push' }); cut(e); assert.equal(e.hits.length, 0); E.emit('overheat', { weapon: 0 }); assert.equal(e.stag, undefined); }

// ---- Cadence
fresh({ blade: 6 });
assert.deepEqual(R.techniques().map(t => [t.id, t.tier]), [['cadence', 1]]);
{ const e = foe(0, 2), near = foe(4, 0), far = foe(6, 0), friend = foe(1, 0, { friend: true });
  cut(e); cut(e); const two = E.damageFactor('blade', e); assert.ok(Math.abs(two - 1.08) < 1e-9);
  E.emit('hurt', { dmg: 1 }); assert.ok(Math.abs(E.damageFactor('blade', e) - 1.04) < 1e-9, 'hurt costs a beat');
  step(3.6); assert.equal(E.damageFactor('blade', e), 1, 'beats lapse');
  E.emit('bladeHit', { e, kind: 0 }); E.emit('bladeHit', { e: near, kind: 0 }); step(); assert.ok(Math.abs(E.damageFactor('blade', e) - 1.04) < 1e-9, 'one beat a swing');
  for (let i = 0; i < 6; i++) cut(e); assert.ok(Math.abs(E.damageFactor('blade', e) - 1.2) < 1e-9, 'five at most'); assert.equal(e.hits.length, 0);
  cut(e, 'heavy'); assert.equal(e.hits.length, 1); assert.equal(near.hits.length, 1); assert.equal(far.hits.length, 0); assert.equal(friend.hits.length, 0);
  assert.equal(E.damageFactor('blade', e), 1, 'ring spends the beats'); }
fresh({ blade: 12 });
{ const e = foe(0, 2), far = foe(6, 0); for (let i = 0; i < 5; i++) cut(e); cut(e, 'heavy'); assert.equal(far.hits.length, 1, 'master ring reaches seven metres'); }

// ---- Red Line
fresh({ gunhand: 6 });
{ const e = foe(0, 3), away = foe(0, 9);
  P.energy = 0; assert.equal(E.damageFactor('gun', e), 1); P.energy = .5; assert.ok(Math.abs(E.damageFactor('gun', e) - 1.2) < 1e-9);
  P.weapon = 3; assert.equal(E.damageFactor('gun', e), 1, 'a returned bolt is not the gun'); P.weapon = 0;
  P.energy = 1.02; E.emit('overheat', { weapon: 0 }); step(); assert.equal(e.stag, undefined, 'a miss vents nothing');
  step(1); shot(e); E.emit('overheat', { weapon: 0 }); assert.equal(e.stag, 1.5); assert.equal(away.stag, undefined); assert.equal(P.energy, 1.02, 'specialist keeps the whole lockout'); }
fresh({ gunhand: 12 });
{ const e = foe(0, 3); shot(e); P.energy = 1.02; E.emit('overheat', { weapon: 0 }); assert.ok(Math.abs(P.energy - .66) < 1e-9, 'master halves the way back');
  e.stag = 0; P.energy = 1; step(2); E.emit('overheat', { weapon: 0 }); step(.05); shot(e); assert.equal(e.stag, 1.5, 'the overheating shot itself counts when it lands'); }

// ---- Afterring
fresh({ hush: 6 });
{ const e = foe(0, 8), side = foe(1, 8), behind = foe(0, -9);
  E.emit('cast', { id: 'push' }); step(); assert.equal(e.hits.length, 0);
  cut(behind); assert.equal(behind.hits.length, 0, 'behind and far is not ringing');
  shot(e); assert.equal(e.hits.length, 1); assert.equal(side.hits.length, 1); assert.equal(P.focus, 8);
  shot(e); assert.equal(e.hits.length, 1, 'once only'); step(6.5); cut(side); assert.equal(side.hits.length, 1, 'ringing stops after six seconds'); }

// ---- Exchange
fresh({ blade: 4, gunhand: 4 });
assert.deepEqual(R.techniques().map(t => t.id), ['exchange']);
{ const e = foe(0, 3); cut(e); assert.equal(E.damageFactor('blade', e), 1); assert.ok(Math.abs(E.damageFactor('gun', e) - 1.1) < 1e-9);
  shot(e); cut(e); shot(e); cut(e); assert.ok(Math.abs(E.damageFactor('gun', e) - 1.3) < 1e-9, 'three at most');
  cut(e); assert.equal(E.damageFactor('blade', e), 1); assert.ok(Math.abs(E.damageFactor('gun', e) - 1.1) < 1e-9, 'repeating starts over');
  step(3.1); assert.equal(E.damageFactor('gun', e), 1, 'and it lapses'); }

// ---- the named pieces
assert.equal(R.SIGNATURE_ITEMS.length, 6);
assert.ok(new Set(R.SIGNATURE_ITEMS.map(i => i.slot)).size >= 5);
for (const i of R.SIGNATURE_ITEMS) assert.ok(i.drop === false && i.rarity === 4 && i.signature && Object.keys(i.fx).every(k => R.STATS[k]), i.id);
fresh(); wear('tolling_key'); P.weapon = 3;
{ const e = foe(0, 6); shot(e, 3); assert.equal(e.hits.length, 0); cut(e); assert.equal(e.hits.length, 1); }
fresh(); wear('rebate_grip');
{ const e = foe(0, 2), base = R.stat('heavyCharge', .7); cut(e, 2, { finisher: true }); assert.ok(R.stat('heavyCharge', .7) < base * .3); cut(e, 'heavy'); assert.equal(R.stat('heavyCharge', .7), base);
  cut(e, 2, { finisher: true }); step(5.1); assert.equal(R.stat('heavyCharge', .7), base); }
fresh(); wear('auger_lens');
{ const e = foe(0, 6, { guard: 90 }), o = foe(1, 6, { guard: 90 }); shot(e); shot(e); shot(o); shot(e); shot(e); assert.equal(e.broke, undefined, 'must be in a row'); shot(e); assert.equal(e.broke, 1); }
fresh(); wear('turnstile_coat');
{ const e = foe(1, 0), away = foe(4, 0); E.emit('dash'); step(); assert.equal(e.stag, 1.2); assert.equal(away.stag, undefined); }
fresh(); wear('margin_token');
{ const e = foe(0, 3); E.emit('kill', { e }); assert.equal(P.ward, 0); P.hp = 20; E.emit('kill', { e }); assert.equal(P.ward, 25); step(5.1); assert.equal(P.ward, 0);
  P.ward = P.wardMax = 70; E.emit('kill', { e }); step(5.1); assert.equal(P.ward, 70, 'the Hush shell is left alone'); }
fresh(); wear('tally_visor');
{ const e = foe(0, 6), o = foe(1, 6); step(1); o.alive = false; const n = toasts.length; step(1); assert.ok(e.alive && toasts.length === n); }

// ---- nothing acts in menus, the prologue or death; damaged and missing state reads as fresh
fresh({ blade: 6 });
{ const e = foe(0, 2); G.safe = true; for (let i = 0; i < 6; i++) cut(e); G.safe = false; assert.equal(E.damageFactor('blade', e), 1);
  G.prologueActive = true; cut(e); assert.equal(E.damageFactor('blade', e), 1); G.prologueActive = false; cut(e); P.alive = false; step(); P.alive = true; step(); assert.equal(E.damageFactor('blade', e), 1); }
for (const bad of [undefined, 7, 'x', [], { n: -3, seen: 4 }, { n: 'a' }]) { G.flags.signatures = bad; const o = R.signatureState(); assert.ok(o.n === 0 && typeof o.seen === 'object'); }
fresh({ blade: 6 }, { signatures: { n: 3, seen: { cadence: 1 } } });
{ const e = foe(0, 2); for (let i = 0; i < 5; i++) cut(e); assert.equal(toasts.length, 0, 'told once'); delete G.flags.signatures; step(4); for (let i = 0; i < 5; i++) cut(e); assert.equal(toasts.length, 1); }

// ---- granting: only the named sources, never a piece already owned, and the game's own stream is untouched
const names = new Set(R.SIGNATURE_ITEMS.map(i => i.name));
const stream = () => { let n = 0; const f = () => { n++; return .999; }; f.count = () => n; return f; };
fresh();
{ let random = stream(); R.lootKill({ type: 'trooper', kind: 'troop' }, random); assert.equal(R.signatureState().n, 0, 'a trooper never');
  const got = []; for (let i = 0; i < 2000; i++) { R.rpgState().inventory = R.rpgState().inventory.filter(x => names.has(x.name)); const r = R.lootKill({ type: 'silencer', kind: 'troop' }, stream()); for (const n of names) if (r.includes(n)) got.push(n); }
  assert.equal(got.length, 6); assert.equal(new Set(got).size, 6);
  const a = stream(), b = stream(); G.flags.signatures = { n: 0 }; R.lootKill({ type: 'officer', kind: 'troop' }, a); G.flags.signatures = { n: 1e6 }; R.lootKill({ type: 'officer', kind: 'troop' }, b); assert.equal(a.count(), b.count()); }
fresh();
{ let n = 0; for (let i = 0; i < 300 && !n; i++) { const r = R.lootJob('el_siege', stream()); n = [...names].filter(x => r.includes(x)).length; } assert.equal(n, 1, 'elite jobs can'); }
fresh(); G.flags.homes = { gear: R.SIGNATURE_ITEMS.map(i => ({ id: i.id })) };
for (let i = 0; i < 200; i++) R.lootKill({ type: 'silencer', kind: 'troop' }, stream());
assert.ok(!R.rpgState().inventory.some(x => names.has(x.name)), 'stored pieces count as owned');
// recipes
fresh(); G.credits = 1e5; G.cargo = { lumen: 20, ore: 20, plating: 20 };
assert.match(R.canCraft('sig_tolling').why, /level/i); R.addXp(R.xpFor(12), 'test');
assert.ok(R.craft('sig_tolling').ok); assert.ok(R.craft('sig_auger').ok); assert.match(R.canCraft('sig_tolling').why, /already/);
const held = R.rpgState().inventory.find(i => i.id === 'auger_lens'); assert.ok(R.sellValue(held) <= 500, 'no crafting to sell');
R.rpgLoad(R.rpgSave()); assert.ok(R.ownsGear('tolling_key'));
console.log('PASS signatures: rules, thresholds, named pieces, granting and unchanged rolls');
