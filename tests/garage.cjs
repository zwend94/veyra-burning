// The garage: a hijacked car is kept, survives a reload, comes when called, is resprayed and sold; bays limit how many.
require('./lib.cjs').run(async p => {
  await p.evaluate(async () => {
    const { G, P } = VB; window.C = await import('/js/garage.js'); window.H = { run: s => { for (let i = 0; i < s * 30; i++) VB.step(1 / 30); }, press: k => { const b = document.querySelector(`.sheeted [data-k="${k}"]`); if (!b || b.disabled) return false; b.click(); return true; },
      key: code => { for (const c of ['keydown', 'keyup']) { dispatchEvent(new KeyboardEvent(c, { code })); H.run(1 / 30); } } };
    window.Pl = await import('/js/player.js'); G.story = 99; VB.missions.start(); G.credits = 5000; VB.spawnAt('halden');
    // a car as hijack() leaves it, set down beside the pad
    H.stolen = (m, c) => { const s = P.pos, v = Pl.makeVehicle('skycar', 'city', s.clone().set(s.x + 6, s.y, s.z), 0, false, { model: m, color: c }); v.taken = true; return v; };
  });
  const open = async () => { await p.evaluate(() => VB.G.api.hangar('garage')); await p.waitForTimeout(400); };   // a sheet ignores clicks for its first 180 ms
  await p.evaluate(() => { H.stolen(4, 0xc4562a); H.run(.2); }); await open(); await p.shot('garage');
  const kept = await p.evaluate(() => { const ok = H.press('keep'), g = C.garage(); return { ok, cars: g.cars, cr: VB.G.credits, out: !!C.outside(g.cars[0]), again: !!C.waiting() }; });
  p.ok(kept.ok && kept.cars.length === 1 && kept.cars[0].m === 4 && kept.cr === 4850 && kept.out && !kept.again, `new plates keep the car ${JSON.stringify(kept)}`);
  const paint = await p.evaluate(() => { const ok = H.press(`r0-${0x2b6e73}`) || [...document.querySelectorAll('.sheeted [data-k^="r0-"]')].some(b => b.getAttribute('aria-pressed') !== 'true' && (b.click(), true)); const c = C.garage().cars[0]; return { ok, c: c.c, one: VB.G.vehicles.filter(v => v.kept === c).length, body: C.outside(c).car.color }; });
  p.ok(paint.ok && paint.c !== 0xc4562a && paint.one === 1 && paint.body === paint.c, `respray changes the one car ${JSON.stringify(paint)}`);
  const full = await p.evaluate(() => { H.press('close'); H.stolen(0, 0xe8dcc0); H.run(.1); C.keepCar(C.waiting()); H.stolen(1, 0xe8dcc0); H.run(.1); const no = C.keepCar(C.waiting()), bay = C.addBay(), yes = C.keepCar(C.waiting()); return { no, bay, yes, n: C.garage().cars.length, bays: C.garage().bays }; });
  p.ok(!full.no && full.bay && full.yes && full.n === 3 && full.bays === 3, `bays limit the garage and more can be rented ${JSON.stringify(full)}`);
  await open(); const sold = await p.evaluate(() => { const was = VB.G.credits, ok = H.press('sell-2'); H.press('close'); return { ok, paid: VB.G.credits - was, n: C.garage().cars.length }; }); p.ok(sold.ok && sold.paid === 140 && sold.n === 2, `selling pays and frees the bay ${JSON.stringify(sold)}`);
  const heat = await p.evaluate(() => { H.stolen(2, 1); VB.G.heat = 2; const no = C.keepCar(C.waiting()); VB.G.api.clearHeat(); return no; }); p.ok(!heat, 'no plates while wanted');

  await p.evaluate(() => VB.G.api.save()); await p.reload(); await p.waitForFunction(() => window.VB && !document.getElementById('boot'), null, { polling: 100, timeout: 90000 }); await p.click('text=Continue'); await p.waitForTimeout(400);
  const back = await p.evaluate(async c => {
    window.C = await import('/js/garage.js'); const { G, P } = VB, run = s => { for (let i = 0; i < s * 30; i++) VB.step(1 / 30); }, key = code => { for (const c of ['keydown', 'keyup']) { dispatchEvent(new KeyboardEvent(c, { code })); run(1 / 30); } };
    run(.5); const o = { n: C.garage().cars.length, c: C.garage().cars[0].c === c }; C.garage().fav = 0; const s = G.vehicles.find(v => v.owned); P.body.p.set(P.body.p.x, P.body.p.y, P.body.p.z); o.ship = s.pos.distanceTo(P.pos) < 45; o.called = C.callCar(); run(6); const v = C.outside(C.garage().cars[0]); o.near = v?.pos.distanceTo(P.pos); o.parked = v?.parked;
    if (v) { VB.enter(v); run(.3); o.mode = G.mode; o.heat = G.heat; } return o;
  }, paint.c);
  p.ok(back.n === 2 && back.c, 'the garage is there after a reload'); p.ok(back.called && back.near < 40 && back.parked && back.mode === 'fly' && !back.heat, `a kept car comes when called and can be driven ${JSON.stringify(back)}`);
  const bad = await p.evaluate(() => { VB.G.flags.garage = { cars: [{ m: 9, c: 1 }, null, { m: 1, c: 'x' }, { m: 1, c: 5 }], bays: 900, fav: 7 }; return C.garage(); }); p.ok(bad.cars.length === 1 && bad.bays === 6 && bad.fav === 0, `nonsense in a save is dropped ${JSON.stringify(bad)}`);
}).catch(e => { console.log(e); process.exit(1); });
