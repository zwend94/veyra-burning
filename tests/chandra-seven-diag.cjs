// TEMPORARY: which part of the page makes browser objects on the pinned Chromium
const { open } = require('./lib.cjs'); (async () => {
  for (const touch of [false, true]) {
    const [b, p] = await open({ w: touch ? 844 : 960, h: touch ? 390 : 540, touch }); console.log('DIAG', b.version(), touch ? 'touch' : 'desktop'); await p.startHalden();
    const cdp = await p.context().newCDPSession(p); await cdp.send('HeapProfiler.enable'); const read = async () => (await cdp.send('Runtime.getHeapUsage')).embedderHeapUsedSize / 1048576;
    const run = async (name, on, off, poll = true, how = 'walk') => { await p.evaluate(on || '0'); for (let i = 0; i < 2; i++) await cdp.send('HeapProfiler.collectGarbage'); const a = await read(); let top = a, live = true;
      const w = (async () => { while (live && poll) { top = Math.max(top, await read()); await new Promise(r => setTimeout(r, 60)); } })();
      await p.evaluate(async how => { const { P, G, step } = VB; for (let i = 0; i < 1200; i++) { if (how === 'walk') { P.camYaw += .01; step(1 / 60); } if (how === 'draw' && i % 120 === 0) VB.draw(); if (i % 6 === 0) await new Promise(r => setTimeout(r, how === 'wait' ? 17 : 0)); } }, how); live = false; await w; const z = await read(); top = Math.max(top, z);
      const d = await cdp.send('Memory.getDOMCounters'); console.log('DIAG', (touch ? 'touch ' : 'desktop ') + name.padEnd(18), 'start', a.toFixed(0), 'peak', top.toFixed(0), 'end', z.toFixed(0), JSON.stringify(d)); await p.evaluate(off || '0'); };
    const C = 'CanvasRenderingContext2D.prototype', stub = k => [`window.__f=${C}.${k};${C}.${k}=()=>{}`, `${C}.${k}=window.__f`];
    await run('walk'); await run('walk, no polling', '', '', false); await run('idle page', '', '', true, 'wait'); await run('3D draw only', '', '', true, 'draw');
    if (!touch) { await run('hud hidden', "document.getElementById('hud').hidden=true", "document.getElementById('hud').hidden=false");
      const find = "window.__r=[...document.querySelectorAll('canvas')].find(c=>c.width===c.height&&c.width<600&&c.clientWidth);"; await run('minimap hidden', find + "__r.style.display='none'", "__r.style.display=''");
      for (const k of ['fillRect', 'fill', 'stroke', 'save', 'clip', 'clearRect', 'arc']) await run('no ' + k, ...stub(k));
      await run('no conic', `window.__f=${C}.createConicGradient;${C}.createConicGradient=undefined`, `${C}.createConicGradient=window.__f`); await run('walk again'); }
    await b.close();
  }
})().catch(e => { console.log('DIAG ERR', e.stack); process.exit(1); });
