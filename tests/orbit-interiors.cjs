// Walk furnished orbital facilities with ordinary movement from the hangar to the back of the room and
// out again, check the side fittings stop a body, and that the meshes mount without overlapping.
require('./lib.cjs').run(async p => {
  await p.evaluate(() => { VB.G.story = 99; VB.G.flags.orbit = 1; });
  // Every fitting in the running game: clear of other colliders and of every interaction point.
  const clash = await p.evaluate(async () => {
    const { ORBIT_FIT, orbitInteriorLayout, orbitOrigin } = await import('/js/orbit-interiors.js'), found = [];
    let stations = 0;
    for (const pl of VB.G.places.filter(k => k.cap && Object.hasOwn(ORBIT_FIT, k.id))) {
      const [x, y, z] = orbitOrigin(pl), mine = orbitInteriorLayout(pl.id).map(b => ({ x0: x + b.x0, x1: x + b.x1, y0: y + b.y0, y1: y + b.y1, z0: z + b.z0, z1: z + b.z1 }));
      const same = (a, b) => Math.abs(a.x0 - b.x0) < .001 && Math.abs(a.x1 - b.x1) < .001 && Math.abs(a.y1 - b.y1) < .001 && Math.abs(a.z0 - b.z0) < .001 && Math.abs(a.z1 - b.z1) < .001;
      const others = pl.boxes.filter(o => !mine.some(m => same(m, o)));
      if (mine.length && others.length === pl.boxes.length) found.push(pl.id + ': fittings are not solid');
      for (const m of mine) for (const o of others)
        if (m.x0 < o.x1 - .05 && m.x1 > o.x0 + .05 && m.y0 < o.y1 - .05 && m.y1 > o.y0 + .05 && m.z0 < o.z1 - .05 && m.z1 > o.z0 + .05) found.push(`${pl.id}: overlaps ${[o.x0 - x, o.x1 - x, o.z0 - z, o.z1 - z].map(Math.round)}`);
      for (const h of VB.G.handles.filter(h => h.zone === pl.zone && h.pos)) for (const m of mine)
        if (h.pos.x > m.x0 - 1 && h.pos.x < m.x1 + 1 && h.pos.z > m.z0 - 1 && h.pos.z < m.z1 + 1 && Math.abs(h.pos.y - y) < 3) found.push(pl.id + ': covers ' + (typeof h.label === 'function' ? h.label() : h.label));
      stations++;
    }
    return { stations, found: found.slice(0, 8) };
  });
  p.ok(clash.stations === 17 && !clash.found.length, 'seventeen furnished stations, no overlap or covered prompt ' + JSON.stringify(clash));

  for (const id of ['tallow-transfer', 'open-water-station', 'crown-ledger', 'sundial-works', 'habes-ceremonial-yacht']) {
    const result = await p.evaluate(async id => {
      const { ORBIT_FIT, orbitInteriorLayout, orbitOrigin } = await import('/js/orbit-interiors.js');
      const pl = VB.G.places.find(k => k.id === id);
      await VB.spawnAt(id, pl.zone);
      const wait = () => new Promise(r => setTimeout(r, 0)), [ox, oy, oz] = orbitOrigin(pl);
      for (let i = 0; i < 20; i++) VB.step(1 / 30);
      const walk = async (x, z, frames = 900, within = 1.2) => {
        for (let i = 0; i < frames; i++) {
          if (Math.hypot(VB.P.pos.x - ox - x, VB.P.pos.z - oz - z) < within) break;
          B.face(ox + x, VB.P.pos.y + .4, oz + z, 1); B.key('KeyW', true); VB.step(1 / 30);
          if (i % 60 === 0) await wait();
        }
        B.key('KeyW', false); for (let i = 0; i < 6; i++) VB.step(1 / 30);
        return [+(VB.P.pos.x - ox).toFixed(1), +(VB.P.pos.y - oy).toFixed(1), +(VB.P.pos.z - oz).toFixed(1)];
      };
      // The spawn berth is beside the small craft: go to the lane first, then down it.
      await walk(0, -26);
      const room = await walk(0, -80), back = await walk(0, -101);
      const out = { room, back, bays: {} };
      // Push the game's own collision mover from the lane straight into each bay.
      const { moveBody } = await import('/js/world.js');
      for (const [side, name] of [[-1, 'left'], [1, 'right']]) {
        if (!ORBIT_FIT[id][name]) continue;
        // the innermost piece that stops a walker (pallets and other low pieces are stepped over)
        const boxes = orbitInteriorLayout(id).filter(b => (b.x0 + b.x1) * side > 0 && b.y1 >= .8);
        const near = boxes.reduce((a, b) => Math.min(Math.abs(a.x0), Math.abs(a.x1)) <= Math.min(Math.abs(b.x0), Math.abs(b.x1)) ? a : b);
        const z = (near.z0 + near.z1) / 2, face = Math.min(Math.abs(near.x0), Math.abs(near.x1));
        const body = { p: new VB.P.pos.constructor(ox + side * 10.4, oy, oz + z), v: new VB.P.pos.constructor(), w: .35, h: 1.8, ground: true };
        for (let i = 0; i < 240; i++) { body.v.set(side * 3, -1, 0); moveBody(body, 1 / 60); }
        out.bays[name] = { reached: +Math.abs(body.p.x - ox).toFixed(2), face };
      }
      const exit = await walk(0, -74); const hangar = await walk(0, -28);
      VB.draw();
      let mounted = 0;
      pl.cap.group.traverse(o => { if (o.isGroup && o.name === 'Orbital interior · ' + id) mounted++; });
      return { ...out, exit, hangar, mounted, draws: VB.renderer.info.render.calls };
    }, id);
    const near = (v, z) => Math.abs(v[0]) < 2 && Math.abs(v[2] - z) < 2.5 && Math.abs(v[1]) < 3;
    p.ok(near(result.room, -80) && near(result.back, -101), `${id}: walked from the hangar to the back of the room ${JSON.stringify([result.room, result.back])}`);
    p.ok(Object.values(result.bays).every(b => b.reached < b.face && b.reached > b.face - .8), `${id}: side fittings are solid ${JSON.stringify(result.bays)}`);
    p.ok(near(result.hangar, -28), `${id}: walked back out to the hangar ${JSON.stringify(result.hangar)}`);
    p.ok(result.mounted === 1, `${id}: its interior is mounted once`);
  }
  // The desktop room budget previously overflowed because opaque walls
  // hid distant capital hulls but did not prevent their render submissions.
  // Exercise the actual draw path with matched ordinary eye-height cameras;
  // portal and hangar views must retain every external asset.
  const occlusion = await p.evaluate(async () => {
    const { G, P, cam, renderer } = VB;
    G.quality = 2; VB.remake();
    const pl = G.places.find(k => k.id === 'crown-ledger');
    await VB.spawnAt(pl.id, pl.zone);
    for (let i = 0; i < 24; i++) { VB.step(1 / 30); await new Promise(r => setTimeout(r, 25)); }
    const ox = pl.mouth.x, oy = pl.y, oz = pl.mouth.z - 35;
    const groups = G.places.filter(k => k.zone === G.zone && k.cap?.group.visible && k.cap.group !== pl.cap.group &&
      k.cap.pos && Number.isFinite(k.cap.r) && k.cap.pos.distanceTo(cam.position) > Math.max(k.cap.r, 500) + 200).map(k => k.cap.group);
    const read = async (from, to) => {
      P.pos.set(ox + from[0], oy, oz + from[2]); P.vel.set(0, 0, 0);
      for (let i = 0; i < 8; i++) { VB.step(1 / 30); await new Promise(r => setTimeout(r, 25)); }
      cam.position.set(ox + from[0], oy + from[1], oz + from[2]);
      cam.lookAt(ox + to[0], oy + to[1], oz + to[2]); cam.updateMatrixWorld();
      const original = renderer.render; let hidden = 0;
      renderer.render = function(...args) { hidden = Math.max(hidden, groups.filter(g => !g.visible).length); return original.apply(this, args); };
      try { VB.draw(); } finally { renderer.render = original; }
      return { hidden, restored: groups.every(g => g.visible), triangles: renderer.info.render.triangles };
    };
    return { room: await read([3, 4.6, -76.5], [-3, 2.2, -100]),
      open: await read([0, 3.1, -85], [0, 3.1, -23]),
      hangar: await read([6, 6, 26], [0, 11, -34]) };
  });
  p.ok(occlusion.room.hidden > 0 && occlusion.room.restored && occlusion.room.triangles <= 1460000,
    'opaque High Crown Ledger room respects existing triangle ceiling and restores groups ' + JSON.stringify(occlusion.room));
  p.ok(!occlusion.open.hidden && occlusion.open.restored && !occlusion.hangar.hidden && occlusion.hangar.restored,
    'corridor portal and hangar preserve external groups ' + JSON.stringify([occlusion.open, occlusion.hangar]));
  const saved = await p.evaluate(() => Object.keys(VB.G.flags).filter(k => /interior|furnish/i.test(k)));
  p.ok(!saved.length, 'the fittings add nothing to the save');
});
