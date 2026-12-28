// Board fights are won by beating the targets, not by leaving: node tests/jobflight.mjs (ok or FAIL lines, exits 1 on failure)
// Drives the real js/missions.js and js/combat.js in Node. Rendering, sound and the page are stubbed; G.api spawns plain targets.
// Leaving the zone runs combat.clearZone(), as main.js setZone() does; a trip to Kharuun stops the mission clock (missions.update returns there).
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s, c, n) { return s === 'three' ? { url: new URL('../js/vendor/three/build/three.module.min.js', ${JSON.stringify(import.meta.url)}).href, shortCircuit: true } : n(s, c); }`));
const noop = () => {}, any = () => new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => '' : any()), apply: () => any(), construct: () => any(), set: () => true });
Object.assign(globalThis, { document: any(), window: globalThis, localStorage: { getItem: () => null, setItem: noop, removeItem: noop }, matchMedia: () => ({ matches: false, addEventListener: noop }), requestAnimationFrame: noop, AudioContext: function () { return any(); }, addEventListener: noop });
const { G, V3 } = await import('../js/core.js');
const { missions } = await import('../js/missions.js');
const { registerPlanet } = await import('../js/universe.js');
registerPlanet({ zone: 'kharuun', campaign: {} });
const combat = await import('../js/combat.js');

let bad = 0, me = V3(0, 0, 0);
const check = (name, cond, more = '') => { if (!cond) bad++; console.log(`${cond ? 'ok  ' : 'FAIL'} ${name}${cond || !more ? '' : ' ' + more}`); };
const target = (p, faction) => ({ pos: V3(p.x, p.y, p.z), alive: true, hull: 50, shield: 0, faction, kind: 'troop', group: null, mission: true });
const api = { playerPos: () => me, onFoot: () => true, vehicle: () => null, dockedAt: () => null, save: noop, radio: noop, capital: () => null, interact: () => ({ remove: noop }), removeEnts: combat.removeEnts,
  spawnTroops: (looks, f, pts) => { const l = pts.map(p => target(p, f)); G.ents.push(...l); return l; },
  spawnShips: (t, f, n, at) => { const l = Array.from({ length: n }, () => target(at, f)); G.ents.push(...l); return l; } };
G.api = new Proxy(api, { get: (t, k) => (k in t ? t[k] : () => null) });
const tick = (s = 1) => { for (let i = 0; i < s * 10; i++) missions.update(0.1); };
const live = () => G.ents.filter(e => e.alive);
const beat = list => { for (const e of list) { e.hull = 0; e.alive = false; } };

function run(kind, away) {
  G.ents.length = 0; G.vehicles = []; Object.assign(G, { flags: {}, story: 99, zone: 'city', mode: 'foot', credits: 0, rep: 0 });
  missions.start(0, { job: { kind, seed: 7, i: 0 } });
  const m = missions.markers().find(x => x.kind === 'job'), title = missions.jobObjective()?.title;
  me = m.pos.clone(); G.zone = m.zone; tick();
  const first = live();
  check(`${kind}: the fight starts at the spot`, first.length > 0, `(${first.length} targets)`);
  combat.clearZone();                                        // leaving the zone, as setZone() does
  if (away === 'kharuun') { G.zone = 'kharuun'; tick(); }    // the clock waits on Kharuun
  else { G.zone = m.zone === 'city' ? 'space' : 'city'; me = V3(0, 3000, 0); tick(); }
  check(`${kind}: leaving by ${away} does not finish the job`, missions.jobTitle() === title && G.credits === 0, `(job ${missions.jobTitle()}, ${G.credits} cr)`);
  G.zone = m.zone; me = m.pos.clone(); tick();
  const again = live();
  check(`${kind}: the targets are back on return`, again.length === first.length && again.every(e => !first.includes(e)), `(${again.length} of ${first.length})`);
  beat(again); tick();
  const paid = G.credits;
  check(`${kind}: beating them finishes and pays`, missions.jobTitle() === null && paid > 0, `(job ${missions.jobTitle()}, ${paid} cr)`);
  tick();
  check(`${kind}: paid once`, G.credits === paid);
}
for (const kind of ['thugs', 'scrappers', 'relay', 'convoy']) for (const away of ['zone', 'kharuun']) run(kind, away);

// Heat can expire while a player is approaching a required fight. Only patrol aggression clears.
{
  combat.clearZone();
  Object.assign(G, { flags: {}, story: 99, zone: 'city', mode: 'foot', credits: 0, rep: 0, heat: 2 });
  missions.start(0, { job: { kind: 'thugs', seed: 7, i: 0 } });
  me = missions.markers().find(m => m.kind === 'job').pos.clone();
  tick();
  const foes = live(), witness = target(me, 'dominion');
  witness.angry = true;
  G.ents.push(witness);
  combat.clearHeat();
  check('clearing heat keeps objective troops angry and calms unrelated aggression',
    G.heat === 0 && foes.length > 0 && foes.every(e => e.angry) && !witness.angry);
}

// A reload after leaving a faction must not turn an enlisted contract into independent work.
function completeWithMembershipReload(memberAtAcceptance, reload, repAfterAcceptance = 0) {
  combat.clearZone();
  const fac = memberAtAcceptance ? { in: { kindling: 1 } } : {};
  Object.assign(G, { flags: { fac }, story: 99, zone: 'city', mode: 'foot', credits: 0, rep: 0 });
  missions.start(0, { job: { kind: 'thugs', seed: 7, i: 0 } });
  const saved = JSON.parse(JSON.stringify(missions.jobState()));
  G.flags.fac.in = {};
  G.rep = repAfterAcceptance;
  if (reload) missions.start(0, { job: saved });
  me = missions.markers().find(m => m.kind === 'job').pos.clone();
  tick(); beat(live()); tick();
  return G.credits;
}
const enlistedPay = completeWithMembershipReload(true, false);
check('reload after resigning preserves enlisted contract pay',
  enlistedPay > 0 && completeWithMembershipReload(true, true) === enlistedPay);
const independentPay = completeWithMembershipReload(false, false);
check('reload preserves the independent bonus for eligible contracts',
  independentPay > enlistedPay && completeWithMembershipReload(false, true) === independentPay);

check('reload after a reputation change preserves the accepted contract reward',
  completeWithMembershipReload(false, true, 50) === completeWithMembershipReload(false, false, 50));

// the Kindling hauler: a trip to Kharuun after its escort is up must not decide "burn"
{
  G.ents.length = 0; Object.assign(G, { flags: { fac: { in: { kindling: 1 } } }, story: 99, zone: 'space', credits: 0 });
  missions.start(0, { job: { kind: 'fac_kin2', seed: 5, i: 0 } });
  const m = missions.markers().find(x => x.kind === 'job'); me = m.pos.clone(); G.zone = m.zone; tick();
  const up = live().length; combat.clearZone(); G.zone = 'kharuun'; tick(); G.zone = m.zone; tick();
  check('fac_kin2: a Kharuun trip does not burn the hauler', up > 0 && !G.flags.arc?.kin?.pick?.cargo && live().length === up, `(${up} up, pick ${JSON.stringify(G.flags.arc?.kin?.pick)}, ${live().length} back)`);
}
// unchanged: a fight beaten without leaving still finishes, and a death still rewinds the job
G.ents.length = 0; Object.assign(G, { flags: {}, story: 99, zone: 'city', credits: 0 });
missions.start(0, { job: { kind: 'thugs', seed: 3, i: 0 } });
{ const m = missions.markers().find(x => x.kind === 'job'); me = m.pos.clone(); tick(); beat(live()); tick(); }
check('thugs: beaten in place, finishes', missions.jobTitle() === null && G.credits > 0);
G.ents.length = 0; Object.assign(G, { flags: {}, story: 99, zone: 'city', credits: 0 });
missions.start(0, { job: { kind: 'thugs', seed: 3, i: 0 } });
{ const m = missions.markers().find(x => x.kind === 'job'); me = m.pos.clone(); tick(); combat.clearZone(); missions.onDeath(); tick(); }
check('thugs: a death sets the job back, unpaid', missions.jobTitle() !== null && G.credits === 0 && live().length > 0);
// Vantry is a race target first, then a duel opponent. Follow the job from boarding.
for (const [i, objective, faction] of [[1, /Stay within/, 'civil'], [2, /yields/, 'pirate']]) {
  G.ents.length = 0;
  Object.assign(G, { flags: {}, story: 99, zone: 'city', mode: 'fly', credits: 0 });
  api.vehicle = () => ({ type: 'kestrel' });
  api.onFoot = () => false;
  missions.start(0, { job: { kind: 'quest_rivalry', seed: 7, i: 0 } });
  tick(.2);
  if (i === 2) {
    const racing = live().find(e => e.faction === 'civil');
    if (racing) me = racing.pos.clone();
    tick(8.2);
  }
  const first = live().find(e => e.faction === faction);
  check(`rivalry step ${i}: Vantry takes off`, !!first);
  combat.clearZone();
  G.zone = 'space';
  if (first) me = first.pos.clone();
  tick(9);
  check(`rivalry step ${i}: leaving cannot advance the quest`, objective.test(missions.jobObjective()?.text + ' ' + missions.jobObjective()?.sub) && G.credits === 0);
  G.zone = 'city';
  tick(.1);
  const again = live().find(e => e.faction === faction);
  const ob = missions.jobObjective();
  check(`rivalry step ${i}: a fresh Vantry returns`, again && again !== first && objective.test(ob?.text + ' ' + ob?.sub));
  if (i === 2 && again) {
    again.hull = again.hullMax / 2;
    tick(.1);
    check('rivalry duel: half hull still makes Vantry yield', /Set down/.test(missions.jobObjective()?.text));
  }
}
console.log(bad ? `${bad} failed` : 'all passed');
process.exitCode = bad ? 1 : 0;
