// Matched fixed cameras at actual native placements. Raster effects stay
// fixed while the gameplay resolver selects the requested asset tier.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { run, rendererName } = require('./lib.cjs');

const phone = process.argv.includes('phone');
const tag = phone ? 'phone' : 'desktop';
const only = process.argv.find(arg => arg.startsWith('--single='))?.slice(9);
const ids = ['relief-shuttle', 'kharuun-hab', 'table-set', 'dockhand'].filter(id => !only || only === id);
assert.ok(ids.length, 'known production asset');
const limits = phone ? { draws: 210, triangles: 1460000, geometries: 550, textures: 85, heapMiB: 260 }
  : { draws: 225, triangles: 1460000, geometries: 540, textures: 100, heapMiB: 245 };

run(async p => {
  const cdp = await p.context().newCDPSession(p), report = { renderer: await rendererName(p), phone, observations: [] };
  const shot = id => path.join(__dirname, 'shots', 'production-' + tag + '-' + id);
  const errors = [];
  p.on('console', m => { if (m.type() === 'error' && /shader|GL_INVALID|INVALID_OPERATION/i.test(m.text())) errors.push(m.text()); });
  try {
    await p.evaluate(() => { VB.G.quality = 0; VB.configureGraphics({ shaderTier: 0, shadowSize: 1024, pixelRatio: 1 }); });
    for (const id of ids) {
      const setup = await p.evaluate(async id => {
        const { G } = VB, { V3 } = await import('/js/core.js');
        G.story = 99; G.flags.orbit = 1; G.flags.flown = 1; VB.missions.start();
        let point, offset, rise;
        if (id === 'relief-shuttle') {
          const { HPOS } = await import('/js/habes-data.js');
          await VB.spawnAt('marrowlight-exchange', 'habes-orbit');
          point = V3(HPOS[0] - 1550, HPOS[1] + 730, HPOS[2] + 5650);
          offset = V3(12, 7, -16);
          rise = .45;
        } else {
          await VB.spawnAt('ashwater', 'kharuun');
          const { KHARUUN_PLACES } = await import('/js/khdressing.js'), { height } = await import('/js/khland.js');
          const row = KHARUUN_PLACES.find(r => r.id === id);
          point = V3(row.at[0], row.y ?? height(...row.at), row.at[1]);
          offset = id === 'dockhand' ? V3(3, 1.62, -1.2) : id === 'table-set' ? V3(2.9, 1.42, 2.8) : V3(9, 2.5, 6);
          rise = id === 'dockhand' ? 1.03 : id === 'table-set' ? 1.4 : 1.9;
        }
        return { id, point: point.toArray(), eye: point.clone().add(offset).toArray(),
          aim: point.clone().add(V3(0, rise, 0)).toArray() };
      }, id);
      await p.settleScene();
      const roster = [];
      for (const [sequence, q] of [0, 1, 2, 3, 0].entries()) {
        const result = await p.evaluate(async ({ setup, q }) => {
          const { G, env, cam, scene, renderer } = VB;
          const { V3 } = await import('/js/core.js');
          const { assetManifest, assetResources } = await import('/js/asset-library.js');
          const { qualityAssetId } = await import('/js/asset-quality.js');
          const { orbitFor, localCampaignFor } = await import('/js/universe.js');
          const list = await assetManifest(), point = V3(...setup.point);
          const expected = qualityAssetId(setup.id, q, V3(...setup.eye).distanceTo(point));
          const def = list.find(a => a.id === expected);
          const pose = () => { cam.position.fromArray(setup.eye); cam.lookAt(V3(...setup.aim)); cam.updateMatrixWorld(); };
          G.quality = q;
          let model = null;
          env.t = G.zone === 'kharuun' ? .06 : .23; env.force = 0;
          VB.step(0);
          // Fixed camera, not ordinary flight/walking: main.step restores the
          // player camera, so do it once to apply the tier and then drive the
          // registered native consumers from the same fixed eye while waiting.
          // Re-stepping at the distant player pose cancels slow KTX2 requests
          // every poll and falsely retains the previous asset.
          for (let i = 0; i < 120; i++) {
            pose();
            orbitFor(G.zone)?.update?.(0, cam.position);
            localCampaignFor(G.zone)?.update?.(0, cam.position);
            model = null;
            scene.traverseVisible(o => {
              if (o.userData.placementId === setup.id && o.position.distanceToSquared(point) < .2) model = o;
            });
            if (model?.userData.assetVariantId === expected) break;
            await new Promise(r => setTimeout(r, 30));
          }
          pose(); scene.updateMatrixWorld(true);
          let triangles = 0, draws = 0, maps = 0;
          model?.traverseVisible(o => {
            if (!o.isMesh) return;
            triangles += (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3;
            draws++;
            if (o.material.map?.isCompressedTexture) maps++;
          });
          const World = await import('/js/world.js');
          const collision = World.solid(point.x, point.y + .7, point.z, .35, .6)
            .map(b => [b.x0, b.y0, b.z0, b.x1, b.y1, b.z1]);
          const durations = [];
          VB.draw();
          for (let i = 0; i < 8; i++) {
            const started = performance.now();
            VB.draw();
            durations.push(performance.now() - started);
          }
          durations.sort((a, b) => a - b);
          const resources = VB.graphicsResources();
          const memory = renderer.info.memory;
          return {
            id: setup.id, q, expected, actual: model?.userData.assetVariantId ?? null,
            asset: { bytes: def.bytes, triangles, draws, expectedTriangles: def.triangles, expectedDraws: def.draws,
              geometryBytes: def.geometryBytes ?? null, textureBytes: def.textureBytes ?? null, compressedMaps: maps },
            metrics: { draws: renderer.info.render.calls, triangles: renderer.info.render.triangles,
              geometries: memory.geometries, textures: memory.textures, heapMiB: (performance.memory?.usedJSHeapSize ?? Infinity) / 1048576 },
            submitMs: { p50: durations[3], p95: durations.at(-1), samples: durations.length },
            gpuEstimatedBytes: resources.estimatedBytes, unknownTextures: resources.unknownTextures,
            pool: assetResources(), collision, camera: cam.position.toArray(),
          };
        }, { setup, q });
        result.cdp = await cdp.send('Runtime.getHeapUsage');
        report.observations.push(result);
        roster.push(result);
        p.ok(result.actual === result.expected && result.asset.triangles === result.asset.expectedTriangles &&
          result.asset.draws === result.asset.expectedDraws, `${id} tier ${q} native GLB ${JSON.stringify(result.asset)}`);
        p.ok(Object.entries(limits).every(([key, max]) => result.metrics[key] <= max),
          `${id} tier ${q} existing scene ceilings ${JSON.stringify(result.metrics)}`);
        p.ok(JSON.stringify(result.collision) === JSON.stringify(roster[0].collision), `${id} tier ${q} canonical collision`);
        if (id === 'relief-shuttle' && q === 3 && !phone) p.ok(result.asset.compressedMaps > 0, 'real KTX2 texture transcoded on the native shuttle');
        await p.screenshot({ path: shot(`${id}-${sequence}-q${q}.png`) });
      }
      p.ok(roster[0].asset.triangles < roster[1].asset.triangles && roster[1].asset.triangles < roster[2].asset.triangles &&
        (phone ? roster[2].actual === roster[3].actual : roster[2].asset.triangles < roster[3].asset.triangles) &&
        roster[4].actual === roster[0].actual, id + ' increasing authored tiers, mobile policy and return to Low');
      await p.evaluate(() => VB.spawnAt('halden', 'city'));
      await p.settleScene();
      p.ok(await p.evaluate(id => {
        let retained = false;
        VB.scene.traverse(o => { if (o.userData.placementId === id && o.userData.assetVariantId?.endsWith('-ultra')) retained = true; });
        return !retained;
      }, id), id + ' releases the Ultra placement on departure');
    }
    p.ok(errors.length === 0, 'no shader/WebGL errors ' + errors.join('\n'));
  } finally {
    await cdp.detach();
    fs.writeFileSync(shot((only ?? 'all') + '.json'), JSON.stringify(report, null, 2));
  }
}, { w: phone ? 844 : 960, h: phone ? 390 : 540, touch: phone, tap: phone }).catch(error => {
  console.error(error);
  process.exitCode = 1;
});
