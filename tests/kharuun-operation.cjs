// Focused browser route from an existing owned-berth save. The pilot drives
// the walk with ordinary movement inputs and interacts through the HUD.
const assert = require('node:assert/strict');
const path = require('node:path');
const { open } = require('./lib.cjs');
const phone = process.argv.includes('phone');

(async () => {
  const [browser, page] = await open({ w: phone ? 844 : 1280, h: phone ? 390 : 800, touch: phone, tap: phone, freePointer: true, init: [() => {
    if (localStorage.getItem('veyra-burning-2-slot1')) return;
    localStorage.setItem('veyra-burning-set', JSON.stringify({ quality: 0 }));
    localStorage.setItem('veyra-burning-2-slot1', JSON.stringify({
      v: 2, story: 99, step: 0, last: 'owned-capital-berth', lastZone: 'kharuun-orbit',
      ship: 'kestrel', owned: ['kestrel'], flags: {
        orbit: 1, flown: 1, kharuun: { step: 5, choice: 'cut' },
        capitalFleet: { owned: { sentinel: { owned: true } }, active: 'sentinel', zone: 'kharuun-orbit' },
      },
    }));
  }] });
  const use = l => phone ? l.tap() : l.click();
  try {
    await use(page.getByRole('button', { name: 'Continue', exact: true }));
    await page.addScriptTag({ path: path.join(__dirname, 'bot.js') });
    if (phone) await page.addScriptTag({ path: path.join(__dirname, 'touchbot.js') });
    await page.addScriptTag({ path: path.join(__dirname, 'pilot.js') });
    await page.settleScene();
    const getState = () => page.evaluate(() => ({
      zone: VB.G.zone, mode: VB.G.mode,
      dispatch: VB.G.flags.militaryOperations?.['kharuun:waterline'],
    }));
    const walk = (point, prompt) => page.evaluate(async ({ point, prompt }) => {
      const { P } = VB, target = new P.pos.constructor(...point);
      const goal = () => Math.hypot(P.pos.x - target.x, P.pos.z - target.z) < 2.6 &&
        (!prompt || B.prompt().includes(prompt));
      const result = await (await PILOT).walk(() => target, goal, 65);
      B.key('KeyW', false);
      return { result, pos: P.pos.toArray(), prompt: B.prompt() };
    }, { point, prompt }).then(row => assert.ok(row.result, JSON.stringify({ point, prompt, ...row })));
    const act = async () => {
      if (phone) await page.locator('.tb[data-act=act]').tap();
      else await page.keyboard.press('KeyE');
      await page.sim(.25);
      await page.waitForTimeout(350);
    };
    const initial = await getState();
    assert.equal(initial.zone, 'kharuun-orbit');
    assert.equal(initial.mode, 'foot');
    assert.equal(initial.dispatch, undefined);
    const berth = await page.evaluate(() => {
      const p = VB.G.places.find(place => place.id === 'owned-capital-berth');
      const axial = [15, -5, -30, -48, -62].map(z => [p.cap.pos.x, p.y, p.cap.pos.z + z]);
      const dispatch = VB.G.handles.find(h => h.label === 'Read the Waterline dispatch');
      return { axial, dispatch: dispatch.pos.toArray(), helm: p.spots.briefCapitalHelm.toArray() };
    });
    for (const point of berth.axial) await walk(point);
    await walk(berth.dispatch, 'Read the Waterline dispatch');
    await act();
    assert.equal((await getState()).dispatch?.objectives.picket, 'dominion');
    await act();
    const orders = page.getByRole('dialog', { name: 'Hold the Waterline' });
    await orders.waitFor();
    const priority = orders.getByRole('button', { name: /Prioritize the picket leader/ });
    for (let i = 0; i < 6 && !await priority.isVisible(); i++) {
      const next = orders.getByRole('button', { name: 'Next', exact: true });
      if (await next.isVisible()) await use(next);
    }
    await use(priority);
    assert.equal((await getState()).dispatch?.orders.orbit, 'priority');
    await walk(berth.helm, 'Take the helm');
    await act();
    assert.ok(await page.locator('.helm-panel').isVisible());
    if (phone) { await use(page.locator('.helm-panel').getByRole('button', {name:'Hold position'})); await page.sim(.25); }
    else await act();
    assert.equal(await page.locator('.helm-panel').isVisible(), false);
    for (const point of berth.axial.reverse()) await walk(point);
    const pad = await page.evaluate(() => VB.G.vehicles.find(v => v.owned).pos.toArray());
    await walk(pad, 'Board');
    await act();
    await page.sim(8);
    assert.equal((await getState()).mode, 'fly');
    assert.equal((await getState()).dispatch?.objectives.picket, 'dominion');
    assert.equal(page.errs.length, 0);
    if (phone) assert.ok(await page.evaluate(() => B.used.stick > 0), 'touch walking used');
    console.log('PASS '+(phone?'touch profile':'desktop')+' browser: Continue, dispatch, helm, walk to hangar and launch with the same operation');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
