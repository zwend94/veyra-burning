// Matched before/after of the three native placements that receive baked materials: same scene, camera,
// light and geometry, only materialDetail.amount differs. Also checks the budget ceilings and that leaving
// releases the atlas with its models. node tests/material-production.cjs [desktop|phone] [scene]
const path = require('node:path'), fs = require('node:fs'), { open } = require('./lib.cjs');
const phone = process.argv.includes('phone'), tag = phone ? 'phone' : 'desktop';
// A trailing number is the suite's time limit, not a scene.
const only = /^\d*$/.test(process.argv[3] || '') ? '' : process.argv[3];
const LIMIT = phone ? { draws: 210, ktris: 1460, geometries: 550, textures: 85, heapMB: 260 } : { draws: 225, ktris: 1460, geometries: 540, textures: 100, heapMB: 245 };
(async () => {
  const [b, p] = await open({ w: phone ? 390 : 960, h: phone ? 844 : 540, touch: phone, tap: phone });
  const rows = []; let bad = 0;
  const ok = (c, t) => { console.log((c ? 'ok    ' : 'FAIL  ') + t); if (!c) bad++; };
  const scenes = ['masonry', 'booth', 'freighter'].filter(n => !only || n === only);
  ok(scenes.length > 0, 'known scene ' + (only || 'all'));
  try {
    await p.startHalden();
    for (const name of scenes) {
      const setup = await p.evaluate(async name => {
        const { G, cam, env, scene } = VB, { placePlayer } = await import('/js/player.js'), { V3, THREE } = await import('/js/core.js');
        const lib = await import('/js/material-library.js');
        const c = await ({
          async masonry() { const { height } = await import('/js/khland.js'); return { place: 'ashwater', zone: 'kharuun', family: 'masonry', target: V3(-48, height(-48, 26), 26), from: [7, 0, 7], eye: 2.4, rise: 2 }; },
          async booth() { const f = G.places.find(q => q.id === 'footings'); return { place: 'footings', zone: 'city', family: 'leather', target: V3(f.x + 31.5, f.y, f.z + 27), from: [-4.6, 0, 1.8], eye: 2.3, rise: .9 }; },
          async freighter() { VB.spawnAt('cinder', 'space'); const row = G.places.find(q => q.zone === 'space' && q.id === 'cinder'), { cinderCrewRows } = await import('/js/cinder-crew.js'), a = cinderCrewRows(row)[0]; return { place: 'cinder', zone: 'space', family: 'industrial', target: V3(a.at[0], a.y, a.at[1]), from: [8, 0, 7], eye: 3.4, rise: 2 }; },
        })[name]();
        await VB.spawnAt(c.place, c.zone);
        const pos = c.target.clone().add(V3(...c.from));
        placePlayer(pos.x, pos.y, pos.z, Math.atan2(pos.x - c.target.x, pos.z - c.target.z));
        env.t = .06; env.force = 0;
        const found = () => { const out = []; scene.traverseVisible(o => { if (o.isMesh && o.material?.userData?.materialFamily === c.family) out.push(o); }); return out; };
        for (let i = 0; i < 120 && (i < 32 || !found().length); i++) { VB.step(1 / 30); if (i % 2 === 0) await new Promise(r => setTimeout(r, 35)); }
        const waiting = () => lib.atlasStats().flatMap(a => a.baked.filter(f => lib.SCANS[f] && !a.scanned.includes(f)));
        for (let i = 0; i < 200 && waiting().length; i++) await new Promise(r => setTimeout(r, 50));
        scene.updateMatrixWorld(true);
        cam.position.copy(pos).add(V3(0, c.eye, 0)); cam.lookAt(c.target.clone().add(V3(0, c.rise, 0))); cam.updateMatrixWorld(); cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
        const frustum = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
        return { name, zone: G.zone, family: c.family, meshes: found().filter(o => frustum.intersectsObject(o)).length, atlas: lib.atlasStats() };
      }, name);
      ok(setup.meshes > 0, 'native mesh with the baked family in view ' + JSON.stringify(setup));
      ok(setup.atlas.length && setup.atlas.every(a => a.baked.every(f => a.scanned.includes(f))), 'scanned maps loaded ' + name);
      const capture = async (amount, label) => {
        const stats = await p.evaluate(async amount => {
          const { materialDetail } = await import('/js/material-library.js');
          materialDetail.amount.value = amount; VB.draw();
          const i = VB.renderer.info;
          return { draws: i.render.calls, ktris: Math.round(i.render.triangles / 1000), geometries: i.memory.geometries, textures: i.memory.textures, heapMB: performance.memory ? +(performance.memory.usedJSHeapSize / 1048576).toFixed(1) : null };
        }, amount);
        await p.screenshot({ path: path.join(__dirname, 'shots', `${tag}-material-${name}-${label}.png`) });
        return stats;
      };
      const before = await capture(0, 'before'), after = await capture(1, 'after');
      ok(['draws', 'ktris', 'geometries', 'textures'].every(k => after[k] === before[k]), `same draws, triangles and GPU objects ${name} ${JSON.stringify({ before, after })}`);
      ok(Object.entries(LIMIT).every(([k, max]) => after[k] != null && after[k] <= max), 'within the existing ceilings ' + name);
      rows.push({ setup, before, after });
    }
    const left = await p.evaluate(async () => {
      const { atlasStats } = await import('/js/material-library.js');
      await VB.spawnAt('halden', 'city');
      for (let i = 0; i < 150 && atlasStats().length; i++) { VB.step(1 / 30); if (i % 2 === 0) await new Promise(r => setTimeout(r, 35)); }
      return atlasStats();
    });
    ok(left.length === 0, 'atlas freed after leaving the placements ' + JSON.stringify(left));
    ok(p.errs.length === 0, 'no uncaught page errors ' + p.errs.join(' | '));
  } finally {
    fs.writeFileSync(path.join(__dirname, 'shots', tag + '-material-results.json'), JSON.stringify(rows, null, 2));
    await b.close();
  }
  if (bad) process.exitCode = 1;
})().catch(e => { console.error(e); process.exitCode = 1; });
