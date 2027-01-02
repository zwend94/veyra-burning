// Pilot records and the words before and after an action. No browser.
import assert from 'node:assert/strict';
import { pilotOf, rankOfPilot, cleanSquadron, logAction, briefing, debriefing } from '../js/squadron.js';

assert.deepEqual(pilotOf(3), pilotOf(3));
assert.notEqual(pilotOf(1).callsign, pilotOf(21).callsign);
assert.equal(rankOfPilot(0), 'Ensign'); assert.equal(rankOfPilot(16), 'Section leader');
assert.deepEqual(cleanSquadron([1]), {});
assert.deepEqual(cleanSquadron({ 4: { sorties: 2, wins: -1, xp: 'x' }, bad: {} }), { 4: { sorties: 2, wins: 0, xp: 0 } });

const first = logAction({}, [1, 2], [2], true);
assert.deepEqual(first.records, { 1: { sorties: 1, wins: 1, xp: 3 } });
assert.equal(first.rows.find(r => r.id === 1).promoted, true);
assert.equal(first.rows.find(r => r.id === 2).lost, true);
assert.deepEqual(logAction(first.records, [1], [], false).records[1], { sorties: 2, wins: 1, xp: 4 });

const def = { brief: 'Brief.', goal: 'protect', foes: [[['bastion', 'Curfew']]], reserve: [[['sentinel', 'Summons']]], wards: [['wayfarer', 'Liner']], won: 'Done.', lost: 'Lost.' };
const pages = briefing(def, { flag: 'Your flagship', rank: 1, escorts: [], pilots: [{ id: 1, role: 'Interceptor' }], records: first.records });
assert.equal(pages.length, 3);
assert.match(pages[1], /Curfew \(Bastion\)[^\n]*held back/); assert.match(pages[1], /In your care: Liner/);
assert.match(pages[2], /Kite, Flyer Ada Renn: Interceptor/);
assert.match(briefing(def, { flag: 'F', rank: 1, escorts: [], pilots: [], records: {} })[2], /No fighters/);
const after = debriefing(def, { won: false, why: 'They got through.', seconds: 75, sunk: 1, foes: 2, shipsLost: 0, wards: 1, wardsHome: 0, pay: 0, rows: first.rows });
assert.match(after[0], /failed after 1:15/); assert.match(after[1], /Sable: craft lost/);
console.log('squadron ok');
