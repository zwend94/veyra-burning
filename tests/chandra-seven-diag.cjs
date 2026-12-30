// TEMPORARY: what makes browser objects on an idle page, on the pinned Chromium
const { open } = require('./lib.cjs'), log = (...a) => console.log('DIAG', ...a); (async () => {
  for (const touch of [false, true]) {
    const [b, p] = await open({ w: touch ? 844 : 960, h: touch ? 390 : 540, touch }), who = touch ? 'touch' : 'desktop'; log(b.version(), who);
    await p.addInitScript(() => { const A = window.AudioContext; window.__ac = []; window.AudioContext = class extends A { constructor(...a) { super(...a); window.__ac.push(this); } }; });
    await p.reload(); await p.waitForFunction(() => window.VB && !document.getElementById('boot'), null, { polling: 100, timeout: 60000 });
    let cdp = await p.context().newCDPSession(p); const go = async () => { await cdp.send('HeapProfiler.enable'); await cdp.send('Performance.enable'); }; await go();
    const read = async () => (await cdp.send('Runtime.getHeapUsage')).embedderHeapUsedSize / 1048576, met = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(x => [x.name, x.value]));
    const idle = async (name, on, off, poll = true) => { if (on) await p.evaluate(on); for (let i = 0; i < 2; i++) await cdp.send('HeapProfiler.collectGarbage'); const a = await read(), m = await met(), seen = []; for (let i = 0; i < 3; i++) { await new Promise(r => setTimeout(r, 1000)); if (poll) seen.push((await read()).toFixed(0)); }
      const z = await read(), n = await met(); log(who, name.padEnd(20), a.toFixed(0), '->', z.toFixed(0), 'each second', seen.join(' '), ['LayoutCount', 'RecalcStyleCount', 'Frames', 'TaskDuration', 'ScriptDuration'].map(k => k + '+' + (n[k] - m[k]).toFixed(2)).join(' ')); if (off) await p.evaluate(off); };
    await p.evaluate(() => { window.__m = { mousemove: 0, pointermove: 0, still: 0 }; for (const k of ['mousemove', 'pointermove']) addEventListener(k, e => { __m[k]++; if (k === 'mousemove' && !e.movementX && !e.movementY) __m.still++; }, true); });
    const moves = async name => log(who, name, await p.evaluate(() => { const r = JSON.stringify({ locked: document.pointerLockElement?.tagName || null, ...__m }); for (const k in __m) __m[k] = 0; return r; }));
    await idle('title screen'); await moves('title'); await p.startHalden(); await moves('starting'); await idle('pointer held'); await moves('pointer held');
    await idle('pointer released', 'document.exitPointerLock()'); await moves('pointer released'); await idle('still released'); await moves('still released');
    if (!touch) { await p.mouse.click(480, 270); await p.waitForTimeout(300); await moves('clicked'); await idle('held again'); await moves('held again'); }
    await p.goto('about:blank'); cdp = await p.context().newCDPSession(p); await go(); await idle('empty page'); await b.close();
  }
})().catch(e => { log('ERR', e.stack); process.exit(1); });
