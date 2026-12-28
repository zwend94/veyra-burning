// Node check for the save slots (no browser): damaged, newer and old saves, backups, a full disk, two tabs.
// node tests/saves.mjs   prints ok lines, FAIL lines, and exits 1 on any failure
import { createSaves, upgrade, SLOT, OLD } from '../js/saves.js';
import { savedPlace } from '../js/universe.js';
import { FRONTIER } from '../js/khfrontier-data.js';
let bad = 0, t = 1000; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };
const ships = { kestrel: 1, heron: 1 }, box = o => { const m = new Map(Object.entries(o || {})); return { m, full: false, getItem: k => m.has(k) ? m.get(k) : null, setItem(k, v) { if (this.full) throw new Error('full'); m.set(k, String(v)); } }; };
const make = ls => createSaves({ ls, ships, title: n => 'T' + n, now: () => ++t }), S = o => JSON.stringify({ v: 2, story: 1, credits: 5, at: 10, ...o });

let ls = box({ [SLOT + 1]: '{"v":2,"st', [SLOT + 2]: '{"v":3,"story":1}' }), d = make(ls), l = d.list();
ok(l[0].broken === 'damaged' && !l[0].used && l[1].broken === 'newer' && !l[2].broken && !l[2].used, 'damaged, newer and empty slots are told apart');
ok(d.free() === 3, 'a new game goes to the empty slot'); d.write(3, { v: 2, story: 0 }); ok(d.free() === 0, 'and to none when only broken ones are left');

ls = box({ [SLOT + 1]: S() }); d = make(ls); d.keep(1); ls.m.set(SLOT + 1, 'junk');
ok(d.list()[0].backup?.credits === 5, 'a played slot has a backup'); d.keep(1); ok(d.list()[0].backup?.credits === 5, 'junk never replaces the backup');
ok(d.restore(1) && d.read(1).credits === 5 && ls.m.get(SLOT + '1-damaged') === 'junk', 'the backup is restored and the junk set aside'); ok(!d.restore(2), 'nothing to restore says so');

const old = JSON.stringify({ story: 3, credits: 7 }); ls = box({ [OLD]: old }); d = make(ls); d.migrate(); ok(d.read(1).story === 3 && d.read(1).v === 2, 'the save from before slots moves to slot 1');
ls = box({ [OLD]: old, [SLOT + 1]: 'junk' }); d = make(ls); d.migrate(); ok(ls.m.get(SLOT + 1) === 'junk', 'but never over something unreadable');
// Glass was historically Veyra's market; the later same-ID Kharuun region
// must not steal a pre-slot recovery anchor. Use real frontier registration.
const oldGlass={story:3,credits:777,joined:true,last:'glass',flags:{flown:1}};
const cityGlass={id:'glass',name:'Glass Market',zone:'city'}, desertGlass={...FRONTIER.find(p=>p.id==='glass'),zone:'kharuun'};
const glassPlaces=[desertGlass,cityGlass];
ls=box({[OLD]:JSON.stringify(oldGlass)});d=make(ls);d.migrate();
const migratedGlass=d.read(1);
ok(migratedGlass.v===2 && migratedGlass.last==='glass' && migratedGlass.lastZone==='city' &&
  migratedGlass.credits===777 && migratedGlass.joined && migratedGlass.flags.flown &&
  savedPlace(glassPlaces,migratedGlass.last,migratedGlass.lastZone)===cityGlass &&
  JSON.parse(ls.m.get(SLOT+1)).lastZone==='city','format-1 Glass migration persists the original Veyra recovery scope despite the later duplicate');
ok(ls.m.get(OLD)===JSON.stringify(oldGlass)&&JSON.stringify(upgrade(migratedGlass,ships))===JSON.stringify(migratedGlass),'legacy source remains untouched and migration is idempotent');
const scopedGlass=upgrade({v:2,story:3,last:'glass',lastZone:'kharuun'},ships);
ok(scopedGlass.lastZone==='kharuun'&&savedPlace(glassPlaces,scopedGlass.last,scopedGlass.lastZone)===desertGlass,'explicit modern Kharuun Glass remains its own recovery destination');
const unknownGlass=upgrade({v:2,story:3,last:'glass'},ships);
ok(!('lastZone' in unknownGlass)&&savedPlace(glassPlaces,unknownGlass.last,unknownGlass.lastZone)===undefined,'unscoped modern ambiguity is not guessed');


ls = box({ [SLOT + 1]: S() }); d = make(ls); d.keep(1); ok(!d.stale(1), 'a slot just opened is not stale');
const secondTab = createSaves({ ls, ships, now: () => 10 });
secondTab.keep(1);
secondTab.write(1, { v: 2, story: 2, credits: 300 });
ok(d.stale(1), 'a different write with the same timestamp makes the first tab stale');
ok(d.write(1, { v: 2, story: 1 }) === false && d.read(1).story === 2, 'a stale autosave cannot erase newer progress');
ok(d.restore(1) && d.read(1).story === 1 && secondTab.stale(1), 'a restored revision makes an older session stale');
d.keep(1); t = 2e6; d.write(1, { v: 2, story: 1 }); ok(!d.stale(1), 'its own save does not make a reopened slot stale');
ls.full = true; ok(d.write(1, { v: 2, story: 9 }) === false && d.read(1).story === 1, 'a full disk is reported and leaves the old save');

const s = upgrade({ v: 2, story: 1, flags: { posts: 'x', met: [], finds: ['a'], won: 1 }, cargo: { scrap: 2, ore: 'x' }, extra: 4 }, ships);
ok(!('posts' in s.flags) && !('met' in s.flags) && s.flags.won === 1 && s.flags.finds.length === 1, 'flags of the wrong shape are dropped, the rest kept'); ok(s.cargo.scrap === 2 && !('ore' in s.cargo), 'so is cargo that is not a number'); ok(s.extra === 4, 'fields this version does not know are kept when read');
// the wanted level is optional: absent in older saves, clamped, and dropped alone when it is damaged
ok(!('heat' in upgrade({ v: 2, story: 1 }, ships)) && !('heat' in upgrade({ story: 1 }, ships)), 'a save without a wanted level stays without one');
ok(upgrade({ v: 2, story: 1, heat: 2.5 }, ships).heat === 2.5 && upgrade({ v: 2, story: 1, heat: 99 }, ships).heat === 5 && upgrade({ v: 2, story: 1, heat: -3 }, ships).heat === 0, 'a wanted level is kept between 0 and 5');
for (const heat of ['x', null, {}, [3], true]) { const q = upgrade({ v: 2, story: 1, credits: 9, heat }, ships); ok(q && !('heat' in q) && q.credits === 9, `a damaged wanted level is dropped, not the save: ${JSON.stringify(heat)}`); }
for (const o of [null, [], { story: -1 }, { story: 1, ship: 'constructor' }, { story: 1, owned: ['toaster'] }, { story: 1, v: 1 }]) ok(upgrade(o, ships) === null, `refused: ${JSON.stringify(o)}`);
// faction, relationship and arc records are optional: older saves have none, and a damaged one is dropped alone
ok(!['fac', 'rel', 'arc'].some(k => k in upgrade({ v: 2, story: 4, flags: { won: 1 } }, ships).flags), 'an older save gains no faction fields');
const kept = { fac: { in: { kindling: 2 }, service: { kindling: 3 }, out: {} }, rel: { tamsin: { v: 12, seen: {} } }, arc: { kin: { end: 'council' } } };
ok(JSON.stringify(upgrade(JSON.parse(JSON.stringify({ v: 2, story: 8, flags: kept })), ships).flags) === JSON.stringify(kept), 'faction, relationship and arc records are read back as written');
ok(!['fac', 'rel', 'arc'].some(k => k in upgrade({ v: 2, story: 4, flags: { fac: 3, rel: 'x', arc: [] } }, ships).flags), 'damaged ones are dropped');
const expedition = { v: 2, story: 4, last: 'ashwater', flags: { kharuun: { step: 5, rover: true, act2: { step: 3, choice: 'deal' } } } };
const upgradedExpedition = upgrade(expedition, ships).flags.kharuun;
ok(upgradedExpedition.step === 5 && upgradedExpedition.rover === true &&
  JSON.stringify(upgradedExpedition.act2) === JSON.stringify(expedition.flags.kharuun.act2) &&
  upgradedExpedition.ground.dustrunner.type === 'rover' && !expedition.flags.kharuun.ground,
  'a prior Kharuun save keeps campaign choices and gains one compatible ground ownership record');
const brokenWells = { ...expedition, flags: { kharuun: { step: 5, rover: true, act2: 'broken' } } };
const fixedWells = upgrade(brokenWells, ships);
ok(fixedWells.last === 'ashwater' && fixedWells.flags.kharuun.step === 5 && fixedWells.flags.kharuun.rover &&
  !('act2' in fixedWells.flags.kharuun) && brokenWells.flags.kharuun.act2 === 'broken',
  'damaged Verdant Wells state is isolated from Ashwater progress and leaves the input intact');
ok(!('kharuun' in upgrade({ v: 2, story: 4, flags: { kharuun: [] } }, ships).flags),
  'a malformed outer planetary state is dropped so the campaign can initialize it');
// The local campaign uses strict integer steps and enumerated choices. A malformed
// optional field must not strand the objective or discard valid sibling progress.
const badStep = { v: 2, story: 4, flags: { kharuun: { step: '5', rover: true, note: 'keep', act2: { step: 3, choice: 'unknown', extra: 4 } } } };
const repaired = upgrade(badStep, ships).flags.kharuun;
ok(repaired.step === 0 && repaired.rover === true && repaired.note === 'keep' &&
  repaired.act2.step === 3 && !('choice' in repaired.act2) && repaired.act2.extra === 4 &&
  badStep.flags.kharuun.step === '5' && badStep.flags.kharuun.act2.choice === 'unknown',
  'damaged campaign step and weir choice recover without mutating the save or its siblings');
const emptyAct = upgrade({ ...expedition, flags: { kharuun: { step: 5, rover: true, act2: {} } } }, ships);
ok(emptyAct.flags.kharuun.act2.step === 0 && emptyAct.flags.kharuun.step === 5,
  'an empty optional Verdant Wells record starts at its first objective');
const invalidMeter = upgrade({ ...expedition, flags: { kharuun: { step: 3, rover: true, choice: 'invalid' } } }, ships);
ok(invalidMeter.flags.kharuun.step === 3 && !('choice' in invalidMeter.flags.kharuun),
  'an invalid meter choice cannot silently advance the objective');
const selected = upgrade({ v: 2, story: 3, ship: 'heron', owned: ['kestrel', 'kestrel'] }, ships);
ok(JSON.stringify(selected.owned) === JSON.stringify(['kestrel', 'heron']) && !!selected.fleet.heron,
  'an older selected hull is retained in the owned fleet, and duplicate rows are removed');
const grounded = upgrade({ ...expedition, flags: { kharuun: { step: 5, rover: true,
  ground: { dustrunner: { type: 'rover', park: { pos: [1, 2, 3], yaw: 0 } },
    spare: { type: 'rover', park: { pos: ['bad', 0, 0], yaw: 0 } } } } } }, ships);
ok(grounded.flags.kharuun.ground.dustrunner.park.pos[0] === 1 &&
  !('park' in grounded.flags.kharuun.ground.spare) && grounded.flags.kharuun.rover,
  'valid parking persists and damaged parking leaves its ownership intact');
const scoped = { v: 2, story: 3, last: 'station', lastZone: 'other-orbit' };
ls = box(); d = make(ls); d.write(1, scoped);
ok(d.read(1).lastZone === 'other-orbit' && d.read(1).v === 2, 'scoped recovery survives a real slot round trip');
ok(!('lastZone' in upgrade({...scoped, lastZone: 42}, ships)) && !('lastZone' in upgrade({ v: 2, story: 3, last: 'station' }, ships)), 'malformed and legacy optional scopes do not invalidate saves');
const veyraGround = upgrade({v:2,story:1,flags:{veyra:{ground:{runabout:{type:'apron-runabout',park:{pos:[2390,30.74,730],yaw:3.14}},bad:{type:'apron-runabout',park:{pos:[0,'bad',0],yaw:0}}}}}},ships);
ok(veyraGround.flags.veyra.ground.runabout.park.pos[0]===2390&&!('park' in veyraGround.flags.veyra.ground.bad),'Veyra ground records keep valid parking and repair damaged optional parking');
// Combined post-merge fixtures: a historical prologue slot remains separate
// from advanced Veyra, Kharuun, orbital and parked-vehicle progress.
const unified = { v: 2, story: 15, step: 0, credits: 1175, last: 'dry-measure', lastZone: 'kharuun-orbit',
  ship: 'heron', owned: ['kestrel', 'heron'], mods: ['surveyCradle'], cargo: { ore: 3 }, flags: {
    won: 1, prologue: 'debrief', veyraCampaign: { started: 1, truth: 1, ending: 'council' },
    ug: { ch: 12, ending: 'treaty' },
    ...kept, arc: { ...kept.arc, valech: { receipt: 1, contact: 1, custody: 'witness' } },
    kharuun: { step: 5, rover: true, act2: { step: 3, choice: 'deal' },
      ground: { dustrunner: { type: 'rover', park: { pos: [21, 4, 81], yaw: 0.5 } } } },
    veyra: { ground: { runabout: { type: 'apron-runabout', park: { pos: [2390, 30.74, 730], yaw: 3.14 } } } },
    orbitalOps: { 'kharuun-orbit': { 'water-manifest': 4, 'talc-seam': 4, broken: 42 } }
  } };
ls = box(); d = make(ls);
ok(d.write(1, unified) && d.write(2, { v: 2, story: 0, step: 0, last: 'halden', lastZone: 'city', flags: { prologue: 'briefing' } }), 'independent integrated and cinematic slots are accepted');
let restored = d.read(1);
ok(restored.v === 2 && restored.story === 15 && restored.lastZone === 'kharuun-orbit' && restored.ship === 'heron'
  && restored.owned.length === 2 && restored.mods.includes('surveyCradle') && restored.cargo.ore === 3, 'off-world recovery, fleet and earned orbital fitting coexist with an advanced Veyra save');
ok(!('prologue' in restored.flags) && restored.flags.veyraCampaign.ending === 'council' && restored.flags.ug.ending === 'treaty'
  && restored.flags.arc.valech.custody === 'witness' && restored.flags.arc.kin.end === 'council', 'stale historical checkpoint is discarded without touching current campaign or relationship decisions');
ok(restored.flags.kharuun.act2.choice === 'deal' && restored.flags.kharuun.ground.dustrunner.park.pos[2] === 81
  && restored.flags.veyra.ground.runabout.park.pos[0] === 2390 && restored.flags.orbitalOps['kharuun-orbit']['water-manifest'] === 4
  && !('broken' in restored.flags.orbitalOps['kharuun-orbit']), 'both planets keep parking/local progress and only invalid orbital data is discarded');
ok(JSON.stringify(upgrade(restored, ships).flags) === JSON.stringify(restored.flags) && unified.flags.prologue === 'debrief', 'the combined migration is idempotent and does not mutate its source');
const cinematicBefore = d.read(2);
d.keep(1); ls.m.set(SLOT + 1, 'broken combined slot');
ok(d.restore(1) && JSON.stringify(d.read(1).flags) === JSON.stringify(restored.flags), 'the actual backup round trip restores all combined optional state');
ok(JSON.stringify(d.read(2)) === JSON.stringify(cinematicBefore) && cinematicBefore.flags.prologue === 'briefing', 'restoring the integrated slot cannot alter the independent prologue checkpoint');
if (bad) process.exitCode = 1;
