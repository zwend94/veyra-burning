// Every fleet action can be played to an end, and every tier of flagship has a fight of its own size.
import assert from 'node:assert/strict';
import { G, rig, done, C, theatres } from './fleet-rig.mjs';
const { fleetActions, defendedOrbits } = theatres, seen = [], tally = { won: 0, lost: 0 };
const wing = n => Array.from({ length: n }, (_, i) => ({ id: i + 1, k: ['superiority', 'bomber', 'interceptor'][i % 3] }));
function play(hull, escorts, zone, id, limit = 620) {
  const r = rig(hull, { zone, command: { hulls: { [hull]: { wing: wing(C.fighterCap(hull)) } }, escorts: escorts.map((h, i) => ({ id: i + 21, hull: h })), next: 21 + escorts.length } }), f = r.fleet; r.sim(3);
  assert.ok(f.begin(id).ok, id); const a = f.action, def = a.def; f.setOrder('attack'); f.setWing('attack');
  // Sail there as the captain would, on a plotted course; in a withdrawal the course is the way out.
  const course = (id, pos) => { r.facility.plot(() => [{ id, name: id, pos, r: 700 }]); r.helm.start(); assert.ok(r.helm.setCourse(id) !== false); r.helm.finish(); };
  course('mark', def.goal === 'leave' ? a.mark : a.at); let met = false;
  // The captain marks what the action is about: the ship to be taken, or the store ship that is nearest to getting through.
  const goal = () => (def.goal === 'seize' ? a.foes.find(v => v.prize && v.alive && !v.disabled) : def.goal === 'stop' ? a.wards.filter(v => v.alive && !v.disabled && !v.home).sort((x, y) => x.at.distanceTo(a.mark) - y.at.distanceTo(a.mark))[0] : null);
  const over = r.sim(limit, () => { const v = met && goal(); if (v && f.mark !== v) f.setMark(v); if (!met && f.action?.phase === 'fight') { met = true; f.setOrder('attack'); if (def.goal !== 'leave') f.setOrder('attack', f.flag.ref); f.setWing('attack'); }
    if (def.goal === 'seize' && f.boardable() && !f.report().party) f.board(); return r.gains.some(g => g.kind === 'won' || g.kind === 'lost') || r.tows.length; });
  const how = r.gains.find(g => g.kind === 'won' || g.kind === 'lost')?.kind || (r.tows.length ? 'lost' : null);
  assert.ok(over && how, `${id} with ${hull} comes to an end`); assert.equal(r.gains.filter(g => g.kind === 'won' || g.kind === 'lost').length, 1, id + ' is settled once');
  // the debriefing says how it went, and every pilot who flew has a line or a record
  const told = f.debrief; assert.ok(told && told.def.id === id && told.report.won === (how === 'won'), id + ' is debriefed');
  assert.ok(told.report.rows.every(p => p.lost ? !G.flags.squadron[p.id] : G.flags.squadron[p.id].sorties > 0), id + ' records its pilots');
  tally[how]++; seen.push(`${id}/${hull}:${how}`); done(r);
}
const only = process.argv[2];
for (const zone of defendedOrbits()) for (const def of fleetActions(zone)) if (!only || only === def.id) play('horizon', ['aegis', 'aegis', 'bastion'], zone, def.id);
if (!only) for (const [hull, escorts] of [['sentinel', []], ['resolute', ['bastion']], ['ark', ['horizon', 'aegis', 'aegis']], ['dominion', ['ark', 'horizon', 'imperium', 'aegis']]]) play(hull, escorts, 'space', 'veyra-cordon');
if (!only) assert.ok(tally.won > 3, 'they can be won: ' + seen.join(' '));
console.log('PASS fleet actions: ' + seen.join(' '));
