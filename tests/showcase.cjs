// Pictures of every environment for judging the look: street, underground, upper air, orbit and Kharuun, with movement frames.
// node tests/showcase.cjs <desktop|phone|portrait> [outdir] [name filter]   (HUD hidden; images <outdir>/<size>-<scene>.jpg)
// Placing the hero and ship is a shortcut. It asserts only that nothing threw: look at the pictures.
const fs = require('fs'), path = require('path'), { open } = require('./lib.cjs');
const SIZES = { desktop: [{ w: 960, h: 540 }, 2], phone: [{ w: 844, h: 390, touch: true }, 0], portrait: [{ w: 390, h: 844, touch: true }, 0] };
const [size = 'desktop', dir = path.join(__dirname, 'shots', 'showcase'), only = ''] = process.argv.slice(2);

// view: the player's own camera where they arrive, turned by yaw. cam: a fixed camera, metres from the place.
// fly: the ship in frame, flown for a moment. move: n pictures while walking or flying on.
const S = [
  { n: 'halden-street', place: 'halden', t: .04 },
  { n: 'halden-night', place: 'halden', t: .45, cam: [[24, 2.2, -104], [24, 7, -30]] },
  { n: 'halden-dusk-move', place: 'halden', t: .22, cam: [[24, 2.2, -70], [24, 6, -10]], move: 3 },
  { n: 'glass-noon', place: 'glass', t: .04, cam: [[46, 4, 52], [-6, 4, -8]] },
  { n: 'glass-night', place: 'glass', t: .45 },
  { n: 'court-dusk', place: 'court', t: .22, cam: [[60, 8, 40], [0, 10, 0]] },
  { n: 'sump-day', place: 'sump', t: .08 },
  { n: 'silt', place: 'silt', t: .1 },
  { n: 'undercroft', place: 'deeps', t: .1 },
  { n: 'footings', place: 'footings', t: .1 },
  { n: 'stillwater', place: 'stillwater', t: .1 },
  { n: 'hollow', place: 'hollow', t: .1 },
  { n: 'city-aerial-dusk', place: 'halden', t: .235, fly: [[420, 260, 700], [-900, 60, -900]] },
  { n: 'city-aerial-night', place: 'halden', t: .5, fly: [[420, 200, 700], [-900, 40, -900]] },
  { n: 'tether', place: 'tether', t: .08 },
  { n: 'driftmarket', place: 'drift', t: .2 },
  { n: 'high-cloud', place: 'halden', t: .1, fly: [[900, 3800, 900], [-900, 3700, -900]] },
  { n: 'orbit-veyra', place: 'cinder', t: .4, fly: [[520, 160, 700], [0, 0, 0]] },
  { n: 'orbit-meridian', place: 'meridian', t: .4, fly: [[500, 260, 900], [0, 0, 0]] },
  { n: 'orbit-spindle', place: 'cinder', t: .4, fly: [[-1000, 760, 3990], [-1000, 720, 3590]] },
  { n: 'space-flight-move', place: 'cinder', t: .4, fly: [[900, 300, 1600], [-3000, -900, -2000]], move: 3 },
  { n: 'ashwater', place: 'ashwater', t: .1 },
  { n: 'ashwater-dusk', place: 'ashwater', t: .23, cam: [[60, 22, 70], [0, 4, 0]] },
  { n: 'kharuun-flight', place: 'ashwater', t: .1, fly: [[500, 260, 700], [-900, 60, -900]] },
];

const view = (p, s, i) => p.evaluate(async ([s, i]) => {
  const { G, P, cam, env } = VB, step = n => { for (let k = 0; k < n; k++) VB.step(1 / 30); };
  if (G.mode === 'fly') G.mode = 'foot'; env.force = 0; env.t = s.t;
  const V = P.pos.constructor;
  if (!i) VB.spawnAt(s.place);
  env.t = s.t; step(i ? 0 : 25);
  const pl = G.places.find(q => q.id === s.place), o = pl.cap && s.fly ? pl.pos : pl, at = a => new V(o.x + a[0], (o.y || 0) + a[1], o.z + a[2]);
  if (s.fly) {
    if (!i) { const v = G.vehicles.find(v => v.owned); VB.enter(v); G.mode = 'fly'; const eye = at(s.fly[0]), look = at(s.fly[1]); v.pos.copy(eye); v.q.setFromRotationMatrix(v.group.matrixWorld.clone().lookAt(eye, look, new V(0, 1, 0))); v.vel.copy(look).sub(eye).setLength(60); v.thr = .6; }
    G.mode = 'fly'; step(i ? 6 : 40);
  } else if (s.cam) {
    cam.position.copy(at(s.cam[0])); cam.position.z += i * 1.4; cam.lookAt(at(s.cam[1])); cam.updateMatrixWorld();
    const w = await import('/js/weather.js'); for (let k = 0; k < 20; k++) w.updateWeather(cam, new V(), .1);
  } else { P.camPitch = .02; step(20); }
  env.t = s.t; VB.step(1 / 60);
  if (s.cam) { cam.position.copy(at(s.cam[0])); cam.position.z += i * 1.4; cam.lookAt(at(s.cam[1])); cam.updateMatrixWorld(); }
  for (const e of document.body.children) if (e.tagName !== 'CANVAS') e.style.visibility = 'hidden';
  VB.draw(); const r = VB.renderer.info.render;
  return { url: VB.renderer.domElement.toDataURL('image/jpeg', .9), draws: r.calls, ktris: Math.round(r.triangles / 1000) };
}, [s, i]);

(async () => {
  fs.mkdirSync(dir, { recursive: true });
  const [o, q] = SIZES[size], [b, p] = await open(o), cost = {};
  try {
    await p.click('text=New game'); await p.waitForTimeout(400);
    await p.evaluate(q => { if (VB.G.quality !== q) { VB.G.quality = q; VB.remake(); } }, q);
    for (const s of S.filter(s => s.n.includes(only))) for (let i = 0; i < (s.move || 1); i++) {
      const { url, ...r } = await view(p, s, i), name = s.n + (s.move ? '-' + i : '');
      fs.writeFileSync(path.join(dir, `${size}-${name}.jpg`), Buffer.from(url.split(',')[1], 'base64'));
      cost[name] = r; console.log(size.padEnd(9), name.padEnd(22), JSON.stringify(r));
    }
    fs.writeFileSync(path.join(dir, `${size}.json`), JSON.stringify(cost, null, 1));
    console.log((p.errs.length ? 'FAIL  ' : 'ok    ') + size + ' no page errors'); if (p.errs.length) process.exitCode = 1;
  } finally { await b.close(); }
})().catch(e => { console.log(e); process.exit(1); });
