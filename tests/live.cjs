// The game on its own frame loop, in real time: nothing calls VB.step or VB.draw. Complements the deterministic tests,
// which stop the loop (tests/lib.cjs). node tests/live.cjs desktop|phone      exits 1 on any failure
// Checks: startup, the title screen's loop, new game, frame loop and game clock in play, the W key or the touch stick
// moving the player, pictures that keep drawing and change, pause and resume (a legitimate stop, then running again),
// uncaught page errors. Heap and frame rate are printed; a missing measurement is printed as UNAVAILABLE.
// VB_LIVE_FAULT=noloop|noinput|norender|pageerror breaks the game on purpose after new game: each must make this exit 1
// (negative controls, QA_REPORT.md).
const { classify, pictures, telemetry } = require('./liveness.cjs');
const VIEWS = { desktop: { w: 1280, h: 800 }, phone: { w: 400, h: 860, touch: true, tap: true } }, name = process.argv[2] || 'desktop', view = VIEWS[name], fault = process.env.VB_LIVE_FAULT || '';
if (!view) { console.log(`FAIL  unknown view ${name}; use ${Object.keys(VIEWS).join(' or ')}`); process.exit(1); }

// Runs before the game's scripts: counts the frames the game's own loop runs and, on request, reads the canvas
// right after a frame drew (the only moment a WebGL canvas without preserveDrawingBuffer can be read).
function instrument() {
  const raw = window.requestAnimationFrame.bind(window), L = window.__live = { frames: 0, drop: false, want: 0, every: 3, pics: [] };
  const read = () => {
    const cv = document.querySelector('#view') || document.querySelector('canvas'); if (!cv || !cv.width) return null;
    const c = L.c || (L.c = document.createElement('canvas')); c.width = 64; c.height = 36; const x = c.getContext('2d', { willReadFrequently: true });
    x.clearRect(0, 0, 64, 36); x.drawImage(cv, 0, 0, 64, 36); const d = x.getImageData(0, 0, 64, 36).data; let s = 0, s2 = 0, h = 2166136261;
    for (let i = 0; i < d.length; i += 4) { const l = (.2126 * d[i] + .7152 * d[i + 1] + .0722 * d[i + 2]) / 255; s += l; s2 += l * l; h = Math.imul(h ^ (d[i] >> 3) ^ (d[i + 1] >> 3 << 5) ^ (d[i + 2] >> 3 << 10), 16777619); }
    const n = d.length / 4, m = s / n; return { lum: +m.toFixed(3), con: +Math.sqrt(Math.max(0, s2 / n - m * m)).toFixed(3), hash: h >>> 0 };
  };
  window.requestAnimationFrame = cb => raw(t => { if (L.drop) return; cb(t); L.frames++; if (L.want > 0 && L.frames % L.every === 0) { L.want--; try { L.pics.push(read()); } catch (e) { L.pics.push({ err: String(e) }); } } });
}

const FAULTS = {
  noloop: () => { __live.drop = true; }, // the production loop stops: no callback runs again
  noinput: () => { for (const k of ['keydown', 'keyup', 'touchstart', 'touchmove', 'touchend']) window.addEventListener(k, e => e.stopImmediatePropagation(), true); },
  norender: () => { VB.renderer.forceContextLoss(); },
  pageerror: () => { setTimeout(() => { throw new Error('live.cjs injected page error'); }, 0); },
};

(async () => {
  let bad = 0; const ok = (c, t) => { console.log((c ? 'ok    ' : 'FAIL  ') + t); if (!c) bad++; }, fmt = c => `${c.state}${c.why ? ' (' + c.why + ')' : ''}, ${c.frames} frames, clock +${c.clock}s in ${c.ms} ms, ${c.fps} fps`;
  // a page whose main thread is blocked never answers p.evaluate: end with a verdict instead of waiting for the suite's limit
  const deadline = setTimeout(() => { console.log('FAIL  the page stopped answering for 150 s: a frozen main thread'); process.exit(1); }, 150000); deadline.unref();
  if (fault && !FAULTS[fault]) { console.log(`FAIL  unknown VB_LIVE_FAULT ${fault}`); process.exit(1); }
  const [b, p] = await require('./lib.cjs').open({ ...view, live: true, init: [instrument] });
  try {
    const snap = () => p.evaluate(() => ({ at: performance.now(), frames: __live.frames, gtime: VB.G.time, frozen: !!VB.G.frozen, loading: !!document.getElementById('boot'), hidden: document.hidden, renders: VB.renderer.info.render.frame }));
    const watch = async (ms, every = 250) => { const s = [await snap()], end = Date.now() + ms; while (Date.now() < end) { await p.waitForTimeout(every); s.push(await snap()); } return s; };
    const pics = async ms => { await p.evaluate(() => { __live.pics.length = 0; __live.want = 1e6; }); await p.waitForTimeout(ms); return p.evaluate(() => { __live.want = 0; return __live.pics.splice(0); }); };

    let c = classify(await watch(2000)); ok(c.state === 'running', `title screen runs on the game's own loop: ${fmt(c)}`);
    await p.click('text=New game');
    await p.waitForFunction(() => VB.G.mode !== 'title', null, { polling: 100, timeout: 20000 }).catch(() => { });
    ok(await p.evaluate(() => VB.G.mode !== 'title'), `new game starts play (mode ${await p.evaluate(() => VB.G.mode)})`);
    if (fault) { await p.evaluate(FAULTS[fault]); console.log(`note  fault injected: ${fault}`); }
    await p.waitForTimeout(800);

    const play = await watch(3000); c = classify(play); ok(c.state === 'running', `play advances the frame loop and the game clock: ${fmt(c)}`);
    const renders = play[play.length - 1].renders - play[0].renders; ok(renders > 0, `the renderer drew ${renders} times in play`);

    const open = await p.evaluate(() => VB.ui.isOpen()), a = await p.evaluate(() => VB.P.pos.toArray());
    await p.evaluate(() => { __live.pics.length = 0; __live.want = 1e6; });
    if (view.touch) {
      const r = await p.evaluate(async ms => {
        const el = document.getElementById('tl-stick'); if (!el || !el.offsetParent) return 'no visible stick';
        const b = el.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2;
        const send = (type, cx, cy) => { const e = new Event(type, { bubbles: true, cancelable: true }); e.changedTouches = [{ identifier: 7, clientX: cx, clientY: cy }]; el.dispatchEvent(e); };
        send('touchstart', x, y); for (let i = 1; i <= 6; i++) send('touchmove', x, y - 8 * i);
        await new Promise(r => setTimeout(r, ms)); send('touchend', x, y - 48); return 'held';
      }, 1500);
      if (r !== 'held') ok(false, `touch stick: ${r}`);
    } else { await p.keyboard.down('KeyW'); await p.waitForTimeout(1500); await p.keyboard.up('KeyW'); }
    const moved = await p.evaluate(() => { __live.want = 0; return __live.pics.splice(0); }), z = await p.evaluate(() => VB.P.pos.toArray()), d = Math.hypot(z[0] - a[0], z[2] - a[2]);
    ok(d > .5, `${view.touch ? 'the touch stick' : 'the W key'} moves the player ${d.toFixed(2)} m in 1.5 s of real time${open ? ' (a dialog was open, which zeroes input)' : ''}`);
    let pr = pictures(moved); ok(pr.ok, `pictures keep drawing and change while moving: ${pr.ok ? pr.distinct + ' distinct of ' + moved.length : pr.why}`);

    await p.keyboard.press('KeyP'); await p.waitForTimeout(500);
    c = classify(await watch(1500)); ok(c.state === 'paused', `pause stops the clock but not the loop: ${fmt(c)}`);
    pr = pictures(await pics(600), { minDistinct: 1 }); ok(pr.ok, `pictures stay readable while paused: ${pr.ok ? 'yes' : pr.why}`);
    await p.keyboard.press('KeyP'); await p.waitForTimeout(500);
    c = classify(await watch(2000)); ok(c.state === 'running', `resume runs the clock again: ${fmt(c)}`);
    pr = pictures(await pics(600), { minDistinct: 1 }); ok(pr.ok, `pictures stay readable after resuming: ${pr.ok ? 'yes' : pr.why}`);

    const heapMB = await p.evaluate(() => performance.memory ? +(performance.memory.usedJSHeapSize / 1048576).toFixed(1) : null);
    for (const m of telemetry({ heapMB, fps: c.fps })) console.log(m.unavailable ? `UNAVAILABLE ${m.name}: ${m.unavailable}` : `info  ${m.name} ${m.value}`);
    await p.waitForTimeout(300); ok(!p.errs.length, `no page errors${p.errs.length ? ': ' + p.errs[0].split('\n')[0] : ''}`);
  } catch (e) { ok(false, 'live test error: ' + (e.stack || e).toString().split('\n').slice(0, 3).join(' | ')); }
  finally { await b.close().catch(() => { }); }
  process.exitCode = bad ? 1 : 0;
})().catch(e => { console.log('FAIL  ' + e); process.exit(1); });
