// Ordinary map and dialogue input from the existing post-Dry Line Ashwater checkpoint.
const assert = require('node:assert/strict');
const path = require('node:path');
const { open } = require('./lib.cjs');
const phone = process.argv.includes('phone');
(async () => {
  const [browser, page] = await open({ w: phone ? 844 : 1280, h: phone ? 390 : 800, touch: phone, tap: phone, freePointer: true, init: [() => {
    if (localStorage.getItem('veyra-burning-2-slot1')) return;
    localStorage.setItem('veyra-burning-set', JSON.stringify({ quality: 0 }));
    localStorage.setItem('veyra-burning-2-slot1', JSON.stringify({
      v: 2, story: 99, step: 0, last: 'ashwater', lastZone: 'kharuun',
      ship: 'kestrel', owned: ['kestrel'], flags: { orbit: 1, flown: 1, kharuun: { step: 5, choice: 'cut' } },
    }));
  }] });
  const use = button => phone ? button.tap() : button.click();
  const input = async (key, touch) => {
    if (phone) await use(page.locator('#touch [data-act="' + touch + '"]')); else await page.keyboard.press(key);
    await page.sim(.22);
    await page.waitForTimeout(230);
  };
  const pick = async (name, speaker = /Warden Hadda Roun/) => {
    const dialog = page.getByRole('dialog', { name: speaker });
    const choice = dialog.getByRole('button', { name });
    for (let i = 0; i < 6 && !await choice.isVisible(); i++) {
      const next = dialog.getByRole('button', { name: 'Next', exact: true });
      if (await next.isVisible()) await use(next);
      await page.waitForTimeout(210);
    }
    await use(choice);
    await page.waitForTimeout(220);
  };
  const operation = () => page.evaluate(() => VB.G.flags.militaryOperations?.['kharuun:waterline'] ?? null);
  try {
    await use(page.getByRole('button', { name: 'Continue', exact: true }));
    await page.waitForFunction(() => VB.G.zone === 'kharuun' && VB.G.mode === 'foot', null, { polling: 150 });
    for (const file of ['bot.js', ...(phone ? ['touchbot.js'] : []), 'pilot.js']) await page.addScriptTag({ path: path.join(__dirname, file) });
    await page.settleScene();
    await input('KeyM', 'map');
    assert.ok(await page.locator('.map').isVisible());
    assert.match(await page.locator('.map').textContent(), /Warden Hadda Roun/);
    const close = page.locator('.map button').filter({ hasText: /^(Close|Back)$/ }).first();
    if (await close.isVisible()) await use(close); else await page.keyboard.press('Escape');
    await page.waitForTimeout(240);
    const walk = await page.evaluate(async () => {
      const contact = VB.G.handles.find(h => h.label === 'Talk to Warden Hadda Roun');
      const bot = await PILOT;
      return bot.walk(() => contact.pos, () => /Talk to Warden Hadda Roun/.test(B.prompt()), 40);
    });
    assert.equal(walk, true);
    for (const answer of [/Decline the dispatch/, /Ask me again later/, /Accept as an independent pilot/]) {
      await input('KeyE', 'act');
      await pick(/Ask about the water convoy/);
      assert.equal(await page.getByRole('button', { name: /Accept as flagship commander/ }).count(), 0);
      await pick(answer);
      if (!/Accept/.test(answer.source)) assert.equal(await operation(), null);
    }
    const joined = await operation();
    assert.equal(joined.pathway, 'pilot');
    assert.equal(joined.objectives.picket, 'dominion');
    assert.equal(await page.evaluate(() => VB.G.flags.capitalFleet?.active ?? null), null);
    await page.sim(.3);
    assert.match(await page.locator('#hud').textContent(), /Hold the Waterline/);
    await input('KeyM', 'map');
    assert.match(await page.locator('.map').textContent(), /Hold the Waterline/);
    assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('veyra-burning-2-slot1')).flags.militaryOperations['kharuun:waterline'].pathway), 'pilot');
    const closeMap = page.locator('.map button').filter({ hasText: /^(Close|Back)$/ }).first();
    await use(closeMap); await page.waitForTimeout(240);
    const credits = await page.evaluate(() => VB.G.credits);
    await input('KeyE', 'act'); await pick(/Discuss Hold the Waterline/); await pick(/Withdraw the relief crews/);
    await pick(/Order the withdrawal/, /Hold the Waterline/);
    await page.sim(.25);
    const withdrawn = await operation();
    assert.equal(withdrawn.ended, true);
    assert.equal(withdrawn.winner, 'dominion');
    assert.equal(await page.evaluate(() => VB.G.credits), credits);
    assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('veyra-burning-2-slot1')).flags.militaryOperations['kharuun:waterline'].winner), 'dominion');
    await page.reload(); await page.waitForFunction(() => window.VB && !document.getElementById('boot'), null, { polling: 150, timeout: 90000 });
    await use(page.getByRole('button', { name: 'Continue', exact: true }));
    await page.waitForFunction(() => VB.G.zone === 'kharuun' && VB.G.mode === 'foot', null, { polling: 150 });
    await page.settleScene();
    assert.equal((await operation()).winner, 'dominion');
    assert.equal((await operation()).ended, true);
    assert.equal(await page.evaluate(() => VB.G.credits), credits);
    assert.equal(page.errs.length, 0);
    console.log('PASS Ashwater map and Hadda dialogue: decline, postpone, accept, track and save without owning a flagship; confirmed withdrawal, no reward and real Continue');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
