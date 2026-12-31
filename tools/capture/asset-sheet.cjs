// Isolated matched renders: node asset-sheet.cjs REPO TAG id[,id...]  (env SHOTDIR). Same camera and lights for every run.
const { chromium } = require('playwright');
const fs = require('fs/promises');
const path = require('path');
const http = require('http');
const [repo, tag, idList] = process.argv.slice(2);
const shots = process.env.SHOTDIR;
const ids = idList.split(',');
(async () => {
  await fs.mkdir(shots, { recursive: true });
  const server = http.createServer(async (req, res) => {
    const file = new URL(req.url, 'http://localhost').pathname;
    if (file === '/favicon.ico') return res.writeHead(204).end();
    if (file === '/') { res.setHeader('Content-Type', 'text/html'); return res.end('<style>body{margin:0;background:#17242c}canvas{display:block}</style><script type="importmap">{"imports":{"three":"/js/vendor/three/build/three.module.min.js"}}</script>'); }
    try { const bytes = await fs.readFile(path.join(repo, file)); if (file.endsWith('.js')) res.setHeader('Content-Type', 'text/javascript'); res.end(bytes); } catch { res.writeHead(404).end(); }
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const browser = await chromium.launch({ executablePath: process.env.VB_CHROMIUM_EXECUTABLE || undefined, args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const out = {};
  try {
    const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
    const errors = []; page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto('http://127.0.0.1:' + server.address().port);
    for (const id of ids) {
      const info = await page.evaluate(async id => {
        const { THREE } = await import('/js/core.js');
        const { acquireAsset } = await import('/js/asset-library.js');
        const { placeAssets } = await import('/js/asset-places.js');
        const scene = new THREE.Scene(); scene.background = new THREE.Color(0x8a8296);
        const placed = placeAssets({ parent: scene, zone: 'kharuun', rows: [{ id, at: [0, 0], range: 1000 }], acquire: acquireAsset, provide: () => () => {}, quality: () => 0 });
        placed.update(0, { x: 1, y: 1, z: 2 });
        if (await placed.ready !== 1) throw new Error('Native model unavailable ' + id);
        const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
        renderer.setSize(960, 540); document.body.replaceChildren(renderer.domElement);
        scene.add(new THREE.HemisphereLight(0xe4f8ff, 0x6d5c4b, 2.2));
        const light = new THREE.DirectionalLight(0xffebd4, 2.5); light.position.set(-4, 8, 5); scene.add(light);
        const box = new THREE.Box3().setFromObject(placed.group), c = box.getCenter(new THREE.Vector3()), r = box.getSize(new THREE.Vector3()).length();
        const camera = new THREE.PerspectiveCamera(34, 960 / 540, .1, 1000);
        camera.position.copy(c).add(new THREE.Vector3(.65, .38, .88).multiplyScalar(r * 1.6)); camera.lookAt(c);
        renderer.render(scene, camera);
        return { ...renderer.info.render, size: box.getSize(new THREE.Vector3()).toArray().map(v => +v.toFixed(2)) };
      }, id);
      out[id] = info;
      await page.screenshot({ path: `${shots}/${tag}-${id}.png` });
    }
    out.errors = errors;
  } finally { await browser.close(); server.close(); }
  console.log(JSON.stringify(out));
})().catch(e => { console.error('SHEET FAILED', e.message); process.exit(1); });
