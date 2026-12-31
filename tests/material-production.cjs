// Matched before/after of native placements that receive baked materials: same scene, camera,
// light and geometry, only materialDetail.amount differs. Also checks the budget ceilings and that leaving
// releases the atlas with its models. node tests/material-production.cjs [desktop|phone] [scene]
const path = require('node:path'), fs = require('node:fs'), { open } = require('./lib.cjs');
const phone = process.argv.includes('phone'), tag = phone ? 'phone' : 'desktop';
// A trailing number is the suite's time limit, not a scene. A named world
// fixture always defaults to Low on both screen sizes; quality=2 shows High.
const only = process.argv.slice(3).find(a => !/^\d+$/.test(a) && !/^quality=[0-3]$/.test(a)) || '';
const requestedTier = process.argv.find(a => /^quality=[0-3]$/.test(a));
const worldScenes = {
  'elyndra-tide-lab': { place: 'crownwater', zone: 'elyndra', id: 'elyndra-tide-lab', families: ['masonry','metal'], eye: [6, 3.4, 10] },
  'chandra-reading-kiosk': { place: 'chandra-votive', zone: 'chandra', id: 'chandra-reading-kiosk', families: ['metal'], eye: [5, 3, 9] },
  'habes-tea-pavilion': { place: 'silverfall', zone: 'habes', id: 'habes-tea-pavilion', families: ['metal'], eye: [6, 3.2, 9] },
  'kharuun-wash-shelter': { place: 'redscar', zone: 'kharuun', id: 'kharuun-wash-shelter', families: ['masonry','industrial'], eye: [6, 3.4, 9] },
};
const LIMIT = phone ? { draws: 210, ktris: 1460, geometries: 550, textures: 85, heapMB: 260 } : { draws: 225, ktris: 1460, geometries: 540, textures: 100, heapMB: 245 };
(async () => {
  const [b, p] = await open({ w: phone ? 844 : 960, h: phone ? 390 : 540, touch: phone, tap: phone, freePointer: true });
  const rows = []; let bad = 0;
  const ok = (c, t) => { console.log((c ? 'ok    ' : 'FAIL  ') + t); if (!c) bad++; };
  const scenes = ['masonry', 'booth', 'freighter', ...Object.keys(worldScenes)].filter(n => !only || n === only || (only === 'world-fittings' && worldScenes[n]));
  ok(scenes.length > 0, 'known scene ' + (only || 'all'));
  try {
    await p.startHalden();
    for (const name of scenes) {
      const world = worldScenes[name];
      const tier = requestedTier ? Number(requestedTier.at(-1)) : world ? 0 : phone ? 0 : 2;
      const setup = await p.evaluate(async ({ name, world, tier }) => {
        const { G, cam, env, scene } = VB, { placePlayer } = await import('/js/player.js'), { V3, THREE } = await import('/js/core.js');
        const lib = await import('/js/material-library.js');
        if (world) { G.quality = tier; lib.setMaterialTier(tier); VB.remake(); }
        const c = world ? await (async () => {
          const rows = Object.values(await import('/js/craft-places.js')).flat(), row = rows.find(q => q.id === world.id);
          const ground = world.zone === 'elyndra' ? (await import('/js/elyndra-data.js')).groundHeight : (await import(world.zone === 'kharuun' ? '/js/khland.js' : '/js/' + world.zone + '-data.js')).height;
          const at = V3(row.at[0], row.y ?? ground(...row.at), row.at[1]);
          const pos = V3(...world.eye).applyAxisAngle(V3(0, 1, 0), (row.turn || 0) * Math.PI / 2);
          return { place: world.place, zone: world.zone, id: world.id, families: world.families, target: at, from: [pos.x, 0, pos.z], eye: pos.y, rise: pos.y * .45 };
        })() : await ({
          async masonry() { const { height } = await import('/js/khland.js'); return { place: 'ashwater', zone: 'kharuun', family: 'masonry', target: V3(-48, height(-48, 26), 26), from: [7, 0, 7], eye: 2.4, rise: 2 }; },
          async booth() { const f = G.places.find(q => q.id === 'footings'); return { place: 'footings', zone: 'city', family: 'leather', target: V3(f.x + 31.5, f.y, f.z + 27), from: [-4.6, 0, 1.8], eye: 2.3, rise: .9 }; },
          async freighter() { VB.spawnAt('cinder', 'space'); const row = G.places.find(q => q.zone === 'space' && q.id === 'cinder'), { cinderCrewRows } = await import('/js/cinder-crew.js'), a = cinderCrewRows(row)[0]; return { place: 'cinder', zone: 'space', family: 'industrial', target: V3(a.at[0], a.y, a.at[1]), from: [8, 0, 7], eye: 3.4, rise: 2 }; },
        })[name]();
        await VB.spawnAt(c.place, c.zone);
        const pos = c.target.clone().add(V3(...c.from));
        placePlayer(pos.x, pos.y, pos.z, Math.atan2(pos.x - c.target.x, pos.z - c.target.z));
        env.t = .06; env.force = 0;
        const found = () => {
          const out = [];
          if (!c.id) { scene.traverseVisible(o => { if (o.isMesh && o.material?.userData?.materialFamily === c.family) out.push(o); }); return out; }
          scene.traverseVisible(root => {
            if (!root.userData.assetVariantId || root.userData.placementId !== c.id || root.position.distanceTo(c.target) >= .5) return;
            root.traverseVisible(o => { if (o.isMesh && c.families.includes(o.material?.userData?.materialFamily)) out.push(o); });
          });
          return out;
        };
        const activeModel = () => {
          let model = null; if (!c.id) return model;
          scene.traverseVisible(o => { if (o.userData.placementId === c.id && o.userData.assetVariantId && o.position.distanceTo(c.target) < .5) model = o.userData.assetVariantId; });
          return model;
        };
        const wanted = tier === 0 ? c.id : c.id + (tier === 1 ? '-medium' : '-high');
        for (let i = 0; i < 120 && (i < 32 || !found().length || (c.id && activeModel() !== wanted)); i++) {
          VB.step(1 / 30);
          if (c.id) { cam.position.copy(pos).add(V3(0, c.eye, 0)); cam.lookAt(c.target.clone().add(V3(0, c.rise, 0))); cam.updateMatrixWorld(); }
          if (i % 2 === 0) await new Promise(r => setTimeout(r, 35));
        }
        const waiting = () => lib.atlasStats().flatMap(a => a.baked.filter(f => lib.SCANS[f] && !a.scanned.includes(f)));
        for (let i = 0; i < 200 && waiting().length; i++) await new Promise(r => setTimeout(r, 50));
        scene.updateMatrixWorld(true);
        cam.position.copy(pos).add(V3(0, c.eye, 0)); cam.lookAt(c.target.clone().add(V3(0, c.rise, 0))); cam.updateMatrixWorld(); cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
        const frustum = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
        const visible = found().filter(o => frustum.intersectsObject(o));
        const atlas = lib.atlasStats(), { FAMILIES } = await import('/js/material-recipes.js');
        // The custom shader has a texture-array uniform that is not a standard
        // material map. Calculate its actual RGBA8 layer and full mip residency
        // from the live atlas sizes rather than hiding this cost in A/B parity.
        const atlasBytes = atlas.reduce((sum, a) => {
          let pixels = 0;
          for (let size = a.size; size >= 1; size >>= 1) pixels += size * size;
          return sum + pixels * 4 * FAMILIES.length;
        }, 0);
        return { name, zone: G.zone, family: c.family, model: activeModel(), wanted: c.id ? wanted : null,
          families: [...new Set(visible.map(o => o.material.userData.materialFamily))], meshes: visible.length, atlas, atlasBytes };
      }, { name, world, tier });
      ok(setup.meshes > 0, 'native mesh with the baked family in view ' + JSON.stringify(setup));
      if (world) {
        ok(setup.model === setup.wanted, 'native quality model '+name+' '+setup.model);
        ok(world.families.every(f => setup.families.includes(f)), 'all assigned families visible '+name);
        ok(setup.atlas.length === 1 && setup.atlas[0].size === (tier === 0 ? 128 :256), 'one existing atlas size '+name);
        ok(setup.atlasBytes === (tier === 0 ? 611660 : 2446668), 'existing single RGBA8 array+mips allocation '+name+' '+setup.atlasBytes+' bytes');
      }
      ok(setup.atlas.length && setup.atlas.every(a => a.baked.every(f => a.scanned.includes(f))), 'scanned maps loaded ' + name);
      const capture = async (amount, label) => {
        const result = await p.evaluate(async amount => {
          const { materialDetail } = await import('/js/material-library.js');
          materialDetail.amount.value = amount; VB.draw();
          const i = VB.renderer.info, resources = VB.graphicsResources();
          return { png: VB.renderer.domElement.toDataURL('image/png').split(',')[1], draws: i.render.calls, ktris: Math.round(i.render.triangles / 1000), geometries: i.memory.geometries, textures: i.memory.textures, heapMB: performance.memory ? +(performance.memory.usedJSHeapSize / 1048576).toFixed(1) : null, estimatedBytes: resources.estimatedBytes, unknownTextures: resources.unknownTextures };
        }, amount);
        const { png, ...stats } = result;
        fs.writeFileSync(path.join(__dirname, 'shots', `${tag}-material-${name}${world ? '-q'+tier : ''}-${label}.png`), Buffer.from(png, 'base64'));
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
    fs.writeFileSync(path.join(__dirname, 'shots', tag + '-material-results' + (requestedTier ? '-q'+requestedTier.at(-1) : '') + '.json'), JSON.stringify(rows, null, 2));
    await b.close();
  }
  if (bad) process.exitCode = 1;
})().catch(e => { console.error(e); process.exitCode = 1; });
