// Build signatures in the running game: points set, troops spawned, cuts, shots, casts and dashes made through input
// events. Screenshots of the chip for desktop (and, with PHONE=1, both phone shapes) go to tests/shots/signatures-*.png.
const PHONE = process.env.PHONE === '1';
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
  await p.evaluate(async () => {
    const R = await import('/js/rpg.js'), { G, P } = VB;
    G.flags.blade = G.flags.hush = G.flags.met_blade = G.flags.met_hush = 1;
    T.R = R;
    T.build = (trees, gear = []) => {
      R.rpgLoad(undefined); R.addXp(R.xpFor(30), 'test'); delete G.flags.signatures;
      for (const [t, n] of Object.entries(trees)) { let left = n; for (const node of R.TREES[t]) { const k = Math.min(left, node.max); if (k) R.rpgState().skills[node.id] = k; left -= k; } }
      for (const id of gear) R.equip(R.give(id).uid);
      P.energy = 0; P.hot = false; P.ward = 0; T.reset(); T.run(.2);
    };
    // troops are put back where they stand, so distances stay what the check says; their guns stay quiet
    T.group = list => { const es = list.map(([d, side = 0, look = 'trooper']) => { const e = T.foe(d, look); if (side) { e.b.p.x += spot.z * side; e.b.p.z -= spot.x * side; e.pos.set(e.b.p.x, e.b.p.y + 1.1, e.b.p.z); const at = e.b.p.clone(); e.pin = () => { e.b.p.copy(at); e.b.v.set(0, 0, 0); e.pos.set(at.x, at.y + 1.1, at.z); e.cd = 999; }; } return e; });
      es.pin = () => es.forEach(e => e.alive && e.pin()); return es; };
    const spot = T.spot;
    // the fire key, not the mouse: it works the same with touch controls up
    T.cut = es => { B.key('ControlLeft', true); T.run(.05, es.pin); B.key('ControlLeft', false); T.run(.6, es.pin); };
    T.heavy = es => { B.key('ControlLeft', true); T.run(.75, es.pin); B.key('ControlLeft', false); T.run(.9, es.pin); };
    // hold the trigger with the guns until something is true, at most s seconds
    T.fire = (es, s, until) => { let done = false; B.key('ControlLeft', true); for (let i = 0; i < s * 60 && !done; i++) { es.pin(); VB.step(1 / 60); done = !!until?.(); } B.key('ControlLeft', false); return done; };
    T.chip = () => { const c = document.querySelector('.sigchip'); return c && !c.hidden ? c.textContent : ''; };
  });

  const cadence = await p.go(() => {
    const { P } = VB; T.build({ blade: 6 }); B.tap('Digit4'); T.run(.5);
    const es = T.group([[2], [1, 3.5], [8]]), [a, side, far] = es; T.run(.5, es.pin);
    const o = { dmg: [] }; for (let i = 0; i < 5; i++) { const h = a.hull; T.cut(es); o.dmg.push(Math.round(h - a.hull)); }
    o.chip = T.chip(); const h = [side.hull, far.hull]; T.heavy(es); o.side = Math.round(h[0] - side.hull); o.far = Math.round(h[1] - far.hull); o.after = T.chip(); return o;
  });
  p.ok(/Cadence ◆◆◆◆◆/.test(cadence.chip), 'five landed cuts fill the chip');
  p.ok(cadence.side > 30 && cadence.far === 0, `the heavy cut rings out to 3.5 m and not to 8 m (${cadence.side}, ${cadence.far})`);
  p.ok(!/Cadence ◆◆/.test(cadence.after), 'the ring spends the beats');

  const red = await p.go(() => {
    const { P } = VB; T.build({ gunhand: 6 }); B.tap('Digit1'); T.run(.5);
    const es = T.group([[9], [3, 3.5]]), [a, near] = es; T.run(.5, es.pin);
    const o = {}, hits = []; let h = a.hull; T.fire(es, 20, () => { if (a.hull < h) { hits.push(h - a.hull); h = a.hull; } if (P.energy > .7 && !o.chip) o.chip = T.chip(); if (P.hot) { o.stag = near.stag; return true; } });
    o.first = +hits[0]?.toFixed(1); o.last = +hits[hits.length - 1]?.toFixed(1); o.hot = P.hot; return o;
  });
  p.ok(red.last > red.first * 1.2, `bolts hit harder as the gun heats (${red.first} to ${red.last})`);
  p.ok(red.hot && red.stag > .8, `overheating after a hit staggers the man close by (${red.stag})`);
  p.ok(/Red Line \d+%/.test(red.chip || ''), 'the chip shows the heat');

  const ring = await p.go(() => {
    const { P } = VB; T.build({ hush: 6 }); B.tap('Digit4'); T.run(.5); P.focus = 40; T.run(.1);
    const es = T.group([[7], [8, 1.5]]), [a, b] = es; T.run(.5, es.pin);
    B.tap('KeyF'); T.run(.5, es.pin); const o = { chip: T.chip() }, h = [a.hull, b.hull], f = P.focus;
    B.tap('Digit1'); T.run(.4, es.pin); T.fire(es, 1.5, () => a.hull < h[0] || b.hull < h[1]); T.run(.1, es.pin);
    o.a = Math.round(h[0] - a.hull); o.b = Math.round(h[1] - b.hull); o.focus = Math.round(P.focus - f); return o;
  });
  p.ok(/Afterring: 2 ringing/.test(ring.chip), `a push leaves both ringing (${ring.chip})`);
  p.ok(ring.a >= 29 && ring.b >= 29, `one shot sets the ringing off on both (${ring.a}, ${ring.b})`);

  const swap = await p.go(async () => {
    const { P } = VB, { damageFactor } = await import('/js/combat-events.js'); T.build({ blade: 4, gunhand: 4 }); B.tap('Digit4'); T.run(.5);
    const es = T.group([[2]]); T.run(.5, es.pin); T.cut(es); const gun = (B.tap('Digit1'), T.run(.3, es.pin), damageFactor('gun', es[0])), h = es[0].hull; T.fire(es, 1, () => es[0].hull < h); T.run(.1, es.pin);
    return { gun, blade: damageFactor('blade', es[0]), chip: T.chip() };
  });
  p.ok(swap.gun > 1.05 && /Exchange ×1/.test(swap.chip) && swap.blade > 1.15, `changing from blade to gun pays (${swap.gun}, ${swap.blade}, ${swap.chip})`);

  const worn = await p.go(() => {
    const { G, P } = VB, o = {};
    T.build({}, ['turnstile_coat', 'auger_lens', 'tally_visor']); B.tap('Digit1'); T.run(.5);
    let es = T.group([[2.2]]); T.run(.5, es.pin); B.key('KeyW', true); B.tap('KeyC'); T.run(.4, es.pin); B.key('KeyW', false); o.stag = es[0].stag;
    T.reset(); es = T.group([[7, 0, 'bulwark']]); es[0].yaw = T.spot.an + Math.PI; T.run(.5, () => { es.pin(); es[0].yaw = T.spot.an + Math.PI; });
    const g = es[0].guard; let n = 0, last = g; T.fire({ pin: () => { es.pin(); es[0].yaw = T.spot.an + Math.PI; } }, 2, () => { if (es[0].guard < last) { n++; last = es[0].guard; } return es[0].guard <= 0; }); o.guard = g; o.shots = n;
    T.reset(); es = T.group([[6], [7, 1.5]]); T.run(1, es.pin); es[1].hit(es[1].hull, P);
    // a kill in the city can bring a patrol running; the check is about these two
    T.run(1, () => { es.pin(); G.api.removeEnts(G.ents.filter(e => e.kind === 'troop' && !es.includes(e))); }); o.tally = T.chip();
    return o;
  });
  p.ok(worn.stag > .5, `dashing through a man staggers him (${worn.stag})`);
  p.ok(worn.guard > 0 && worn.shots === 3, `the third sidearm bolt breaks the plate (${worn.shots})`);
  p.ok(/Last one: \d+ m/.test(worn.tally), `the last man standing is marked (${worn.tally})`);

  // ---- the chip in play: several lines at once, and the HUD around it
  const boxes = await p.go(async () => {
    const { P } = VB; T.build({ blade: 6, hush: 6 }); B.tap('Digit4'); T.run(.5); P.focus = 100;
    const es = T.group([[2], [6, 1]]); T.run(.5, es.pin); for (let i = 0; i < 5; i++) T.cut(es); B.tap('KeyF'); T.run(.4, es.pin);
    const r = el => { const b = el.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.right), Math.round(b.bottom)]; };
    const chip = document.querySelector('.sigchip'), a = chip.getBoundingClientRect(), over = [];
    for (const el of document.querySelectorAll('#hud .plate, #hud .radar, #touch .tb, .toasts .toast')) {
      const b = el.getBoundingClientRect(); if (b.width && getComputedStyle(el).visibility !== 'hidden' && !el.classList.contains('toast') && a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top) over.push(el.className + ' ' + r(el)); }
    return { chip: r(chip), text: chip.textContent, hidden: chip.getAttribute('aria-hidden'), over, size: [innerWidth, innerHeight] };
  });
  p.ok(boxes.hidden === 'true' && !boxes.over.length, `chip is aria-hidden and clear of the HUD (${boxes.over})`);
  await p.shot('signatures-' + (PHONE ? 'phone' : 'desktop'));
  if (PHONE) {
    await p.setViewportSize({ width: 390, height: 844 }); await p.evaluate(() => T.run(.3));
    const tall = await p.go(() => { const a = document.querySelector('.sigchip').getBoundingClientRect(), over = [];
      for (const el of document.querySelectorAll('#hud .plate, #hud .radar, #touch .tb')) { const b = el.getBoundingClientRect(); if (b.width && getComputedStyle(el).visibility !== 'hidden' && a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top) over.push(el.className); }
      return { over, right: Math.round(a.right), top: Math.round(a.top) }; });
    p.ok(!tall.over.length && tall.right <= 390, `chip is clear of the HUD upright (${tall.over})`);
    await p.shot('signatures-phone-tall');
  } else {
    // the character screen says what is on, and a named piece says what it does
    await p.evaluate(() => { T.R.give('rebate_grip'); B.tap('KeyI'); T.run(.2); });
    await p.waitForTimeout(400);
    const text = await p.evaluate(() => document.body.innerText);
    p.ok(/Cadence\. Land cuts/.test(text) && /Afterring\. Cast a power/.test(text), 'the character screen explains the active techniques');
    await p.shot('signatures-character');
  }
}, PHONE ? { w: 844, h: 390, touch: true, tap: true } : { w: 1280, h: 720 });
