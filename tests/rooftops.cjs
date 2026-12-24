// Skyline tags (js/finds.js): every one is climbed to from its take-off node with the keys (jump, pack, forward).
// The harness places the player on the node and turns the camera towards the tag; everything after that is input.
require('./lib.cjs').run(async p => {
  const tags = await p.evaluate(async () => (await import('/js/finds.js')).finds().filter(f => f.kind === 'roof'));
  p.ok(tags.length >= 8, `${tags.length} tags in ${new Set(tags.map(t => t.district)).size} districts`);
  const before = await p.evaluate(() => ({ credits: VB.G.credits, n: VB.G.journal?.stats?.roofs || 0 }));
  let got = 0;
  for (const t of tags) {
    const r = await p.evaluate(async t => {
      const F = await import('/js/finds.js'), P = VB.P, found = () => F.finds().find(f => f.id === t.id).found;
      const key = (type, code) => window.dispatchEvent(new KeyboardEvent(type, { code, bubbles: true }));
      VB.spawnAt(t.district); VB.G.api.clearHeat(); P.body.p.set(t.from[0], t.from[1] + .1, t.from[2]); P.body.v.set(0, 0, 0); B.sim(1.5);
      // hold jump to leap and light the pack; walk forward once above the roof edge; let go over the tag
      for (let tries = 0; tries < 3 && !found(); tries++) {
        key('keydown', 'Space');
        for (let i = 0; i < 300 && !found(); i++) {
          const dx = t.x - P.pos.x, dz = t.z - P.pos.z, d = Math.hypot(dx, dz), high = P.body.p.y > t.y + .6;
          P.camYaw = Math.atan2(-dx, -dz);
          key(high && d > .8 ? 'keydown' : 'keyup', 'KeyW');
          if (P.body.p.y > t.y + 2 || (high && d < 1.5) || P.pack <= 0) key('keyup', 'Space');
          else if (P.body.p.y < t.y + 1 && P.pack > 0) key('keydown', 'Space');
          VB.step(1 / 60);
          if (i > 60 && P.body.ground && !found()) break;
        }
        key('keyup', 'Space'); key('keyup', 'KeyW'); B.sim(1.5);
      }
      return { found: found(), h: +(t.y - t.from[1]).toFixed(1), end: [Math.round(Math.hypot(t.x - P.pos.x, t.z - P.pos.z)), +(P.body.p.y - t.y).toFixed(1)] };
    }, t);
    if (r.found) got++;
    p.ok(r.found, `${t.id} (${t.district}, ${r.h} m up) reached${r.found ? '' : ' - ended ' + JSON.stringify(r.end)}`);
  }
  const after = await p.evaluate(() => ({ credits: VB.G.credits, n: VB.G.journal.stats.roofs || 0 }));
  p.ok(after.n === before.n + got, `journal counts the tags (${after.n})`);
  p.ok(after.credits - before.credits >= got * 90, `tags pay (${after.credits - before.credits} cr)`);
  await p.evaluate(() => B.sim(1));
  p.ok((await p.evaluate(() => VB.G.credits)) === after.credits, 'nothing is paid twice');
}).catch(e => { console.log(e); process.exit(1); });
