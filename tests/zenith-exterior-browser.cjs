// Zenith's sphere in flight, by ordinary input: a ship flown at its side is stopped by the hull, and "Dock at" from behind
// goes over the dome and sets down in the bay.
// node tests/zenith-exterior-browser.cjs [phone]      pictures: tests/shots/zenith-exterior-*.png
const { run } = require('./lib.cjs');
run(async p => {
  const start = at => p.evaluate(at => { const { G } = VB; if (G.mode !== 'fly') { VB.spawnAt('zenith', 'space'); B.sim(.5); const v = G.vehicles.find(v => v.owned && v.zone === 'space'); VB.enter(v); for (let i = 0; i < 80 && G.mode !== 'fly'; i++) B.sim(.25); }
    const v = G.vehicles.find(v => v.owned && v.zone === 'space'), c = VB.caps.zenith.pos; v.pos.set(c.x + at[0], c.y + at[1], c.z + at[2]); v.q.set(0, 0, 0, 1); v.vel.set(0, 0, 0); v.hull = v.hullMax; B.sim(.6); return G.mode; }, at);
  await p.evaluate(() => { VB.G.story = 99; VB.G.flags.orbit = 1; });
  p.ok(await start([330, 30, -40]) === 'fly', 'flying beside the station');
  const side = await p.evaluate(async () => { const { G } = VB, v = G.vehicles.find(v => v.owned && v.zone === 'space'), c = VB.caps.zenith.pos.clone().add({ x: 0, y: 23, z: -40 }); let least = 1e9; for (let i = 0; i < 260 && G.mode === 'fly'; i++) { B.flyTo(c, .18); B.sim(.1); least = Math.min(least, v.pos.distanceTo(c)); if (i % 20 === 0) await new Promise(r => setTimeout(r)); } B.key('KeyW', false); B.key('KeyS', false); return { least: Math.round(least), mode: G.mode, alive: VB.P.alive }; });
  p.ok(side.least > 90 && side.least < 150, `the hull stops a ship at its own surface, 104 m out ${JSON.stringify(side)}`);
  await start([40, 60, -330]); await p.evaluate(() => { const v = VB.G.vehicles.find(v => v.owned && v.zone === 'space'); v.q.set(0, 1, 0, 0); v.vel.set(0, 0, 0); B.sim(1.2); }); await p.shot('zenith-exterior-rear');
  const far = await p.evaluate(() => B.prompt());
  const dock = await p.evaluate(async () => { const { G } = VB, v = G.vehicles.find(v => v.owned && v.zone === 'space'), c = VB.caps.zenith.pos.clone().add({ x: 0, y: 23, z: -40 }), hull = v.hull; B.tap('KeyE'); let least = 1e9, n = 0; for (; n < 900; n++) { B.sim(.1); if (v.pos.z < c.z + 90) least = Math.min(least, v.pos.distanceTo(c)); if (G.mode === 'foot' || v.landed) break; if (n % 20 === 0) await new Promise(r => setTimeout(r)); } return { mode: G.mode, docked: G.api.dockedAt?.(), least: Math.round(least), secs: n / 10, hull: [hull, v.hull] }; });
  p.ok(/^.*Dock at/.test(far), `offered the dock from behind: ${far}`);
  p.ok(dock.least > 112, `the autopilot went over the dome, never into it ${JSON.stringify(dock)}`);
  p.ok(dock.hull[1] === dock.hull[0], 'no scrape on the way');
  p.ok(dock.docked === 'zenith' || dock.mode === 'foot', `set down in the bay ${JSON.stringify(dock)}`); await p.shot('zenith-exterior-bay');
}, { phone: process.argv.includes('phone') });
