// Renders fixed scenes and measures them. node tests/gfx.cjs [name filter or part, e.g. 1/3]    images: tests/shots/gfx-*.png, numbers: tests/shots/gfx.json
// draws/tris come from the renderer. lum = mean brightness, con = contrast, sat = colour, det = fine detail, dark/hot = share of crushed or blown pixels.
const fs = require('fs'), path = require('path'), part = /^(\d)\/(\d)$/.exec(process.argv[2] || ''), only = part ? '' : process.argv[2]; // 1/3: the first of three parts, so they can run side by side
const S = [ // name, place, time of day (0 noon, .25 dusk, .5 midnight, .75 dawn), camera offset from the place, look-at offset, ('fly' puts the ship in frame)
  ['halden-dusk', 'halden', .235, [70, 9, 60], [0, 6, 0]], ['halden-noon', 'halden', .04, [40, 5, 45], [-20, 6, -20]], ['halden-rain', 'halden', .45, [40, 3, 45], [-20, 6, -20], '', 1], ['halden-night', 'halden', .45, [40, 5, 45], [-20, 6, -20]],
  ['court-dusk', 'court', .22, [60, 8, 40], [0, 10, 0]], ['canopy-day', 'canopy', .08, [80, 24, 80], [0, 6, 0]], ['sump', 'sump', .1, [70, 14, 70], [0, 6, 0]], ['glass-night', 'glass', .5, [90, 20, 60], [0, 10, 0]],
  ['anchorage-dusk', 'anchorage', .22, [-55, 62, 178], [4, 6, -30]], ['hollow', 'hollow', .1, [3.5, 14, 6], [-0.5, 6, -82]],
  ['foundry-dusk', 'foundry', .22, [135, 105, 115], [0, 0, -22]], ['pier-night', 'pier', .5, [45, 55, 148], [-4, 6, -10]],
  ['collegium-day', 'collegium', .08, [95, 62, 150], [-8, 6, -20]], ['collegium-quad', 'collegium', .2, [6, 3, 38], [0, 8, -20]], ['ward-dusk', 'ward', .22, [120, 90, 190], [-5, 0, -5]], ['ward-yard', 'ward', .45, [34, 7, 52], [-20, 6, -30]],
  ['keelside', 'keelside', .15, [90, 70, 150], [-10, 0, 0]], ['keelside-deck', 'keelside', .45, [34, 4, 3], [-30, 3.5, -4]],
  ['skyline-dusk', 'halden', .24, [420, 260, 700], [-900, 60, -900], 'fly'], ['skyline-noon', 'halden', .0, [600, 420, 400], [-900, 0, -900], 'fly'], ['skyline-night', 'halden', .5, [420, 200, 700], [-900, 40, -900], 'fly'],
  ['sunset', 'halden', .232, [300, 330, 500], [2000, 330, 1290], 'fly'], ['rain-flight', 'glass', .3, [420, 200, 700], [-900, 40, -900], 'fly', 1],
  ['ashwater-day', 'ashwater', .08, [46, 9, 52], [0, 5, 0]],
  ['hangar', 'patience', .4, [18, 6, 20], [-10, 3, -40]], ['orbit', 'cinder', .4, [520, 160, 700], [0, 0, 0], 'fly'], ['meridian', 'meridian', .4, [500, 260, 900], [0, 0, 0], 'fly']];
(async () => {
  const want = S.filter(([name], i) => !(part && i % part[2] !== part[1] - 1) && !(only && !name.includes(only))).map(s => s[0]); // the suite checks every one of these comes back
  fs.mkdirSync(path.join(__dirname, 'shots'), { recursive: true }); fs.writeFileSync(path.join(__dirname, 'shots', part ? `gfx-${part[1]}.expect.json` : 'gfx.expect.json'), JSON.stringify(want));
  const [b, p] = await require('./lib.cjs').open({ w: 960, h: 540 }); await p.startHalden(); await p.waitForTimeout(400); const out = {};
  for (const [i, [name, place, t, off, at, fly, rain]] of S.entries()) {
    if (part && i % part[2] !== part[1] - 1) continue;
    if (only && !name.includes(only)) continue;
    out[name] = await p.evaluate(async ([place, t, off, at, fly, rain]) => {
      const { G, P, cam, env, renderer } = VB; if (G.mode === 'fly') { G.mode = 'foot'; } VB.spawnAt(place); env.t = t; env.force = rain || 0; for (let i = 0; i < 25; i++) VB.step(1 / 30);
      const pl = G.places.find(q => q.id === place), o = pl.cap && fly ? pl.pos : pl, V = P.pos.constructor, v = G.vehicles.find(v => v.owned), eye = new V(o.x + off[0], o.y + off[1], o.z + off[2]), look = new V(o.x + at[0], o.y + at[1], o.z + at[2]);
      if (fly) { VB.enter(v); G.mode = 'fly'; v.pos.copy(eye); const m = v.group.matrixWorld.clone().lookAt(eye, look, new V(0, 1, 0)); v.q.setFromRotationMatrix(m); v.vel.copy(look).sub(eye).setLength(60); v.thr = .6; for (let i = 0; i < 40; i++) VB.step(1 / 30); }
      env.t = t; VB.step(1 / 60); if (!fly) { cam.position.copy(eye); cam.lookAt(look); cam.updateMatrixWorld(); const w = await import('/js/weather.js'); for (let i = 0; i < 20; i++) w.updateWeather(cam, new V(), .1); } for (const e of document.querySelectorAll('.toast,.banner,.radio')) e.style.display = 'none';
      VB.draw(); const info = { draws: renderer.info.render.calls, ktris: Math.round(renderer.info.render.triangles / 1000) };
      const cv = renderer.domElement, c = document.createElement('canvas'); c.width = 320; c.height = 180; const x = c.getContext('2d'); x.drawImage(cv, 0, 0, 320, 180); const d = x.getImageData(0, 0, 320, 180).data, L = []; let sat = 0, dark = 0, hot = 0, det = 0;
      for (let i = 0; i < d.length; i += 4) { const r = d[i] / 255, g = d[i + 1] / 255, u = d[i + 2] / 255, l = .2126 * r + .7152 * g + .0722 * u, mx = Math.max(r, g, u); L.push(l); sat += mx ? (mx - Math.min(r, g, u)) / mx : 0; dark += l < .02; hot += l > .98; }
      for (let i = 1; i < L.length; i++) if (i % 320) det += Math.abs(L[i] - L[i - 1]); const n = L.length, m = L.reduce((a, b) => a + b) / n, f = q => +q.toFixed(3);
      return { ...info, lum: f(m), con: f(Math.sqrt(L.reduce((a, b) => a + (b - m) ** 2, 0) / n)), sat: f(sat / n), det: f(det / n), dark: f(dark / n), hot: f(hot / n) };
    }, [place, t, off, at, fly, rain]);
    await p.shot('gfx-' + name); console.log(name.padEnd(14), JSON.stringify(out[name]));
  }
  fs.writeFileSync(path.join(__dirname, 'shots', part ? `gfx-${part[1]}.json` : 'gfx.json'), JSON.stringify(out, null, 1)); console.log((p.errs.length ? 'FAIL  ' : 'ok    ') + 'no page errors'); await b.close(); if (p.errs.length) process.exitCode = 1;
})().catch(e => { console.log(e); process.exit(1); });
