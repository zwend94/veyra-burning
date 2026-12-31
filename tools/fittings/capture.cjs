// Close pictures of each free building part where it stands, one for every district that uses it, in the running game.
// node tools/fittings/capture.cjs OUT [quality 0-3] [phone|desktop] [shots.json]
// The first run works out the views and writes OUT/shots.json. Give that file to a run on another checkout (copy this
// script there) to take the same pictures without the parts. Software WebGL: not a speed measurement.
const fs = require('fs'), path = require('path'), { open } = require('../../tests/lib.cjs');
const [out, q = '2', size = 'desktop', list = ''] = process.argv.slice(2);
(async () => {
  if (!out) throw Error('usage: node tools/fittings/capture.cjs OUT [quality 0-3] [phone|desktop] [shots.json]');
  fs.mkdirSync(out, { recursive: true });
  const [w, h] = size === 'phone' ? [844, 390] : [960, 540], [b, p] = await open({ w, h, touch: size === 'phone' });
  try {
    await p.startHalden();
    await p.evaluate(n => { VB.G.quality = n; VB.remake(); }, +q);
    // wait for the parts, or the first pictures are taken before they arrive. A checkout without them has no module
    await p.evaluate(async () => (await import('/js/wall-fittings.js').catch(() => null))?.loadFittings());
    const shots = list ? JSON.parse(fs.readFileSync(list)) : await p.evaluate(async q => {
      const W = await import('/js/wall-fittings.js'), F = await import('/js/district-facades.js'), { DISTRICTS } = await import('/js/districts.js');
      const shots = [];
      for (const d of DISTRICTS.filter(d => W.hasFittings(d.id))) {
        await VB.spawnAt(d.id);
        const pl = VB.G.places.find(x => x.id === d.id), seen = new Map(), job = F.buildFacades(d.id, pl.masses, q, (name, back, front) => { if (!seen.has(name)) seen.set(name, []); seen.get(name).push([back, front]); });
        while (!job.next().done);
        const o = pl.group.position;
        for (const [name, at] of seen) {
          // the middle one of its kind, seen from 6 m straight out, at head height or a little below the part
          const [back, front] = at[at.length >> 1], n = [front[0] - back[0], front[2] - back[2]];
          const to = [o.x + back[0], o.y + back[1] + .7, o.z + back[2]], eye = [to[0] + n[0] * 6, Math.max(o.y + 1.7, to[1] - 1.5), to[2] + n[1] * 6];
          shots.push({ district: d.id, name: `${d.id}-${name}`, eye, at: to });
        }
      }
      return shots;
    }, +q);
    if (!list) fs.writeFileSync(path.join(out, 'shots.json'), JSON.stringify(shots, null, 1));
    let last = '';
    for (const s of shots) {
      const png = await p.evaluate(async ([s, spawn]) => {
        const { G, cam, env, renderer } = VB, { streamCity } = await import('/js/city.js');
        if (spawn) await VB.spawnAt(s.district);
        env.t = .12; env.force = 0; for (let i = 0; i < 25; i++) VB.step(1 / 30);
        cam.position.set(...s.eye); cam.lookAt(...s.at); cam.updateMatrixWorld(); streamCity(cam.position, true);
        for (const e of document.body.children) if (e.tagName !== 'CANVAS') e.style.visibility = 'hidden';
        VB.draw(); return renderer.domElement.toDataURL('image/jpeg', .92);
      }, [s, s.district !== last]);
      last = s.district; fs.writeFileSync(path.join(out, s.name + '.jpg'), Buffer.from(png.split(',')[1], 'base64'));
    }
    console.log(shots.length, 'pictures in', out);
  } finally { await b.close(); }
  if (p.errs.length) process.exitCode = 1;
})().catch(e => { console.error(e); process.exitCode = 1; });
