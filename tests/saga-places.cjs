// Every surveyed point in js/saga-places.js, in the running game: level ground at the recorded height, room to stand, and open sky in orbit.
require('./lib.cjs').run(async p => {
  const r = await p.evaluate(async () => {
    const { G } = VB, W = await import('/js/world.js'), U = await import('/js/universe.js'), { STANDS, SKY } = await import('/js/saga-places.js'), bad = [], wait = ms => new Promise(r => setTimeout(r, ms)); let n = 0;
    for (const [zone, home] of [['city', 'halden'], ['kharuun', 'ashwater'], ['elyndra', 'crownwater'], ['elyndra-orbit', 'chart-assembly'], ['chandra', 'chandra-votive'], ['habes', 'glassmere'], ['space', 'zenith']]) {
      await VB.spawnAt(home, zone); for (let i = 0; i < 40 && G.zone !== zone; i++) await wait(50); await wait(300); for (let i = 0; i < 10; i++) VB.step(1 / 30);
      if (G.zone !== zone) { bad.push(`${zone}: not reached`); continue; }
      for (const [id, pts] of Object.entries(STANDS[zone])) pts.forEach(([x, y, z], i) => { n++; const g = W.groundAt(x, y + 1.4, z); if (Math.abs(g - y) > .8) bad.push(`${zone}/${id} ${i}: ground ${g.toFixed(1)}, recorded ${y}`); if (W.solid(x, g + 1.1, z, .5, .7).length) bad.push(`${zone}/${id} ${i}: no room to stand`); });
    }
    for (const [zone, pts] of Object.entries(SKY)) pts.forEach(([x, y, z], i) => { n++; for (const w of U.destinationsFrom(zone)) if (Math.hypot(x - w.center.x, y - w.center.y, z - w.center.z) < w.entryRadius + 250) bad.push(`${zone} ${i}: inside ${w.name}`); });
    return { n, bad };
  });
  p.ok(!r.bad.length, `${r.n} points, ${r.bad.length} bad ${r.bad.slice(0, 12).join('; ')}`);
}).catch(e => { console.log(e); process.exit(1); });
