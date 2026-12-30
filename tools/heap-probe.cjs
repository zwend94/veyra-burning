#!/usr/bin/env node
// Why a heap reading is high. The browser budgets read memory without forcing a
// collection, so they count garbage as well as what the game holds.
//   node tools/heap-probe.cjs [repo] [desktop|touch] [--buffers]
// Prints, on arrival at Sevenbridge, the raw reading and the reading after a
// forced collection (raw - live = garbage). --buffers instead lists the typed
// arrays the trip dropped without freeing, by the code that made them.
const path = require('path'), args = process.argv.slice(2), buffers = args.includes('--buffers'), touch = args.includes('touch');
const repo = path.resolve(args.find(a => !a.startsWith('--') && a !== 'touch' && a !== 'desktop') || path.join(__dirname, '..'));
require(path.join(repo, 'tests/lib.cjs')).run(async p => {
  if (buffers) await p.addInitScript(() => {
    const dead = window.__dead = new Map(), record = new WeakMap(), gone = new FinalizationRegistry(h => { if (h[1]) dead.set(h[0], (dead.get(h[0]) || 0) + h[1]); });
    const transfer = ArrayBuffer.prototype.transfer; ArrayBuffer.prototype.transfer = function (n) { const h = record.get(this); if (h) h[1] = 0; return transfer.call(this, n); }; // freed on purpose: not garbage
    for (const T of ['Float32Array', 'Float64Array', 'Uint8Array', 'Uint16Array', 'Uint32Array', 'Int8Array']) {
      const Own = window[T]; const Traced = window[T] = new Proxy(Own, { construct(t, a, nt) {
        const o = Reflect.construct(t, a, nt === Traced ? t : nt);
        if (o.byteLength > 2000 && !(a[0] instanceof ArrayBuffer)) { const h = [new Error().stack.split('\n').slice(2, 7).map(l => l.replace(/^\s*at /, '').replace(/https?:\S*\//, '').trim()).join(' < '), o.byteLength]; gone.register(o, h); record.set(o.buffer, h); }
        return o;
      } }); Own.prototype.constructor = Traced;
    }
  });
  await p.evaluate(() => { localStorage.clear(); sessionStorage.clear(); }); await p.reload();
  await p.waitForFunction(() => window.VB && !document.getElementById('boot'), null, { polling: 100, timeout: 60000 }); await p.startHalden();
  const cdp = await p.context().newCDPSession(p), mb = v => Math.round((v || 0) / 1048576), collect = async () => { for (let i = 0; i < 2; i++) await cdp.send('HeapProfiler.collectGarbage'); await p.waitForTimeout(500); };
  const read = async () => { const h = await cdp.send('Runtime.getHeapUsage'); return { js: mb(h.usedSize), buffers: mb(h.backingStorageSize), browser: mb(h.embedderHeapUsedSize), total: mb(h.usedSize + (h.backingStorageSize || 0) + (h.embedderHeapUsedSize || 0)) }; };
  await cdp.send('HeapProfiler.enable'); if (buffers) { await collect(); await p.evaluate(() => window.__dead.clear()); }
  await p.evaluate(async () => {
    const { G, enter, step } = VB, { surfaceFor } = await import('/js/universe.js'), wait = ms => new Promise(r => setTimeout(r, ms)), settle = async () => { for (let i = 0; i < 300 && G.crossing; i++) await wait(20); };
    const world = surfaceFor('chandra'); enter(G.vehicles.find(v => v.owned)); G.api.toSpace(); await settle(); G.api.openMap(); await wait(250);
    const row = [...document.querySelectorAll('.places li')].find(li => li.querySelector('b')?.textContent === 'Chandra'); [...row.querySelectorAll('button')].find(b => /skip drive/i.test(b.textContent)).click(); await wait(300);
    for (let i = 0; i < 900 && G.skip; i++) { step(1 / 60); if (i % 30 === 0) await wait(0); }
    G.veh.pos.copy(world.center); G.veh.pos.z += world.entryRadius - 10; G.veh.vel.set(0, 0, 0); for (let i = 0; i < 3 && !G.crossing; i++) step(1 / 60); await settle();
    const pad = G.places.find(q => q.id === 'chandra-sevenbridge').pads[0], from = pad.clone().set(60, 190, 420), to = pad.clone().setY(pad.y + 30);
    for (let i = 0; i <= 160; i++) { G.veh.pos.lerpVectors(from, to, i / 160); G.veh.vel.set(0, 0, 0); step(1 / 60); }
  });
  p.ok(await p.evaluate(() => VB.G.zone === 'chandra'), 'arrived at Sevenbridge');
  if (!buffers) { await p.waitForTimeout(1500); const raw = await read(); await collect(); console.log('MB raw ', JSON.stringify(raw)); console.log('MB live', JSON.stringify(await read())); return; }
  await collect(); const rows = await p.evaluate(() => [...window.__dead].sort((a, b) => b[1] - a[1]));
  console.log(`dropped without being freed: ${(rows.reduce((s, r) => s + r[1], 0) / 1048576).toFixed(1)} MB`); for (const [k, v] of rows.slice(0, 20)) console.log((v / 1048576).toFixed(1).padStart(6), k.slice(0, 200));
}, { w: touch ? 844 : 960, h: touch ? 390 : 540, touch, tap: touch, freePointer: true });
