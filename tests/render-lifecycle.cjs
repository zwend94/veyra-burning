// Repeated travel through every world and quality tier must not leave GPU objects behind.
//   node tests/render-lifecycle.cjs [phone]
// Two laps are taken after a first one that fills the shared caches; each world must hold the same objects on both.
// phone also holds every lap to the 200 MiB Low memory target.
(async () => {
  const phone = process.argv.includes('phone');
  const [b, p] = await require('./lib.cjs').open(phone ? { w: 844, h: 390, touch: true } : { w: 640, h: 360 }), shader = [], laps = []; let bad = 0;
  p.on('console', m => { if (/THREE\.WebGLProgram|GL_INVALID|INVALID_/i.test(m.text())) shader.push(m.text().slice(0, 300)); });
  const say = (ok, text) => { console.log((ok ? 'ok    ' : 'FAIL  ') + text); if (!ok) bad++; };
  // performance.memory is one coarse figure cached for minutes. DevTools gives the live heap
  // after collection, plus the typed arrays that usedSize alone leaves out.
  const cdp = await p.context().newCDPSession(p), live = async () => { await cdp.send('HeapProfiler.collectGarbage'); const h = await cdp.send('Runtime.getHeapUsage'); return Math.round((h.usedSize + (h.backingStorageSize || 0)) / 104857.6) / 10; };
  await p.startHalden();
  const worlds = [['halden', 'city'], ['ashwater', 'kharuun'], [null, 'elyndra'], ['chandra-votive', 'chandra'], ['glassmere', 'habes'], ['cinder', 'space']];
  for (let lap = 0; lap < 3; lap++) {
    const row = {};
    for (const [id, zone] of worlds) {
      await p.evaluate(async ([id, zone]) => { const { G } = VB; if (G.mode === 'fly') G.mode = 'foot'; const pl = G.places.find(q => id ? q.id === id : q.zone === zone); await VB.spawnAt(pl.id, pl.zone); }, [id, zone]);
      for (let i = 0; i < 6; i++) { await p.sim(.2, 1 / 30); await p.waitForTimeout(40); }
      row[zone] = await p.evaluate(phone => {
        const { G, renderer } = VB; let drawn = 0;
        for (const q of phone ? [0] : [3, 1, 0, 2]) { G.quality = q; VB.remake(); VB.step(1 / 60); VB.draw(); drawn += renderer.info.render.calls > 0; }
        // The finishing pass can go and come back while playing.
        VB.configureGraphics({ finish: false }); VB.step(1 / 60); VB.draw(); VB.configureGraphics(); VB.step(1 / 60); VB.draw();
        const v = VB.graphicsResources(); return { drawn, geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures, programs: renderer.info.programs.length, gpuMiB: Math.round(Object.values(v.estimatedBytes).reduce((s, n) => s + n, 0) / 1048576) };
      }, phone);
      row[zone].heapMiB = await live();
    }
    laps.push(row);
  }
  for (const [, zone] of worlds) {
    const [, a, c] = laps.map(l => l[zone]);
    // Crowds and traffic differ a little between visits; a leak of a world, a target set or a sky per lap does not fit in this.
    say(c.geometries <= a.geometries * 1.08 + 12 && c.textures <= a.textures + 8 && c.programs <= a.programs + 4 && c.heapMiB <= a.heapMiB + 6, `${zone}: ${JSON.stringify(a)} then ${JSON.stringify(c)}`);
    if (phone) say(Math.max(...laps.map(l => l[zone].heapMiB)) <= 200, `${zone} stays within the 200 MiB Low target: ${laps.map(l => l[zone].heapMiB).join(', ')}`);
  }
  say(!shader.length && !p.errs.length, 'no shader or page errors ' + [...shader, ...p.errs].slice(0, 3).join(' | '));
  await b.close(); if (bad) process.exitCode = 1;
})().catch(e => { console.log(e); process.exit(1); });
