// A contact sheet of library models at their three detail levels, one row each,
// under one light and camera. Written to tests/shots/bench.jpg.
// node tools/forge/capture-bench.cjs id [id ...]   (browser required)
const { run } = require('../../tests/lib.cjs');
const fs = require('node:fs'), path = require('node:path');
const ids = process.argv.slice(2), out = path.join(__dirname, '../../tests/shots/bench.jpg');
if (!ids.length) { console.error('name at least one asset id'); process.exit(2); }

run(async p => {
  const url = await p.evaluate(async ids => {
    const THREE = await import('three'), { acquireAsset } = await import('/js/asset-library.js');
    const w = 420, h = 300, renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    renderer.setSize(w, h); renderer.toneMapping = THREE.ACESFilmicToneMapping;
    const sheet = document.createElement('canvas'); sheet.width = w * 3; sheet.height = h * ids.length;
    const g = sheet.getContext('2d'); g.font = '15px sans-serif';
    for (const [row, id] of ids.entries()) for (const [col, tier] of ['', '-medium', '-high'].entries()) {
      const lease = await acquireAsset(id + tier), scene = new THREE.Scene();
      scene.background = new THREE.Color(0x56606c);
      const sun = new THREE.DirectionalLight(0xfff0dc, 2.4); sun.position.set(4, 7, 5);
      scene.add(new THREE.HemisphereLight(0xcfe0ff, 0x6a5a4a, 1.5), sun, lease.scene);
      const box = new THREE.Box3().setFromObject(lease.scene), size = box.getSize(new THREE.Vector3()), mid = box.getCenter(new THREE.Vector3());
      const cam = new THREE.PerspectiveCamera(32, w / h, .1, 500), far = size.length() * 1.55;
      cam.position.set(.62, .42, .66).normalize().multiplyScalar(far).add(mid); cam.lookAt(mid);
      renderer.render(scene, cam);
      g.drawImage(renderer.domElement, col * w, row * h);
      g.fillStyle = '#fff'; g.fillText(id + tier, col * w + 8, row * h + 20);
      scene.remove(lease.scene); lease.release();
    }
    renderer.dispose();
    return sheet.toDataURL('image/jpeg', .86);
  }, ids);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64'));
  console.log(out);
});
