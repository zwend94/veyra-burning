// The learned Hush powers, each cast through input events: the effect, the focus it costs and how it ends.
const lib = require('./lib.cjs');

// in-page helpers, shared by both runs
const setup = async () => {
  const { G, P } = VB, fx = await import('/js/fx.js'), rpg = await import('/js/rpg.js'), powers = await import('/js/powers.js');
  VB.spawnAt('halden'); G.flags.hush = 1; G.flags.met_hush = G.flags.met_cast = 1;
  const H = window.H = { fx, rpg, powers };
  H.run = s => { for (let i = 0, n = Math.max(1, Math.round(s * 30)); i < n; i++) { if (H.safe) P.hp = P.maxHp; VB.step(1 / 30); } };
  H.key = (code, type) => dispatchEvent(new KeyboardEvent(type, { code }));
  H.tap = code => { H.key(code, 'keydown'); H.run(1 / 30); H.key(code, 'keyup'); };
  H.learn = (ids, align = 0) => { const s = rpg.rpgState(); s.skills = Object.fromEntries(ids.map(i => [i, 1])); s.align = align; H.run(.1); };
  H.pick = id => { for (let i = 0, n = P.sel?.n || 17; i < n && P.sel?.id !== id; i++) { H.tap('KeyZ'); H.run(.05); } return P.sel?.id === id; };
  // cast the chosen power from a full pool and report what it took
  H.cast = id => { if (!H.pick(id)) return 'not available'; P.focus = P.focusMax - 1; const f = P.focus; H.tap('KeyT'); return +(f - P.focus).toFixed(1); };
  // open ground with a clear view: try headings until the lane ahead is free
  H.home = P.body.p.clone();
  const w = await import('/js/world.js'), from = P.pos.clone(), at = P.pos.clone();
  for (let y = 0; y < 6.3; y += .1) { let free = true; for (let d = 2; d <= 16; d++) { at.set(from.x - Math.sin(y) * d, from.y + .4, from.z - Math.cos(y) * d); if (!w.lineClear(from, at) || Math.abs(w.groundAt(at.x, from.y, at.z) - H.home.y) > .4) { free = false; break; } } if (free) { H.yaw = y; break; } }
  H.spot = (d, side = 0) => ({ x: H.home.x - Math.sin(H.yaw) * d + Math.cos(H.yaw) * side, y: H.home.y, z: H.home.z - Math.cos(H.yaw) * d - Math.sin(H.yaw) * side });
  H.spawn = (look, d, side = 0, faction = 'dominion') => { const e = G.api.spawnTroops(look, faction, [H.spot(d, side)], { alert: true })[0]; e.angry = faction !== 'kindling'; return e; };
  // a clean arena: nobody else about, powers off, hero back on the mark
  H.clear = () => { G.api.removeEnts([...G.ents]); fx.clearBolts(); G.resetPowers(); P.body.p.copy(H.home); P.body.v.set(0, 0, 0); P.camYaw = H.yaw; P.yaw = H.yaw + Math.PI; P.hp = P.maxHp; H.safe = false; H.run(.1); P.pos.copy(P.body.p).y += 1.1; };
  H.shots = e => fx.bolts.filter(b => b.on && b.own === e).length;
  // watch a troop and count how often it fires
  H.fired = (e, secs) => { let n = 0; const seen = new Set(); for (let i = 0; i < secs * 30; i++) { H.run(1 / 30); for (const b of fx.bolts) if (b.on && b.own === e && b.t < .04) n++; } return n; };
  H.clear();
  return { yaw: H.yaw };
};

lib.run(async p => {
  const t = async (fn, text, test) => { const r = await p.evaluate(fn); console.log(JSON.stringify(r)); p.ok(test(r), text); };
  await p.evaluate(setup);
  p.ok(await p.evaluate(() => H.yaw != null), 'found a clear lane to fight in');

  await t(() => {
    const { P } = VB, sel = () => document.querySelector('.pow.sel'), o = {};
    H.run(.3); o.none = !!sel()?.hidden && !P.sel; P.focus = 60; H.tap('KeyT'); o.spent = 60 - P.focus;
    H.learn(['slow', 'ward']); o.shown = !sel().hidden && sel().textContent; const a = P.sel.id; H.tap('KeyZ'); const b = P.sel.id; H.run(.05); H.tap('KeyZ'); o.cycle = [a, b, P.sel.id];
    return o;
  }, 'the power line appears once one is learned, and Z cycles through only those', r => r.none && r.spent <= 0 && /T.*Long Second.*35/.test(r.shown) && r.cycle.join() === 'slow,ward,slow');

  await t(() => {
    const { G, P } = VB, o = {}; H.clear(); H.learn(['mend', 'pacify', 'crush', 'arc']);
    const list = () => { const s = new Set(); for (let i = 0; i < 6; i++) { if (P.sel) s.add(P.sel.id); H.tap('KeyZ'); H.run(.05); } return [...s].sort().join(); };
    o.neutral = list(); H.rpg.rpgState().align = 40; H.run(.1); o.calm = list(); H.rpg.rpgState().align = -40; H.run(.1); o.fury = list();
    return o;
  }, 'Calm and Fury powers are only there while the alignment holds', r => r.neutral === '' && r.calm === 'mend,pacify' && r.fury === 'arc,crush');

  await t(() => {
    const { G, P } = VB, o = {}; H.clear(); H.safe = true; H.learn(['slow']);
    const e = H.spawn('trooper', 15), ship = G.api.spawnShips('lancet', 'dominion', 1, VB.P.pos.clone().add({ x: 0, y: 200, z: 0 }), { spread: 1 })[0];
    H.run(5);
    const shot = (own, fac) => H.fx.bolt(P.pos.clone().add({ x: 0, y: 40, z: 0 }), P.pos.clone().set(1, 0, 0), 30, { dmg: 1, own, fac, col: 0xffffff, life: 30 });
    const measure = () => { const a = shot(e, 'dominion'), b = shot(P, 'player'), x = a.p.x, y = b.p.x, s = ship.pos.clone(), cd = e.cd = 50, t = G.time, l = a.l; H.run(.5); const r = { theirs: a.p.x - x, mine: b.p.x - y, ship: ship.pos.distanceTo(s), cool: cd - e.cd, clock: G.time - t, life: l - a.l }; a.on = b.on = false; return r; };
    const walk = () => { P.body.p.copy(H.home); H.run(.4); const a = P.body.p.clone(); H.key('KeyW', 'keydown'); H.run(.5); H.key('KeyW', 'keyup'); const d = P.body.p.distanceTo(a); P.body.p.copy(H.home); H.run(.3); return d; };
    o.before = measure(); o.walk0 = walk(); o.cost = H.cast('slow'); o.on = G.slow; o.during = measure(); o.walk1 = walk(); H.run(3); o.off = G.slow; o.after = measure();
    return o;
  }, 'slow holds back enemies, their bolts and ships, not the hero or the clock, then ends', r => Math.abs(r.cost - 35) < 1 && r.on < .5 && r.off === 1 && r.during.theirs < r.before.theirs * .4 && Math.abs(r.during.mine - r.before.mine) < .1 && r.during.ship < r.before.ship * .6 && r.during.cool < .2 && Math.abs(r.during.clock - .5) < .02 && Math.abs(r.walk1 - r.walk0) < .2 && Math.abs(r.after.theirs - r.before.theirs) < .1);

  await t(() => {
    const { G, P } = VB, o = {}; H.clear(); H.safe = true; H.learn(['sway']);
    const a = H.spawn('trooper', 8), b = H.spawn('trooper', 14, 2), h = b.hull; o.cost = H.cast('sway'); o.turned = a.faction; o.gem = !!a.gem?.parent; o.atMe = H.shots(a);
    let mine = 0; for (let i = 0; i < 150; i++) { a.hull = a.hullMax; b.hull = Math.max(b.hull, 1); H.run(1 / 30); mine += H.fx.bolts.filter(q => q.on && q.own === a && q.fac !== 'kindling' && q.t < .04).length; } o.wrong = mine; o.hurtMate = h - b.hull;
    for (let i = 0; i < 40; i++) { a.hull = a.hullMax; H.run(.1); } o.back = a.faction; o.angry = a.angry; o.gone = !a.gem.parent;
    H.clear(); H.safe = true; H.spawn('bulwark', 8); o.hard = H.cast('sway'); H.clear(); H.spawn('wisp', 8); o.drone = H.cast('sway');
    return o;
  }, 'sway turns a trooper on his own side for a while; shields and drones are too hard at rank 1', r => Math.abs(r.cost - 35) < 1 && r.turned === 'kindling' && r.gem && r.hurtMate > 0 && r.wrong === 0 && r.back === 'dominion' && r.angry && r.gone && r.hard <= 0 && r.drone <= 0);

  // mission 1's doorway fight, a kill step: a swayed trooper holds it open, then counts once dead
  await t(async () => {
    const { G, P } = VB, o = {}; H.clear(); G.story = 1; VB.missions.start(2);
    for (const who of ['reverts', 'dies turned']) {
      if (who !== 'reverts') { H.clear(); G.api.clearHeat(); G.story = 1; VB.missions.start(2); }
      H.safe = true; P.body.p.copy(VB.missions.markers()[0].pos); H.run(.3);
      const foes = G.ents.filter(e => e.kind === 'troop' && e.faction === 'dominion' && e.alive), last = foes[0]; if (!last) return { none: VB.missions.objective() };
      // stand the hero in front of the one to turn and clear the rest
      for (const e of foes.slice(1)) e.hit(999, P);
      P.body.p.set(last.pos.x - Math.sin(H.yaw) * -5, last.b.p.y, last.pos.z - Math.cos(H.yaw) * -5); H.run(1 / 30); P.camYaw = Math.atan2(-(last.pos.x - P.pos.x), -(last.pos.z - P.pos.z)); H.learn(['sway']);
      const cost = H.cast('sway'); G.api.clearHeat(); const r = { n: foes.length, cost, turned: last.faction, held: VB.missions.objective().sub };
      if (who === 'reverts') { H.run(9); r.back = last.faction; r.still = VB.missions.objective().sub; last.hit(999, P); }
      else last.hit(999, { type: 'trooper', faction: 'dominion', pos: last.pos });
      H.run(.3); r.after = VB.missions.objective().text; o[who] = r;
    }
    return o;
  }, 'a swayed trooper never strands a kill objective', r => ['reverts', 'dies turned'].every(k => r[k] && r[k].turned === 'kindling' && r[k].held === '1 left' && /route/.test(r[k].after)) && r.reverts.back === 'dominion' && r.reverts.still === '1 left');

  await t(() => {
    const { G, P } = VB, o = {}; VB.spawnAt('halden'); H.clear(); H.learn(['ward']); const bar = () => document.querySelector('.bar.sh');
    o.cost = H.cast('ward'); o.hp = P.ward; o.bar = !bar().hidden && bar().textContent; let h = P.hp; P.hit(20, { type: 'test' }); o.first = [h - P.hp, P.ward]; P.hit(100, { type: 'test' }); o.second = [Math.round(h - P.hp), P.ward];
    H.clear(); H.cast('ward'); h = P.hp; const e = H.spawn('trooper', 8); e.cd = 0; for (let i = 0; i < 90 && P.ward === P.wardMax; i++) H.run(1 / 30); o.bolt = [P.wardMax - P.ward, h - P.hp]; G.api.removeEnts([e]); H.fx.clearBolts(); H.run(13); o.expired = P.ward; o.hidden = bar().hidden;
    return o;
  }, 'ward soaks its worth of damage, from calls and bolts alike, then lets the rest through', r => Math.abs(r.cost - 30) < 1 && r.hp === 70 && /Ward/.test(r.bar) && r.first[0] === 0 && r.first[1] === 50 && r.second[0] === 50 && r.second[1] === 0 && r.bolt[0] > 0 && r.bolt[1] === 0 && r.expired === 0 && r.hidden);

  await t(() => {
    const { G, P } = VB, o = {}; H.clear(); H.learn(['mend'], 40); o.full = H.cast('mend');
    const ally = H.spawn('rebel', 4, 3, 'kindling'), far = H.spawn('rebel', 30, 0, 'kindling'); ally.hull = far.hull = 10; P.hp = 30; o.cost = H.cast('mend'); o.got = [Math.round(P.hp - 30), Math.round(ally.hull - 10), far.hull - 10];
    return o;
  }, 'mend heals the hero and near allies, and costs nothing when nobody is hurt', r => r.full <= 0 && Math.abs(r.cost - 30) < 1 && r.got[0] === 37 && r.got[1] === 37 && r.got[2] === 0);

  await t(() => {
    const { G, P } = VB, o = {}; H.clear(); H.safe = true; H.learn(['pacify'], 40);
    const a = H.spawn('trooper', 8, -2), b = H.spawn('trooper', 8, 2); o.fought = H.fired(a, 3) > 0; o.cost = H.cast('pacify'); H.fx.clearBolts();
    o.quiet = H.fired(a, 2) + H.shots(b); b.hit(5, P); o.woke = b.calm; o.woken = H.fired(b, 2) > 0; o.still = a.calm > 0; H.run(4); o.over = !a.calm && !a.gem.parent; o.again = H.fired(a, 4) > 0;
    return o;
  }, 'pacify stops the fight until the time runs out, and a hit wakes the one hit', r => r.fought && Math.abs(r.cost - 40) < 1 && r.quiet === 0 && r.woke === 0 && r.woken && r.still && r.over && r.again);

  await t(() => {
    const { G, P } = VB, o = {}; H.clear(); H.safe = true; H.learn(['crush'], -40);
    const a = H.spawn('bulwark', 7), b = H.spawn('trooper', 11); o.cost = H.cast('crush'); o.a = [a.guard, a.hullMax - a.hull, a.plate.visible]; o.b = b.hullMax - b.hull;
    H.clear(); o.none = H.cast('crush');
    return o;
  }, 'crush breaks a guard and hits one enemy hard', r => Math.abs(r.cost - 30) < 1 && r.a[0] === 0 && r.a[1] === 60 && !r.a[2] && r.b === 0 && r.none <= 0);

  await t(() => {
    const { G, P } = VB, o = {}; H.clear(); H.safe = true; H.learn(['arc'], -40);
    const list = [[7, 0], [9, 2], [11, -1], [13, 2], [15, 0]].map(([d, s]) => H.spawn('trooper', d, s)); o.cost = H.cast('arc'); o.dmg = list.map(e => Math.round(e.hullMax - e.hull));
    return o;
  }, 'arc jumps from the nearest to three more', r => Math.abs(r.cost - 35) < 1 && r.dmg.filter(d => d === 36).length === 4 && r.dmg.filter(d => d === 0).length === 1 && r.dmg[0] === 36);

  await t(() => {
    const { G, P } = VB, o = {}; H.clear(); H.safe = true; H.learn(['sense']);
    const seen = () => { let n = 0, through = true; VB.scene.traverse(m => { if (m.isMesh && m.renderOrder === 20 && m.visible) { n++; through &&= !m.material.depthTest; } }); return { n, through }; };
    H.spawn('trooper', 12); H.spawn('thug', 25, 3, 'pirate'); H.spawn('trooper', 90); o.before = seen().n; o.cost = H.cast('sense'); o.during = seen(); H.run(7); o.after = seen().n;
    return o;
  }, 'sense shows enemies in range through walls for a few seconds', r => Math.abs(r.cost - 15) < 1 && r.before === 0 && r.during.n === 2 && r.during.through && r.after === 0);

  await t(async () => {
    const { G, P } = VB, o = {}, on = () => [G.slow < 1, P.ward > 0, G.ents.some(e => e.faction === 'kindling' && e.swayed)];
    const all = () => { H.clear(); H.safe = true; H.learn(['slow', 'ward', 'sway']); H.foe = H.spawn('trooper', 8); H.cast('sway'); H.cast('ward'); H.cast('slow'); H.safe = false; return on(); };
    o.set = all(); P.hit(9999, null); H.run(.2); o.death = [...on(), H.foe.faction];
    await new Promise(r => setTimeout(r, 1700)); VB.ui.close(); G.api.respawn(); H.run(.2);
    all(); VB.missions.onDeath(); H.run(.1); o.rewind = [...on(), H.foe.faction];
    all(); VB.setZone('space'); H.run(.1); o.zone = on(); VB.setZone('city');
    VB.spawnAt('halden'); all(); VB.spawnAt('halden'); H.run(.1); o.load = on();
    return o;
  }, 'death, mission rewind, zone change and respawn all clear the powers', r => r.set.every(Boolean) && [r.death, r.rewind, r.zone, r.load].every(a => a.slice(0, 3).every(v => !v)) && r.death[3] === 'dominion' && r.rewind[3] === 'dominion');

}).then(() => lib.run(async p => {
  // Start a fresh independent screen/play fixture after the deliberately
  // interrupted death/rewind test. No prior modal may own the controls.
  await p.evaluate(setup);
  await p.evaluate(() => { VB.G.story = 99; VB.missions.start(); H.clear(); });
  const t = async (fn, text, test) => { const r = await p.evaluate(fn); console.log(JSON.stringify(r)); p.ok(test(r), text); };
  await t(async () => {
    const o = {}; H.clear(); H.learn([]); H.tap('KeyI'); await new Promise(r => setTimeout(r, 250)); // screens ignore input for their first 180 ms
    const skills = document.querySelector('.char [data-k="tab-skills"]'); if (!skills) return { missingScreen: true, mode: VB.G.mode, frozen: VB.G.frozen, alive: VB.P.alive, ui: VB.ui.isOpen() }; skills.click(); const text = document.querySelector('.char .body').textContent;
    o.idle = /Not yet active/.test(text); o.stats = ['s of slowed time', 's of sway', 'damage the shell takes', 'm sense range', 'health mended', 's of calm', 'crush damage', 'further arc jumps', 'arc damage'].filter(w => !text.includes(w));
    document.querySelector('[data-k="close"]').click(); await new Promise(r=>setTimeout(r,300)); H.run(.1); return o;
  }, 'the skills tab describes what every power does', r => !r.missingScreen && !r.idle && !r.stats.length);

  // Additional disciplines use the same production inputs, not a test-only grant API.
  await t(() => {
    const { G, P } = VB, o = {}; VB.spawnAt('halden'); H.clear(); H.learn(['quickstep']);
    const walk = () => { P.body.p.copy(H.home); P.body.v.set(0, 0, 0); H.run(.15); const start = P.body.p.clone(); H.key('KeyW', 'keydown'); H.run(.55); H.key('KeyW', 'keyup'); return P.body.p.distanceTo(start); };
    o.base = walk(); o.cost = H.cast('quickstep'); o.pace = H.powers.hushFootPace(); o.boosted = walk(); H.run(5); o.expired = H.powers.hushFootPace();
    H.clear(); H.learn(['drift']); o.driftCost = H.cast('drift'); P.body.p.y += 10; P.body.ground = false; P.body.v.y = -22; H.run(1 / 30); o.fall = P.body.v.y;
    G.resetPowers(); o.reset = [H.powers.hushFootPace(), H.powers.hushFallFloor()];
    return o;
  }, 'new traversal disciplines change ordinary walking and falling, then clear on reset', r => Math.abs(r.cost - 22) < 1 && r.pace > 1 && r.boosted > r.base * 1.12 && r.expired === 1 && Math.abs(r.driftCost - 25) < 1 && r.fall > -9 && r.fall <= 0 && r.reset.join() === '1,-48');

  await t(() => {
    const { G, P } = VB, o = {}; H.clear(); H.learn(['shelter'], -40);
    P.since = 0; let hp = P.hp; P.hit(12, null); o.base = hp - P.hp; P.hp = hp;
    o.shelterCost = H.cast('shelter'); hp = P.hp; P.hit(12, null); o.sheltered = hp - P.hp;
    H.rpg.rpgState().align = 0; H.run(.1); hp = P.hp; P.hit(12, null); o.dormant = hp - P.hp;
    H.clear(); H.learn(['interval'], 40); const e = H.spawn('trooper', 8); H.run(.1); o.intervalCost = H.cast('interval'); o.stag = e.stag; o.faction = e.faction; o.calm = e.calm;
    H.clear(); H.learn(['share'], 40); const ally = H.spawn('rebel', 4, 0, 'kindling'); ally.hull = 5; P.hp = 35; P.since = 0;
    o.shareCost = H.cast('share'); o.share = [P.hp, ally.hull]; return o;
  }, 'Fury shelter protects, Calm interruption does not possess, lending conserves health', r => Math.abs(r.shelterCost - 34) < 1 && r.sheltered < r.base && Math.abs(r.dormant - r.base) < .1 && Math.abs(r.intervalCost - 28) < 1 && r.stag > .8 && r.faction === 'dominion' && !r.calm && Math.abs(r.shareCost - 16) < 1 && Math.abs(r.share[0] - 23) < .1 && r.share[1] === 17);

  await t(() => {
    const { G, P } = VB, o = {}; H.clear(); H.learn(['yield'], -40);
    const hostile = H.spawn('trooper', 4), ally = H.spawn('rebel', 4, 2, 'kindling'); H.run(.1);
    const hull = hostile.hull, friendly = ally.hull; o.yieldCost = H.cast('yield');
    o.room = hostile.thrown > 0 || hostile.stag > 0; o.damage = [hull - hostile.hull, friendly - ally.hull];
    H.clear(); H.learn(['ward', 'reclaim']); H.cast('ward'); H.pick('reclaim'); P.focus = 12; H.tap('KeyT'); o.reclaimed = [P.ward, P.focus];
    H.clear(); H.learn(['quench']); P.energy = .9; P.hot = true; o.quenchCost = H.cast('quench'); o.heat = P.energy;
    H.clear(); H.learn(['recoverstep']); P.dcd = .8; P.dodge = 0; o.stepCost = H.cast('recoverstep'); o.cooldown = P.dcd;
    return o;
  }, 'spatial, shell, equipment and dodge disciplines spend focus and do not create rewards', r => Math.abs(r.yieldCost - 36) < 1 && r.room && r.damage.join() === '0,0' && r.reclaimed[0] === 0 && r.reclaimed[1] > 12 && Math.abs(r.quenchCost - 23) < 1 && r.heat < .5 && Math.abs(r.stepCost - 18) < 1 && r.cooldown < .15);

  // gamepad: RB sprints until there is a power, then casts; D-pad right picks
  await t(() => {
    const { G, P } = VB, o = {}; VB.spawnAt('halden'); H.clear(); H.safe = true; H.learn([]);
    const pad = { axes: [0, 0, 0, 0], buttons: Array.from({ length: 18 }, () => ({ pressed: false })) }; navigator.getGamepads = () => [pad];
    const tap = i => { pad.buttons[i].pressed = true; H.run(1 / 30); pad.buttons[i].pressed = false; H.run(.1); };
    const run = () => { P.body.p.copy(H.home); H.run(.3); const a = P.body.p.clone(); pad.buttons[5].pressed = true; pad.axes[1] = -1; H.run(.7); pad.buttons[5].pressed = false; pad.axes[1] = 0; const d = P.body.p.distanceTo(a); P.body.p.copy(H.home); H.run(.3); return d; };
    o.sprint = run(); H.learn(['ward', 'slow']); const a = P.sel.id; tap(15); o.cycle = [a, P.sel.id]; P.focus = 59; tap(5); o.cast = P.ward > 0; o.walk = run(); navigator.getGamepads = () => [];
    return o;
  }, 'gamepad RB casts and D-pad right picks, and RB still sprints before any power is learned', r => r.sprint > 4.5 && r.walk < 4.2 && r.cycle[0] !== r.cycle[1] && r.cast);

  await p.evaluate(() => { H.clear(); H.safe = true; H.learn(['slow', 'ward', 'sense']); H.run(4); H.clear(); H.safe = true; H.pick('ward'); VB.G.flags.blade = 1; VB.P.focus = 50; H.spawn('trooper', 9); H.cast('ward'); H.run(.4); });
  // the pointer resting where New game was clicked keeps turning the camera: centre it for the picture
  await p.evaluate(async () => { const { inp } = await import('/js/input.js'); inp.cx = inp.cy = 0; VB.P.camPitch = -.12; VB.P.camYaw = H.yaw; H.run(.6); });
  await p.shot('hush-hud');
})).then(() => lib.run(async p => {
  await p.evaluate(setup);
  const r = await p.evaluate(() => {
    const { G, P } = VB, o = {}, b = a => document.querySelector(`[data-act="${a}"]`), shown = a => getComputedStyle(b(a)).display !== 'none';
    const tap = a => { b(a).dispatchEvent(new Event('touchstart', { bubbles: true, cancelable: true })); H.run(1 / 30); b(a).dispatchEvent(new Event('touchend', { bubbles: true, cancelable: true })); H.run(.1); };
    H.run(.2); o.none = !shown('cast') && !shown('power'); const more = document.querySelector('.touch-more'); more.click(); o.expanded = more.getAttribute('aria-expanded') === 'true'; H.run(.05); H.learn(['ward']); o.one = shown('cast') && !shown('power'); H.learn(['slow', 'ward']); o.two = shown('power');
    tap('power'); o.label = b('cast').textContent; P.focus = 59; tap('cast'); o.cast = P.sel.id === 'ward' ? P.ward > 0 : G.slow < 1;
    return o;
  });
  console.log(JSON.stringify(r)); p.ok(r.none && r.expanded && r.one && r.two && /Long Second.*35/.test(r.label) && r.cast, 'touch Cast and Next buttons appear with the powers and work');
  const extra = await p.evaluate(() => {
    const { P } = VB; H.clear(); H.learn(['quickstep', 'quench']);
    const b = a => document.querySelector(`[data-act="${a}"]`);
    const tap = a => { b(a).dispatchEvent(new Event('touchstart', { bubbles: true, cancelable: true })); H.run(1 / 30); b(a).dispatchEvent(new Event('touchend', { bubbles: true, cancelable: true })); H.run(.1); };
    for (let i = 0; i < 3 && P.sel?.id !== 'quickstep'; i++) tap('power');
    const selected = P.sel?.id === 'quickstep'; P.focus = P.focusMax - 1; tap('cast');
    return { selected, pace: H.powers.hushFootPace() };
  });
  console.log(JSON.stringify(extra)); p.ok(extra.selected && extra.pace > 1, 'touch Cast activates Borrowed Stride');
  await p.shot('hush-touch-wide'); await p.setViewportSize({ width: 390, height: 780 }); await p.evaluate(() => { dispatchEvent(new Event('resize')); H.run(.2); }); await p.shot('hush-touch-tall');
}, { touch: true })).catch(e => { console.log(e); process.exit(1); });
