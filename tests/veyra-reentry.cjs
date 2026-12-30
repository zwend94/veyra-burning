// Market Rise in the running game: leave for orbit and come back, change quality, fly low along the street, and count
// who is walking on it. node tests/veyra-reentry.cjs [phone]   Software-browser evidence; not a device or frame-rate result.
// Keep two desktop returns. The owner's one-return software check passed, but at High a later return ran out of memory
// (the second here, the third on pre-architecture main 41386da). This longer diagnostic remains outstanding.
(async () => {
  const phone = process.argv[2] === 'phone', q = phone ? 0 : 2, [b, p] = await require('./lib.cjs').open(phone ? { w: 844, h: 390, touch: true } : { w: 960, h: 540 });
  let bad = 0; const ok = (c, t) => { console.log((c ? 'ok    ' : 'FAIL  ') + t); if (!c) bad++; };
  try {
    await p.startHalden(); await p.waitForTimeout(300);
    const look = q => p.evaluate(async q => {
      const { G, P, cam, renderer, step } = VB, { fabricStats } = await import('/js/metropolitan-fabric.js'), { assetResources } = await import('/js/asset-library.js');
      if (q != null && G.quality !== q) { G.quality = q; VB.remake(); }
      if (G.place?.id !== 'anchorage' || G.zone !== 'city') VB.spawnAt('anchorage');
      const { placePlayer } = await import('/js/player.js'); placePlayer(-1120, 33, -1252, 0);
      for (let i = 0; i < 12; i++) { step(1 / 30); if (i % 3 === 0) VB.draw(); await new Promise(r => setTimeout(r, 150)); }
      cam.position.set(-1130, 36, -1252); cam.lookAt(-1010, 48, -1262); cam.updateMatrixWorld(true); VB.draw();
      const m = renderer.info, s = fabricStats(); return { draws: m.render.calls, geometries: m.memory.geometries, textures: m.memory.textures, heap: Math.round(performance.memory.usedJSHeapSize / 1048576), models: s.models, plain: s.plain, street: s.street, leases: assetResources().leases };
    }, q);
    const away = () => p.evaluate(async () => { VB.spawnAt('cinder'); for (let i = 0; i < 6; i++) VB.step(1 / 30); VB.draw(); const { fabricStats } = await import('/js/metropolitan-fabric.js'), s = fabricStats(); return { zone: VB.G.zone, street: s.street, models: s.models, cloth: s.cloth }; });
    const seen = [await look(q)]; console.log('first ', JSON.stringify(seen[0]));
    for (let i = 0; i < (phone ? 3 : 2); i++) { const gone = await away(); ok(gone.zone !== 'city' && !gone.street && !gone.models && !gone.cloth, `away ${i + 1} ${JSON.stringify(gone)}`); seen.push(await look()); console.log('back  ', JSON.stringify(seen.at(-1))); }
    ok(seen.every(s => s.street && (phone ? s.models === 0 : s.models === seen[1].models)), 'the street and its models come back each time');
    console.log('geometries', seen.map(s => s.geometries).join(' '));
    if (!phone) { const low = await look(0), high = await look(2); ok(low.models === 0 && low.plain > 0, 'low keeps the plain fronts'); ok(high.models === seen[1].models && high.plain === 0, 'high brings the models back'); }
    const fly = await p.evaluate(async () => {
      const { G, P, step } = VB, v = G.vehicles.find(v => v.owned); VB.enter(v); G.mode = 'fly'; const V = P.pos.constructor, pts = [[-1145, 42, -1180], [-1145, 44, -1252], [-1010, 60, -1255], [-1008, 66, -1306], [-1080, 78, -1310], [-1100, 84, -1400]]; let hits = 0;
      const W = await import('/js/world.js'); for (let k = 1; k < pts.length; k++) for (let t = 0; t <= 1; t += .05) { const x = pts[k - 1].map((a, i) => a + (pts[k][i] - a) * t); v.pos.set(...x); v.vel.set(0, 0, 0); v.group.position.copy(v.pos); if (W.solid(...x, 3, 1.5).length) hits++; }
      VB.draw(); G.mode = 'foot'; return hits;
    }); ok(fly === 0, `a craft 3 m each way clears the street from the port to the market (${fly} touches)`);
    await look(q);
    const crowd = await p.evaluate(async () => { const { G, step } = VB, { RISE_WALKS } = await import('/js/metropolitan-plan.js'); let most = 0; for (let i = 0; i < 1500; i++) { step(1 / 30); if (i % 15 === 0) { let n = 0; for (const pl of G.places) if (RISE_WALKS[pl.id] && pl.zone === 'city') { const from = pl.nodes.length - RISE_WALKS[pl.id].nodes.length; for (const a of pl.people || []) if (!a.in && a.n >= from) n++; } most = Math.max(most, n); } } return most; });
    console.log('people on the rise at once, most seen in 50 s:', crowd);
    ok(!p.errs.length, `no page errors ${p.errs.slice(0, 2)}`);
  } finally { await b.close(); }
  process.exitCode = bad ? 1 : 0;
})().catch(e => { console.log(e); process.exit(1); });
