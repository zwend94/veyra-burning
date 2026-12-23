// Specialist ground enemies: shield blocks the front only, the marksman warns before firing, the drone flies and dies.
require('./lib.cjs').run(async p => {
  const r = await p.evaluate(async () => {
    const { G, P } = VB, o = {}, run = s => { for (let i = 0; i < s * 30; i++) VB.step(1 / 30); }; VB.spawnAt('halden'); run(.5); P.maxHp = P.hp = 9999;
    const f = VB.V3 ? 0 : 0, at = (d) => [{ x: P.pos.x + Math.sin(P.yaw) * d, y: P.pos.y - 1.1, z: P.pos.z + Math.cos(P.yaw) * d }], spawn = (t, d) => { const e = G.api.spawnTroops(t, 'dominion', at(d), { alert: true })[0]; e.angry = true; return e; }, dir = (e, s) => P.pos.clone().set(-Math.sin(e.yaw) * s, 0, -Math.cos(e.yaw) * s);
    let e = spawn('bulwark', 9); run(.4); const h0 = e.hull; e.hit(20, P, dir(e, 1)); o.front = h0 - e.hull; e.hit(20, P, dir(e, -1)); o.back = h0 - e.hull; e.hit(100, P, dir(e, 1)); o.broken = !e.plate.visible; const h1 = e.hull; e.hit(5, P, dir(e, 1)); o.after = h1 - e.hull; e.hit(999, P);
    e = spawn('marksman', 14); let lit = 0, shot = 0; for (let i = 0; i < 300 && !shot; i++) { VB.step(1 / 30); if (e.lockT > 0) lit += 1 / 30; const c = e.cd; if (c > 2) shot = 1; } o.lit = +lit.toFixed(2); o.shot = shot; e.hit(999, P);
    e = spawn('wisp', 10); run(3); o.up = +(e.pos.y - P.pos.y).toFixed(2); o.dist = +e.pos.distanceTo(P.pos).toFixed(1); e.hit(999, P); run(.2); o.gone = !G.ents.includes(e) && !e.group.parent; return o;
  });
  console.log(JSON.stringify(r)); p.ok(r.front === 0 && r.back === 20, 'shield stops shots from the front only'); p.ok(r.broken && r.after === 5, 'shield breaks'); p.ok(r.shot && r.lit > 1.2, 'marksman aims before firing'); p.ok(r.up > .5 && r.dist < 25 && r.gone, 'drone flies near and dies cleanly');
}).catch(e => { console.log(e); process.exit(1); });
