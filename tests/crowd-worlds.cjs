// The crowds of the other worlds in the running game: their own garments stream in, cost what the kit's cost, leave with the world, and never leave a street empty.
// node tests/crowd-worlds.cjs [desktop|phone] [folder for one picture per world]
const { run } = require('./lib.cjs'), [name = 'desktop', shots] = process.argv.slice(2), phone = name === 'phone', quality = phone ? 1 : 2;
const STREETS = [['kharuun', 'glass'], ['elyndra', 'crownwater'], ['chandra', 'chandra-votive'], ['habes', 'glassmere']];
const options = { ...(phone ? { w: 844, h: 390, touch: true, mobile: true } : { w: 1280, h: 720 }), init: [`localStorage.setItem('veyra-burning-set', JSON.stringify({ quality: ${quality} }))`] };
run(async p => {
  await p.sim(1);
  let block = true; await p.route(/characters\/folk-habes/, r => block ? r.abort() : r.continue());
  await p.evaluate(async () => {
    window.C = await import('/js/crowd.js'); window.W = (await import('/js/crowd-figure.js')).WEAR; window.F = C.crowdFigures();
    window.tris = () => Object.fromEntries(Object.entries(F.levels).map(([k, l]) => [k, l.m.geometry.index.count / 3])); window.turn = () => { VB.step(1 / 60); };
    // stands the camera before the thickest group and draws it
    window.look = () => { VB.step(1 / 60); const ps = C.active.people.filter(a => !a.in && !a.down), near = a => ps.filter(b => Math.hypot(a.x - b.x, a.z - b.z) < 7).length, a = ps.reduce((a, b) => near(b) > near(a) ? b : a), V = VB.P.pos.constructor, c = VB.cam; VB.P.rig.visible = false; c.fov = 40; c.position.set(a.x + 3, a.y + 1.75, a.z + 3.4); c.lookAt(new V(a.x, a.y + 1, a.z)); c.updateProjectionMatrix(); c.updateMatrixWorld(); C.updateCrowd(VB.P.pos, 0); VB.renderer.info.reset(); VB.draw(); return { people: ps.length, drawn: F.levels.far.n + F.levels.mid.n + F.levels.near.n, draws: VB.renderer.info.render.calls, triangles: VB.renderer.info.render.triangles }; };
  });
  await p.waitForFunction(() => { turn(); return F.ready && F.levels.mid.g !== F.levels.far.g; }, null, { timeout: 30000, polling: 60 });
  const home = await p.evaluate(() => ({ tris: tris(), world: F.world })); p.ok(home.world === null, `Veyra wears the kit itself (${home.tris.far} and ${home.tris.mid} triangles)`);
  if (shots) { require('node:fs').mkdirSync(shots, { recursive: true }); await p.evaluate(() => { VB.renderer.domElement.classList.add('shot'); document.head.append(Object.assign(document.createElement('style'), { textContent: 'body *{visibility:hidden!important}canvas.shot{visibility:visible!important}' })); }); }
  for (const [world, place] of STREETS) {
    await p.evaluate(async ([place, world]) => { VB.G.flags.orbit = VB.G.flags.flown = 1; await VB.spawnAt(place, world); }, [place, world]);
    await p.waitForFunction(world => { turn(); return VB.G.zone === world && C.active?.zone === world; }, world, { timeout: 60000, polling: 60 });
    if (world === 'habes') { // its clothes cannot be fetched at first
      await p.evaluate(async () => { for (let i = 0; i < 40; i++) { turn(); await new Promise(r => setTimeout(r, 25)); } });
      const bare = await p.evaluate(() => ({ ...look(), world: F.world, ready: F.ready })); p.ok(bare.world === null && bare.ready && bare.drawn > 0, `without its garments the street still fills, in the kit's own clothes (${bare.drawn} drawn)`); block = false;
    }
    await p.waitForFunction(world => { turn(); return F.world === world && F.levels.mid.g !== F.levels.far.g; }, world, { timeout: 60000, polling: 60 });
    const at = await p.evaluate(() => { const seen = look(), worn = {}; for (const a of C.active.people) for (const k in W) if (a.kit && a.kit.mask & W[k]) worn[k] = (worn[k] || 0) + 1; return { ...seen, tris: tris(), meshes: C.crowdRoot.children.length, worn, error: VB.renderer.getContext().getError() }; });
    console.log(world, JSON.stringify(at)); if (shots) { await p.evaluate(() => look()); await p.screenshot({ path: `${shots}/${world}.png` }); }
    p.ok(at.drawn > 0 && at.meshes === 4 && at.error === 0, `${world}: ${at.drawn} of ${at.people} people drawn by the same four meshes`);
    for (const k of ['far', 'mid']) p.ok(Math.abs(at.tris[k] - home.tris[k]) <= home.tris[k] * .01, `${world} ${k}: ${at.tris[k]} triangles a person, ${home.tris[k]} on Veyra`);
  }
  for (const [world, dock] of [['kharuun', 'sundial-works'], ['chandra', 'chandra-parallax'], ['habes', 'marrowlight-exchange']]) { // a station dresses like the world it circles
    await p.evaluate(async ([dock, zone]) => { await VB.spawnAt(dock, zone); }, [dock, world + '-orbit']);
    await p.waitForFunction(world => { turn(); return VB.G.zone === world + '-orbit' && C.active?.zone === VB.G.zone && F.world === world; }, world, { timeout: 60000, polling: 60 });
    const at = await p.evaluate(() => ({ ...look(), tris: tris().far, meshes: C.crowdRoot.children.length })); if (shots) await p.screenshot({ path: `${shots}/${world}-station.png` });
    p.ok(at.drawn > 0 && at.meshes === 4 && Math.abs(at.tris - home.tris.far) <= home.tris.far * .01, `${dock}: ${at.drawn} of ${at.people} people in the clothes of ${world}, ${at.tris} triangles each`);
  }
  const back = await p.evaluate(async () => { await VB.spawnAt('halden', 'city'); for (let i = 0; i < 30; i++) { turn(); await new Promise(r => setTimeout(r, 20)); } return { world: F.world, tris: tris(), shared: F.levels.far.g === F.levels.shade.g }; });
  p.ok(back.world === null && back.tris.far === home.tris.far && back.tris.mid === home.tris.mid && back.shared, 'back on Veyra the kit returns and the borrowed clothes are gone');
}, options).catch(e => { console.error(e); process.exit(1); });
