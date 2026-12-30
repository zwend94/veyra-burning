// Matched pictures and counts of every Veyra district's buildings, in the running game.
// node tools/buildings/capture.cjs OUT [quality 0-2] [ids,comma] [time 0-1] [plain]
// plain leaves the near facades out, for a before picture from the same checkout.
// Run it on two checkouts with the same arguments for a before and after. Software WebGL: not a speed measurement.
const fs = require('fs'), path = require('path'), { open } = require('../../tests/lib.cjs');
const [out, q = '2', ids = '', time = '.12', plain = ''] = process.argv.slice(2);
const ALL = ['halden', 'glass', 'court', 'canopy', 'sump', 'anchorage', 'foundry', 'pier', 'collegium', 'ward', 'keelside'];
// offsets from the district's centre: eye, then what it looks at
const VIEWS = { over: [[150, 75, 150], [0, 8, 0]], street: [[32, 2.4, 96], [44, 12, 20]], wall: [[-32, 2.4, 60], [-62, 13, 88]],
  tower: null, corner: null }; // null: worked out from the district's first tower, square on and up at a corner
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const [b, p] = await open({ w: 960, h: 540, touch: q === '0' }), rows = {};
  try {
    await p.startHalden();
    await p.evaluate(n => { VB.G.quality = n; VB.remake(); }, +q);
    if (plain) await p.evaluate(async () => { const F = await import('/js/district-facades.js'); F.REACH.fill(0); F.releaseFacades(); });
    for (const id of ids ? ids.split(',') : ALL) for (const [name, v] of Object.entries(VIEWS)) {
      const [eye, at] = v || [];
      const r = await p.evaluate(async ([id, eye, at, t, name]) => {
        const { G, cam, env, renderer } = VB, { DISTRICTS } = await import('/js/districts.js'), { streamCity } = await import('/js/city.js');
        const d = DISTRICTS.find(x => x.id === id), ox = (d.cx + .5) * 320, oz = (d.cz + .5) * 320;
        if (G.lastShot !== id) { await VB.spawnAt(id); G.lastShot = id; }
        if (!eye) {
          const list = (G.places.find(x => x.id === id).masses || []).filter(m => m.kind === 'tower'), m = list[list.length >> 1]; if (!m) return null;
          const turn = (x, z) => [m.x + x * Math.cos(m.yaw) + z * Math.sin(m.yaw), m.z - x * Math.sin(m.yaw) + z * Math.cos(m.yaw)], q = name === 'tower' ? turn(3, m.d / 2 + 17) : turn(m.w / 2 + 9, m.d / 2 + 13);
          eye = [q[0], name === 'tower' ? 4 : m.low * .55, q[1]]; at = [m.x, name === 'tower' ? 9 : m.low, m.z];
        }
        env.t = t; env.force = 0; for (let i = 0; i < 25; i++) VB.step(1 / 30);
        cam.position.set(ox + eye[0], d.y + eye[1], oz + eye[2]); cam.lookAt(ox + at[0], d.y + at[1], oz + at[2]); cam.updateMatrixWorld();
        streamCity(cam.position, true);
        for (const e of document.body.children) if (e.tagName !== 'CANVAS') e.style.visibility = 'hidden';
        VB.draw(); const i = renderer.info;
        return { png: renderer.domElement.toDataURL('image/jpeg', .9), draws: i.render.calls, ktris: Math.round(i.render.triangles / 1000), geometries: i.memory.geometries, textures: i.memory.textures };
      }, [id, eye, at, +time, name]);
      if (!r) continue;
      fs.writeFileSync(path.join(out, `${id}-${name}.jpg`), Buffer.from(r.png.split(',')[1], 'base64')); delete r.png; rows[`${id}-${name}`] = r;
    }
  } finally { await b.close(); }
  fs.writeFileSync(path.join(out, `counts-${ids || 'all'}.json`), JSON.stringify(rows, null, 1)); console.log(JSON.stringify(rows));
  if (p.errs.length) process.exitCode = 1;
})().catch(e => { console.error(e); process.exitCode = 1; });
