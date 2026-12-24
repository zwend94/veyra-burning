// Screenshot set for comparing looks: street (the player's own camera and fixed views), aerial, interior, orbital, ships, blade and Hush,
// at phone (844x390, touch, quality 0) and desktop (960x540, quality 2). Takes no measurements and asserts only that nothing threw.
// node tests/visual.cjs [phone|desktop] [name filter]      images: tests/shots/visual/<size>-<scene>.png
const fs = require('fs'), path = require('path'), { open } = require('./lib.cjs');
const OUT = path.join(__dirname, 'shots', 'visual');
const SIZES = [['phone', { w: 844, h: 390, touch: true }, 0], ['desktop', { w: 960, h: 540 }, 2]];

// kind 'view': the game's own third-person camera where the player arrives, turned by yaw. 'cam': a fixed camera beside the place. 'fly': the ship in frame.
const S = [
  { n: 'view-halden-dusk', kind: 'view', place: 'halden', t: .235 },
  { n: 'view-halden-night', kind: 'view', place: 'halden', t: .45, yaw: 1.7 },
  { n: 'view-sump-day', kind: 'view', place: 'sump', t: .08 },
  { n: 'view-ward-rain', kind: 'view', place: 'ward', t: .45, rain: 1 },
  { n: 'view-glass-noon', kind: 'view', place: 'glass', t: .04, yaw: -1.6 },
  { n: 'street-halden-noon', kind: 'cam', place: 'halden', t: .04, off: [40, 5, 45], at: [-20, 6, -20] },
  { n: 'street-court-dusk', kind: 'cam', place: 'court', t: .22, off: [60, 8, 40], at: [0, 10, 0] },
  { n: 'street-canopy-day', kind: 'cam', place: 'canopy', t: .08, off: [80, 24, 80], at: [0, 6, 0] },
  { n: 'aerial-dusk', kind: 'fly', place: 'halden', t: .235, off: [420, 260, 700], at: [-900, 60, -900] },
  { n: 'aerial-noon', kind: 'fly', place: 'halden', t: .0, off: [600, 420, 400], at: [-900, 0, -900] },
  { n: 'aerial-night', kind: 'fly', place: 'halden', t: .5, off: [420, 200, 700], at: [-900, 40, -900] },
  { n: 'aerial-low', kind: 'fly', place: 'halden', t: .2, off: [240, 40, 180], at: [-400, 20, -300] },
  { n: 'interior-hawser', kind: 'room', room: 'hawser', t: .45 },
  { n: 'interior-kettles', kind: 'room', room: 'kettles', t: .45 },
  { n: 'interior-gristshed', kind: 'room', room: 'gristshed', t: .2 },
  { n: 'orbit-cinder', kind: 'fly', place: 'cinder', t: .4, off: [260, 90, 380], at: [0, 0, 0] },
  { n: 'orbit-meridian', kind: 'fly', place: 'meridian', t: .4, off: [500, 260, 900], at: [0, 0, 0] },
  { n: 'orbit-hangar', kind: 'view', place: 'patience', t: .4 },
  { n: 'blade', kind: 'blade', place: 'halden', t: .45 },
  { n: 'hush-push', kind: 'push', place: 'halden', t: .3 },
];

async function scene(p, s) {
  return p.evaluate(async s => {
    const { G, P, cam, env, renderer } = VB, step = (n, dt = 1 / 30) => { for (let i = 0; i < n; i++) VB.step(dt); };
    if (G.mode === 'fly') G.mode = 'foot'; env.force = s.rain || 0; env.t = s.t;
    const V = P.pos.constructor;
    if (s.kind === 'room') {
      const I = await import('/js/interiors.js'), r = I.roomById(s.room); VB.spawnAt(r.home); step(5);
      const sp = r.spots.exit || Object.values(r.spots)[0]; P.body.p.copy(sp); P.body.v.set(0, 0, 0); P.pos.copy(sp);
      P.camYaw = s.yaw ?? Math.atan2(sp.x - r.x, sp.z - r.z); P.camPitch = -.05; step(30);
    } else {
      VB.spawnAt(s.place); env.t = s.t; step(25);
      if (s.kind === 'view') { if (s.yaw != null) P.camYaw = s.yaw; P.camPitch = .02; step(20); }
      if (s.kind === 'blade' || s.kind === 'push') {
        G.flags.blade = G.flags.hush = true; P.camPitch = -.12; step(10);
        const C = await import('/js/combat.js'), fx = -Math.sin(P.camYaw), fz = -Math.cos(P.camYaw);
        C.spawnTroops('trooper', 'dominion', [2.5, 4].map((d, i) => ({ x: P.pos.x + fx * d * 1.6 + i, y: P.pos.y + 1, z: P.pos.z + fz * d * 1.6 })), { alert: false });
        P.hp = P.maxHp = 1e6; P.focus = P.focusMax = 100;
      }
    }
    const key = (code, on) => window.dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code }));
    if (s.kind === 'blade') { key('Digit4', 1); step(2); key('Digit4', 0); step(20); const c = document.getElementById('view'); c.dispatchEvent(new MouseEvent('mousedown', { button: 0 })); step(2); window.dispatchEvent(new MouseEvent('mouseup', { button: 0 })); for (let i = 0; i < 9; i++) { VB.step(1 / 45); VB.draw(); } } // the swing trail is built from drawn frames
    if (s.kind === 'push') { key('KeyF', 1); step(2); key('KeyF', 0); step(4); }
    if (s.kind === 'cam' || s.kind === 'fly') {
      const pl = G.places.find(q => q.id === s.place), o = pl.cap && s.kind === 'fly' ? pl.pos : pl, eye = new V(o.x + s.off[0], o.y + s.off[1], o.z + s.off[2]), look = new V(o.x + s.at[0], o.y + s.at[1], o.z + s.at[2]);
      if (s.kind === 'fly') { const v = G.vehicles.find(v => v.owned); VB.enter(v); G.mode = 'fly'; v.pos.copy(eye); const m = v.group.matrixWorld.clone().lookAt(eye, look, new V(0, 1, 0)); v.q.setFromRotationMatrix(m); v.vel.copy(look).sub(eye).setLength(60); v.thr = .6; step(40); env.t = s.t; VB.step(1 / 60); }
      else { env.t = s.t; VB.step(1 / 60); cam.position.copy(eye); cam.lookAt(look); cam.updateMatrixWorld(); const w = await import('/js/weather.js'); for (let i = 0; i < 20; i++) w.updateWeather(cam, new V(), .1); }
    }
    for (const e of document.querySelectorAll('.toast,.banner,.radio')) e.style.display = 'none';
    VB.draw();
    return { draws: renderer.info.render.calls, ktris: Math.round(renderer.info.render.triangles / 1000) };
  }, s);
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const [only, filter] = process.argv.slice(2); let bad = 0;
  for (const [size, o, q] of SIZES.filter(z => !only || z[0] === only)) {
    const [b, p] = await open(o);
    try {
      await p.click('text=New game'); await p.waitForTimeout(400);
      await p.evaluate(q => { if (VB.G.quality !== q) { VB.G.quality = q; VB.remake(); } }, q);
      for (const s of S.filter(s => !filter || s.n.includes(filter))) {
        // the blade and the push change the save's flags and leave troopers behind, so they go last
        const r = await scene(p, s); await p.screenshot({ path: path.join(OUT, `${size}-${s.n}.png`) }); console.log(size.padEnd(8), s.n.padEnd(20), JSON.stringify(r));
      }
      if (p.errs.length) bad++;
      console.log((p.errs.length ? 'FAIL  ' : 'ok    ') + size + ' no page errors');
    } finally { await b.close(); }
  }
  if (bad) process.exitCode = 1;
})().catch(e => { console.log(e); process.exit(1); });
