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
    await idle('title screen'); await p.startHalden(); await idle('in game'); if (touch) { await b.close(); continue; } await idle('in game, no polling', '', '', false);
    await idle('audio paused', 'Promise.all(__ac.map(a=>a.suspend()))', 'Promise.all(__ac.map(a=>a.resume()))');
    await idle('3D canvas hidden', "VB.renderer.domElement.style.display='none'", "VB.renderer.domElement.style.display=''");
    await idle('hud hidden', "document.getElementById('hud').hidden=true", "document.getElementById('hud').hidden=false");
    await idle('page hidden', "document.body.style.display='none'", "document.body.style.display=''"); await idle('in game again');
    // what the browser does during three idle seconds
    const ev = new Map(); cdp.on('Tracing.dataCollected', d => { for (const e of d.value) { const k = e.name + ' [' + e.cat.slice(0, 40) + ']', q = ev.get(k) || [0, 0]; q[0]++; q[1] += e.dur || 0; ev.set(k, q); } });
    try { await cdp.send('Tracing.start', { transferMode: 'ReportEvents', categories: 'blink,cc,devtools.timeline,v8,webaudio,media,toplevel,viz' }); await new Promise(r => setTimeout(r, 3000)); const end = new Promise(r => cdp.once('Tracing.tracingComplete', r)); await cdp.send('Tracing.end'); await end; for (const [k, v] of [...ev].sort((x, y) => y[1][0] - x[1][0]).slice(0, 28)) log(who, 'trace', String(v[0]).padStart(6), (v[1] / 1000).toFixed(0).padStart(6) + 'ms', k); } catch (e) { log('trace failed', e.message.slice(0, 160)); }
    await p.goto('about:blank'); cdp = await p.context().newCDPSession(p); await go(); await idle('empty page'); await b.close();
  }
})().catch(e => { log('ERR', e.stack); process.exit(1); });
