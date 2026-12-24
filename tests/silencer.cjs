// The Silencer: comes only at wanted level 5, one at a time and never into a job; parries, dashes, strikes; heavy cuts and deflects open it; it can be lost.
require('./lib.cjs').run(async p => {
  await p.evaluate(async () => {
    const { G, P } = VB, { lineClear, groundAt } = await import('/js/world.js'), { bolts } = await import('/js/fx.js'), Pw = await import('/js/combat.js'), V = P.pos.constructor, DT = 1 / 60;
    G.story = 99; VB.missions.start(); VB.spawnAt('halden'); G.flags.blade = G.flags.met_blade = G.flags.hush = G.flags.met_silencer = 1; const pl = G.places.find(q => q.id === 'halden'); let spot = null;
    for (const n of pl.nodes) for (let k = 0; k < 16 && !spot; k++) { const an = k / 16 * 6.283, x = Math.sin(an), z = Math.cos(an); if ([.55, 1.5].every(h => lineClear(new V(n[0], n[1] + h, n[2]), new V(n[0] + x * 15, n[1] + h, n[2] + z * 15))) && [2, 4, 6, 8, 10, 12, 14].every(d => Math.abs(groundAt(n[0] + x * d, n[1] + 1, n[2] + z * d) - n[1]) < .3)) spot = { p: n, an, x, z }; }
    const T = window.T = { spot, bolts, fling: Pw.fling };
    T.run = (s, each) => { for (let i = 0, n = Math.round(s / DT); i < n; i++) { each?.(); VB.step(DT); } };
    T.reset = () => { G.api.removeEnts(G.ents.filter(e => e.kind === 'troop')); bolts.forEach(b => b.on = false); G.api.clearHeat(); const n = spot.p; P.body.p.set(n[0], n[1] + .05, n[2]); P.body.v.set(0, 0, 0); P.pos.set(n[0], n[1] + 1.15, n[2]); P.camYaw = spot.an + Math.PI; P.yaw = spot.an; T.run(.6); P.hp = P.maxHp = 9999; };
    T.foe = d => { const n = spot.p, e = G.api.spawnTroops('silencer', 'dominion', [{ x: n[0] + spot.x * d, y: n[1], z: n[2] + spot.z * d }], { alert: true })[0]; e.angry = true; e.yaw = spot.an + Math.PI; return e; };
    T.dir = (e, s) => new V(-Math.sin(e.yaw) * s, 0, -Math.cos(e.yaw) * s); T.list = () => G.ents.filter(e => e.type === 'silencer' && e.alive);
  });
  const come = await p.evaluate(() => {
    const { G, P } = VB, o = {}, hunt = (h, s) => { let most = 0; T.run(s, () => { G.heat = h; P.hp = 9999; most = Math.max(most, T.list().length); }); return most; };
    T.reset(); o.four = hunt(4, 25); T.reset(); o.five = hunt(5, 40); const e = T.list()[0]; o.blade = !!e?.group.userData.j.blade?.visible; o.heatSpawn = !!e?.heatSpawn; G.api.clearHeat(); o.cleared = T.list().length; return o;
  });
  p.ok(come.four === 0 && come.five === 1 && come.blade, `one comes at wanted level 5 and not at 4 ${JSON.stringify(come)}`); p.ok(come.heatSpawn && come.cleared === 0, 'losing the hunt sends it away');
  const guard = await p.evaluate(() => { T.reset(); const e = T.foe(9), h = e.hull; let shots = 0; for (let i = 0; i < 60; i++) { e.duel.wind = e.duel.follow = e.duel.open = 0; e.stag = 0; const was = e.hull; e.hit(1, VB.P, T.dir(e, -1).multiplyScalar(-1)); shots += e.hull < was; } const back = (() => { const was = e.hull; e.stag = 0; e.hit(5, VB.P, T.dir(e, -1)); return was - e.hull; })(); return { through: shots, back, h }; });
  p.ok(guard.through > 2 && guard.through < 30 && guard.back === 5, `turns most frontal shots, none from behind ${JSON.stringify(guard)}`);
  const fight = await p.evaluate(() => { T.reset(); const e = T.foe(8); let lost = 0, dash = 0, wind = 0, hp = VB.P.hp, rest = 0; T.run(14, () => { dash += e.duel.dash > 0; wind += e.duel.wind > 0; rest += e.duel.rest > 0; if (VB.P.hp < hp) lost += hp - VB.P.hp; hp = VB.P.hp = 9999; }); return { lost, dash, wind, rest, d: +e.pos.distanceTo(VB.P.pos).toFixed(1) }; });
  p.ok(fight.lost > 20 && fight.lost < 260 && fight.dash && fight.wind && fight.rest, `it dashes, winds up, strikes and gives openings ${JSON.stringify(fight)}`); await p.evaluate(() => VB.draw()); await p.shot('silencer');
  const powers = await p.evaluate(() => { const far = type => { T.reset(); const e = VB.G.api.spawnTroops(type, 'dominion', [{ x: T.spot.p[0] + T.spot.x * 3, y: T.spot.p[1], z: T.spot.p[2] + T.spot.z * 3 }], { alert: true })[0], a = e.pos.clone(); T.fling(e, T.spot.x * 12, 5, T.spot.z * 12, 1.1, 4, 0); T.run(.4); return e.pos.distanceTo(a); }; return { trooper: far('trooper'), silencer: far('silencer') }; });
  p.ok(powers.silencer < powers.trooper * .75 && powers.silencer > .3, `the Hush moves it less ${JSON.stringify(powers)}`);
  const lose = await p.evaluate(() => { const { G, P } = VB; T.reset(); G.heat = 5; let e = null; T.run(40, () => { P.hp = 9999; if (!e) { G.heat = 5; e = T.list()[0]; } }); if (!e) return { none: 1 }; const far = G.places.find(q => q.id === 'halden').nodes.map(n => [n, Math.hypot(n[0] - P.pos.x, n[2] - P.pos.z)]).sort((a, b) => b[1] - a[1])[0][0]; for (const t of G.ents.filter(q => q.kind === 'troop')) { t.b.p.set(T.spot.p[0], T.spot.p[1], T.spot.p[2]); t.pos.set(T.spot.p[0], T.spot.p[1] + 1.1, T.spot.p[2]); } P.body.p.set(...far); P.pos.set(far[0], far[1] + 1.1, far[2]); T.run(60, () => { P.hp = 9999; }); return { heat: G.heat, left: T.list().length, d: far && Math.round(Math.hypot(far[0] - T.spot.p[0], far[2] - T.spot.p[2])) }; });
  p.ok(!lose.none, `it was hunting before the escape ${JSON.stringify(lose)}`); console.log('escape', JSON.stringify(lose));
  const down = await p.evaluate(() => { const { G, P } = VB; T.reset(); const e = T.foe(6), cr = G.credits; G.heat = 5; e.stag = 1; e.hit(9999, P, T.dir(e, -1)); T.run(.3); return { alive: e.alive, paid: G.credits - cr, heat: G.heat }; });
  p.ok(!down.alive && down.paid === 400 && down.heat < 3, `beating it pays and cools the hunt ${JSON.stringify(down)}`);
}).catch(e => { console.log(e); process.exit(1); });
