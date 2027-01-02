// Fixed Habes views for visual review: the five regions, the palace interior,
// the descent, the orbital station, the ceremonial yacht and the royal fleet.
// node tests/habes-gfx.cjs [tag] [phone] [name filter]
// Images: tests/shots/habes-gfx-<tag>-<view>.png; numbers: tests/shots/habes-gfx-<tag>.json
// Numbers are the same measures as tests/gfx.cjs (draws, ktris, lum, con, sat, det, dark, hot).
// Passing numbers are not visual acceptance: look at the pictures.
const fs = require('fs'), path = require('path');
const tag = process.argv[2] || 'now', phone = process.argv[3] === 'phone', only = process.argv[4] || '';
// name, zone ('s' surface, 'o' orbit), time of day, eye, look (surface: local metres; orbit: offsets from HPOS)
const V = [
  ['descent', 'd', .07, null, null],
  ['glassmere-avenue', 's', .07, [0, 9, 150], [0, 10, -55]],
  ['glassmere-aerial', 's', .2, [150, 95, 190], [0, 4, -25]],
  ['palace-interior', 's', .07, [0, 2.2, -45], [0, 5, -66]],
  ['aulren-terrace', 's', .07, [-385 + 70, 24, -245 + 95], [-385, 4, -245 - 10]],
  ['tessivar-quay', 's', .2, [395, 16, 345], [462, 0, 250]],
  ['silverfall', 's', .07, [325, 14, -230], [350, 30, -380]],
  ['quiet-isle', 's', .22, [-355, 9, 452], [-432, 0, 380]],
  // Corrowmere, the pilots' isle: local [u, v] plus its centre.
  ...[['isle-mole', .07, [-852, 5, -424], [-560, 2, -284]], ['isle-landfall', .07, [-528, 5, -268], [-440, 6, -60]], ['isle-harbour', .07, [-472, 3, -84], [-440, 6, 60]], ['isle-street', .07, [-431, 2.2, -84], [-428, 4, 40]], ['isle-square', .07, [-322, 4, -20], [-270, 6, 30]],
    ['isle-town-aerial', .1, [-640, 90, -110], [-360, 0, 20]], ['isle-guildhall', .07, [-258, 2.4, 25], [-268, 3, 8]], ['isle-inn', .07, [-291, 2.2, 92], [-304, 1.6, 101]], ['isle-infirmary', .07, [-286, 2.4, -61], [-304, 1.5, -73]], ['isle-estate', .07, [60, 6, 210], [60, 9, 310]], ['isle-garden-aerial', .1, [140, 60, 190], [30, 0, 300]],
    ['isle-gallery', .07, [46, 2.6, 324], [28, 2, 312]], ['isle-maze', .07, [-3, 28, 252], [-3, 0, 296]], ['isle-baths', .07, [312, 9, 108], [362, 6, 158]], ['isle-pool', .07, [356, 3.4, 150], [374, 1, 168]], ['isle-vineyard', .07, [-104, 5, 104], [-150, 2, 160]], ['isle-lamp', .07, [118, 6, -150], [164, 10, -194]], ['isle-from-fell', .1, [20, 12, -92], [-330, -40, 40]], ['isle-struck', .07, [498, 5, -238], [545, 2, -266]], ['isle-night-town', .55, [-474, 6, -84], [-400, 8, 40]], ['isle-approach-air', .1, [-700, 190, 420], [60, 0, 40]]]
    .map(([n, t, a, b]) => [n, 's', t, [1430 + a[0], a[1], 760 + a[2]], [1430 + b[0], b[1], 760 + b[2]]]),
  ['approach', 'o', .07, [0, 400, 2900 + 1550], [0, 0, 0]],
  ['nightside', 'o', .07, [-4200, 900, -3000], [0, 0, 0]],
  ['system', 'o', .07, [2500, 4200, 16500], [0, 0, 0]],
  ['station', 'o', .07, [-900 + 520, 550 + 180, 5900 + 720], [-900, 550, 5900]],
  ['yacht', 'o', .07, [3700 + 330, 1000 + 120, 8100 + 430], [3700, 1000, 8100]],
  ['drift-station', 'o', .07, [-4600 + 430, 1200 + 210, 11200 + 640], [-4600, 1280, 11160]],
  ['drift-mess', 'i', .07, [-4600 + 11, 1200 - 46.2, 11200 - 67], [-4600 - 5, 1200 - 48, 11200 - 86], 'threadneedle-light'],
  ['fleet', 'o', .07, [2350, 860, 6450], [1300, 690, 5500]]
];
(async () => {
  const shots = path.join(__dirname, 'shots'); fs.mkdirSync(shots, { recursive: true });
  const [b, p] = await require('./lib.cjs').open(phone ? { w: 844, h: 390, touch: true } : { w: 960, h: 540 });
  await p.startHalden(); await p.waitForTimeout(400);
  // Ordinary registered route: owned ship, orbit, chart skip to Habes orbit.
  await p.evaluate(async () => {
    const { G, enter, step } = VB, wait = ms => new Promise(r => setTimeout(r, ms));
    const settle = async () => { for (let i = 0; i < 300 && G.crossing; i++) await wait(20); if (G.crossing) throw Error('transition did not settle'); };
    const craft = G.vehicles.find(v => v.owned); enter(craft); G.api.toSpace(); await settle(); G.api.openMap(); await wait(250);
    const row = [...document.querySelectorAll('.places li')].find(li => li.querySelector('b')?.textContent === 'Habes');
    const btn = [...(row?.querySelectorAll('button') || [])].find(x => /skip drive/i.test(x.textContent)); if (!btn) throw Error('missing Habes chart offer'); btn.click(); await wait(300);
    for (let i = 0; i < 900 && G.skip; i++) { step(1 / 60); if (i % 30 === 0) await wait(0); }
    if (G.zone !== 'habes-orbit') throw Error('orbit skip failed: ' + G.zone);
  });
  const measure = () => p.evaluate(() => {
    const { renderer } = VB, cv0 = renderer.domElement; for (const e of document.body.children) if (e !== cv0 && !e.contains(cv0)) e.style.visibility = 'hidden';
    VB.draw(); const info = { draws: renderer.info.render.calls, ktris: Math.round(renderer.info.render.triangles / 1000) };
    const cv = renderer.domElement, c = document.createElement('canvas'); c.width = 320; c.height = 180; const x = c.getContext('2d'); x.drawImage(cv, 0, 0, 320, 180); const d = x.getImageData(0, 0, 320, 180).data, L = []; let sat = 0, dark = 0, hot = 0, det = 0;
    for (let i = 0; i < d.length; i += 4) { const r = d[i] / 255, g = d[i + 1] / 255, u = d[i + 2] / 255, l = .2126 * r + .7152 * g + .0722 * u, mx = Math.max(r, g, u); L.push(l); sat += mx ? (mx - Math.min(r, g, u)) / mx : 0; dark += l < .02; hot += l > .98; }
    for (let i = 1; i < L.length; i++) if (i % 320) det += Math.abs(L[i] - L[i - 1]); const n = L.length, m = L.reduce((a, q) => a + q) / n, f = q => +q.toFixed(3);
    return { ...info, lum: f(m), con: f(Math.sqrt(L.reduce((a, q) => a + (q - m) ** 2, 0) / n)), sat: f(sat / n), det: f(det / n), dark: f(dark / n), hot: f(hot / n) };
  });
  const out = {};
  const order = [...V.filter(v => v[1] === 'o'), ...V.filter(v => v[1] === 'd'), ...V.filter(v => v[1] === 's'), ...V.filter(v => v[1] === 'i')];
  for (const [name, kind, t, eye, look, dock] of order) {
    if (only === 'orbit' ? kind !== 'o' : only === 'surface' ? kind === 'o' || kind === 'i' : only && kind !== 'd' && !new RegExp(only).test(name)) continue;
    const ok = await p.evaluate(async ([name, kind, t, eye, look, dock]) => {
      const { G, cam, env, step } = VB, wait = ms => new Promise(r => setTimeout(r, ms));
      const { HPOS, height } = await import('/js/habes-data.js'), { surfaceFor } = await import('/js/universe.js'), habes = surfaceFor('habes');
      const settle = async () => { for (let i = 0; i < 300 && G.crossing; i++) await wait(20); };
      env.t = t;
      if (kind === 'o') {
        if (G.zone !== 'habes-orbit') return 'not in orbit';
        const V3 = cam.position.constructor, e = new V3(HPOS[0] + eye[0], HPOS[1] + eye[1], HPOS[2] + eye[2]), l = new V3(HPOS[0] + look[0], HPOS[1] + look[1], HPOS[2] + look[2]);
        G.veh.pos.copy(e).add(new V3(0, -30, 0)); G.veh.vel.set(0, 0, 0); for (let i = 0; i < 40; i++) { step(1 / 30); G.veh.pos.copy(e).add(new V3(0, -30, 0)); G.veh.vel.set(0, 0, 0); }
        env.t = t; step(1 / 60); cam.position.copy(e); cam.lookAt(l); cam.updateMatrixWorld(); return 'ok';
      }
      if (kind === 'd') {
        if (G.zone !== 'habes') { G.veh.pos.copy(habes.center); G.veh.pos.z += habes.entryRadius - 10; G.veh.vel.set(0, 0, 0); for (let i = 0; i < 3 && !G.crossing; i++) step(1 / 60); await settle(); }
        if (G.zone !== 'habes') return 'descent failed';
        for (let i = 0; i < 45; i++) step(1 / 30); env.t = t; step(1 / 60); return 'ok';
      }
      if (kind === 'i') { // a docked interior, stood in by the ordinary recovery spawn
        VB.spawnAt(dock, 'habes-orbit'); await settle(); if (G.zone !== 'habes-orbit') return 'not docked';
        const V3 = cam.position.constructor, e = new V3(HPOS[0] + eye[0], HPOS[1] + eye[1], HPOS[2] + eye[2]); for (let i = 0; i < 30; i++) step(1 / 30);
        cam.position.copy(e); cam.lookAt(HPOS[0] + look[0], HPOS[1] + look[1], HPOS[2] + look[2]); cam.updateMatrixWorld(); return 'ok';
      }
      if (G.zone !== 'habes') return 'not on surface';
      if (G.mode !== 'foot') VB.spawnAt('glassmere', 'habes');
      const V3 = cam.position.constructor, e = new V3(eye[0], height(eye[0], eye[2]) + eye[1], eye[2]), l = new V3(look[0], height(look[0], look[2]) + look[1], look[2]);
      G.api.placeAtPoint(e.x, height(e.x, e.z), e.z); for (let i = 0; i < 30; i++) step(1 / 30);
      env.t = t; step(1 / 60); cam.position.copy(e); cam.lookAt(l); cam.updateMatrixWorld();
      const w = await import('/js/weather.js'); for (let i = 0; i < 20; i++) w.updateWeather(cam, new V3(), .1); return 'ok';
    }, [name, kind, t, eye, look, dock]);
    if (ok !== 'ok') { console.log('FAIL  ' + name + ': ' + ok); process.exitCode = 1; continue; }
    out[name] = await measure();
    await p.screenshot({ path: path.join(shots, `habes-gfx-${tag}${phone ? '-phone' : ''}-${name}.png`) });
    console.log(name.padEnd(18), JSON.stringify(out[name]));
  }
  fs.writeFileSync(path.join(shots, `habes-gfx-${tag}${phone ? '-phone' : ''}.json`), JSON.stringify(out, null, 1));
  console.log((p.errs.length ? 'FAIL  ' : 'ok    ') + 'no page errors'); await b.close(); if (p.errs.length) process.exitCode = 1;
})().catch(e => { console.log(e); process.exit(1); });
