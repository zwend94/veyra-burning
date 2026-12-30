// The drawn crowd in the running game: the kit streams in, detail follows distance and quality, one caster, and buffers go back.
const { run } = require('./lib.cjs'), name = process.argv[2] || 'desktop', phone = name === 'phone';
const options = { ...(phone ? { w: 844, h: 390, touch: true, mobile: true } : { w: 1280, h: 720 }), init: [`localStorage.setItem('veyra-burning-set', JSON.stringify({ quality: ${phone ? 1 : 2} }))`] };
run(async p => {
  await p.sim(1);
  const first = await p.evaluate(async () => { const C = await import('/js/crowd.js'), A = await import('/js/asset-library.js'); window.C = C; window.F = C.crowdFigures(); return { people: C.active.people.map(a => [a.name, a.job, a.sp, a.co, +a.h.toFixed(4)].join()).join('|').length, drawn: Object.values(F.levels).reduce((n, l) => n + l.m.count, 0) }; });
  p.ok(first.drawn > 0, `people are drawn from the first frame (${first.drawn})`);
  await p.waitForFunction(() => { VB.step(1 / 60); return F.ready && F.levels.mid.g !== F.levels.far.g; }, null, { timeout: 30000, polling: 60 });
  const at = await p.evaluate(async quality => {
    const pl = C.active, ps = pl.people.filter(a => !a.in && !a.down), near = a => ps.filter(b => Math.hypot(a.x - b.x, a.z - b.z) < 7).length, best = ps.reduce((a, b) => near(b) > near(a) ? b : a), V = VB.P.pos.constructor, c = VB.cam, look = async (d, wait) => {
      c.position.set(best.x + d * .7, best.y + 1.7, best.z + d * .7); c.lookAt(new V(best.x, best.y + 1, best.z)); c.updateMatrixWorld(); C.updateCrowd(VB.P.pos, 0); for (let i = 0; wait && i < 200 && F.levels.near.g === F.levels.mid.g; i++) { await new Promise(r => setTimeout(r, 40)); C.updateCrowd(VB.P.pos, 0); }
      VB.draw(); return Object.fromEntries(Object.entries(F.levels).map(([k, l]) => [k, { n: l.n, count: l.m.count, tris: l.m.geometry.index.count / 3 }])); };
    const close = await look(3, quality > 1); window.face = () => { c.position.set(best.x + 2.1, best.y + 1.7, best.z + 2.1); c.lookAt(new V(best.x, best.y + 1, best.z)); c.updateMatrixWorld(); }; c.position.set(best.x, best.y + 60, best.z); c.lookAt(new V(best.x + 1, best.y + 160, best.z)); c.updateMatrixWorld(); /* the sky: walkers wander, so any street view may hold as many people */ C.updateCrowd(VB.P.pos, 0); const away = F.levels.near.n + F.levels.mid.n + F.levels.far.n; face();
    return { close, away, draws: C.crowdRoot.children.length, errors: VB.renderer.getContext().getError() };
  }, phone ? 1 : 2);
  const l = at.close; p.ok(l.far.tris < l.mid.tris && l.mid.n > 0, `middle distance uses the finer model (${l.far.tris} and ${l.mid.tris} triangles, ${l.mid.n} people)`);
  p.ok(phone ? l.near.n === 0 : l.near.n > 0 && l.near.n <= 8 && l.near.tris > l.mid.tris, `close detail: ${l.near.n} people at ${l.near.tris} triangles`);
  p.ok(l.shade.count === 0 && l.shade.n > 0, `one caster for ${l.shade.n} people, silent outside the shadow pass`);
  p.ok(at.draws === 4 && at.away === 0, `four meshes in all; nobody is sent when the camera looks at the sky (${at.away} of ${l.near.n + l.mid.n + l.far.n})`); p.ok(at.errors === 0, 'no WebGL error');
  const back = await p.evaluate(async () => { const { G } = VB, from = VB.renderer.info.memory.geometries; for (let i = 0; i < 3; i++) { G.time += 10; F.rest(); } VB.draw(); return { ready: F.ready, from, to: VB.renderer.info.memory.geometries, again: (face(), C.updateCrowd(VB.P.pos, 0), F.levels.far.n + F.levels.mid.n + F.levels.near.n) }; }); // looks at the crowd again first: only people in view are counted
  p.ok(!back.ready && back.to <= back.from && back.again > 0, `an empty street gives the models back (${back.from} to ${back.to} geometries) and the stand-in returns at once`);
  await p.waitForFunction(() => { VB.step(1 / 60); return F.ready; }, null, { timeout: 30000, polling: 60 }); p.ok(true, 'the kit streams in again');
}, options).catch(e => { console.error(e); process.exit(1); });
