// Every graphics setting must draw a readable picture without shader errors, on foot and in flight.
(async () => {
  const [b, p] = await require('./lib.cjs').open({ w: 640, h: 360 }), errs = []; p.on('console', m => { if (/THREE\.|shader|GL_INVALID|INVALID_/i.test(m.text()) && !/ReadPixels/.test(m.text())) errs.push(m.text().slice(0, 300)); }); let bad = 0;
  await p.startHalden(); await p.waitForTimeout(400);
  const released = await p.evaluate(async () => {
    const { UnrealBloomPass } = await import('three/addons/postprocessing/UnrealBloomPass.js');
    const { OutputPass } = await import('three/addons/postprocessing/OutputPass.js');
    const passes = [UnrealBloomPass, OutputPass].map(Pass => Pass.prototype);
    const original = passes.map(pass => pass.dispose), counts = [0, 0];
    passes.forEach((pass, i) => {
      pass.dispose = function () { counts[i]++; return original[i].call(this); };
    });
    try {
      VB.G.quality = 1;
      VB.remake();
      const before = counts.slice();
      for (const quality of [2, 3, 0]) {
        VB.G.quality = quality;
        VB.remake();
      }
      return counts.every((n, i) => n - before[i] === 3);
    } finally {
      passes.forEach((pass, i) => { pass.dispose = original[i]; });
    }
  });
  if (!released) bad++;
  console.log((released ? 'ok    ' : 'FAIL  ') + 'quality switches release the old bloom targets and output material');
  for (const q of [0, 1, 2, 3]) {
    const r = await p.evaluate(async q => { const { G, renderer } = VB, o = []; G.mode === 'fly' && (G.mode = 'foot'); VB.spawnAt('halden'); G.quality = q; VB.env.force = 1; VB.remake(); for (const fly of [0, 1]) { if (fly) VB.enter(G.vehicles.find(v => v.owned)); for (let i = 0; i < 30; i++) VB.step(1 / 30); const t = performance.now(); VB.draw(); const c = document.createElement('canvas'); c.width = 64; c.height = 36; const x = c.getContext('2d'); x.drawImage(renderer.domElement, 0, 0, 64, 36); const d = x.getImageData(0, 0, 64, 36).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += d[i] + d[i + 1] + d[i + 2]; o.push([+(s / 64 / 36 / 765).toFixed(3), Math.round(performance.now() - t)]); } return o; }, q);
    const ok = r.every(k => k[0] > .05 && k[0] < .9); if (!ok) bad++; console.log(`${ok ? 'ok    ' : 'FAIL  '}quality ${q}: brightness, software-rendered ms ${JSON.stringify(r)}`);
  }
  for (const e of [...errs, ...p.errs].slice(0, 4)) console.log('FAIL  ' + e); if (errs.length || p.errs.length || bad) process.exitCode = 1; else console.log('ok    no shader or page errors'); await b.close();
})().catch(e => { console.log(e); process.exit(1); });
