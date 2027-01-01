// Player-eye pictures of playable places, for the placeholder audit and for matched before/after pairs.
// node tools/capture/world-views.cjs OUT [ids,comma|all] [quality 0-3] [phone]
// Four headings from each place's own spawn, through the ordinary gameplay camera, plus draws and triangles.
// Software WebGL in headless Chromium: the numbers compare two checkouts, they are not a speed measurement.
const fs = require('fs'), path = require('path'), { open } = require('../../tests/lib.cjs');
const [out, ids = 'all', q = '2', size = ''] = process.argv.slice(2);
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const phone = size === 'phone', [b, p] = await open({ ...(phone ? { w: 844, h: 390 } : { w: 960, h: 540 }), touch: phone, freePointer: true }), rows = {};
  try {
    await p.startHalden();
    const all = await p.evaluate(q => { VB.G.quality = q; VB.remake(); VB.G.story = 99; VB.G.flags.orbit = 1; return VB.G.places.map(a => [a.id, a.zone || 'city']); }, +q);
    for (const [id, zone] of all.filter(a => ids === 'all' ? !/^home_|^saga/.test(a[0]) : ids.split(',').includes(a[0]))) for (let h = 0; h < 4; h++) {
      try {
        const r = await p.evaluate(async ([id, zone, h]) => {
          const { placePlayer } = await import('/js/player.js'), { G, P, env, renderer } = VB;
          if (!h) { await VB.spawnAt(id, zone); for (let i = 0; i < 20; i++) { VB.step(1 / 30); await new Promise(r => setTimeout(r, 40)); } }
          P.hp = P.maxHp; env.t = .06; env.force = 0; placePlayer(P.pos.x, P.pos.y, P.pos.z, h * Math.PI / 2);
          for (let i = 0; i < 12; i++) { VB.step(1 / 30); await new Promise(r => setTimeout(r, 10)); }
          env.t = .06; for (const e of document.body.children) if (e.tagName !== 'CANVAS') e.style.visibility = 'hidden';
          VB.draw(); const { render } = renderer.info;
          return { png: renderer.domElement.toDataURL('image/jpeg', .85), draws: render.calls, ktris: Math.round(render.triangles / 1000), at: P.pos.toArray().map(Math.round) };
        }, [id, zone, h]);
        fs.writeFileSync(path.join(out, `${id}-${h}.jpg`), Buffer.from(r.png.split(',')[1], 'base64')); delete r.png; rows[`${id}-${h}`] = r;
      } catch (e) { rows[`${id}-${h}`] = { error: String(e).slice(0, 200) }; break; }
    }
  } finally { fs.writeFileSync(path.join(out, 'counts.json'), JSON.stringify(rows, null, 1)); await b.close(); }
})().catch(e => { process.stderr.write(e.stack + '\n'); process.exit(1); });
