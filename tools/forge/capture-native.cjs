// Matched pictures at real placements in the running game: the original model
// and its detail variant from the same eye, light and frame settings.
// node tools/forge/capture-native.cjs [name ...]   (browser required)
const { run, rendererName } = require('../../tests/lib.cjs');
const fs = require('node:fs'), path = require('node:path');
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
  // Original craft, at their Ashwater and Footings rows.
  'ashwater-supply-skiff': { spawn: ['ashwater'], row: [-70, 6], eye: [9, 4.5, 11], aim: [0, 2, 0] },
  'ashwater-sand-hauler': { spawn: ['ashwater'], row: [-24, 31], eye: [7, 3.2, 7], aim: [0, 1.4, 0] },
  'ashwater-field-cabin': { spawn: ['ashwater'], row: [-30, -34], eye: [-2.5, 2.6, 9.5], aim: [0, 1.7, 0] },
  'field-repair-station': { spawn: ['footings'], local: [-130, 105.4], eye: [1.6, 2.1, -4.2], aim: [0, 1.1, 0] },
  // Elyndra, Chandra and Habes craft, at their rows in js/craft-places.js; offsets turn with the row.
  ...Object.fromEntries(Object.entries({ crownwater: ['elyndra', ['elyndra-tide-skiff', 9, 5, 11], ['elyndra-survey-cart', 4.5, 2.8, 5.5], ['ground-courier-van', 6, 3, 9], ['speeder-wing', 5, 2.6, 8], ['elyndra-tide-lab', 6, 3.4, 10], ['elyndra-sample-bench', 1.6, 2, 4.5]],
    'chandra-votive': ['chandra', ['chandra-civic-courier', 8, 4.5, 10], ['chandra-pod-runner', 4, 2.4, 5], ['ground-delivery-box', 7, 3.4, 10], ['speeder-runabout', 5, 2.6, 8], ['chandra-reading-kiosk', 5, 3, 9], ['chandra-archive-desk', 1.4, 2, 4]],
    glassmere: ['habes', ['habes-court-carriage', 4.5, 2.8, 5.5], ['ground-street-taxi', 6, 3, 9], ['ground-field-tractor', 5.5, 3.2, 8], ['ground-circuit-racer', 6, 2.6, 9]], 'tessivar-quay': ['habes', ['habes-court-barge', 10, 5, 11], ['speeder-dart', 5, 2.4, 7]], silverfall: ['habes', ['habes-tea-pavilion', 6, 3.2, 9]], 'quiet-isle': ['habes', ['habes-petition-table', 2.2, 2.2, 3.6]],
    irongrave: ['kharuun', ['kharuun-ore-lighter', 8, 4.5, 10], ['kharuun-assay-bench', 1.4, 2, 4], ['ground-flatbed', 6, 3, 9], ['speeder-miner', 5.5, 2.8, 8], ['speeder-freighter', 5.5, 2.8, 8]], glass: ['kharuun', ['kharuun-glass-skimmer', 4.5, 2.6, 5], ['speeder-twin', 7, 3, 9]],
    redscar: ['kharuun', ['kharuun-wash-shelter', 6, 3.4, 9]], reach: ['kharuun', ['kharuun-reach-crawler', 4.5, 2.8, 5.5], ['speeder-heavy', 7, 3, 9], ['kharuun-survey-tent', 5, 3, 8]],
    'highwater-court': ['kharuun', ['kharuun-court-skiff', 7, 4, 9]], 'aureate-terrace': ['kharuun', ['kharuun-seed-rack', 1.4, 2, 4]],
    'crownwater#props': ['elyndra', ['shore-lantern', .7, .9, 1.4], ['shore-bucket', .8, 1, 1.5], ['shore-basket', .6, .8, 1]], 'chandra-votive#props': ['chandra', ['court-bench', 2, 1.6, 2.8], ['court-planter', 1, 1, 1.8], ['court-stool', .8, 1, 1.5]],
    'glassmere#props': ['habes', ['house-table', 1.4, 1.8, 2.6], ['house-tea-set', .5, .8, 1.1], ['house-vase', .6, 1, 1.4]], 'irongrave#props': ['kharuun', ['basin-cask', 1.2, 1.4, 2.2], ['basin-pot', .6, .8, 1], ['basin-hand-truck', 1.2, 1.5, 2.4]] })
    .flatMap(([place, [zone, ...list]]) => list.map(([id, ...eye]) => [id, { spawn: [place.split('#')[0], zone], craft: 1, eye, aim: [0, eye[1] * .38, 0] }]))),
};
run(async p => {
  const errors = []; p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  const report = { renderer: await rendererName(p), scenes: {} };
  await p.evaluate(() => { VB.G.story = 99; VB.G.flags.orbit = 1; VB.G.flags.flown = 1; VB.missions.start(); VB.G.quality = 2; VB.configureGraphics({ shaderTier: 1, shadowSize: 1024, pixelRatio: 2 }); });
  // Metro scenes go last: the release check below starts from where the camera was left.
  for (const [id, s] of Object.entries(SCENES).sort((a, b) => (a[1].metro != null) - (b[1].metro != null))) {
    if (only.length && !only.includes(id)) continue;
    await p.evaluate(spawn => VB.spawnAt(...spawn), s.spawn); await p.settleScene();
    // Space Kit speeders are a single tier (tools/intake/sources.mjs KENNEY): nothing to compare.
    for (const tier of id.startsWith('speeder-') ? ['base'] : ['base', 'detail']) {
      const seen = await p.evaluate(async ({ id, s, tier }) => {
        const { G, cam, env, scene, renderer } = VB, { V3 } = await import('/js/core.js');
        const metro = await import('/js/metro.js'), { orbitFor } = await import('/js/universe.js'), foot = await import('/js/footings.js');
        let at = s.at, turn = 0;
        if (s.metro != null) { const { parts } = await import('/js/metro-plan.js'), row = parts.filter(q => q.shape === 'anchor' && q.slot === id)[s.metro]; at = row.at; turn = row.ry || 0; }
        if (s.footings) { const pl = G.places.find(q => q.id === 'footings'), [x, z] = foot.FOOTINGS_SEATING[0].at; at = [pl.x + x, pl.y, pl.z + z]; }
        if (s.row) { const { height } = await import('/js/khland.js'); at = [s.row[0], height(...s.row), s.row[1]]; }
        if (s.craft) {
          const rows = Object.values(await import('/js/craft-places.js')).flat(), row = rows.find(q => q.id === id), zone = s.spawn[1];
          const ground = zone === 'elyndra' ? (await import('/js/elyndra-data.js')).groundHeight : (await import(zone === 'kharuun' ? '/js/khland.js' : '/js/' + zone + '-data.js')).height;
          at = [row.at[0], row.y ?? ground(...row.at), row.at[1]]; turn = (row.turn || 0) * Math.PI / 2;
        }
        if (s.local) { const pl = G.places.find(q => q.id === 'footings'); at = [pl.x + s.local[0], pl.y, pl.z + s.local[1]]; }
        const place = o => V3(...o).applyAxisAngle(V3(0, 1, 0), turn).add(V3(...at)), eye = place(s.eye), aim = place(s.aim);
        env.t = .3; env.force = 0;
        const shown = () => { let n = null; scene.traverseVisible(o => { if (!n && o.userData.assetVariantId && o.userData.placementId === id && o.position.distanceTo(V3(...at)) < .5) n = o.userData.assetVariantId; }); return n; };
        // The zone streams from the player's own camera, so stand the player behind the eye first.
        if (s.craft) { const me = G.player; me.body.p.set(eye.x * 2 - aim.x, at[1] + .1, eye.z * 2 - aim.z); me.body.v.set(0, 0, 0); for (let i = 0; i < 20; i++) VB.step(1 / 30); }
        VB.step(0);
        let model = null, was = '', still = 0;
        const detail = id + '-high';
        for (let i = 0; i < 160; i++) {
          cam.position.copy(eye); cam.lookAt(aim); cam.updateMatrixWorld();
          if (s.metro != null) { // the resolver reads the eye, so the original is held by looking from further off
            const from = tier === 'base' ? eye.clone().add(V3(0, 70, 0)) : eye; metro.updateMetro(from, .6, 2);
            const have = metro.metroStats(); model = have.details.find(v => v.startsWith(id + '-')) || (have.assetSlots.includes(id) ? id : null);
            const key = JSON.stringify([have.assetSlots, have.details]); still = key === was ? still + 1 : 0; was = key; if (still < 10) model = null;
          } else if (s.row || s.craft) { // the zone's own update streams its rows from this camera
            G.quality = tier === 'base' ? 0 : 2;
            VB.step(1 / 30); cam.position.copy(eye); cam.lookAt(aim); cam.updateMatrixWorld();
            model = shown(); G.quality = 2;
          } else {
            G.quality = tier === 'base' ? 0 : 2;
            if (s.footings || s.local) foot.updateFootings(cam.position, 0); else orbitFor(G.zone)?.update?.(0, cam.position);
            model = shown(); G.quality = 2;
          }
          if (model === (tier === 'base' ? id : detail)) break;
          await new Promise(r => setTimeout(r, 40));
        }
        scene.updateMatrixWorld(true); renderer.info.reset(); VB.draw();
        return { model, calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, gl: renderer.getContext().getError() };
      }, { id, s, tier });
      (report.scenes[id] ??= {})[tier] = seen;
      p.ok(seen.model === (tier === 'base' ? id : id + '-high') && !seen.gl, `${id} ${tier}: drew ${seen.model}`);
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
  report.errors = errors.slice(0, 5);
  fs.writeFileSync(path.join(out, 'forge-native.json'), JSON.stringify(report, null, 1)); console.log(JSON.stringify(report));
}, { w: 960, h: 600 });
