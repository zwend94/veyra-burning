// Serves the project on a free port and opens it with the live frame loop stopped: tests call VB.step / VB.draw.
// open({ live: true }) keeps the game's own requestAnimationFrame loop running instead (tests/live.cjs).
// Every page's uncaught errors are counted: a process that opened a page and saw one exits 1, whatever the test checked.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const { hardwareRenderer } = require('./gpu-check.cjs');
const ROOT = path.join(__dirname, '..'), SHOTS = path.join(__dirname, 'shots');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.glb': 'model/gltf-binary', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg' };
const serve = () => new Promise(done => {
  const s = http.createServer((q, r) => {
    const u = decodeURIComponent(q.url.split('?')[0]), f = path.join(ROOT, u === '/' ? 'index.html' : u);
    fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(e ? '' : d); });
  }).listen(0, '127.0.0.1', () => done(s));
});
const pages = [];
process.on('exit', () => { const n = pages.reduce((a, p) => a + p.errs.length, 0); if (n) { console.log(`FAIL  ${n} uncaught page error${n > 1 ? 's' : ''} during the run`); process.exitCode = 1; } });
exports.rendererName = p => p.evaluate(() => {
  const gl = VB.renderer.getContext(), info = gl.getExtension('WEBGL_debug_renderer_info');
  return info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : null;
});
exports.open = async (o = {}) => {
  fs.mkdirSync(SHOTS, { recursive: true });
  const hardware = process.env.VB_HARDWARE === '1';
  const srv = await serve(), args = hardware ? ['--ignore-gpu-blocklist', '--no-sandbox'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'];
  const executablePath = process.env.VB_CHROMIUM_EXECUTABLE;
  let b;
  try {
    b = executablePath ? await chromium.launch({ args, executablePath })
      : await chromium.launch({ args }).catch(() => chromium.launch({ args, channel: 'chrome' }));
  } catch (error) {
    srv.close();
    throw error;
  }
  b.on('disconnected', () => srv.close());
  const p = await b.newPage({ viewport: { width: o.w || 960, height: o.h || 540 }, deviceScaleFactor: o.dpr || 1, hasTouch: !!o.tap }); // o.dpr: 2 for pictures people will look at; o.tap: real touch events, so p.tap works
  p.errs = []; p.on('pageerror', e => { p.errs.push(e.stack); console.log('PAGEERR', e.stack); }); pages.push(p);
  if (!o.live) await p.addInitScript(() => { window.requestAnimationFrame = () => 0; });
  // Headless Chromium 140, which CI pins, sends itself over 100,000 empty mouse events a second while the page holds the
  // pointer: about 55 MB a second of browser memory. A job that measures memory and does not use the mouse leaves it free.
  if (o.freePointer) await p.addInitScript(() => { Element.prototype.requestPointerLock = () => {}; });
  for (const f of o.init || []) await p.addInitScript(f); // o.init: scripts that must run before the game's own
  // o.touch: report a coarse pointer, so the game builds its touch buttons
  if (o.touch) await p.addInitScript(() => { const mm = matchMedia.bind(window); window.matchMedia = q => /pointer:\s*coarse/.test(q) ? { matches: true, media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} } : mm(q); });
  await p.goto(`http://127.0.0.1:${srv.address().port}/${o.search || ''}`);
  await p.waitForFunction(() => window.VB && !document.getElementById('boot'), null, { polling: 100, timeout: 90000 });
  if (hardware) {
    const renderer = await exports.rendererName(p);
    console.log('GPU', renderer || 'unavailable');
    if (!hardwareRenderer(renderer)) {
      await b.close();
      throw new Error('Hardware verification unavailable: WebGL reported a software or unknown renderer');
    }
  }
  p.sim = (s, dt = 1 / 60) => p.evaluate(([s, dt]) => { for (let i = 0, n = Math.round(s / dt); i < n; i++) VB.step(dt); }, [s, dt]);
  p.shot = async n => { await p.evaluate(() => VB.draw()); await p.screenshot({ path: path.join(SHOTS, n + '.png') }); };
  // Recovery/transition fixtures stop RAF. A draw immediately after spawn can
  // otherwise use the previous camera/HUD, or capture an opaque fade. This
  // explicit capture helper does not alter production transitions or inputs.
  p.settleScene = async () => {
    await p.waitForFunction(() => !VB.G.crossing && Number(getComputedStyle(document.querySelector('.fade')).opacity)<.02, null, {polling:50,timeout:8000});
    if(!o.live)await p.sim(.35);
  };
  p.skipStory = async () => {
    await p.getByRole('button', { name:'Skip briefing', exact:true }).waitFor({timeout:15000});
    await p.waitForTimeout(220);
    await p.getByRole('button', { name:'Skip briefing', exact:true }).click();
    await p.waitForFunction(() => VB.G.mode === 'fly' && !VB.ui.isOpen(), null, {polling:50,timeout:15000});
    await p.keyboard.press('KeyP');
    // The harness pauses RAF. The menu hotkey is processed by a game step.
    if(!o.live)await p.sim(.12);
    await p.getByRole('button', {name:'Skip to Halden Terrace',exact:true}).waitFor({timeout:15000});
    await p.waitForTimeout(220);
    await p.getByRole('button', {name:'Skip to Halden Terrace',exact:true}).click();
    await p.waitForFunction(() => VB.G.mode==='foot' && !VB.ui.isOpen(),null,{polling:50,timeout:15000});
  };
  p.startHalden = async () => { await p.getByRole('button',{name:'Begin story',exact:true}).click(); await p.skipStory(); };
  return [b, p];
};
// Start a new game with the input-only player (bot.js, window.B) loaded. fn(p) uses p.go(pageFn, arg) and p.ok(cond, text).
exports.run = async (fn, o) => {
  const [b, p] = await exports.open(o); let bad = 0;
  await p.startHalden();
  await p.waitForFunction(() => VB.G.mode === 'foot' && !VB.ui.isOpen(), null, { polling: 50, timeout: 5000 });
  await p.waitForTimeout(500); await p.addScriptTag({ path: path.join(__dirname, 'bot.js') }); await p.waitForFunction(() => B.inp, null, { polling: 50 });
  p.go = async (f, a) => { const r = await p.evaluate(f, a); console.log(typeof r === 'string' ? r : JSON.stringify(r)); return r; };
  p.ok = (c, t) => { console.log((c ? 'ok    ' : 'FAIL  ') + t); if (!c) bad++; };
  try { await fn(p); p.ok(!p.errs.length, 'no page errors'); } finally { await b.close(); }
  if (bad) process.exitCode = 1;
};
