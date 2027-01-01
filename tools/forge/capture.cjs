// Matched pictures of an asset at each detail level: same camera, light, tone
// mapping and surface finish, one row per view.
// node tools/forge/capture.cjs ID [--out=FILE.png] [--views=x,y,z,zoom;...] [--tiers=base,medium,high]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..', '..'), arg = (k, d) => process.argv.find(a => a.startsWith('--' + k + '='))?.slice(k.length + 3) ?? d;
const id = process.argv[2], W = +arg('w', 960), H = +arg('h', 600), dark = !process.argv.includes('--light');
const types = { '.html': 'text/html', '.js': 'text/javascript' };
(async () => {
  // Any asset with detail tiers, from whichever catalogue lists it.
  const { readManifests } = await import('../asset-manifests.mjs'), listed = readManifests().assets;
  const base = listed.find(a => a.id === id), entries = arg('tiers', 'base,medium,high').split(',').map(t => t === 'base' ? base : listed.find(a => a.id === id + '-' + t));
  const views = arg('views', '-.8,.42,-1,1;.95,.5,.9,1').split(';').map(v => v.split(',').map(Number));
  const srv = await new Promise(done => { const s = http.createServer((q, r) => fs.readFile(path.join(root, decodeURIComponent(q.url.split('?')[0])), (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': types[path.extname(q.url.split('?')[0])] || 'application/octet-stream' }); r.end(e ? '' : d); })).listen(0, '127.0.0.1', () => done(s)); });
  const b = await chromium.launch({ executablePath: process.env.VB_CHROMIUM_EXECUTABLE || undefined, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: W, height: H } });
  p.on('pageerror', e => { console.error('PAGEERR', e.message); process.exitCode = 1; });
  p.on('console', m => { if (m.type() === 'error') { console.error(m.text()); process.exitCode = 1; } });
  await p.goto(`http://127.0.0.1:${srv.address().port}/tools/forge/bench.html`); await p.waitForFunction(() => window.ready);
  const cells = [];
  for (const [x, y, z, zoom] of views) for (const entry of entries) {
    const info = await p.evaluate(o => window.shoot(o), { entry, view: [x, y, z], zoom, w: W, h: H, dark });
    if (info.gl) { console.error('GL error', info.gl); process.exitCode = 1; }
    cells.push((await p.screenshot()).toString('base64')); console.log(entry.id ?? id + '-' + entry.qualityTier, JSON.stringify(info));
  }
  const n = entries.length;
  await p.setViewportSize({ width: W * n, height: H * views.length });
  await p.setContent(`<style>body{margin:0;display:grid;grid-template-columns:repeat(${n},${W}px)}img{display:block}</style>` + cells.map(c => `<img src="data:image/png;base64,${c}">`).join(''));
  const out = arg('out', path.join(root, 'tests/shots', id + '-forge.png')); fs.mkdirSync(path.dirname(out), { recursive: true });
  await p.screenshot(/\.jpg$/.test(out) ? { path: out, type: 'jpeg', quality: 86 } : { path: out }); console.log(out);
  await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
