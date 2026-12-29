// "The Muster" and "The Writ": who comes on which history, both outcomes of every check, every ending, damaged state, resume and save. Node only.
import assert from 'node:assert/strict';
import { register } from 'node:module';
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,n){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:n(s,c)}`));
const { G, V3, THREE } = await import('../js/core.js'), R = await import('../js/rpg.js'), Rel = await import('../js/relations.js'), { priceHooks } = await import('../js/commerce.js');
const M = await import('../js/open-muster.js'), O = await import('../js/open-road.js');

let menu, radio = [], handles = [], lastSaved=null;
const troop = (look, p) => { const e = { type: look, pos: p, alive: true, removed: false, hull: 65, hullMax: 65, faction: 'dominion' }; e.hit = d => { e.hull -= d; if (e.hull <= 0) e.alive = false; }; return e; };
const bag = () => { const mine = []; return {
  interact: q => { const h = { ...q, remove() { const i = handles.indexOf(h); if (i >= 0) handles.splice(i, 1); } }; handles.push(h); mine.push(h); return h; },
  ships: (t, f, n, at) => Array.from({ length: n }, () => ({ type: t, faction: f, pos: at, alive: true })),
  troops: (look, f, at, o) => at.map(p => Object.assign(troop(look, p),{faction:f,alert:!!o?.alert,angry:f!=='kindling',missionAngry:f!=='kindling'})),
  mount: t => { mine.push(t); return t; }, clear() { for (const t of mine.splice(0)) t.remove(); } }; };
const H = { later: f => () => f?.(), toast() {}, uiOpen: () => false, running: () => H.kind, converse: (p, d) => { for (const q of p) assert.ok(q[0] && typeof q[1] === 'string' && q[1]); d?.(); }, choose: (who, sub, text, opts) => { assert.ok(text); menu = opts; },
  off: (p, x, y, z) => V3(p.x + x, p.y + y, p.z + z), posOf: () => V3(), npcMark: id => ({ zone: 'city', pos: V3(), label: id }),
  step: (text, o) => { const b = bag(), s = { ...o, text, marker: o.marker && (() => o.marker(s)), sub: o.sub ? () => o.sub(s) : null };
    s.start = () => { s.done = false; s.failed = null; s.d = {}; o.start?.(s, b); }; s.tick = dt => !!o.tick?.(s, b, dt) || s.done; s.end = () => b.clear(); s.b = b; return s; },
  makeJob: k => Object.assign(arc.jobs[k](() => .5), { kind: k }), startJob: j => { H.job = j; H.kind = j.kind; return true; } };
const arc = O.createOpenRoad(H);
const place = { id: 'writ', zone: 'space', x: -1100, y: -150, z: 1800, mouth: V3(-1100, 0, 1900) };
let docked = null, at = V3();
const fresh = (road, o = {}, flags = {}) => {
  G.flags = { road, ...flags }; G.rpg = null; G.rel = null; G.joined = true; G.story = 2; G.credits = 2000; G.mods = []; G.zone = 'city'; G.mode = 'foot'; G.quality = 1; G.safe = false; G.prologueActive = false;
  G.ents = []; G.places = []; handles = []; radio = []; menu = null; H.kind = null; docked = null; lastSaved=null; G.player = { alive: true, pos: V3(), body: { p: V3(), v: V3() } };
  G.api = { place: id => (id === 'cinder' ? { spots: { bar: V3(400, 140, -1400) } } : id === 'writ' ? place : null), radio: (w, t) => { assert.ok(t, w); radio.push(w); }, save() {lastSaved={broken:M.read().broken,taken:M.read().taken,align:R.rpgState().align,credits:G.credits};}, onFoot: () => G.mode === 'foot', vehicle: () => (G.mode === 'fly' ? 'kestrel' : null), playerPos: () => at, dockedAt: () => docked, npcPos: () => null };
  Object.assign(G, o);
};
const pick = re => { const o = menu.find(q => re.test(q.t)); assert.ok(o, `option ${re} in ${menu.map(q => q.t)}`); assert.ok(!o.off, `${o.t} is available`); menu = null; o.f(); };
const opt = id => arc.services(id, true).find(o => /About the Writ/.test(o.t));
const done = k => ({ way: k, got: 1, kept: 'room' });

// damaged state reads as fresh
for (const bad of [undefined, null, 5, [], 'x', { ans: 'x', plan: 'loud', pick: 9, end: {} }]) {
  fresh({ end: 'well', muster: bad }); const m = M.read(); assert.deepEqual([m.plan, m.pick, m.end, m.ready, m.ans.varro], [null, null, null, false, null]); assert.ok(M.open());
}
fresh(undefined); assert.ok(!M.open(), 'not before the seals are delivered'); assert.equal(M.wanted(), null);
fresh({ end: 'well' }, { story: 1 }); assert.ok(!M.open());

// who will come follows what was done
const st = (road, flags, rpg) => { fresh(road, {}, flags); if (rpg) rpg(); return Object.fromEntries(M.ALLIES.map(k => [k, M.stance(k).is])); };
assert.deepEqual(st({ ...done('fee'), end: 'well' }), { varro: 'check', hale: 'easy', hadda: 'easy' });
assert.deepEqual(st({ ...done('force'), end: 'counter' }), { varro: 'out', hale: 'out', hadda: 'out' });
assert.deepEqual(st({ ...done('force'), end: 'counter' }, { sky: { won: 3 } }), { varro: 'easy', hale: 'out', hadda: 'out' });
assert.deepEqual(st({ ...done('papers'), end: 'split' }), { varro: 'check', hale: 'check', hadda: 'check' });
assert.equal(st({ ...done('papers'), end: 'split' }, { posts: { sump: 7, ward: 7, glass: 3 } }).varro, 'easy');
assert.equal(M.freed(), 2);
for (const k of M.ALLIES) { fresh({ ...done('papers'), end: 'split' }); assert.ok(M.stance(k).why.length > 10); }

const hadda = () => { const s = H.makeJob('road_muster').steps()[1]; G.flags.road.muster = { ...G.flags.road.muster, looked: 1 }; s.start(); G.zone = 'kharuun'; s.tick(.1); handles.find(h => /Hadda/.test(h.label)).f(); s.end(); G.zone = 'city'; };
const askOne = id => (id === 'hadda' ? hadda() : opt(id).f());
// every check can fail and can succeed
for (const [id, road, lose, win, set] of [
  ['varro', { way: 'papers', end: 'split' }, /lanes you have held/, /lanes you have held/, () => { G.flags.sky = { won: 1 }; }],
  ['varro', { way: 'papers', end: 'well' }, /Deke would/, /first claim/, () => {}],
  ['hale', { way: 'papers', kept: 'aboard', end: 'split' }, /ever saw/, /ever saw/, () => { G.flags.road.kept = 'room'; }],
  ['hale', { way: 'papers', kept: 'aboard', end: 'split' }, /Court eats/, /administrative/, () => {}],
  ['hadda', { way: 'fee', end: 'split' }, /ten went/, /ten went/, () => { G.flags.posts = { sump: 7 }; }],
  ['hadda', { way: 'fee', end: 'split' }, /ten went/, /ten seals at cost/, () => {}]]) {
  fresh(road); H.kind = 'road_muster'; askOne(id); pick(lose); assert.equal(M.read().ans[id], 'no'); assert.equal(M.came().length, 0);
  set(); const before = G.credits; askOne(id); pick(win); assert.equal(M.read().ans[id], 'yes', `${id} can be talked round`); if (id !== 'hadda') assert.ok(!opt(id), 'asked once it is yes');
  assert.ok(G.credits <= before);
}
fresh({ way: 'papers', end: 'split' }, { credits: 10 }); H.kind = 'road_muster'; opt('hale').f(); assert.ok(menu.find(o => /administrative/.test(o.t)).off);
fresh({ way: 'force', end: 'well' }); H.kind = 'road_muster'; opt('hale').f(); assert.equal(M.read().ans.hale, 'no', 'out of reach, and counted as asked');

// the whole chain, several histories, every ending
const tickUntil = (s, f, n = 40) => { for (let i = 0; i < n; i++) if (s.tick(.2)) return true; else if (f?.()) return false; return false; };
const chain = ({ road, flags, ask, planRe, ending, talk, drop }) => {
  fresh(road, {}, flags); for (let i = 0; i < 50; i++) arc.update(1, false); assert.ok(M.read().heard); assert.ok(radio.includes('Ngozi'));
  arc.services('ngozi', false).find(o => /warship/.test(o.t)).f(); pick(/deal with it/); assert.equal(H.kind, 'road_muster');
  let job = H.job, s = job.steps(); assert.equal(s.length, 3);
  G.zone = 'space'; G.mode = 'fly'; at = V3(...M.POS.lane); s[0].start(); assert.ok(s[0].tick(.2) || s[0].tick(.2)); assert.ok(M.read().looked);
  s[1].start(); G.mode = 'foot'; for (const id of ['varro', 'hale']) if (ask[id]) { opt(id).f(); pick(ask[id]); }
  if (ask.hadda) { G.zone = 'kharuun'; s[1].tick(.2); handles.find(h => /Hadda/.test(h.label)).f(); pick(ask.hadda); }
  G.zone = 'space'; assert.ok(!s[1].tick(.2)); assert.ok(s[1].sub()); handles.find(h => /call the muster/.test(h.label)).f(); if (menu) pick(/Call it now/); assert.ok(s[1].tick(.2));
  s[1].end(); assert.equal(handles.length, 0);
  // dropped here and taken again: nothing is asked twice
  { const again = H.makeJob('road_muster').steps(); again[0].start(); assert.ok(again[0].tick(.1)); again[1].start(); assert.ok(again[1].tick(.1)); }
  s[2].start(); handles.length = 0; at = V3(0, 0, 0); s[2].tick(.2); handles.find(h => /Sit/.test(h.label)).f(); pick(planRe); assert.ok(s[2].tick(.2)); job.win(); assert.ok(M.read().ready);

  H.kind = null; arc.services('ngozi', false).find(o => /Go up/.test(o.t)).f(); pick(/Go now/); assert.equal(H.kind, 'road_bridge');
  job = H.job; s = job.steps(); assert.equal(s.length, 4);
  const who = M.came();
  return { job, s, who };
};
// the fight needs the mounted scene, so it is driven in the browser test; here the steps after it are walked
const rest = ({ job, s, who }, { ending, talk }) => {
  G.flags.road.muster.broken = 1; const skip = H.makeJob('road_bridge').steps(); skip[0].start(); assert.ok(skip[0].tick(.1), 'a broken ship is not fought twice');
  G.zone = 'space'; G.mode = 'foot'; docked = 'writ'; G.places = [place]; at = V3(0, 0, 0);
  const b = s[1]; b.start(); b.tick(.2); const troops = b.d.all; assert.ok(troops.length >= 2 && troops.length <= 7); assert.ok(b.sub());
  assert.equal(b.d.officer.faction,'dominion','original narrative identity remains');
  assert.ok(b.d.officer.calm>0&&!b.d.officer.angry&&!b.d.officer.missionAngry&&!b.d.officer.alert,'captain is a quiet conversation actor before the choice');
  if(who.includes('hadda'))assert.ok(troops.every(e=>e.calm>0&&!e.angry&&!e.missionAngry&&!e.alert),'earned Warden assistance opens the ordinary corridor without forced engagement');
  else assert.ok(troops.slice(1).every(e=>e.angry&&e.missionAngry),'unassisted original guard encounter remains');

  // leaving the zone takes them; coming back brings them again
  for (const t of troops) t.removed = true; b.tick(.2); assert.ok(b.d.all && b.d.all !== troops);
  const o = b.d.officer;
  if (who.includes('hadda')) {
    handles.find(h => /water lock/.test(h.label)).f(); assert.ok(G.player.pos.lengthSq() > 0);
    at=G.player.pos.clone();assert.ok(at.distanceTo(o.pos)>17,'actual shortcut lands beyond the parley radius, as recorded in hosted lifecycle');
    assert.ok(!b.tick(.2));assert.equal(menu,null,'not a captain dialogue until a real approach');
  }
  // The proven clear native cabin approach lies inside her 17m radius.
  at=M.deck(place,0,-92).add(V3(0,1.1,0));assert.ok(at.distanceTo(o.pos)<17);assert.ok(!b.tick(.2));
  assert.ok(menu, 'she talks first'); o.hit(999, G.player); assert.ok(o.alive && o.hull === 260, 'not a target while talking');
  const priorAlign=R.rpgState().align;
  if (talk) pick(/stand down/); else { pick(/Draw/); assert.ok(b.d.all.every(e=>e.calm===0&&e.alert&&e.angry&&e.missionAngry),'authored confrontation choice restores ordinary original guard state'); for (let i = 0; i < 20 && !M.read().taken; i++) o.hit(60, G.player); }
  assert.ok(M.read().taken); assert.equal(lastSaved?.taken,true,'taken saved immediately');
  assert.equal(lastSaved?.align,talk?Math.min(100,priorAlign+4):priorAlign,'the peaceful earned choice is in the same saved checkpoint');
  assert.ok(o.alive && o.hull > 0 && o.faction === 'civil', 'beaten, not killed'); assert.ok(b.d.all.every(e => e.faction === 'civil'));
  let n = 0; while (!b.tick(.2)) assert.ok(++n < 40); b.end();
  const d = s[2]; d.start();
  // Exact ordinary phone trace in local deck coordinates: Captain is reached
  // at 16.65m but desk is a separate 12.65m away. No autopay or auto-dialogue.
  at=M.deck(place,-.5,-87.357620240611).add(V3(0,1.1,0));
  const desk=M.deck(place,0,-100),creditsBeforeDecision=G.credits;
  assert.ok(at.distanceTo(o.pos)<17&&at.distanceTo(desk)>8,'captain parley approach does not reach the allocation desk');
  assert.ok(!d.tick(.2));assert.equal(menu,null);assert.equal(M.read().pick,null);assert.equal(G.credits,creditsBeforeDecision);
  assert.ok(handles.some(h=>/Decide/.test(h.label)),'actual desk prompt is registered');
  at=desk.clone().add(V3(0,1.1,6));assert.ok(at.distanceTo(desk)<8);assert.ok(!d.tick(.2));assert.ok(menu,'ordinary desk approach opens separate allocation dialogue');
  pick(/Not yet/); assert.ok(!d.tick(.2)); at=desk.clone().add(V3(0,1.1,2)); handles.find(h => /Decide/.test(h.label)).f(); pick(ending); assert.ok(d.tick(.2)); d.end();
  // dropped between the choice and the farewell: the choice is kept and paid once
  const again = H.makeJob('road_bridge').steps(); for (const i of [0, 1, 2]) { again[i].start(); assert.ok(again[i].tick(.1)); }
  const f = s[3]; f.start(); let k = 0; while (!f.tick(.5)) assert.ok(++k < 10);
  const finalLedger=()=>JSON.stringify([G.credits,G.mods,R.rpgState().align,R.rpgState().standing,G.flags.road]);
  job.win(); const earned=finalLedger();job.win(); assert.equal(finalLedger(),earned,'repeated win callback cannot pay or alter alignment/standing twice'); assert.ok(!M.open()); assert.equal(arc.services('ngozi', false).length, 0);
  return M.read().end;
};
const price = (place,world='veyra') => priceHooks.reduce((f, h) => f * (h({ id: 'x', place, world }) || 1), 1);
const cases = [
  { road: { ...done('fee'), end: 'well' }, ask: { varro: /first claim/, hale: /gladly/, hadda: /gladly/ }, planRe: /Tell her/, ending: /Long Patience/, talk: true, end: 'tow', cheap: 'patience' },
  { road: { ...done('papers'), end: 'split' }, ask: { varro: /first claim/, hale: /ever saw/, hadda: /ten seals/ }, planRe: /nobody/, ending: /holds/, talk: false, end: 'holds', cheap: 'keelside' },
  { road: { ...done('force'), end: 'counter' }, ask: {}, planRe: /nobody/, ending: /captain and its ship/, talk: false, end: 'trade', cheap: 'court' },
];
for (const c of cases) {
  const q = chain(c); const before = Rel.value('tamsin');
  const base=price(c.cheap),offworld=['kharuun','elyndra','chandra','habes'].map(w=>price(c.cheap,w)); assert.equal(rest(q,c),c.end); assert.ok(price(c.cheap)<base,`${c.end} moves a Veyra price`);assert.deepEqual(['kharuun','elyndra','chandra','habes'].map(w=>price(c.cheap,w)),offworld,'Writ regional term does not affect offworld merchant IDs');
  assert.ok(G.mods.includes('deflector')); assert.ok(arc.greet('varro')); assert.ok(arc.talk('glass').length);
  assert.equal(M.wanted()?.key ?? null, c.end === 'trade' ? null : c.end);
  // a save round trip is all there is to it
  const kept = JSON.stringify(G.flags); G.flags = JSON.parse(kept); assert.equal(M.read().end, c.end); assert.equal(JSON.stringify(G.flags), kept);
}
console.log('ok open muster: histories, checks both ways, three endings, yield without a death, damaged state, drop and resume, save round trip');

// Main updates the entity registry before the quest tick. A completed logical
// objective can be absent from the active scene by that next tick; it is NOT
// the same thing as an interrupted live objective. Exercise the actual job
// step under controlled logical record states, not simulated ordinary combat.
const root=new THREE.Group();
M.configureWritRuntime({W:{zoneRoot:()=>root}});
const bridgeStep=()=>{
  fresh({end:'well',muster:{heard:1,looked:1,ready:1,called:1,plan:'told',ans:{varro:'yes',hale:'yes',hadda:'yes'}}},{zone:'space',mode:'fly'});
  at=V3(...M.POS.lane);const s=H.makeJob('road_bridge').steps()[0];s.start();assert.equal(s.tick(.1),false);
  assert.equal(s.d.on,true);assert.equal(s.d.screen.length,6);assert.equal(s.d.subs.length,1);return s;
};
const active=bridgeStep(),records=active.d.screen;
for(const obj of records)obj.alive=false;
assert.equal(active.tick(.1),false,'cannot complete while the remaining objective is still live');
const completed=active.d.subs[0];completed.alive=false;G.ents.splice(G.ents.indexOf(completed),1);
assert.equal(active.tick(.1),true,'completed scene record can be legitimately removed BEFORE the quest tick');
assert.equal(M.read().broken,true);assert.equal(lastSaved?.broken,true,'earned completion is recorded in the same save');
assert.equal(active.d.screen,records,'no replacement objective roster after earned completion');
active.end();assert.equal(root.children.length,0,'mounted test fixture is released');
const {upgrade,stow}=await import('../js/saves.js');
const saved=upgrade(JSON.parse(JSON.stringify(stow({v:2,story:G.story,credits:G.credits,flags:G.flags,job:{kind:'road_bridge',seed:42,i:0}}))),{});
G.flags=saved.flags;assert.equal(saved.job.kind,'road_bridge');assert.equal(M.read().broken,true);assert.equal(M.wanted().key,'broken');
const resumed=H.makeJob('road_bridge').steps()[0];resumed.start();assert.equal(resumed.tick(.1),true,'saved earlier step advances without replaying earned completion');
assert.equal(G.ents.length,0);resumed.end();
const interrupted=bridgeStep(),stillLive=interrupted.d.subs[0];G.ents.splice(G.ents.indexOf(stillLive),1);
assert.equal(interrupted.tick(.1),false);assert.equal(interrupted.d.on,false,'missing LIVE record must still interrupt/restart');
assert.equal(M.read().broken,false);assert.equal(lastSaved,null);interrupted.end();
const despawned=bridgeStep(),discarded=despawned.d.subs[0];discarded.removed=true;discarded.alive=false;G.ents.splice(G.ents.indexOf(discarded),1);
assert.equal(despawned.tick(.1),false);assert.equal(despawned.d.on,false,'explicit removal is not earned completion even when no longer alive');assert.equal(M.read().broken,false);despawned.end();
const lostRecord=bridgeStep();lostRecord.d.screen[0].removed=true;lostRecord.d.screen[0].alive=false;
assert.equal(lostRecord.tick(.1),false);assert.equal(lostRecord.d.on,false,'interrupted roster retains its original reset behavior');assert.equal(M.read().broken,false);lostRecord.end();
const left=bridgeStep();G.zone='city';assert.equal(left.tick(.1),false,'zone exit does not award unearned completion');assert.equal(left.d.on,false);assert.equal(M.read().broken,false);left.end();
assert.equal(root.children.length,0);
console.log('PASS Writ logical objective completion after scene cleanup, immediate Format-2 checkpoint and real resume guard; live interruption and zone exit still reset');
