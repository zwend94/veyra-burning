// Stills from the air and from orbit, HUD hidden, with draw calls and triangles for each. node tests/capture-air.cjs outdir
const fs = require('fs'), path = require('path'), { open } = require('./lib.cjs');
const out = path.resolve(process.argv[2] || path.join(__dirname, 'shots', 'air'));
const V = [ // name, place, time, eye, look: metres from the place
  ['sky-day', 'halden', .04, [600, 420, 400], [-900, 60, -900]],
  ['sky-dusk', 'halden', .232, [420, 260, 700], [-900, 60, -900]],
  ['sky-night', 'halden', .5, [420, 200, 700], [-900, 40, -900]],
  ['over', 'halden', .1, [260, 900, 300], [-700, 300, -700]],
  ['cloud', 'halden', .2, [300, 1900, 300], [-2000, 1700, -2000]],
  ['high', 'halden', .15, [300, 3800, 300], [-2000, 3500, -2000]],
  ['orbit', 'cinder', .4, [520, 160, 700], [0, 0, 0]],
  ['planet', 'cinder', .4, [0, 500, 900], [0, -900, -900]],
  ['meridian', 'meridian', .4, [500, 260, 900], [0, 0, 0]],
  ['patience', 'patience', .4, [420, 180, 600], [0, 0, 0]],
];
const PASSES = [['desktop', { w: 960, h: 540 }, 2], ['phone', { w: 844, h: 390, touch: true }, 0]];
(async () => {
  fs.mkdirSync(out, { recursive: true }); let bad = 0; const info = {};
  for (const [name, o, q] of PASSES) {
    const [b, p] = await open(o);
    await p.click('text=New game'); await p.waitForTimeout(400); await p.evaluate(q => { VB.G.quality = q; VB.remake(); }, q);
    for (const [n, place, t, eye, look] of V) {
      const r = await p.evaluate(async ([place, t, off, at]) => {
        const { G, P, cam, env, renderer } = VB; G.mode = 'foot'; VB.spawnAt(place); env.t = t; env.force = 0; for (let i = 0; i < 20; i++) VB.step(1 / 30);
        const pl = G.places.find(q => q.id === place), o = pl.cap ? pl.pos : pl, V = P.pos.constructor, v = G.vehicles.find(v => v.owned);
        const e = new V(o.x + off[0], o.y + off[1], o.z + off[2]), l = new V(o.x + at[0], o.y + at[1], o.z + at[2]);
        VB.enter(v); G.mode = 'fly'; v.pos.copy(e); v.q.setFromRotationMatrix(v.group.matrixWorld.clone().lookAt(e, l, new V(0, 1, 0))); v.vel.copy(l).sub(e).setLength(60); v.thr = .6;
        for (let i = 0; i < 45; i++) VB.step(1 / 30);
        env.t = t; VB.step(1 / 60); for (const el of document.body.children) if (el.tagName !== 'CANVAS') el.style.visibility = 'hidden';
        VB.draw(); return { url: renderer.domElement.toDataURL('image/jpeg', .9), draws: renderer.info.render.calls, ktris: Math.round(renderer.info.render.triangles / 1000), heapMB: +((performance.memory?.usedJSHeapSize || 0) / 1048576).toFixed(1), alt: Math.round(G.veh.pos.y), zone: G.zone };
      }, [place, t, eye, look]);
      fs.writeFileSync(path.join(out, `${name}-${n}.jpg`), Buffer.from(r.url.split(',')[1], 'base64')); delete r.url; info[`${name}-${n}`] = r;
    }
    for (const e of p.errs) { console.log('FAIL  ' + e); bad++; }
    await b.close();
  }
  fs.writeFileSync(path.join(out, 'info.json'), JSON.stringify(info, null, 1));
  console.log(bad ? 'FAIL  page errors' : 'ok    captured to ' + out); if (bad) process.exitCode = 1;
})().catch(e => { console.log(e); process.exit(1); });
