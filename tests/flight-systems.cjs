// The power strip in the running game: keys and taps set the same state, the allocation changes how the
// craft flies, the screen facing changes what a shot costs, and a flare breaks a missile lock.
const assert = require('node:assert/strict'), lib = require('./lib.cjs');
(async () => {
  const touch = process.argv[2] === 'phone';
  const [b, p] = await lib.open(touch ? { w: 844, h: 390, touch, tap: touch } : {});
  await p.startHalden();
  await p.evaluate(() => { VB.G.safe = false; const v = VB.G.vehicles.find(v => v.owned); VB.enter(v); v.pos.y += 900; });
  await p.sim(.5);
  const strip = () => p.evaluate(() => { const e = document.getElementById('flightsys'); return e && !e.hidden ? e.innerText : null; });
  assert.ok(await strip(), 'strip shows while flying');
  const press = async (key, id) => { if (touch) await p.tap(`#flightsys [data-sys=${id}]`); else await p.keyboard.press(key); await p.sim(.1); };
  const top = async () => { await p.evaluate(() => { const v = VB.G.veh; v.thr = 1; v.hand = 1; }); await p.sim(5); return p.evaluate(() => VB.G.veh.vel.length()); };
  const even = await top();
  await press('Digit1', 'eng'); await press('Digit1', 'eng');
  const fast = await top();
  assert.ok(fast > even * 1.1, `engine power raises top speed (${even} to ${fast})`);
  if (!touch) { await p.keyboard.press('Digit4'); await p.sim(.1); assert.equal((await p.evaluate(() => VB.G.flags.flightPower)).eng, 2); }
  const cost = () => p.evaluate(() => { const v = VB.G.veh, V = v.pos.constructor, ahead = new V(0, 0, -1).applyQuaternion(v.q); v.shield = v.shieldMax; VB.P.hit(10, null, ahead.negate()); return v.shieldMax - v.shield; });
  const plain = await cost(); await press('KeyT', 'face'); const fore = await cost();
  assert.ok(fore < plain * .7, `forward screen takes less from ahead (${plain} to ${fore})`);
  // a homing shot coming at the craft: warned, then decoyed
  await p.evaluate(async () => { const fx = await import('./js/fx.js'), v = VB.G.veh, V = v.pos.constructor; const own = VB.G.api.spawnShips('lancet', 'dominion', 1, v.pos.clone().add(new V(0, 0, 3000)), { passive: true })[0]; fx.bolt(v.pos.clone().add(new V(0, 0, 500)), new V(0, 0, -1), 20, { own, fac: 'dominion', col: 0xffffff, life: 20, home: VB.P, turn: 2, dmg: 1 }); });
  await p.sim(.2);
  assert.match(await strip(), /Missile \d+ m/);
  await p.shot('flight-systems-warning-' + (touch ? 'phone' : 'desktop'));
  await press('KeyG', 'flare');
  assert.doesNotMatch(await strip(), /Missile/);
  assert.equal(await p.evaluate(() => VB.G.veh.flares), 3);
  console.log('ok    power, screen facing, missile warning and flares');
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
