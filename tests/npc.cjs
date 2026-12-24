require('./lib.cjs').run(async p => { // hurting people, through input only: the named cast flinch, townsfolk lose health and fall
await p.evaluate(() => VB.spawnAt('halden'));
await p.mouse.click(480, 200); await p.waitForTimeout(250);
await p.evaluate(async () => {
  const { lineClear } = await import('/js/world.js'), { active } = await import('/js/crowd.js'), V = VB.P.pos.constructor;
  const yld = () => new Promise(r => setTimeout(r));
  const chest = q => new V(q.x, q.y + 1.15, q.z), dist = q => Math.hypot(q.x - VB.P.pos.x, q.z - VB.P.pos.z);
  const sees = q => Math.abs(q.y - VB.P.pos.y) < 2 && lineClear(VB.cam.position, chest(q));
  window.T = {
    folk: () => (VB.G.places.find(q => q.id === 'halden').people.filter(a => !a.in)),
    // the nearest one: a long view across the plaza can show somebody a minute's walk away
    named: () => Object.values(VB.G.npcs).filter(n => n.zone === 'city' && n.place === 'halden' && !n.hidden).sort((a, b) => dist(a.pos) - dist(b.pos)),
    dist, sees,
    // waypoints over the district's walk graph, from the player to the node nearest q
    route(q) {
      const pl = VB.G.places.find(z => z.id === 'halden'), P = VB.P.pos, N = pl.nodes, shin = (x, y, z) => new V(x, y + .55, z);
      const near = (x, y, z) => N.map((n, i) => [i, Math.hypot(n[0] - x, n[2] - z) + Math.abs(n[1] - y) * 5]).filter(([i]) => pl.links[i].length && lineClear(shin(x, y, z), shin(...N[i]))).sort((a, b) => a[1] - b[1])[0]?.[0];
      const a = near(P.x, P.y, P.z), b = near(q.x, q.y, q.z); if (a == null || b == null) return [];
      const from = { [a]: -1 }, queue = [a]; while (queue.length) { const i = queue.shift(); for (const j of pl.links[i]) if (!(j in from)) { from[j] = i; queue.push(j); } }
      if (!(b in from)) return []; const path = []; for (let i = b; i >= 0; i = from[i]) path.unshift(N[i]); return path;
    },
    // walk until in clear sight and within r, then hold aim and fire at the chest until done() or time runs out
    async attack(q, r, done, max = 25) {
      let t = 0, fired = 0, flinch = 0, stuck = 0, last = 1e9, side = 0;
      let path = sees(q) && dist(q) < r ? [] : T.route(q);
      while (t < max && !done() && VB.P.alive) {
        const ready = sees(q) && dist(q) < r;
        while (path.length && Math.hypot(path[0][0] - VB.P.pos.x, path[0][2] - VB.P.pos.z) < 1.5) path.shift();
        const w = !ready && path[0], err = w ? B.face(w[0], w[1] + 1.15, w[2], .5) : B.face(q.x, q.y + 1.15, q.z, 1);
        B.mouse(2, ready); B.mouse(0, ready && err < .05);
        B.key('KeyW', !ready && (!!w || dist(q) > 2.5));
        if (!ready) { const d = w ? Math.hypot(w[0] - VB.P.pos.x, w[2] - VB.P.pos.z) : dist(q); stuck = d > last - .05 ? stuck + 1 : 0; last = d; if (stuck > 16) { side++; stuck = 0; path = T.route(q); } }
        B.key('KeyA', !ready && side % 4 === 1); B.key('KeyD', !ready && side % 4 === 3);
        if (ready && err < .05) fired += .05;
        B.sim(.05); t += .05; flinch = Math.max(flinch, q.hurt || 0); await yld();
      }
      for (const k of ['KeyW', 'KeyA', 'KeyD']) B.key(k, false); B.mouse(0, false); B.mouse(2, false); B.sim(.05);
      return { t: +t.toFixed(1), fired: +fired.toFixed(1), flinch: Math.max(flinch, q.hurt || 0), d: +dist(q).toFixed(1) };
    },
  };
});

// a named character: shots land, they flinch, nothing else happens to them
const n = await p.go(async () => {
  const q = T.named()[0], before = { x: q.pos.x, z: q.pos.z, hp: q.hp ?? null };
  const r = await T.attack(q, 12, () => q.hurt > 0, 60);
  const hit = { ...r };
  const more = await T.attack(q, 12, () => false, 3); // keep shooting
  B.sim(1); VB.draw();
  return { id: q.id, hit, more, before: before.hp, hp: q.hp ?? null, down: !!q.down, there: VB.G.npcs[q.id] === q && q.group.visible && !!q.group.parent, moved: Math.hypot(q.pos.x - before.x, q.pos.z - before.z) };
});
await p.shot('npc-named');
p.ok(n.hit.flinch > 0, `named ${n.id} flinches when shot`);
p.ok(n.more.fired > 1 && n.more.flinch > 0 && n.before === null && n.hp === null && !n.down && n.there && n.moved < .01, `named ${n.id} is not hurt or killed by ${n.more.fired}s more fire`);

// a townsfolk: first a single hit takes health, then more shots put them down
const c = await p.go(async () => {
  let q, r, tries = 0; const untouched = () => T.folk().filter(a => !a.down && a.hp === 30).sort((a, b) => (T.sees(b) - T.sees(a)) || T.dist(a) - T.dist(b));
  do { q = untouched()[0]; window.Q = q; r = await T.attack(q, 14, () => q.hp < 30, 15); } while (q.hp === 30 && ++tries < 3);
  return { name: q.name, hp: q.hp, down: !!q.down, ...r };
});
p.ok(c.hp < 30, `townsfolk ${c.name} loses health when shot (30 -> ${Math.round(c.hp)})`);
const k = await p.go(async () => { const q = window.Q, name = q.name, r = await T.attack(q, 14, () => q.down, 25); VB.draw(); return { name, hp: q.hp, down: !!q.down, alive: VB.P.alive, heat: +VB.G.heat.toFixed(2), ...r }; });
await p.shot('npc-down');
p.ok(k.down && k.hp <= 0, `townsfolk ${k.name} can be killed`);
}).catch(e => { console.log(e); process.exit(1); });
