// Pictures and a memory check of the kits in a real browser.
// node tools/expansion/capture.cjs family watch OUT.jpg         every model, Low beside High
// node tools/expansion/capture.cjs place night-watch-base OUT.jpg [x,y,z,tx,ty,tz ...]
// VB_CHROMIUM_EXECUTABLE picks the browser. Software drawing proves looks, draws
// and disposal, never frame rate.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..', '..'), [mode, what, out, ...cams] = process.argv.slice(2);
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' };
(async () => {
  const { LOOKS, VIEWS } = await import('./views.mjs'), { residents } = await import('../../expansions/place.js');
  const srv = await new Promise(done => { const s = http.createServer((q, r) => fs.readFile(path.join(root, decodeURIComponent(q.url.split('?')[0])), (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': types[path.extname(q.url.split('?')[0])] || 'application/octet-stream' }); r.end(e ? '' : d); })).listen(0, '127.0.0.1', () => done(s)); });
  const b = await chromium.launch({ executablePath: process.env.VB_CHROMIUM_EXECUTABLE || undefined, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] });
  const fail = m => { console.error(m); process.exitCode = 1; }, p = await b.newPage({ viewport: { width: 960, height: 600 } });
  p.on('pageerror', e => fail('PAGEERR ' + e.message)); p.on('console', m => { if (m.type() === 'error') fail(m.text()); });
  await p.goto(`http://127.0.0.1:${srv.address().port}/tools/expansion/bench.html`); await p.waitForFunction(() => window.ready);
  await p.evaluate(() => window.close_()); const empty = await p.evaluate(() => window.held()), cells = []; let W, H, columns;
  const shot = async o => { const info = await p.evaluate(v => window.look(v), { ...o, w: W, h: H }); if (info.gl) fail('GL error ' + info.gl); cells.push((await p.screenshot()).toString('base64')); return info; };
  if (mode === 'family') {
    W = 400; H = 300; columns = 4; await p.setViewportSize({ width: W, height: H });
    const list = Object.entries(await p.evaluate(() => window.contracts)).filter(([, c]) => c.family === what); if (!list.length) fail('no family ' + what);
    for (const [id, c] of list) for (const quality of [0, 2]) {
      const [lo, hi] = c.bounds, mid = lo.map((v, k) => (v + hi[k]) / 2), size = Math.hypot(...hi.map((v, k) => v - lo[k])), d = [.72, .42, c.facing === '-Z' ? -1 : 1], l = Math.hypot(...d);
      await p.evaluate(o => window.place(o), { rows: [[id, 0, 0]], quality, look: LOOKS[what] }); await shot({ eye: mid.map((v, k) => v + d[k] / l * size * 1.7), target: mid, fov: 36, sunFrom: [d[0] - 1.1, 1.15, d[2]] });
    }
  } else {
    W = 1200; H = 675; await p.setViewportSize({ width: W, height: H });
    const { environment } = await import(`../../expansions/environments/${what}.js`), views = cams.length ? cams.map(v => v.split(',').map(Number)) : VIEWS[what]; columns = views.length > 1 ? 2 : 1; const peopled = residents(environment.rows).length > 0;
    const look = environment.ground === false ? LOOKS.orbit : LOOKS[environment.rows[0][0].split('-')[0]];
    for (const quality of [0, 1, 2]) console.log(what, 'quality', quality, JSON.stringify(await p.evaluate(o => window.place(o), { rows: environment.rows, quality, eye: views[0], look })));
    for (const v of views) { await p.evaluate(o => window.place(o), { rows: environment.rows, quality: 2, eye: v.slice(0, 3), look }); if (peopled) { await p.evaluate(rows => window.people(rows), environment.rows); await shot({ eye: v.slice(0, 3), target: v.slice(3) }); cells.pop(); console.log('residents', JSON.stringify(await p.evaluate(() => window.crowdAt()))); } console.log('view', v.join(','), JSON.stringify(await shot({ eye: v.slice(0, 3), target: v.slice(3) }))); }
  }
  // Closing the kit must give everything back.
  await p.evaluate(() => window.close_()); const left = await p.evaluate(() => window.held());
  if (left.geometries > empty.geometries || left.textures > empty.textures) fail(`left behind: ${JSON.stringify(left)}, started with ${JSON.stringify(empty)}`); else console.log('disposed: nothing left behind');
  await p.setViewportSize({ width: W * columns, height: H * Math.ceil(cells.length / columns) });
  await p.setContent(`<style>body{margin:0;display:grid;grid-template-columns:repeat(${columns},${W}px)}img{display:block}</style>` + cells.map(c => `<img src="data:image/png;base64,${c}">`).join(''));
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true }); await p.screenshot(/\.jpg$/.test(out) ? { path: out, type: 'jpeg', quality: 84 } : { path: out }); console.log(out);
  await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
