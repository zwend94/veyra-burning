// Matched pictures and counts of Zenith's five decks, rooms and merchant booths, in the running game.
// node tools/buildings/capture-zenith.cjs OUT [quality 0-2] [ids,comma|all] [phone]
// Run it on two checkouts with the same arguments for a before and after. Software WebGL: not a speed measurement.
const fs = require('fs'), path = require('path'), { open } = require('../../tests/lib.cjs');
const [out, q = '2', ids = 'all', size = ''] = process.argv.slice(2);
// name: [where the player stands, camera, what it looks at], Zenith-local metres
const VIEWS = {
  arrival: [[0, 0, 12], [0, 1.9, 16], [0, 3, -40]], hall: [[0, 0, -30], [0, 1.9, -6], [-30, 3, -50]],
  lift: [[0, 0, -70], [0, 1.9, -66], [0, 3, -86]], exterior: [[0, 0, 0], [205, 135, 282], [0, 24, -10]],
  undercurrent: [[10, -24, -68], [14, -21.2, 8], [0, -22, -45]], meridian: [[10, -12, -68], [14, -9.2, 8], [0, -10, -45]],
  crown: [[10, 12, -68], [14, 14.8, 8], [0, 14, -45]], grand: [[10, 60, -68], [14, 62.8, 8], [0, 62, -45]],
  'undercurrent-room': [[12, -24, -52], [4, -22.1, -44], [18, -22, -55]], 'meridian-room': [[-12, -12, -52], [-4, -10.1, -44], [-18, -10, -55]],
  'grand-room': [[12, 60, -52], [4, 61.9, -44], [18, 62, -55]],
};
// One view into each merchant booth, from the aisle.
for (const [name, side, z] of [['pantry', -1, -6], ['clinic', -1, -20], ['fabrication', -1, -34], ['chandlery', -1, -48], ['dining', -1, -62],
  ['salvage', 1, 8], ['outfitter', 1, -5], ['motors', 1, -33], ['collectibles', 1, -46], ['atelier', 1, -59]])
  VIEWS['booth-' + name] = [[side * 30, 0, z], [side * 35.5, 2.6, z + 3.5], [side * 43, 1.8, z - 1]];
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const [b, p] = await open({ ...(size === 'phone' ? { w: 844, h: 390 } : { w: 960, h: 540 }), touch: q === '0' }), rows = {};
  try {
    await p.startHalden();
    await p.evaluate(async n => { VB.G.quality = n; VB.remake(); VB.G.story = 99; VB.G.flags.orbit = 1; await VB.spawnAt('zenith', 'space'); }, +q);
    for (const name of ids === 'all' ? Object.keys(VIEWS) : ids.split(',')) {
      const r = await p.evaluate(async ([pt, eye, at]) => {
        const { ZENITH_POS } = await import('/js/zenith.js'), { placePlayer } = await import('/js/player.js'), { V3 } = await import('/js/core.js');
        const c = V3(...ZENITH_POS), pos = c.clone().add(V3(...pt));
        placePlayer(pos.x, pos.y, pos.z, 0);
        for (let i = 0; i < 25; i++) { VB.step(1 / 30); await new Promise(r => setTimeout(r, 30)); }
        const { cam, renderer } = VB;
        cam.position.copy(c).add(V3(...eye)); cam.lookAt(c.clone().add(V3(...at))); cam.updateMatrixWorld();
        for (const e of document.body.children) if (e.tagName !== 'CANVAS') e.style.visibility = 'hidden';
        VB.draw();
        const { render, memory } = renderer.info;
        return { png: renderer.domElement.toDataURL('image/jpeg', .88), draws: render.calls, ktris: Math.round(render.triangles / 1000), geometries: memory.geometries, textures: memory.textures };
      }, VIEWS[name]);
      fs.writeFileSync(path.join(out, name + '.jpg'), Buffer.from(r.png.split(',')[1], 'base64'));
      delete r.png; rows[name] = r;
    }
    fs.writeFileSync(path.join(out, 'counts.json'), JSON.stringify(rows, null, 1));
    process.stdout.write(JSON.stringify(rows) + '\n');
  } finally { await b.close(); }
})().catch(e => { process.stderr.write(e.stack + '\n'); process.exit(1); });
