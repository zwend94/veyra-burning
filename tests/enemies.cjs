// Specialist ground enemies: shield blocks the front only, the marksman warns before firing, the drone flies and dies,
// the baton guard winds up and can be blocked, deflected or dashed; troopers in a group flank and give ground to the blade.
require('./lib.cjs').run(async p => {
  const r = await p.evaluate(async () => {
    const { G, P } = VB, o = {}, run = s => { for (let i = 0; i < s * 30; i++) VB.step(1 / 30); }; VB.spawnAt('halden'); run(.5); P.maxHp = P.hp = 9999;
    const f = VB.V3 ? 0 : 0, at = (d) => [{ x: P.pos.x + Math.sin(P.yaw) * d, y: P.pos.y - 1.1, z: P.pos.z + Math.cos(P.yaw) * d }], spawn = (t, d) => { const e = G.api.spawnTroops(t, 'dominion', at(d), { alert: true })[0]; e.angry = true; return e; }, dir = (e, s) => P.pos.clone().set(-Math.sin(e.yaw) * s, 0, -Math.cos(e.yaw) * s);
    let e = spawn('bulwark', 9); run(.4); const h0 = e.hull; e.hit(20, P, dir(e, 1)); o.front = h0 - e.hull; e.hit(20, P, dir(e, -1)); o.back = h0 - e.hull; e.hit(100, P, dir(e, 1)); o.broken = !e.plate.visible; const h1 = e.hull; e.hit(5, P, dir(e, 1)); o.after = h1 - e.hull; e.hit(999, P);
    e = spawn('marksman', 14); let lit = 0, shot = 0; for (let i = 0; i < 300 && !shot; i++) { VB.step(1 / 30); if (e.lockT > 0) lit += 1 / 30; const c = e.cd; if (c > 2) shot = 1; } o.lit = +lit.toFixed(2); o.shot = shot; e.hit(999, P);
    e = spawn('wisp', 10); run(3); o.up = +(e.pos.y - P.pos.y).toFixed(2); o.dist = +e.pos.distanceTo(P.pos).toFixed(1); e.hit(999, P); run(.2); o.gone = !G.ents.includes(e) && !e.group.parent; return o;
  });
  console.log(JSON.stringify(r)); p.ok(r.front === 0 && r.back === 20, 'shield stops shots from the front only'); p.ok(r.broken && r.after === 5, 'shield breaks'); p.ok(r.shot && r.lit > 1.2, 'marksman aims before firing'); p.ok(r.up > .5 && r.dist < 25 && r.gone, 'drone flies near and dies cleanly');

  // ---- baton guard and flanking: the hero acts through input events; enemies are placed through VB
  await p.evaluate(async () => {
    const { G, P } = VB, { lineClear, groundAt } = await import('/js/world.js'), { bolts } = await import('/js/fx.js'), V = P.pos.constructor, DT = 1 / 60;
    VB.spawnAt('halden'); VB.missions.start(); G.story = 99; VB.missions.start(); G.flags.blade = G.flags.met_blade = 1; G.flags.met_baton = 1;
    const pl = G.places.find(q => q.id === 'halden'); let spot = null;
    for (const n of pl.nodes) {
      for (let k = 0; k < 16 && !spot; k++) {
        const an = k / 16 * 6.283, x = Math.sin(an), z = Math.cos(an);
        if ([-.6, 0, .6].every(o => [.55, 1.5].every(h => lineClear(new V(n[0] + z * o, n[1] + h, n[2] - x * o), new V(n[0] + z * o + x * 17, n[1] + h, n[2] - x * o + z * 17)))) && [-3, 2, 4, 6, 8, 10, 12, 14, 16].every(d => Math.abs(groundAt(n[0] + x * d, n[1] + 1, n[2] + z * d) - n[1]) < .3)) spot = { p: n, an, x, z };
      }
      if (spot) break;
    }
    const T = window.T = { spot, groundAt };
    T.run = (s, each) => { for (let i = 0, n = Math.round(s / DT); i < n; i++) { each?.(); VB.step(DT); } };
    T.reset = () => {
      B.mouse(2, false); G.api.removeEnts(G.ents.filter(e => e.kind === 'troop')); bolts.forEach(b => b.on = false); G.api.clearHeat();
      const n = spot.p; P.body.p.set(n[0], n[1] + .05, n[2]); P.body.v.set(0, 0, 0); P.pos.set(n[0], n[1] + 1.15, n[2]); P.camYaw = spot.an + Math.PI; P.camPitch = -.08; P.yaw = spot.an; T.run(1.2); P.hp = P.maxHp = 9999;
    };
    T.foe = (d, look, side = 0) => { const [e] = G.api.spawnTroops(look, 'dominion', [{ x: spot.p[0] + spot.x * d + spot.z * side, y: spot.p[1], z: spot.p[2] + spot.z * d - spot.x * side }], { alert: true }); e.angry = true; e.yaw = spot.an + Math.PI; return e; };
    T.dist = e => Math.hypot(e.pos.x - P.pos.x, e.pos.z - P.pos.z);
  });
  p.ok(await p.evaluate(() => !!T.spot), 'found open ground');

  const b = await p.go(() => {
    const { P } = VB, o = {};
    // one swing: how long it was telegraphed, what it cost, and what it did to the guard
    const swing = press => {
      T.reset(); B.tap('Digit4'); T.run(.5); const e = T.foe(8, 'baton'); let wind = 0, pressed = false, hp = P.hp, from = 0;
      for (let i = 0; i < 360; i++) {
        if (e.wind > 0) { wind += 1 / 60; if (!pressed && press && press.at(e.wind)) { pressed = true; press.go(); } }
        const was = e.wind > 0; VB.step(1 / 60); if (was && !(e.wind > 0)) { from = T.dist(e); break; }
      }
      const r = { wind: +wind.toFixed(2), dmg: Math.round(hp - P.hp), stag: +(e.stag || 0).toFixed(2), from: +from.toFixed(1) }; B.mouse(2, false); return r;
    };
    o.open = swing(); o.block = swing({ at: () => true, go: () => B.mouse(2, true) });
    T.run(.5); o.timed = swing({ at: w => w < .1, go: () => B.mouse(2, true) });
    o.dash = swing({ at: w => w < .15, go: () => B.tap('KeyC') });
    return o;
  });
  p.ok(b.open.wind >= .45 && b.open.wind <= .6 && b.open.from < 2.4, 'baton guard closes and winds up for half a second');
  p.ok(b.open.dmg > 7 && b.open.dmg <= 14, 'an unanswered strike hurts');
  p.ok(!b.block.dmg && b.block.stag < .3, 'a held block stops it');
  p.ok(!b.timed.dmg && b.timed.stag > 1.3, 'a timed deflect staggers the guard');
  p.ok(!b.dash.dmg, 'a dash avoids it');

  const k = await p.go(() => {
    const { P, G } = VB, o = { most: 0, held: 0, floor: true };
    T.reset(); B.tap('Digit1'); const es = [-4, -2, 0, 2, 4].map((s, i) => T.foe(11 + i % 2, 'trooper', s)), y = es[0].b.p.y;
    for (let i = 0; i < 900; i++) {
      VB.step(1 / 60); P.hp = P.maxHp; let n = 0;
      for (const e of es) {
        if (e.b.p.y < y - 1.5) o.floor = false; if (e.flank) n++;
        const a = Math.abs(B.ang(P.camYaw + Math.PI, Math.atan2(e.pos.x - P.pos.x, e.pos.z - P.pos.z))) * 57.3, d = T.dist(e); if (a > 55 && a < 115 && d > 9 && d < 19) o.held = Math.max(o.held, Math.round(a));
      }
      o.most = Math.max(o.most, n);
    }
    T.reset(); B.tap('Digit4'); T.run(.5); const e = T.foe(5, 'trooper'); e.hull = 1e4; T.run(1.5); o.back = +T.dist(e).toFixed(1);
    T.reset(); B.tap('Digit1'); T.run(.5); const f = T.foe(8, 'trooper'); T.run(1.5); o.stays = +T.dist(f).toFixed(1); o.solo = !!f.flank; return o;
  });
  p.ok(k.most >= 1 && k.most <= 2, 'one or two of a group go round the side, never more');
  p.ok(k.held > 0 && k.floor, 'a flanker gets well off the line of sight and nobody falls');
  p.ok(k.back >= 8.5 && k.stays < 8.5 && !k.solo, 'gunners give ground to a drawn blade; a lone trooper does not flank');
  await p.shot('enemies');
}).catch(e => { console.log(e); process.exit(1); });
