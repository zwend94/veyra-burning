// Matched pictures at real placements in the running game: the original model
// and its detail variant from the same eye, light and frame settings.
// node tools/forge/capture-native.cjs [name ...]   (browser required)
const { run, rendererName } = require('../../tests/lib.cjs');
const fs = require('node:fs'), path = require('node:path');
// Review-only replay: same surveyed camera with an additive Medium capture, no runtime edits.
const only = process.argv.slice(2), out = path.join(__dirname, '../../tests/shots');

// zone, place to arrive at, model row, eye and aim offsets in metres.
const SCENES = {
  'station-hub': { spawn: ['cinder', 'space'], at: [1150, 420, -650], eye: [-38, 16, 52], aim: [0, 1, 0] },
  'station-ring': { spawn: ['cinder', 'space'], at: [1150, 420, -650], eye: [34, 15, 62], aim: [22, 0, 20] },
  'hangar-bay': { spawn: ['cinder', 'space'], at: [1150, 390, -650], eye: [9, 9, 33], aim: [0, 4.5, 0] },
  'docking-arm': { spawn: ['cinder', 'space'], at: [1150, 420, -606], eye: [18, 6, 44], aim: [0, 0, 20] },
  'cargo-tug': { spawn: ['cinder', 'space'], at: [1159, 417, -558], eye: [14, 6, 17], aim: [0, 0, 0] },
  'transit-stop': { spawn: ['legation'], metro: 2, eye: [-3, 1.9, 6.2], aim: [.2, 1.3, 0] },
  'zenith-dining-booth': { spawn: ['footings'], footings: 1, eye: [-3.4, 2.4, 2.2], aim: [0, .7, 0] },
};
run(async p => {
  const errors = []; p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  const report = { renderer: await rendererName(p), scenes: {} };
  await p.evaluate(() => { VB.G.story = 99; VB.G.flags.orbit = 1; VB.G.flags.flown = 1; VB.missions.start(); VB.G.quality = 2; VB.configureGraphics({ shaderTier: 1, shadowSize: 1024, pixelRatio: 2 }); });
  for (const [id, s] of Object.entries(SCENES)) {
    if (only.length && !only.includes(id)) continue;
    await p.evaluate(spawn => VB.spawnAt(...spawn), s.spawn); await p.settleScene();
    for (const tier of ['base', 'medium', 'detail']) {
      const seen = await p.evaluate(async ({ id, s, tier }) => {
        const { G, cam, env, scene, renderer } = VB, { V3 } = await import('/js/core.js');
        const metro = await import('/js/metro.js'), { orbitFor } = await import('/js/universe.js'), foot = await import('/js/footings.js');
        let at = s.at, turn = 0;
        if (s.metro != null) { const { parts } = await import('/js/metro-plan.js'), row = parts.filter(q => q.shape === 'anchor' && q.slot === id)[s.metro]; at = row.at; turn = row.ry || 0; }
        if (s.footings) { const pl = G.places.find(q => q.id === 'footings'), [x, z] = foot.FOOTINGS_SEATING[0].at; at = [pl.x + x, pl.y, pl.z + z]; }
        const place = o => V3(...o).applyAxisAngle(V3(0, 1, 0), turn).add(V3(...at)), eye = place(s.eye), aim = place(s.aim);
        env.t = .3; env.force = 0;
        const shown = () => { let n = null; scene.traverseVisible(o => { if (!n && o.userData.assetVariantId && o.userData.placementId === id && o.position.distanceTo(V3(...at)) < .5) n = o.userData.assetVariantId; }); return n; };
        VB.step(0);
        let model = null, was = '', still = 0;
        const detail = id + (tier === 'medium' ? '-medium' : '-high');
        for (let i = 0; i < 160; i++) {
          cam.position.copy(eye); cam.lookAt(aim); cam.updateMatrixWorld();
          if (s.metro != null) { // the resolver reads the eye, so the original is held by looking from further off
            const from = tier === 'base' ? eye.clone().add(V3(0, 70, 0)) : eye; metro.updateMetro(from, .6, tier === 'medium' ? 1 : 2);
            const have = metro.metroStats(); model = have.details.find(v => v.startsWith(id + '-')) || (have.assetSlots.includes(id) ? id : null);
            const key = JSON.stringify([have.assetSlots, have.details]); still = key === was ? still + 1 : 0; was = key; if (still < 10) model = null;
          } else {
            G.quality = tier === 'base' ? 0 : tier === 'medium' ? 1 : 2;
            if (s.footings) foot.updateFootings(cam.position, 0); else orbitFor(G.zone)?.update?.(0, cam.position);
            model = shown(); G.quality = 2;
          }
          if (model === (tier === 'base' ? id : detail)) break;
          await new Promise(r => setTimeout(r, 40));
        }
        scene.updateMatrixWorld(true); renderer.info.reset(); VB.draw();
        return { model, calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures, jsHeapMiB: performance.memory ? +(performance.memory.usedJSHeapSize/1048576).toFixed(1) : null, gl: renderer.getContext().getError() };
      }, { id, s, tier });
      (report.scenes[id] ??= {})[tier] = seen;
      p.ok(seen.model === (tier === 'base' ? id : id + (tier === 'medium' ? '-medium' : '-high')) && !seen.gl, `${id} ${tier}: drew ${seen.model}`);
      await p.evaluate(() => { document.querySelectorAll('body > *:not(canvas)').forEach(n => { n.style.visibility = 'hidden'; }); });
      await p.screenshot({ path: path.join(out, `forge-native-${id}-${tier}.png`) });
    }
  }
  if (!only.length || only.some(id => SCENES[id]?.metro != null)) {
    // Walking away puts the shared instances back and gives up the leases.
    const left = await p.evaluate(async () => {
      const { V3 } = await import('/js/core.js'), metro = await import('/js/metro.js'), { assetResources } = await import('/js/asset-library.js');
      const at = VB.cam.position.clone(), far = at.clone().add(V3(0, 70, 0)), wait = () => new Promise(r => setTimeout(r, 60));
      // Traffic shares the root but never hides a car at this quality.
      const hidden = () => { let n = 0; VB.scene.traverse(o => { if (o.isInstancedMesh && o.parent?.parent?.name === 'dominion-quarter') for (let i = 0; i < o.count; i++) if (o.instanceMatrix.array[i * 16 + 5] === 0) n++; }); return n; };
      metro.updateMetro(far, .6, 2); await wait(); const leases = assetResources().leases;
      const seen = []; let during = 0;
      for (let i = 0; i < 3; i++) { for (let j = 0; j < 40 && !metro.metroStats().details.length; j++) { metro.updateMetro(at, .6, 2); await wait(); } seen.push(metro.metroStats().details.length); during = hidden(); metro.updateMetro(far, .6, 2); await wait(); }
      const after = metro.metroStats().details.length, left = hidden(), held = assetResources().leases;
      metro.updateMetro(at, .6, 0); const low = metro.metroStats().details.length;
      return { seen, after, during, left, low, leases, held, unloaded: assetResources().leases };
    });
    report.release = left; p.ok(left.seen.every(n => n > 0) && left.during > 0 && !left.after && !left.left && left.held === left.leases && !left.low, 'metro detail comes and goes: ' + JSON.stringify(left));
  }
  report.errors = errors.slice(0, 5); p.ok(errors.length===0, 'no browser console errors');
  fs.writeFileSync(path.join(out, 'forge-native.json'), JSON.stringify(report, null, 1)); console.log(JSON.stringify(report));
}, { w: 960, h: 600 });
