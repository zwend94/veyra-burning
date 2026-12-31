// Low gives Veyra's capital hulls back on the ground. The climb must return all of them before anything is seen,
// with collision, docks, targets and battle damage untouched throughout.
//   node tests/fleet-residency.cjs [phone]
(async () => {
  const phone = process.argv.includes('phone');
  const [b, p] = await require('./lib.cjs').open(phone ? { w: 844, h: 390, touch: true } : { w: 640, h: 360 }); let bad = 0;
  const say = (ok, text) => { console.log((ok ? 'ok    ' : 'FAIL  ') + text); if (!ok) bad++; };
  await p.startHalden();
  const out = await p.evaluate(async () => {
    const { G, caps, step } = VB, { solid } = await import('/js/world.js'), wait = ms => new Promise(r => setTimeout(r, ms));
    G.quality = 0; VB.remake();
    // What the hulls draw, and what the game knows about them without their meshes.
    const drawn = () => Object.fromEntries(Object.entries(caps).map(([id, c]) => { let n = 0; for (const g of [c.fore, c.aft, c.spin]) g?.traverse(o => { if (o.geometry) n += (o.geometry.index ?? o.geometry.attributes.position)?.count ?? 0; }); return [id, n]; }));
    const known = () => JSON.stringify(Object.entries(caps).map(([id, c]) => [id, c.alive, c.locked, c.shielded, c.boxes.length, c.dock?.floorY, c.pos.toArray(), solid(c.pos.x, c.pos.z, 60, 'space').length]));
    const total = o => Object.values(o).reduce((s, n) => s + n, 0);
    // Every frame rendered in orbit is checked: none may be drawn with a hull missing.
    let bare = 0, frames = 0; const { renderer } = VB, render = renderer.render.bind(renderer);
    renderer.render = (...a) => { if (G.zone === 'space' && full) { frames++; if (total(drawn()) < full) bare++; } return render(...a); };
    const trip = async (go, zone) => { bare = frames = 0; go(); for (let i = 0; i < 400 && (G.crossing || G.zone !== zone); i++) { step(1 / 60); VB.draw(); await wait(10); } for (let i = 0; i < 4; i++) { step(1 / 60); VB.draw(); } return { zone: G.zone, bare, frames }; };
    let full = 0; const laps = [];
    await VB.spawnAt('cinder', 'space'); full = total(drawn()); const first = drawn();
    caps.sorrow.alive = false; caps.sorrow.group.visible = false; caps.relay2.locked = true; const before = known();
    for (let lap = 0; lap < 3; lap++) {
      await VB.spawnAt('halden', 'city'); step(1 / 60);
      const ground = total(drawn()), groundKnown = known();
      const v = G.vehicles.find(v => v.owned && v.zone === 'city'); VB.enter(v);
      const up = await trip(() => { G.api.toSpace(); }, 'space');
      laps.push({ ground, up, same: JSON.stringify(drawn()) === JSON.stringify(first), kept: groundKnown === before && known() === before });
    }
    // Higher tiers keep them, and fly from the same resident set.
    await VB.spawnAt('cinder', 'space'); G.quality = 2; await VB.spawnAt('halden', 'city'); const high = total(drawn());
    return { full, laps, high, visibleFromCity: (() => { let r = caps.cinder.group; while (r.parent?.parent) r = r.parent; return r.visible; })() };
  });
  const zenith = out.laps[0].ground; // the station's permanent halves
  say(out.full > 100000 && zenith < out.full * .1, `the hulls leave with the climb down: ${out.full} vertices in orbit, ${zenith} on the ground`);
  say(!out.visibleFromCity, 'nothing of this orbit is drawn from the city, so nothing disappears from its sky');
  for (const [i, l] of out.laps.entries()) say(l.up.zone === 'space' && l.up.frames > 0 && !l.up.bare && l.same && l.kept && l.ground === zenith, `climb ${i + 1}: ${JSON.stringify(l)}`);
  say(out.high === out.full, 'High keeps them on the ground');
  say(!p.errs.length, 'no page errors ' + p.errs.slice(0, 2).join(' | '));
  await b.close(); if (bad) process.exitCode = 1;
})().catch(e => { console.log(e); process.exit(1); });
