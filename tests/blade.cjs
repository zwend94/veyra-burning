// The stillblade and the first powers, acted through input events: locked before the story gives them, then draw,
// light chain, heavy, lunge, block, timed deflect, guard break, push, pull, leap, focus spent and regained.
// Setup (flags, standing enemies where wanted, holding a target still while a cut is measured) goes through VB.
require('./lib.cjs').run(async p => {
  await p.evaluate(async () => {
    const { G, P } = VB, { lineClear, groundAt } = await import('/js/world.js'), { bolts } = await import('/js/fx.js'), V = P.pos.constructor;
    VB.spawnAt('halden'); VB.missions.start(); G.story = 99; VB.missions.start(); // no story step running: nothing else spawns or talks
    const wait = () => new Promise(r => setTimeout(r)), DT = 1 / 60;
    const T = window.T = { bolts, V, wait };
    T.run = (s, each) => { for (let i = 0, n = Math.round(s / DT); i < n; i++) { each?.(); VB.step(DT); } };
    // an open, flat run of 16 m to fight along, found on the walk graph
    const pl = G.places.find(q => q.id === 'halden'); let spot = null;
    for (const n of pl.nodes) {
      for (let k = 0; k < 16 && !spot; k++) {
        const an = k / 16 * 6.283, x = Math.sin(an), z = Math.cos(an);
        const open = [-.6, 0, .6].every(o => [.55, 1.5].every(h => lineClear(new V(n[0] + z * o, n[1] + h, n[2] - x * o), new V(n[0] + z * o + x * 17, n[1] + h, n[2] - x * o + z * 17))));
        if (open && [2, 4, 6, 8, 10, 12, 14, 16].every(d => Math.abs(groundAt(n[0] + x * d, n[1] + 1, n[2] + z * d) - n[1]) < .3)) spot = { p: n, an, x, z };
      }
      if (spot) break;
    }
    T.spot = spot;
    // F is also the use key until the Hush is learned, so it may have started a chat with a passer-by. Leave it by keyboard,
    // and give the pointer lock time to drop, or the game takes the drop for a request to pause
    T.dismiss = async () => {
      const real = ms => new Promise(r => setTimeout(r, ms));
      for (let i = 0; i < 20 && VB.ui.isOpen(); i++) { await real(250); const n = document.querySelector('.talk .next'); if (n && !n.hidden) n.click(); else [...document.querySelectorAll('.talk button')].find(b => b.offsetParent && /^\W*\d?\W*(Leave|Goodbye)/.test(b.innerText))?.click() ?? B.tap('Escape'); await real(50); T.run(.1); }
      await real(300); T.run(.1);
    };
    T.reset = () => {
      if (G.frozen || VB.ui.isOpen()) throw new Error('a screen is open where the test expects play');
      G.api.removeEnts(G.ents.filter(e => e.kind === 'troop')); bolts.forEach(b => b.on = false); G.api.clearHeat();
      const n = spot.p; P.body.p.set(n[0], n[1] + .05, n[2]); P.body.v.set(0, 0, 0); P.pos.set(n[0], n[1] + 1.15, n[2]); P.camYaw = spot.an + Math.PI; P.camPitch = -.08; P.yaw = spot.an;
      P.leap = null; T.run(.9); P.hp = P.maxHp;
    };
    // an enemy d metres ahead. hold: put it back there every frame and keep its gun quiet, so a cut can be measured
    T.foe = (d, look = 'trooper', o = {}) => {
      const [e] = G.api.spawnTroops(look, 'dominion', [{ x: spot.p[0] + spot.x * d, y: spot.p[1], z: spot.p[2] + spot.z * d }], { alert: true });
      e.angry = true; e.yaw = spot.an + Math.PI; e.hull = e.hullMax = o.hull || 1000; e.cd = o.cd ?? 999;
      const at = e.b.p.clone(); e.pin = () => { e.b.p.copy(at); e.b.v.set(0, 0, 0); e.pos.set(at.x, at.y + 1.1, at.z); e.cd = o.cd ?? 999; };
      return e;
    };
    T.dist = e => Math.hypot(e.pos.x - P.pos.x, e.pos.z - P.pos.z);
    T.ahead = () => (P.body.p.x - spot.p[0]) * spot.x + (P.body.p.z - spot.p[2]) * spot.z;
    T.reset();
  });
  p.ok(await p.evaluate(() => !!T.spot), 'found open ground to fight on');

  // ---- before the story hands them over
  const locked = await p.go(async () => {
    const { G, P } = VB, o = {}; T.reset(); const e = T.foe(5); T.run(.3, e.pin);
    B.tap('Digit4'); T.run(.5, e.pin); o.weapon = P.weapon; o.drawn = P.bladeK || 0;
    for (let i = 0; i < 5; i++) { B.tap('KeyQ'); T.run(.3, e.pin); if (P.weapon === 3) o.cycled = true; }
    B.tap('Digit1'); T.run(.3, e.pin);
    const h = e.hull; B.tap('KeyF'); T.run(.6); B.tap('KeyR'); T.run(.6); o.hurt = h - e.hull; o.thrown = e.thrown > 0; o.focus = P.focus;
    await T.dismiss();
    T.reset(); B.tap('Space'); T.run(.12); B.tap('Space'); o.leapt = !!P.leap; T.run(1.5);
    return o;
  });
  p.ok(locked.weapon !== 3 && !locked.cycled && !locked.drawn, 'no blade before it is found: 4 and Q do not draw it');
  p.ok(!locked.hurt && !locked.thrown && !locked.focus && !locked.leapt, 'no push, pull, leap or focus before the Hush');

  // ---- drawn
  const draw = await p.go(async () => {
    const { G, P } = VB; G.flags.blade = 1; G.flags.hush = 1; G.flags.met_blade = 1; G.flags.met_hush = 1; T.reset();
    B.tap('Digit4'); T.run(.5); const j = P.rig.userData.j;
    return { weapon: P.weapon, out: P.bladeK, mesh: !!j.blade?.visible, gun: !!j.gun?.visible, mode: G.mode, ui: VB.ui.isOpen(), frozen: !!G.frozen, lock: !!document.pointerLockElement };
  });
  p.ok(draw.weapon === 3 && draw.out === 1 && draw.mesh && !draw.gun, '4 draws the stillblade and puts the gun away');

  // ---- light chain: three clicks in rhythm
  const chain = await p.go(async () => {
    const { P } = VB, o = { dmg: [], combo: [] }; T.reset(); const e = T.foe(2); T.run(.5, e.pin);
    for (let i = 0; i < 3; i++) { const h = e.hull; B.mouse(0, true); T.run(.05, e.pin); B.mouse(0, false); T.run(.45, e.pin); o.dmg.push(Math.round(h - e.hull)); o.combo.push(P.combo); }
    T.run(1, e.pin); o.after = P.combo; return o;
  });
  p.ok(chain.combo.join() === '1,2,3' && chain.after === 0, `light cuts chain 1, 2, 3 and then lapse (${chain.combo} then ${chain.after})`);
  p.ok(chain.dmg.join() === '32,32,48', `chain damage 32, 32, 48 (got ${chain.dmg})`);

  // ---- heavy: hold the button
  const heavy = await p.go(async () => {
    T.reset(); const e = T.foe(2); T.run(.5, e.pin); const h = e.hull;
    B.mouse(0, true); T.run(.6, e.pin); B.mouse(0, false); T.run(1, e.pin);
    return { dmg: Math.round(h - e.hull) };
  });
  p.ok(heavy.dmg === 70, `held button gives one heavy cut of 70 (got ${heavy.dmg})`);

  // ---- lunge: a cut at something out of reach carries the hero to it
  const lunge = await p.go(async () => {
    T.reset(); const e = T.foe(6); T.run(.5, e.pin); const a = T.ahead(), h = e.hull;
    B.mouse(0, true); T.run(.05, e.pin); B.mouse(0, false); T.run(.8, e.pin);
    return { moved: +(T.ahead() - a).toFixed(2), dmg: Math.round(h - e.hull), left: +T.dist(e).toFixed(2) };
  });
  p.ok(lunge.moved > 3 && lunge.dmg > 0, `lunge closes on a foe 6 m off and hits it (moved ${lunge.moved} m, ${lunge.dmg} damage)`);

  // ---- block: guard up well before the shots
  const block = await p.go(async () => {
    const { G, P } = VB, o = { stopped: 0 }; T.reset(); const e = T.foe(14, 'trooper', { cd: 999 }); T.run(.3, e.pin);
    B.mouse(2, true); T.run(.6, e.pin); o.blocking = P.blocking; P.hp = P.maxHp; const h = P.hp;
    const at = e.b.p.clone(), seen = new Set(); let shots = 0;
    for (let i = 0; i < 60 * 8; i++) {
      e.b.p.copy(at); e.b.v.set(0, 0, 0); e.pos.set(at.x, at.y + 1.1, at.z); // held, but free to shoot
      if (i === 0) e.cd = 0; VB.step(1 / 60);
      for (const b of T.bolts) if (b.on && b.own === e) seen.add(b); shots = e.n || 0;
    }
    o.lost = +(h - P.hp).toFixed(1); o.shots = shots; B.mouse(2, false); T.run(.3); o.lowered = !P.blocking; return o;
  });
  p.ok(block.blocking && block.lowered, 'right button raises the guard and releasing lowers it');
  p.ok(block.shots > 4 && block.lost === 0, `a held guard stops bolts from the front (${block.shots} shots, ${block.lost} health lost)`);

  // ---- deflect: guard raised just as a bolt arrives sends it back to whoever fired it
  const deflect = await p.go(async () => {
    const { G, P } = VB, o = { tries: 0, turned: 0, returned: 0 };
    // troopers miss often: wait for a bolt that is going to connect
    const onTarget = b => { const d = b.v.clone().normalize(), to = P.pos.clone().sub(b.p); return to.addScaledVector(d, -to.dot(d)).length() < .4; };
    for (let k = 0; k < 6 && o.returned < 2; k++) {
      T.reset(); const e = T.foe(14); T.run(.3, e.pin); e.hull = e.hullMax = 1000; P.focus = 0;
      const at = e.b.p.clone(), hold = () => { e.b.p.copy(at); e.b.v.set(0, 0, 0); e.pos.set(at.x, at.y + 1.1, at.z); };
      let bt = null; e.cd = 0;
      for (let i = 0; i < 60 * 6 && !bt; i++) { hold(); VB.step(1 / 60); bt = T.bolts.find(b => b.on && b.own === e && b.p.distanceTo(P.pos) < 8 && onTarget(b)) || null; if (!bt && e.n >= 3 && !T.bolts.some(b => b.on && b.own === e)) e.cd = 0; }
      if (!bt) continue; o.tries++; const hull = e.hull; e.cd = 999;
      B.mouse(2, true); for (let i = 0; i < 12 && bt.own === e && bt.on; i++) { hold(); VB.step(1 / 60); }
      const turned = bt.own === P; if (turned) { o.turned++; o.focus = Math.max(o.focus || 0, P.focus); }
      // other bolts of the same burst are stopped or turned by the same guard
      for (let i = 0; i < 90; i++) { hold(); e.cd = 999; VB.step(1 / 60); }
      B.mouse(2, false); T.run(.5);
      if (turned && e.hull < hull) { o.returned++; o.dmg = Math.round(hull - e.hull); }
    }
    return o;
  });
  p.ok(deflect.turned > 0, `a timed guard turns a bolt round (${deflect.turned} of ${deflect.tries} tries)`);
  p.ok(deflect.returned > 0 && deflect.dmg >= 30, `the turned bolt reaches its shooter (${deflect.returned} of ${deflect.turned}, ${deflect.dmg} damage)`);
  p.ok(deflect.focus >= 18, `a deflect fills focus (${Math.round(deflect.focus)})`);

  // ---- the shield trooper: cuts from the front wear the shield, a heavy cut breaks it
  const guard = await p.go(async () => {
    T.reset(); let e = T.foe(2.2, 'bulwark'); T.run(.6, e.pin); const o = { g0: e.guard, h0: e.hull };
    B.mouse(0, true); T.run(.05, e.pin); B.mouse(0, false); T.run(.8, e.pin); o.light = { guard: e.guard, hurt: o.h0 - e.hull };
    T.run(.8, e.pin); B.mouse(0, true); T.run(.6, e.pin); B.mouse(0, false); T.run(1, e.pin); o.heavy = { guard: e.guard, hurt: o.h0 - e.hull, plate: e.plate.visible };
    return o;
  });
  p.ok(guard.light.guard < guard.g0 && guard.light.hurt === 0, `a light cut stops on the shield (guard ${guard.g0} to ${guard.light.guard})`);
  p.ok(guard.heavy.guard === 0 && !guard.heavy.plate && guard.heavy.hurt > 0, `a heavy cut breaks the guard and lands (${guard.heavy.hurt} damage)`);

  // ---- push
  const push = await p.go(async () => {
    const { P } = VB; T.reset(); const e = T.foe(6); T.run(.5, e.pin); P.focus = P.focusMax;
    const d = T.dist(e), h = e.hull, f = P.focus; B.tap('KeyF'); T.run(.05); const spent = f - P.focus, cd = P.pushCd;
    T.run(1); return { from: +d.toFixed(1), to: +T.dist(e).toFixed(1), dmg: Math.round(h - e.hull), spent: Math.round(spent), cd: +cd.toFixed(1) };
  });
  p.ok(push.to > push.from + 2 && push.dmg >= 20 && push.spent >= 29 && push.cd > .5, `F pushes: ${push.from} m to ${push.to} m, ${push.dmg} damage, ${push.spent} focus`);

  // ---- pull
  const pull = await p.go(async () => {
    const { P } = VB; T.reset(); const e = T.foe(11); T.run(.5, e.pin); P.focus = P.focusMax;
    const d = T.dist(e), f = P.focus; B.tap('KeyR'); T.run(.05); const spent = f - P.focus; let near = d; T.run(1.2, () => near = Math.min(near, T.dist(e)));
    return { from: +d.toFixed(1), near: +near.toFixed(1), spent: Math.round(spent) };
  });
  p.ok(pull.near < 4 && pull.spent >= 24, `R pulls: ${pull.from} m to ${pull.near} m, ${pull.spent} focus`);

  // ---- leap: the second jump press, in the air
  const leap = await p.go(async () => {
    const { P } = VB, o = {}; T.reset(); P.focus = P.focusMax;
    B.tap('Space'); T.run(1.2); o.hop = +T.ahead().toFixed(2);
    T.reset(); P.focus = P.focusMax; const f = P.focus; B.key('KeyW', true); B.tap('Space'); T.run(.15); B.tap('Space'); T.run(.02); o.leapt = !!P.leap; o.spent = Math.round(f - P.focus);
    let top = 0; const y = T.spot.p[1]; T.run(1, () => top = Math.max(top, P.body.p.y - y)); B.key('KeyW', false); T.run(1); o.far = +T.ahead().toFixed(1); o.top = +top.toFixed(1); return o;
  });
  p.ok(leap.leapt && leap.spent >= 19 && leap.far > 9 && leap.top > 4, `double jump leaps ${leap.far} m and ${leap.top} m up for ${leap.spent} focus`);

  // ---- focus runs out and comes back
  const focus = await p.go(async () => {
    const { P } = VB, o = {}; T.reset(); P.focus = P.focusMax; let n = 0;
    while (n < 8) { const f = P.focus; B.tap('KeyF'); T.run(1.3); if (P.focus > f - 10) break; n++; }
    o.pushes = n; const low = P.focus; T.run(5); o.low = Math.round(low); o.gain = +(P.focus - low).toFixed(1); T.run(60); o.full = P.focus === P.focusMax; return o;
  });
  p.ok(focus.pushes >= 3 && focus.pushes <= 4, `focus pays for ${focus.pushes} pushes and then refuses`);
  p.ok(focus.gain >= 8 && focus.full, `focus returns by itself (${focus.gain} in 5 s) and stops at the top`);

  await p.evaluate(() => { T.reset(); const e = T.foe(4, 'bulwark'); T.run(.6, e.pin); VB.P.focus = VB.P.focusMax * .6; B.tap('Digit4'); B.mouse(2, true); T.run(.5, e.pin); });
  await p.shot('blade-block'); await p.screenshot({ path: __dirname + '/shots/blade-hud.png' });
  await p.evaluate(() => { B.mouse(2, false); T.run(.3); B.mouse(0, true); T.run(.6); B.mouse(0, false); T.run(.25); });
  await p.shot('blade-heavy');
}).catch(e => { console.log(e); process.exit(1); });
