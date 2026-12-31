// Fixed views of every environment at chosen quality tiers, for matched before/after pictures and stability numbers.
//   node tests/render-fidelity.cjs [name pattern] [tiers=0,2,3] [out=dir] [phone]
// To compare two revisions, copy this file into the other checkout and run the same command there.
// shimmer: share of pixels that change by more than 24/255 when the camera turns by a third of a pixel. Aliasing and
// z-fighting raise it; a stable picture barely moves. Numbers come from software WebGL: they are not a frame-rate claim.
const fs = require('fs'), path = require('path');
const V = [ // name, place, zone, hour (0 noon, .25 dusk, .5 midnight), eye offset, look-at offset, flags
  ['halden-street', 'halden', 'city', .04, [40, 5, 45], [-20, 6, -20]],
  ['halden-dusk', 'halden', 'city', .235, [70, 9, 60], [0, 6, 0]],
  ['glass-night', 'glass', 'city', .5, [34, 7, 78], [0, 8, 0]],
  ['canopy-day', 'canopy', 'city', .08, [80, 24, 80], [0, 6, 0]],
  ['skyline', 'halden', 'city', .2, [420, 260, 700], [-900, 60, -900], 'fly'],
  ['sump', 'sump', 'city', .1, [70, 14, 70], [0, 6, 0]],
  ['kharuun', 'ashwater', 'kharuun', .1, [60, 14, 70], [0, 4, 0]],
  ['kharuun-night', 'ashwater', 'kharuun', .5, [60, 14, 70], [0, 4, 0]],
  ['elyndra', null, 'elyndra', .08, [60, 16, 70], [0, 4, 0]],
  ['elyndra-night', null, 'elyndra', .5, [60, 16, 70], [0, 4, 0]],
  ['chandra', 'chandra-votive', 'chandra', .06, [70, 18, 80], [0, 4, -20]],
  ['habes', 'glassmere', 'habes', .06, [60, 16, 80], [0, 4, -30]],
  ['habes-night', 'glassmere', 'habes', .5, [60, 16, 80], [0, 4, -30]],
  ['orbit', 'cinder', 'space', .4, [520, 160, 700], [0, 0, 0], 'fly'],
  ['dreadnought', 'meridian', 'space', .4, [500, 260, 900], [0, 0, 0], 'fly'],
  ['hangar', 'patience', 'space', .4, [18, 6, 20], [-10, 3, -40]],
];
const arg = k => process.argv.slice(2).find(a => a.startsWith(k + '='))?.slice(k.length + 1);
const phone = process.argv.includes('phone'), filter = process.argv.slice(2).find(a => !a.includes('=') && a !== 'phone' && !/^\d+$/.test(a));
const tiers = (arg('tiers') || (phone ? '0' : '0,2,3')).split(',').map(Number), out = path.resolve(arg('out') || path.join(__dirname, 'shots', 'fidelity'));
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const [b, p] = await require('./lib.cjs').open(phone ? { w: 844, h: 390, touch: true } : { w: 960, h: 540 }), rows = {};
  const shaderErrors = []; p.on('console', m => { if (/THREE\.WebGLProgram|GL_INVALID|INVALID_/i.test(m.text())) shaderErrors.push(m.text().slice(0, 400)); });
  let bad = 0;
  try {
    await p.startHalden(); await p.waitForTimeout(400);
    for (const [name, id, zone, t, off, at, fly] of V) {
      if (filter && !new RegExp(filter).test(name)) continue;
      const where = await p.evaluate(async ([id, zone]) => { const { G } = VB; if (G.mode === 'fly') G.mode = 'foot'; const pl = id ? G.places.find(q => q.id === id) : G.places.find(q => q.zone === zone); await VB.spawnAt(pl.id, pl.zone); return pl.id; }, [id, zone]);
      for (let i = 0; i < 12; i++) { await p.sim(.2, 1 / 30); await p.waitForTimeout(60); } // streamed content arrives between steps
      for (const q of tiers) {
        const r = await p.evaluate(async ([id, t, off, at, fly, q]) => {
          const { G, P, cam, env, renderer } = VB, V3 = P.pos.constructor, w = await import('/js/weather.js');
          if (G.quality !== q) { G.quality = q; VB.remake(); }
          env.t = t; env.force = 0;
          const pl = G.places.find(q => q.id === id), o = pl.cap && fly ? pl.pos : pl, eye = new V3(o.x + off[0], (o.y || 0) + off[1], o.z + off[2]), look = new V3(o.x + at[0], (o.y || 0) + at[1], o.z + at[2]);
          if (fly) { const v = G.vehicles.find(v => v.owned); if (G.mode !== 'fly') VB.enter(v); G.mode = 'fly'; v.pos.copy(eye); v.q.setFromRotationMatrix(v.group.matrixWorld.clone().lookAt(eye, look, new V3(0, 1, 0))); v.vel.copy(look).sub(eye).setLength(60); v.thr = .6; for (let i = 0; i < 20; i++) VB.step(1 / 30); }
          for (let i = 0; i < 8; i++) VB.step(1 / 30); env.t = t; VB.step(1 / 240);
          if (!fly) { cam.position.copy(eye); cam.lookAt(look); cam.updateMatrixWorld(); for (let i = 0; i < 10; i++) w.updateWeather(cam, new V3(), .1); }
          for (const e of document.querySelectorAll('.toast,.banner,.radio,.prompt,#prompt')) e.style.display = 'none';
          document.getElementById('hud').style.visibility = 'hidden';
          const cv = renderer.domElement, c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; const x = c.getContext('2d', { willReadFrequently: true });
          const grab = () => { VB.draw(); x.drawImage(cv, 0, 0); return x.getImageData(0, 0, c.width, c.height).data; };
          const info = () => ({ draws: renderer.info.render.calls, ktris: Math.round(renderer.info.render.triangles / 1000), geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures });
          grab(); const A = grab(), m = info(), rot = cam.quaternion.clone(), wasY = cam.rotation.y;
          cam.rotateY(cam.fov * Math.PI / 180 / cv.height / 3); cam.updateMatrixWorld(); const B = grab(); cam.quaternion.copy(rot); cam.updateMatrixWorld(); VB.draw();
          let sh = 0, lum = 0, dark = 0, hot = 0; const n = A.length / 4;
          for (let i = 0; i < A.length; i += 4) { const l = (.2126 * A[i] + .7152 * A[i + 1] + .0722 * A[i + 2]) / 255; lum += l; dark += l < .02; hot += l > .98; if (Math.max(Math.abs(A[i] - B[i]), Math.abs(A[i + 1] - B[i + 1]), Math.abs(A[i + 2] - B[i + 2])) > 24) sh++; }
          const f = v => +v.toFixed(4);
          return { ...m, lum: f(lum / n), dark: f(dark / n), hot: f(hot / n), shimmer: f(sh / n), estMiB: Object.fromEntries(Object.entries(VB.graphicsResources().estimatedBytes).map(([k, v]) => [k, v == null ? null : +(v / 1048576).toFixed(1)])) };
        }, [where, t, off, at, fly, q]);
        rows[`${name}-q${q}`] = r; await p.screenshot({ path: path.join(out, `${name}-q${q}.png`) });
        console.log(`${name}-q${q}`.padEnd(20), JSON.stringify(r));
      }
    }
  } finally { fs.writeFileSync(path.join(out, `numbers${filter ? '-' + filter.replace(/\W+/g, '-') : ''}.json`), JSON.stringify(rows, null, 1)); await b.close(); }
  for (const e of [...shaderErrors, ...p.errs].slice(0, 5)) { console.log('FAIL  ' + e); bad++; }
  // One look at every tier: Low may be simpler, never a different brightness.
  for (const k of Object.keys(rows).filter(k => k.endsWith('-q0'))) { const hi = rows[k.replace('-q0', '-q2')]; if (hi && Math.abs(rows[k].lum - hi.lum) > .03) { console.log(`FAIL  ${k} brightness ${rows[k].lum}, High ${hi.lum}`); bad++; } }
  if (!Object.keys(rows).length) { console.log('FAIL  no view matched'); bad++; }
  console.log(bad ? 'FAIL' : 'ok    views drawn without page or shader errors'); if (bad) process.exitCode = 1;
})().catch(e => { console.log(e); process.exit(1); });
