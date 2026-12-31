const assert = require('node:assert/strict');
const { open } = require('./lib.cjs');

(async () => {
  const [browser, p] = await open({ search: '?playtest=fleet', w: 1100, h: 680, freePointer: true, init: [() => {
    const slot = 'veyra-burning-2-slot1';
    if (!localStorage.getItem(slot)) localStorage.setItem(slot, JSON.stringify({
      v: 2, story: 0, credits: 417, ship: 'kestrel', owned: ['kestrel'], last: 'halden', lastZone: 'city', flags: {},
    }));
  }] });
  const state = () => p.evaluate(() => ({
    credits: VB.G.credits, berth: VB.G.last, campaign: JSON.parse(localStorage.getItem('veyra-burning-2-slot1')).credits,
    test: JSON.parse(localStorage.getItem('playtest-fleet:veyra-burning-2-slot1')),
  }));
  try {
    assert.equal(await p.getByRole('button', {name: 'Continue', exact: true}).count(), 0);
    await p.getByRole('button', { name: 'Start fleet playtest' }).click({ timeout: 90000 });
    await p.settleScene();
    const before = await state();
    assert.equal(before.credits, 10000000);
    assert.equal(before.berth, 'cinder');
    assert.equal(before.test.credits, before.credits);
    assert.equal(before.campaign, 417);
    await p.evaluate(() => VB.G.api.hangar('yard'));
    for (const hull of ['sentinel', 'resolute', 'horizon', 'ark']) {
      const purchase = p.locator('.sheet [data-k="buy-capital-' + hull + '"]');
      await purchase.scrollIntoViewIfNeeded();
      await purchase.click();
    }
    const spent = await state();
    assert.ok(spent.credits < before.credits);
    assert.equal(Object.keys(spent.test.flags.capitalFleet.owned).length, 4);
    assert.equal(spent.campaign, 417);
    await p.reload();
    await p.waitForFunction(() => window.VB && !document.getElementById('boot'), null, { timeout: 90000, polling: 100 });
    await p.getByRole('button', {name: 'Continue', exact: true}).click({ timeout: 90000 });
    await p.settleScene();
    const continued = await state();
    assert.equal(continued.credits, spent.credits);
    assert.equal(continued.campaign, 417);
    assert.deepEqual(continued.test.flags.capitalFleet.owned, spent.test.flags.capitalFleet.owned);
    assert.equal(p.errs.length, 0);
    console.log('PASS dedicated fleet playtest, 10M starting balance, ordinary yard purchases, unchanged campaign bank and Continue');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
