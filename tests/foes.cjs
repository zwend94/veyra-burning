// The newer ground enemies: what each does, the wind-up you can see, the hit, and every answer to it.
// The hero blocks, dashes, shoots and pushes through input events; enemies are placed through VB.
// SHOTS=1 also writes pictures of each at 6 m and 25 m to tests/shots/foes-*.png. ONLY=type runs one.
require('./lib.cjs').run(async p => {
  const ONLY = process.env.ONLY || '';
  await p.evaluate(async () => {
    const { G, P } = VB, { lineClear, groundAt } = await import('/js/world.js'), { bolts } = await import('/js/fx.js'), V = P.pos.constructor, DT = 1 / 60;
    VB.spawnAt('halden'); VB.missions.start(); G.story = 99; VB.missions.start();
    G.flags.blade = G.flags.hush = G.flags.met_blade = G.flags.met_hush = G.flags.met_lift = 1; for (const t of ['hookman', 'sapper', 'banner']) G.flags['met_' + t] = 1;
    const pl = G.places.find(q => q.id === 'halden'); let spot = null;
    for (const n of pl.nodes) {
      for (let k = 0; k < 16 && !spot; k++) {
        const an = k / 16 * 6.283, x = Math.sin(an), z = Math.cos(an);
        if ([-1.5, 0, 1.5].every(o => [.55, 1.5].every(h => lineClear(new V(n[0] + z * o, n[1] + h, n[2] - x * o), new V(n[0] + z * o + x * 27, n[1] + h, n[2] - x * o + z * 27)))) && [-3, 3, 6, 9, 12, 15, 18, 21, 24, 27].every(d => Math.abs(groundAt(n[0] + x * d, n[1] + 1, n[2] + z * d) - n[1]) < .3)) spot = { p: n, an, x, z };
      }
      if (spot) break;
    }
    const T = window.T = { spot, V };
    T.run = (s, each) => { for (let i = 0, n = Math.round(s / DT); i < n; i++) { if (each?.()) return true; VB.step(DT); } return false; };
    T.reset = () => {
      B.mouse(2, false); B.mouse(0, false); G.api.removeEnts(G.ents.filter(e => e.kind === 'troop' || e.kind === 'charge')); bolts.forEach(b => b.on = false); G.api.clearHeat();
      const n = spot.p; P.body.p.set(n[0], n[1] + .05, n[2]); P.body.v.set(0, 0, 0); P.pos.set(n[0], n[1] + 1.15, n[2]); P.camYaw = spot.an + Math.PI; P.camPitch = -.08; P.yaw = spot.an; P.dcd = P.dodge = 0; T.run(1); P.hp = P.maxHp = 500; P.focus = P.focusMax; P.pushCd = 0; P.hot = false; P.energy = 0;
    };
    T.at = (d, side = 0) => ({ x: spot.p[0] + spot.x * d + spot.z * side, y: spot.p[1], z: spot.p[2] + spot.z * d - spot.x * side });
    T.foe = (look, d, o = {}) => {
      const [e] = G.api.spawnTroops(look, o.faction || 'pirate', [T.at(d, o.side)], { alert: true });
      e.angry = true; e.yaw = spot.an + Math.PI; e.hull = e.hullMax = o.hull || 1000; e.cd = o.cd ?? 0; return e;
    };
    T.dist = e => Math.hypot(e.pos.x - P.pos.x, e.pos.z - P.pos.z);
    // blade up or slot: by the number keys, as a player would
    T.weapon = n => { B.tap('Digit' + n); T.run(.3); };
    T.reset();
  });
  p.ok(await p.evaluate(() => !!T.spot), 'found open ground to fight on');
  const shots = !!process.env.SHOTS;
  // put one of a type d metres off, facing the hero, and photograph it
  const picture = async (type, faction, state) => {
    if (!shots) return;
    for (const d of [6, 25]) {
      await p.evaluate(([type, faction, state, d]) => {
        T.reset(); const { G, P } = VB; T.weapon(1); const e = T.foe(type, d, { faction, cd: state ? 0 : 99 }); if (type === 'banner') { T.foe('trooper', d + 1, { faction, side: -2.5, cd: 99 }); T.foe('trooper', d + 1, { faction, side: 2.5, cd: 99 }); }
        const at = e.b.p.clone(); T.run(state || .5, () => { e.b.p.copy(at); e.b.v.set(0, 0, 0); P.hp = P.maxHp; }); P.camPitch = d > 10 ? -.02 : -.05; VB.step(1 / 60);
      }, [type, faction, state, d]);
      // the hero and the screen furniture out of the way, and the middle of the frame cut out
      await p.evaluate(() => { VB.P.rig.visible = false; document.getElementById('hud').style.visibility = 'hidden'; for (const q of document.querySelectorAll('.toast, .banner, .coach, .hint')) q.style.display = 'none'; VB.draw(); });
      await p.screenshot({ path: require('path').join(__dirname, 'shots', `foes-${type}-${d}${state ? '-windup' : ''}.png`), clip: { x: 300, y: 150, width: 360, height: 240 } });
      await p.evaluate(() => { VB.P.rig.visible = true; document.getElementById('hud').style.visibility = ''; });
    }
  };
  // draw calls with one of them working, against one trooper in the same place
  const calls = (type, faction, secs) => p.evaluate(([type, faction, secs]) => {
    const R = VB.renderer, count = look => { T.reset(); const e = T.foe(look, 10, { faction, cd: look === 'trooper' ? 99 : 0 }); if (type === 'banner') T.foe('trooper', 11, { faction, side: 2.5, cd: 99 }), T.foe('trooper', 11, { faction, side: -2.5, cd: 99 }); const at = e.b.p.clone(); T.run(secs, () => { e.b.p.copy(at); e.b.v.set(0, 0, 0); }); VB.draw(); R.info.reset(); VB.draw(); return R.info.render.calls; };
    return { base: count('trooper'), with: count(type) };
  }, [type, faction, secs]);

  if (!ONLY || ONLY === 'hookman') {
    const r = await p.go(() => {
      const { G, P } = VB, o = {}, start = d => { T.reset(); const e = T.foe('hookman', d); return e; }, until = (e, st, s = 3) => T.run(s, () => e.foe.st === st);
      let e = start(12); o.spin = until(e, 'spin'); o.line = e.foe.line.visible; o.up = +(T.run(.5), e.foe.hook.position.y).toFixed(1); o.wind = e.foe.st;
      o.reeled = until(e, 'reel'); const d0 = T.dist(e); T.run(.5); o.pulled = +(d0 - T.dist(e)).toFixed(1); until(e, 'idle'); o.end = +T.dist(e).toFixed(1); o.hurt = Math.round(P.maxHp - P.hp);
      // blade: a timed block as it lands
      T.weapon(4); e = start(10); until(e, 'fly'); const dd = T.dist(e); T.run(2, () => (e.foe.st !== 'fly' || e.foe.at.distanceTo(P.pos) < 3.6)); B.mouse(2, true); until(e, 'idle'); B.mouse(2, false); o.deflect = { stag: +e.stag.toFixed(1), hp: Math.round(P.maxHp - P.hp) };
      // blade: any cut while it spins
      e = start(10); until(e, 'spin'); G.strikeBy = 'blade'; e.hit(1, P); G.strikeBy = null; o.cut = e.foe.st;
      // closing in
      e = start(10); until(e, 'spin'); const q = T.at(7); P.body.p.set(q.x, q.y + .05, q.z); T.run(.1); o.close = { st: e.foe.st, stag: e.stag > .3 };
      // gun: shots at the chest while it spins. A passer-by can walk into one, so he gets three throws
      T.weapon(1); for (let i = 0; i < 3 && !(o.gun?.dmg >= 12); i++) { e = start(8); until(e, 'spin'); const h = e.hull; B.mouse(0, true); T.run(.8, () => { B.face(e.pos.x, e.pos.y, e.pos.z); return e.foe.st === 'idle'; }); B.mouse(0, false); o.gun = { st: e.foe.st, dmg: h - e.hull }; }
      // Hush: push
      e = start(9); until(e, 'spin'); B.tap('KeyF'); T.run(.25); o.push = { st: e.foe.st, thrown: e.thrown > 0 };
      // a dash slips the line
      e = start(12); until(e, 'reel'); B.tap('KeyS'); B.tap('ControlLeft'); P.dodge = .32; VB.step(1 / 60); o.dash = e.foe.st;
      // a friend on the hook is hauled, and hitting him lets go
      e = start(14); const [m] = G.api.spawnTroops('tamsin', 'kindling', [T.at(3, 2)], { escort: true }); m.hull = 500; m.escort = false; m.crew = { hold: false, down: 0, tick() {} }; // stands still, as a companion told to wait P.body.p.x += 40; P.pos.x += 40; m.cd = 99;
      o.friend = until(e, 'spin') && e.foe.who === m; until(e, 'reel'); const md = m.pos.distanceTo(e.pos), mh = m.hull; T.run(.5); o.hauled = +(md - m.pos.distanceTo(e.pos)).toFixed(1); e.hit(30, P); o.freed = e.foe.st;
      // no line left on the fallen, and nothing happens while a menu is open
      e = start(10); until(e, 'spin'); e.hit(5000, P); o.corpse = e.foe.line.visible; e = start(10); until(e, 'spin'); const open = VB.ui.isOpen; VB.ui.isOpen = () => true; const hp = P.hp; T.run(2); o.safe = P.hp >= hp && e.foe.st !== 'reel'; VB.ui.isOpen = open; T.run(.1);
      e = start(10); until(e, 'spin'); G.api.removeEnts([e]); o.removed = !e.group.parent;
      return o;
    });
    p.ok(r.spin && r.line && r.wind === 'spin' && r.up > 2, 'hookman: the hook spins overhead with a line on the hero before it flies');
    p.ok(r.reeled && r.pulled > 2.5 && r.end < 4 && r.hurt > 0 && r.hurt <= 20, 'hookman: a hook that lands drags the hero in for light damage');
    p.ok(r.deflect.stag >= 1.2 && r.deflect.hp === 0, 'hookman blade: a timed block turns the hook and staggers him');
    p.ok(r.cut === 'idle' && r.close.st === 'idle' && r.close.stag, 'hookman blade: a cut or walking in spoils the throw');
    p.ok(r.gun.st === 'idle' && r.gun.dmg >= 12, 'hookman gun: shooting him while it spins spoils the throw');
    p.ok(r.push.st === 'idle' && r.push.thrown, 'hookman Hush: a push throws him and drops the hook');
    p.ok(r.dash === 'idle', 'hookman: a dash slips the line');
    p.ok(r.friend && r.hauled > 2.5 && r.freed === 'idle', 'hookman: he can haul a companion, and hitting him frees them');
    p.ok(!r.corpse && r.safe && r.removed, 'hookman: nothing left behind, nothing while a menu is open');
    const c = await calls('hookman', 'pirate', .6); console.log('draws', JSON.stringify(c)); p.ok(c.with - c.base <= 4, 'hookman: within 4 draw calls of a trooper');
    await picture('hookman', 'pirate'); await picture('hookman', 'pirate', .55);
  }
  if (!ONLY || ONLY === 'spawn') {
    const r = await p.go(async () => {
      const { G } = VB, { rpgState } = await import('/js/rpg.js'), o = {};
      const group = (lv, opt, looks = ['thug', 'thug', 'thug']) => { T.reset(); rpgState().level = lv; const l = G.api.spawnTroops(looks, 'pirate', [T.at(10), T.at(12, 3), T.at(12, -3)], opt); return l.map(e => e.type); };
      o.low = group(3, { mix: true }); o.plain = group(9, {}); o.mixed = group(9, { mix: true }); o.one = group(9, { mix: true }, 'thug');
      const first = G.api.spawnTroops(['thug', 'thug'], 'pirate', [T.at(14, 6), T.at(14, -6)], { mix: true }); o.second = first.map(e => e.type); return o;
    });
    const n = l => l.filter(t => t === 'hookman').length;
    p.ok(n(r.low) === 0 && n(r.plain) === 0, `spawn: no hookman below level 4 or in an encounter that does not ask ${JSON.stringify(r)}`);
    p.ok(n(r.mixed) === 1 && r.mixed.length === 3 && n(r.one) === 1 && r.one.length === 3, 'spawn: a mixed pirate group trades one plain hand for one hookman');
    p.ok(n(r.second) === 0, 'spawn: never a second hookman while one is standing');
  }
}, { dpr: 2 });
