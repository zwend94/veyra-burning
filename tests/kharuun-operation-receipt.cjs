// Staged return-to-berth checkpoint: earlier objective captures are fixtures.
// Ordinary movement and interaction file the receipt, then Continue verifies persistence.
const assert = require('node:assert/strict');
const path = require('node:path');
const { open } = require('./lib.cjs');
const phone = process.argv.includes('phone');

(async () => {
  const [browser, page] = await open({ w: phone ? 844 : 1280, h: phone ? 390 : 800, touch: phone, tap: phone, freePointer: true, init: [() => {
    if (localStorage.getItem('veyra-burning-2-slot1')) return;
    localStorage.setItem('veyra-burning-set', JSON.stringify({ quality: 0 }));
    localStorage.setItem('veyra-burning-2-slot1', JSON.stringify({
      v: 2, story: 99, step: 0, credits: 1000, last: 'owned-capital-berth', lastZone: 'kharuun-orbit',
      ship: 'kestrel', owned: ['kestrel'], flags: {
        orbit: 1, flown: 1, kharuun: { step: 5, choice: 'cut' },
        militaryOperations: { 'kharuun:waterline': {
          turn: 4, morale: { kindling: 100, dominion: 90 }, strength: {
            kindling: { capital: 30, escort: 50, fighter: 300, infantry: 1000, armor: 100 },
            dominion: { capital: 29, escort: 47, fighter: 297, infantry: 996, armor: 100 },
          }, objectives: { tender: 'kindling', 'blockade-carrier': 'dominion', picket: 'kindling', 'air-lane': 'kindling', mast: 'kindling', approach: 'kindling' },
        } },
        capitalFleet: { owned: { sentinel: { owned: true } }, active: 'sentinel', zone: 'kharuun-orbit' },
      },
    }));
  }] });
  const use = locator => phone ? locator.tap() : locator.click();
  try {
    await use(page.getByRole('button', { name: 'Continue', exact: true }));
    await page.addScriptTag({ path: path.join(__dirname, 'bot.js') });
    if (phone) await page.addScriptTag({ path: path.join(__dirname, 'touchbot.js') });
    await page.addScriptTag({ path: path.join(__dirname, 'pilot.js') });
    await page.settleScene();
    const getState = () => page.evaluate(() => ({
      zone: VB.G.zone, mode: VB.G.mode, credits: VB.G.credits,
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
    assert.equal(initial.dispatch?.objectives.approach, 'kindling');
    assert.equal(initial.dispatch?.settlement, undefined);
    const berth = await page.evaluate(() => {
      const p = VB.G.places.find(place => place.id === 'owned-capital-berth');
      const axial = [15, -5, -30, -48, -62].map(z => [p.cap.pos.x, p.y, p.cap.pos.z + z]);
      const dispatch = VB.G.handles.find(h => h.label === 'File the Waterline convoy receipt');
      return { axial, dispatch: dispatch.pos.toArray(), helm: p.spots.briefCapitalHelm.toArray() };
    });
    for (const point of berth.axial) await walk(point);
    await walk(berth.dispatch, 'File the Waterline convoy receipt');
    await act();
    const receipt = page.getByRole('dialog', { name: 'Hold the Waterline' });
    await receipt.waitFor();
    const witnesses = receipt.getByRole('button', { name: /Put the ledger under local witness/ });
    for (let i = 0; i < 6 && !await witnesses.isVisible(); i++) {
      const next = receipt.getByRole('button', { name: 'Next', exact: true });
      if (await next.isVisible()) await use(next);
    }
    await use(witnesses);
    const done = await getState();
    assert.equal(done.dispatch?.settlement, 'witnesses');
    assert.equal(done.dispatch?.ended, true);
    assert.equal(done.credits, initial.credits + 720);
    await page.sim(.5);
    await act();
    assert.equal((await getState()).credits, done.credits, 'repeat interaction cannot pay twice');
    if (phone) assert.ok(await page.evaluate(() => B.used.stick > 0), 'real touch walking control used');
    await page.reload();
    await use(page.getByRole('button', { name: 'Continue', exact: true }));
    await page.settleScene();
    const restored = await getState();
    assert.equal(restored.dispatch?.settlement, 'witnesses');
    assert.equal(restored.credits, done.credits);
    assert.equal(page.errs.length, 0);
    console.log('PASS staged berth receipt '+(phone?'touch profile':'desktop')+': ordinary walk, witness choice, one reward and Continue');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
