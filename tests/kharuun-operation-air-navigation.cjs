// Staged, post-picket Ashwater checkpoint. The map, boarding and flight use
// the existing UI/controller. This tests navigation, not victory in a battle.
const assert = require('node:assert/strict');
const path = require('node:path');
const { open } = require('./lib.cjs');
const phone = process.argv.includes('phone');
(async () => {
  const [browser, p] = await open({ w: phone ? 844 : 1280, h: phone ? 390 : 800,
    touch: phone, tap: phone, freePointer: true, init: [() => {
      localStorage.setItem('veyra-burning-set', JSON.stringify({ quality: 0 }));
      localStorage.setItem('veyra-burning-2-slot1', JSON.stringify({
        v: 2, story: 99, step: 0, last: 'ashwater', lastZone: 'kharuun',
        ship: 'kestrel', owned: ['kestrel'], flags: {
          orbit: 1, flown: 1, kharuun: { step: 5, choice: 'cut' },
          militaryOperations: { 'kharuun:waterline': {
            turn: 2, morale: { kindling: 100, dominion: 90 },
            strength: { kindling: { capital: 30, escort: 50, fighter: 300, infantry: 1000, armor: 100 },
              dominion: { capital: 29, escort: 47, fighter: 297, infantry: 1000, armor: 100 } },
            objectives: { tender: 'kindling', 'blockade-carrier': 'dominion', picket: 'kindling',
              'air-lane': 'dominion', mast: 'dominion', approach: null },
          } },
        },
      }));
    }] });
  const use = l => phone ? l.tap() : l.click();
  const control = async (key, button) => {
    if (phone) await p.locator('.tb[data-act="' + button + '"]').tap();
    else await p.keyboard.press(key);
    await p.sim(.2);
  };
  try {
    await use(p.getByRole('button', { name: 'Continue', exact: true }));
    try { await p.waitForFunction(() => VB.G.zone === 'kharuun' && VB.G.mode === 'foot', null, { timeout: 90000, polling: 200 }); } catch(error) { console.log('Continue state', await p.evaluate(() => ({ zone: VB.G.zone, mode: VB.G.mode, frozen: VB.G.frozen, ui: VB.ui.isOpen(), crossing: VB.G.crossing, title: document.body.innerText.slice(0,500), errors: VB.G.errors }))); throw error; }
    await p.settleScene();
    await p.addScriptTag({ path: path.join(__dirname, 'bot.js') });
    if (phone) await p.addScriptTag({ path: path.join(__dirname, 'touchbot.js') });
    await p.addScriptTag({ path: path.join(__dirname, 'pilot.js') });
    await control('KeyM', 'map');
    const row = p.locator('.places li').filter({ hasText: 'Waterline air corridor' });
    try { await row.waitFor({ state: 'attached', timeout: 30000 }); } catch (error) { console.log('map state', await p.evaluate(() => ({ zone: VB.G.zone, mode: VB.G.mode, ui: VB.ui.isOpen(), frozen: VB.G.frozen, op: VB.G.flags.militaryOperations, map: document.querySelector('.map')?.innerText?.slice(0, 400) }))); throw error; }
    assert.equal(await row.count(), 1, 'air corridor has one visible chart row');
    const waypoint = row.getByRole('button', { name: 'Set waypoint', exact: true });
    assert.equal(await waypoint.count(), 1);
    await waypoint.scrollIntoViewIfNeeded({timeout:30000});
    assert.equal(await row.getByRole('button', { name: /taxi|skip drive/i }).count(), 0);
    await use(waypoint);
    assert.equal(await p.evaluate(() => VB.G.waypoint?.label), 'Waterline air corridor');
    await p.sim(.25);
    assert.equal(await p.evaluate(() => VB.ui.isOpen()), false, 'selecting waypoint returns to gameplay');
    const boarded = await p.evaluate(async () => {
      const { G, P } = VB;
      const ship = G.vehicles.find(v => v.owned);
      if (!ship) return { reason: 'no parked ship', pos: P.pos.toArray() };
      const target = ship.pos.clone();
      const stop = () => B.prompt().includes('Board');
      const ok = await (await PILOT).walk(() => target, stop, 100);
      B.key('KeyW', false);
      return { ok, prompt: B.prompt(), pos: P.pos.toArray(), target: target.toArray() };
    });
    assert.ok(boarded.ok, JSON.stringify(boarded));
    await control('KeyE', 'act');
    await p.sim(8);
    const initial = await p.evaluate(() => ({
      zone: VB.G.zone, mode: VB.G.mode, pos: VB.G.veh?.pos.toArray(),
      target: VB.G.waypoint?.pos.toArray()
    }));
    assert.equal(initial.zone, 'kharuun'); assert.equal(initial.mode, 'fly');
    assert.ok(initial.target, 'waypoint retained after launch');
    const arrival = await p.evaluate(async () => {
      const { G, P } = VB, target = G.waypoint.pos.clone();
      let t = 0;
      while (G.mode === 'fly' && P.alive && t < 100 &&
          G.veh.pos.distanceTo(target) > 150) {
        B.flyTo(target, .65);
        B.sim(.1); t += .1;
        if (Math.round(t * 10) % 10 === 0) await new Promise(resolve => setTimeout(resolve, 0));
      }
      for (const key of ['KeyW', 'KeyS', 'KeyA', 'KeyD']) B.key(key, false);
      return { zone: G.zone, mode: G.mode, alive: P.alive, pos: G.veh?.pos.toArray(),
        distance: G.veh?.pos.distanceTo(target), t };
    });
    assert.equal(arrival.zone, 'kharuun');
    assert.equal(arrival.mode, 'fly'); assert.equal(arrival.alive, true);
    assert.ok(arrival.t > 0 && arrival.distance <= 150 && arrival.pos[1] > 130, JSON.stringify({ initial, arrival }));
    assert.equal(p.errs.length, 0);
    console.log('PASS staged atmospheric route: map waypoint, ordinary boarding and flight approach', JSON.stringify({ initial, arrival }));
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
