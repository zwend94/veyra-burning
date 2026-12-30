// Where a model can stand: the nearest spot to a wished point whose ground is
// level and dry, which clears solids, scenery, walking links, prompts, landing
// pads and the other models, checked in the running game.
// node tools/forge/find-spots.cjs wishes.json   (browser required)
// wishes: [{ "id": "...", "spawn": ["place","zone"], "at": [x,z], "turn": 0 }]
// Look at the spot afterwards: a picture is the only check on how it reads.
const { run } = require('../../tests/lib.cjs');
const fs = require('node:fs');
const file = process.argv[2];
if (!file) { console.error('usage: node tools/forge/find-spots.cjs wishes.json'); process.exit(2); }
const wishes = JSON.parse(fs.readFileSync(file));

run(async p => {
  await p.evaluate(() => { VB.G.story = 99; VB.G.flags.orbit = 1; VB.G.flags.flown = 1; VB.missions.start(); VB.G.quality = 1; });
  const taken = {};
  for (const wish of wishes) {
    await p.evaluate(spawn => VB.spawnAt(...spawn), wish.spawn); await p.settleScene();
    const found = await p.evaluate(async ({ wish, taken }) => {
      const THREE = await import('three'), { G, scene } = VB, { solid } = await import('/js/world.js'), { assetManifest } = await import('/js/asset-library.js');
      const ground = {
        elyndra: (await import('/js/elyndra-data.js')).groundHeight,
        chandra: (await import('/js/chandra-data.js')).height,
        habes: (await import('/js/habes-data.js')).height,
        kharuun: (await import('/js/khland.js')).height,
      }[G.zone];
      if (!ground) return { error: 'no ground function listed for ' + G.zone };
      const entry = (await assetManifest([wish.id])).find(r => r.id === wish.id);
      if (!entry) return { id: wish.id, error: 'not listed' };
      const [w, h, d] = entry.dimensionsM, odd = (wish.turn || 0) % 2, hx = (odd ? d : w) / 2, hz = (odd ? w : d) / 2;
      const places = G.places.filter(q => q.zone === G.zone);
      // Rows already placed block their ground, whether or not they have streamed in.
      const rows = ((await import('/js/craft-places.js'))[G.zone.toUpperCase() + '_CRAFT'] || []).filter(r => r.id !== wish.id && r.y == null);
      const { placedBoxes, footprint } = await import('/js/asset-places.js'), sizes = await assetManifest(rows.map(r => r.id));
      const held = rows.flatMap(r => placedBoxes(r.boxes || footprint(sizes.find(q => q.id === r.id)), [r.at[0], 0, r.at[1]], r.turn)).map(b => [b.x0, b.x1, b.z0, b.z1]);
      const links = places.flatMap(q => (q.links || []).flatMap((l, i) => l.filter(j => j > i).map(j => [q.nodes[i], q.nodes[j]])));
      // The margins of tests/asset-places.mjs: squares, 11 m at pads, 3.5 m elsewhere, 5 m off Kharuun's roads.
      const points = [...G.handles.filter(o => o.zone === G.zone).map(o => [o.pos.x, o.pos.z, 3.5]), ...places.flatMap(q => [...q.pads.map(o => [o.x, o.z, 11]), ...(q.spawn ? [[q.spawn.x, q.spawn.z, 3.5]] : [])])];
      const roadDist = G.zone === 'kharuun' ? (await import('/js/khland.js')).roadDist : null;
      const meshes = []; scene.traverseVisible(o => { if (o.isMesh && !o.isSkinnedMesh) meshes.push(o); });
      const ray = new THREE.Raycaster(), down = new THREE.Vector3(0, -1, 0);
      const crosses = (u, v, m) => {
        let t0 = 0, t1 = 1;
        for (const [k, lo, hi] of [[0, m[0] - .6, m[1] + .6], [2, m[2] - .6, m[3] + .6]]) {
          const e = v[k] - u[k];
          if (Math.abs(e) < 1e-9) { if (u[k] < lo || u[k] > hi) return false; continue; }
          const [a, c] = [(lo - u[k]) / e, (hi - u[k]) / e].sort((i, j) => i - j);
          t0 = Math.max(t0, a); t1 = Math.min(t1, c); if (t0 > t1) return false;
        }
        return true;
      };
      const steps = [];
      for (let i = -40; i <= 40; i++) for (let j = -40; j <= 40; j++) steps.push([i, j]);
      steps.sort((a, b) => Math.hypot(...a) - Math.hypot(...b));
      const why = {};
      const refuse = k => { why[k] = (why[k] || 0) + 1; };
      for (const [i, j] of steps) {
        const x = wish.at[0] + i, z = wish.at[1] + j, m = [x - hx, x + hx, z - hz, z + hz];
        const grid = [];
        for (let a = 0; a <= 4; a++) for (let b = 0; b <= 4; b++) grid.push([m[0] + (m[1] - m[0]) * a / 4, m[2] + (m[3] - m[2]) * b / 4]);
        const heights = grid.map(q => ground(...q)), y = Math.max(...heights);
        if (y - Math.min(...heights) > .12) { refuse('uneven'); continue; }
        if (y < -1 || (G.zone === 'elyndra' && y < 1)) { refuse('water'); continue; }
        if (links.some(([u, v]) => Math.abs(u[1] - y) < 3 && crosses(u, v, m))) { refuse('walking link'); continue; }
        if (points.some(([px, pz, r]) => m[0] < px + r && m[1] > px - r && m[2] < pz + r && m[3] > pz - r)) { refuse('prompt or pad'); continue; }
        if (roadDist && [[m[0], m[2]], [m[1], m[2]], [m[0], m[3]], [m[1], m[3]]].some(([cx, cz]) => roadDist(cx, cz) <= 5)) { refuse('road'); continue; }
        if ([...held, ...(taken[G.zone] || [])].some(q => q[0] < m[1] + 1 && q[1] > m[0] - 1 && q[2] < m[3] + 1 && q[3] > m[2] - 1)) { refuse('taken'); continue; }
        if (solid(x, y + h / 2 + .1, z, Math.max(hx, hz) + .5, h / 2).some(b => b.x0 < m[1] + .5 && b.x1 > m[0] - .5 && b.z0 < m[3] + .5 && b.z1 > m[2] - .5)) { refuse('solid'); continue; }
        // Scenery without collision: nothing may show inside the model's volume.
        if (grid.some(([gx, gz]) => { ray.set(new THREE.Vector3(gx, y + h + .2, gz), down); ray.far = h + .15; return ray.intersectObjects(meshes, false).some(o => o.point.y > y + .2); })) { refuse('scenery'); continue; }
        // In view: nothing within 9 m in front of it (the model's +Z after its turn) at eye height.
        const turn = (wish.turn || 0) * Math.PI / 2, front = new THREE.Vector3(Math.round(Math.sin(turn)), 0, Math.round(Math.cos(turn))), side = new THREE.Vector3(front.z, 0, -front.x);
        const face = Math.abs(front.x) * hx + Math.abs(front.z) * hz, half = Math.abs(side.x) * hx + Math.abs(side.z) * hz;
        if ([-.8, 0, .8].some(k => { ray.set(new THREE.Vector3(x, y + 1.4, z).addScaledVector(front, face + .05).addScaledVector(side, half * k), front); ray.far = 9; return ray.intersectObjects(meshes, false).length; })) { refuse('hidden'); continue; }
        return { id: wish.id, zone: G.zone, at: [+x.toFixed(2), +z.toFixed(2)], y: +y.toFixed(2), turn: wish.turn || 0, moved: +Math.hypot(i, j).toFixed(1), box: m, sizeM: [w, h, d] };
      }
      return { id: wish.id, error: 'no clear spot within 40 m', why };
    }, { wish, taken });
    if (found.box) { (taken[found.zone] ||= []).push(found.box); delete found.box; }
    console.log('SPOT ' + JSON.stringify(found));
  }
});
