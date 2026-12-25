// Lift waypoints on the HUD in the real game: none at the start of a new game in Halden Terrace (whose freight lift top is
// unmarked), the right ones in the Sump, the Footings and the Silt, none again back in Halden, mission markers kept, and a
// lift still works by E. Reads the drawn markers (.mk.k-lift) after HUD frames. node tests/liftmarks.cjs
require('./lib.cjs').run(async p => {
  const look = () => p.evaluate(() => { for (let i = 0; i < 6; i++) VB.step(1 / 30); const vis = s => [...document.querySelectorAll(s)].filter(e => !e.hidden).map(e => e.querySelector('b')?.textContent || '');
    return { lifts: vis('.mk.k-lift').sort(), story: vis('.mk.k-story').length, mode: VB.G.mode, zone: VB.G.zone }; });
  const start = await look(); console.log(JSON.stringify(start));
  p.ok(start.mode === 'foot' && start.zone === 'city' && !start.lifts.length, `new game in Halden: no lift waypoint (${start.lifts})`);
  p.ok(start.story > 0, 'the first mission\'s waypoint still shows');
  const want = { sump: ['Lift down to Sumpward Reach', 'Lift down to the Footings', 'Lift down to the Silt'], footings: ['Lift up to the Silt', 'Lift up to the Silt', 'Lift up to the Sump', 'Lift up to the Undercroft', 'Lift up to the Undercroft'], silt: ['Lift down to the Footings', 'Lift down to the Footings', 'Lift up to the Sump'], halden: [] };
  for (const id of ['sump', 'footings', 'silt', 'halden']) {
    await p.evaluate(id => VB.spawnAt(id), id); const r = await look();
    p.ok(JSON.stringify(r.lifts) === JSON.stringify(want[id].slice().sort()), `${id}: ${r.lifts.length ? r.lifts.join('; ') : 'no lift waypoint'}`);
  }
  // the Sump's lift down to the Footings still takes the player there by E
  const ride = await p.evaluate(async () => { VB.spawnAt('sump'); const h = VB.G.handles.find(q => q.label === 'Lift down to the Footings'); VB.P.pos.set(h.pos.x, h.pos.y + 1.1, h.pos.z); for (let i = 0; i < 4; i++) VB.step(1 / 30);
    B.tap('KeyE'); for (let i = 0; i < 40; i++) { await new Promise(r => setTimeout(r, 50)); VB.step(1 / 30); } return VB.P.pos.y; });
  p.ok(ride < -880, `the Sump lift still goes down to the Footings by E (y ${ride.toFixed(0)})`);
}).catch(e => { console.log(e); process.exit(1); });
