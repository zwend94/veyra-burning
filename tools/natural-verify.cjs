// Matched gameplay views for the natural-environment kits: one fixed standing view per world and distance, with the
// draw calls, triangles, GPU objects, JS heap and what is left after leaving and returning. Run the same file on two
// source trees (a worktree of main and this branch) and compare the two JSON files.
//   node tools/natural-verify.cjs OUTDIR LABEL [kharuun|chandra|habes]...   (software GL, quality 2; add `phone` for quality 0)
const fs = require('fs'), path = require('path');
const phone = process.argv.includes('phone'), args = process.argv.slice(2).filter(a => a !== 'phone');
const [out, label, ...only] = args, worlds = only.length ? only : ['kharuun', 'chandra', 'habes'];
const yawTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
// [zone place, zone, views: [name, x, z, lookX, lookZ]]
const VIEWS = {
  kharuun: ['ashwater', 'kharuun', [['near', 120, -215, 160, -280], ['mid', 40, -140, 150, -270], ['far', -20, -60, 150, -270]]],
  chandra: ['chandra-votive', 'chandra', [['near', -250, 40, -290, 10], ['mid', -150, 60, -290, 0], ['far', -60, 70, -290, 0]]],
  habes: ['glassmere', 'habes', [['near', 0, 22, 0, 60], ['mid', 0, -20, 0, 60], ['far', 0, -90, 0, 60]]],
};
require('./../tests/lib.cjs').run(async p => {
  fs.mkdirSync(out, { recursive: true });
  const result = { label, phone, worlds: {} }, cdp = await p.context().newCDPSession(p);
  // live heap after a forced collection, through the debugger protocol: what is kept, not what is waiting to be collected
  const measure = async () => { const r = await p.evaluate(() => { VB.draw(); const i = VB.renderer.info; return { draws: i.render.calls, ktris: Math.round(i.render.triangles / 100) / 10, geometries: i.memory.geometries, textures: i.memory.textures }; }); await cdp.send('HeapProfiler.collectGarbage'); r.liveHeapMB = +((await cdp.send('Runtime.getHeapUsage')).usedSize / 1048576).toFixed(1); return r; };
  for (const w of worlds) {
    const [place, zone, views] = VIEWS[w], r = result.worlds[w] = {};
    await p.evaluate(([a, b]) => VB.spawnAt(a, b), [place, zone]); await p.settleScene(); await p.waitForTimeout(500);
    for (const [name, x, z, lx, lz] of views) {
      await p.evaluate(async ([x, z, yaw, zone]) => { const mod = await import('/js/' + (zone === 'kharuun' ? 'khland' : zone === 'chandra' ? 'chandra-data' : 'habes-data') + '.js'); const { placePlayer } = await import('/js/player.js'); placePlayer(x, mod.height(x, z), z, yaw); for (let i = 0; i < 90; i++) VB.step(1 / 30); VB.draw(); }, [x, z, yawTo(x, z, lx, lz), zone]);
      await p.waitForTimeout(400); r[name] = await measure();
      await p.screenshot({ path: path.join(out, `${label}-${w}-${name}.png`) });
    }
    // ordinary traversal: walk the length of the view and record the worst frame draw count
    r.walk = await p.evaluate(async ([x, z, lx, lz]) => { const { P } = await import('/js/player.js'); let worst = 0; for (let k = 0; k < 6; k++) { for (let i = 0; i < 40; i++) VB.step(1 / 30); VB.draw(); worst = Math.max(worst, VB.renderer.info.render.calls); } return { worstDraws: worst }; }, views[0].slice(1));
    // disposal: leave the world, return, and compare GPU objects
    const before = (await measure()).geometries;
    await p.evaluate(() => VB.spawnAt('halden', 'city')); await p.settleScene(); r.away = (await measure()).geometries;
    await p.evaluate(([a, b]) => VB.spawnAt(a, b), [place, zone]); await p.settleScene(); r.back = (await measure()).geometries; r.geometriesBefore = before;
  }
  fs.writeFileSync(path.join(out, `${label}.json`), JSON.stringify(result, null, 1)); console.log(JSON.stringify(result));
  p.ok(p.errs.length === 0, 'no page errors');
}, { w: phone ? 844 : 960, h: phone ? 390 : 540, touch: phone, freePointer: true }).catch(e => { console.error(e); process.exit(1); });
