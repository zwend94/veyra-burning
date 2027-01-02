// Matched views inside every orbital facility, and a list of what already occupies each back room.
//   node tools/buildings/capture-orbit.cjs OUT [quality 0-2] [ids,comma|all] [phone]
// Writes OUT/<id>-{room,back,door,hangar,left,right,corridor}.jpg and OUT/facilities.json: hull, room-local interaction points, solid boxes and cost.
const fs = require('fs'), path = require('path'), { open } = require('../../tests/lib.cjs');

(async () => {
  const [out, quality = '0', ids = 'all', device] = process.argv.slice(2);
  const errors = [];
  if (!out) throw new Error('usage: capture-orbit.cjs OUT [quality] [ids|all] [phone]');
  fs.mkdirSync(out, { recursive: true });
  const [browser, page] = await open(device === 'phone' ? { w: 390, h: 844, touch: true } : { w: 960, h: 540 });
  try {
    page.on('pageerror', e => errors.push(String(e)));
    await page.startHalden();
    const list = await page.evaluate(async q => {
      const { G } = VB;
      G.story = 99; G.flags.orbit = 1; G.quality = q;
      // the ceremonial yacht offers no ship storage but is a public dock like the rest
      return G.places.filter(p => p.cap && p.mouth && (!p.noHangar || p.id === 'habes-ceremonial-yacht')).map(p => ({ id: p.id, zone: p.zone }));
    }, Number(quality));
    const want = ids === 'all' ? list : list.filter(f => ids.split(',').includes(f.id));
    const rows = [];
    for (const f of want) {
      const r = await page.evaluate(async ({ id, zone }) => {
        const { G, P, cam, renderer } = VB;
        await VB.spawnAt(id, zone);
        for (let i = 0; i < 24; i++) { VB.step(1 / 30); await new Promise(done => setTimeout(done, 30)); }
        const pl = G.places.find(p => p.id === id && p.zone === zone), c = pl.cap;
        const ox = pl.mouth.x, fy = pl.y, oz = pl.mouth.z - 35;
        // The back room is x±22, z -115..-75 from the bay centre, whatever the hull.
        const rel = v => [+(v.x - ox).toFixed(1), +(v.y - fy).toFixed(1), +(v.z - oz).toFixed(1)];
        const inRoom = b => b.x1 > ox - 22 && b.x0 < ox + 22 && b.z1 > oz - 115 && b.z0 < oz - 75 && b.y1 > fy + .1 && b.y0 < fy + 13;
        const handles = (G.handles || []).filter(h => h.zone === G.zone && h.pos && Math.abs(h.pos.x - ox) < 50 && h.pos.z < oz + 40 && h.pos.z > oz - 120)
          .map(h => ({ label: typeof h.label === 'function' ? h.label() : h.label, at: rel(h.pos) }));
        const boxes = (c.boxes || []).filter(b => !b.foot && inRoom(b) && b.x1 - b.x0 < 44)
          .map(b => [b.x0 - ox, b.x1 - ox, b.y1 - fy, b.z0 - oz, b.z1 - oz].map(n => +n.toFixed(1)));
        for (const e of document.body.children) if (e.tagName !== 'CANVAS') e.style.visibility = 'hidden';
        const shots = {}, costs = {};
        for (const [name, from, to] of [['room', [3, 4.6, -76.5], [-3, 2.2, -100]], ['back', [-13, 6, -112], [6, 2, -88]], ['door', [0, 3.6, -24], [0, 5, -36]], ['hangar', [6, 6, 26], [0, 11, -34]], ['left', [2, 3.4, -86], [-20, 2, -95]], ['right', [-2, 3.4, -86], [20, 2, -95]], ['corridor', [0, 3, -41], [0, 3, -75]]]) {
          P.pos.set(ox + from[0], fy, oz + from[2]); P.vel?.set(0, 0, 0);
          for (let i = 0; i < 8; i++) { VB.step(1 / 30); await new Promise(done => setTimeout(done, 30)); }
          P.mesh && (P.mesh.visible = false);
          cam.position.set(ox + from[0], fy + from[1], oz + from[2]); cam.lookAt(ox + to[0], fy + to[1], oz + to[2]); cam.updateMatrixWorld();
          VB.draw();
          shots[name] = renderer.domElement.toDataURL('image/jpeg', .86);
          costs[name] = { draws: renderer.info.render.calls, ktris: Math.round(renderer.info.render.triangles / 1000) };
          P.mesh && (P.mesh.visible = true);
        }
        return { name: pl.name, hull: c.type, folk: pl.folk, npcs: (pl.npcs || []).map(n => ({ id: n.id, at: rel(n) })), handles, boxes, costs, shots };
      }, f);
      for (const [name, data] of Object.entries(r.shots)) fs.writeFileSync(path.join(out, `${f.id}-${name}.jpg`), Buffer.from(data.split(',')[1], 'base64'));
      delete r.shots;
      rows.push({ ...f, ...r });
      fs.writeFileSync(path.join(out, 'facilities.json'), JSON.stringify(rows, null, 1));
    }
    console.log(rows.length, 'facilities ->', out, errors.length ? 'PAGE ERRORS ' + errors.slice(0, 3).join(' | ') : 'no page errors');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exit(1); });
