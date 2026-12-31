// Matched interior views of the purchasable capital hulls, for before/after comparison (VISUAL_STANDARDS.md).
// usage: node tools/capture-capital-interiors.cjs OUTDIR [desktop|phone] [hull,hull,...]
// ROOT=<checkout> captures another checkout (a worktree of main for the "before" set). Writes PNGs and stats.json.
const path = require('path'), fs = require('fs');
const ROOT = process.env.ROOT || path.resolve(__dirname, '..');
const lib = require(path.join(ROOT, 'tests/lib.cjs'));
const out = process.argv[2], touch = process.argv[3] === 'phone';
const hulls = (process.argv[4] || 'sentinel,wayfarer,bastion,resolute,pathfinder,aegis,horizon,ascendant,imperium,sanctuary,ark,citadel,colossus,dominion,eternity').split(',');
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const [b, p] = await lib.open({ w: touch ? 844 : 960, h: touch ? 390 : 540, touch, tap: touch });
  await p.startHalden(); await p.waitForTimeout(400);
  const stats = {};
  for (const hull of hulls) {
    const info = await p.evaluate(async hull => {
      const { G } = VB; G.story = 99; G.flags.orbit = G.flags.flown = 1; G.credits = 5000;
      G.flags.capitalFleet = { owned: { [hull]: { owned: true } }, active: hull };
      await VB.spawnAt('cinder', 'space'); VB.step(1 / 30);
      await VB.spawnAt('owned-capital-berth', 'space');
      for (let i = 0; i < 30; i++) VB.step(1 / 30);
      const pl = G.places.find(q => q.id === 'owned-capital-berth'), o = pl.cap.pos;
      return { areas: (pl.cap.dock.areas || null) && pl.cap.dock.areas.map(a => ({ x0: a.x0, x1: a.x1, z0: a.z0, z1: a.z1, y0: a.y0 })),
        floor: pl.y - o.y, spots: Object.fromEntries(Object.entries(pl.spots).map(([k, v]) => [k, [v.x - o.x, v.y - o.y, v.z - o.z]])), mouth: pl.cap.dock.mouth };
    }, hull);
    // Views in ship-local metres: [name, x, z, yaw]. yaw 0 looks toward the bow (-z).
    // The second view is 107 m forward of the middle of the bay: the quarterdeck (the Resolute's bridge, 155 m).
    const oz = info.mouth[2] - 35, views = [['hangar', 0, oz + 28, 0], hull === 'resolute' ? ['bridge', 0, oz - 155, 0] : ['quarterdeck', 0, oz - 107, 0]];
    if (info.areas) {
      const rooms = info.areas.filter(a => a.x1 - a.x0 > 24 && a.z1 < -117);
      rooms.sort((a, b2) => b2.z1 - a.z1);
      const corridor = info.areas.find(a => a.x1 - a.x0 <= 16 && a.z1 < -100);
      if (corridor) views.push(['corridor', 0, corridor.z1 - 1, 0]);
      rooms.forEach((r, i) => views.push([`room${i}`, 0, r.z1 - 2.5, 0]));
    } else if (hull !== 'resolute') views.push(['room', -6, oz - 109, .25]);
    for (const [name, x, z, yaw] of views) {
      const m = await p.evaluate(([x, z, yaw]) => {
        const { G, P } = VB, pl = G.places.find(q => q.id === 'owned-capital-berth'), o = pl.cap.pos;
        const at = { x: o.x + x, y: pl.y, z: o.z + z };
        P.body.p.set(at.x, at.y + .05, at.z); P.body.v.set(0, 0, 0); P.pos.set(at.x, at.y + 1.1, at.z);
        P.yaw = yaw + Math.PI; P.camYaw = yaw; P.camPitch = -.05;
        for (let i = 0; i < 20; i++) VB.step(1 / 30);
        for (let i = 0; i < 14; i++) VB.draw(); const r = VB.renderer.info; return { draws: r.render.calls, ktris: Math.round(r.render.triangles / 1000) };
      }, [x, z, yaw]);
      await p.waitForTimeout(250); await p.evaluate(() => VB.draw());
      await p.screenshot({ path: path.join(out, `${hull}-${name}.png`) });
      stats[`${hull}-${name}`] = m;
    }
    console.log(hull, JSON.stringify(Object.entries(stats).filter(([k]) => k.startsWith(hull + '-'))));
  }
  fs.writeFileSync(path.join(out, 'stats.json'), JSON.stringify(stats, null, 1));
  console.log('errors', p.errs.length);
  await b.close();
})();
