// Exact read-only parity between native faction work and mission discovery.
import assert from 'node:assert/strict';
import { imp } from './node-dom.mjs';
const { G, V3 } = await imp('core.js');
const F = await imp('factions.js'), R = await imp('rpg.js');
const { createFactionLife, factionWorkOffers } = await imp('factionlife.js');
R.rpgLoad(undefined);
let menu, accepted;
const life = createFactionLife({
  later: f => f, choose: (who, sub, text, rows) => { menu = rows; },
  makeJob: kind => ({ kind }), offerJob: (who, sub, text, j) => { accepted = j.kind; },
  worth: n => n, CITY: ['halden', 'glass', 'court'], PNAME: { halden: 'Halden', glass: 'Glass', court: 'Court' },
  smuggle: () => ({ steps: [] }), posOf: () => V3(), off: (p, x, y, z) => V3(x, y, z),
});
const expected = {
  kindling: ['Dead drops', 'Break the picket'], dominion: ['Unlicensed collectors', 'The revenue barge'],
  syndicate: ['Collections', 'The quiet lane'], traders: ['The stall round', 'See the hauler home'],
};
G.flags = {};
assert.deepEqual(life.offers(), [], 'old save and nonmember offer no faction work');
assert.deepEqual(G.flags, {}, 'reading legacy save does not create membership records');
assert.deepEqual(factionWorkOffers('unknown'), []);
for (const f of F.IDS) for (let rank = 0; rank <= 4; rank++) {
  G.flags = { fac: { in: { [f]: rank }, service: { [f]: 8 }, out: {} } };
  const before = JSON.stringify(G.flags), credits = G.credits;
  const random = Math.random; Math.random = () => { throw Error('a journal read must not roll the next contract'); };
  let slate;
  try { slate = life.offers(); } finally { Math.random = random; }
  assert.equal(JSON.stringify(G.flags), before);
  assert.equal(G.credits, credits);
  assert.deepEqual(slate.map(o => o.title), expected[f].slice(0, Math.min(2, rank)));
  assert.ok(slate.every(o => o.who === F.FACTION[f].rep && o.faction === f));
  const rows = life.services(F.FACTION[f].rep, false);
  const work = rows.find(r => r.t === 'Faction work');
  assert.equal(!!work, rank > 0, 'the representative has work exactly when the journal does');
  if (!rank) continue;
  assert.equal(life.services(F.FACTION[f].rep, true).find(r => r.t === 'Faction work').off, true, 'busy still blocks actual acceptance');
  menu = accepted = null;
  work.f();
  if (rank === 1) assert.equal(accepted, slate[0].kind);
  else {
    assert.deepEqual(menu.slice(0, 2).map(r => r.t), slate.map(o => o.title));
    for (let i = 0; i < 2; i++) { menu[i].f(); assert.equal(accepted, slate[i].kind); }
  }
  for (const o of slate) {
    const j = life.jobs[o.kind](() => .2);
    assert.equal(j.title, o.title); assert.equal(j.rank, o.rank); assert.equal(j.faction, f);
  }
}
G.flags = { fac: { in: { traders: 2, syndicate: 1 }, service: {}, out: {} } };
const both = life.offers();
assert.equal(both.length, 3);
assert.equal(new Set(both.map(o => o.kind)).size, 3);
delete G.flags.fac.in.traders;
assert.deepEqual(life.offers().map(o => o.kind), ['fac_syndicate1'], 'resigned membership immediately drops discoverable work');
console.log('Faction contract discovery: all four factions / five ranks, menu/title/rank parity, busy and membership gates, zero saved or RNG mutation.');
