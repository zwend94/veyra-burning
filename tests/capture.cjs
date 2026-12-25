// Before/after stills and movement frames for a district, plus a fingerprint of everything gameplay reads from it.
// node tests/capture.cjs [district] [outdir]   (HUD hidden; desktop 960x540 at quality 2, phone 844x390 at quality 0)
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { open } = require('./lib.cjs');
const place = process.argv[2] || 'halden', out = path.resolve(process.argv[3] || path.join(__dirname, 'shots', 'capture'));
const VIEWS = [ // name, eye, look: metres from the district centre
  ['street', [24, 2.2, -104], [24, 7, -30]],
  ['square', [34, 3.2, 30], [-6, 6, -8]],
  ['front', [72, 2.2, 84], [100, 4.5, 99]],
  ['high', [150, 78, 170], [-10, 0, -20]],
];
const TIMES = [['day', .06], ['night', .5]];
const PASSES = [['desktop', { w: 960, h: 540 }, 2], ['phone', { w: 844, h: 390, touch: true }, 0]];

const view = (p, a) => p.evaluate(async ([place, t, eye, look]) => {
  const { G, P, cam, env } = VB; G.mode = 'foot'; VB.spawnAt(place); env.t = t; env.force = 0;
  const pl = G.places.find(q => q.id === place), V = P.pos.constructor;
  for (let i = 0; i < 25; i++) VB.step(1 / 30);
  env.t = t; VB.step(1 / 60); cam.position.set(pl.x + eye[0], pl.y + eye[1], pl.z + eye[2]); cam.lookAt(new V(pl.x + look[0], pl.y + look[1], pl.z + look[2])); cam.updateMatrixWorld();
  const w = await import('/js/weather.js'); for (let i = 0; i < 20; i++) w.updateWeather(cam, new V(), .1);
  for (const e of document.body.children) if (e.tagName !== 'CANVAS') e.style.visibility = 'hidden';
  VB.draw(); return VB.renderer.domElement.toDataURL('image/jpeg', .9);
}, a);
const save = (f, url) => fs.writeFileSync(path.join(out, f + '.jpg'), Buffer.from(url.split(',')[1], 'base64'));

(async () => {
  fs.mkdirSync(out, { recursive: true }); let bad = 0;
  for (const [name, o, q] of PASSES) {
    const [b, p] = await open(o);
    await p.click('text=New game'); await p.waitForTimeout(400);
    await p.evaluate(q => { VB.G.quality = q; VB.remake(); }, q);
    for (const [vn, eye, look] of VIEWS) for (const [tn, t] of TIMES) save(`${name}-${vn}-${tn}`, await view(p, [place, t, eye, look]));
    // five frames a metre or so apart, walking up the street
    for (let i = 0; i < 5; i++) save(`${name}-move-${i}`, await view(p, [place, .5, [24 - i * .25, 2.2, -70 + i * 1.3], [24, 6, -10]]));
    if (name === 'desktop') {
      const data = await p.evaluate(() => VB.G.places.filter(q => q.boxes).map(q => [q.id, JSON.stringify([q.boxes, q.nodes, q.npcs, q.spots, q.pads, q.lamps])]));
      const prints = Object.fromEntries(data.map(([id, s]) => [id, crypto.createHash('sha1').update(s).digest('hex').slice(0, 12)]));
      fs.writeFileSync(path.join(out, 'layout.json'), JSON.stringify(prints, null, 1));
    }
    for (const e of p.errs) { console.log('FAIL  ' + e); bad++; }
    await b.close();
  }
  console.log(bad ? 'FAIL  page errors' : 'ok    captured to ' + out); if (bad) process.exitCode = 1;
})().catch(e => { console.log(e); process.exit(1); });
