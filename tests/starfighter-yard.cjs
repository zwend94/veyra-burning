const assert = require('node:assert/strict');
const { open } = require('./lib.cjs');

(async () => {
  const [browser, p] = await open({ w: 1100, h: 680, freePointer: true, init: [() => {
    if (localStorage.getItem('veyra-burning-2-slot1')) return;
    localStorage.setItem('veyra-burning-set', JSON.stringify({ quality: 0 }));
    localStorage.setItem('veyra-burning-2-slot1', JSON.stringify({
      v: 2, story: 99, credits: 1250000, last: 'cinder', lastZone: 'space',
      ship: 'kestrel', owned: ['kestrel'], flags: { orbit: 1, flown: 1 },
    }));
  }] });
  const select = key => p.locator('.sheet [data-k="' + key + '"]');
  const choice = async key => {
    const b = select(key);
    await b.scrollIntoViewIfNeeded();
    await b.click({ timeout: 90000 });
  };
  try {
    await p.getByRole('button', { name: 'Continue', exact: true }).click({ timeout: 90000 });
    await p.settleScene();
    await p.evaluate(() => VB.G.api.hangar('yard'));
    const ids = await p.evaluate(async () => Object.keys((await import('/js/starfighter-catalog.js')).STARFIGHTERS));
    for (const id of ids) await choice('buy-' + id);
    assert.ok(await p.getByText('Tier IV · Prototype · Starfighter').first().isVisible());
    await p.locator('.sheet').getByRole('button', { name: 'Fleet', exact: true }).click();
    await choice('fly-northglass');
    await choice('close');
    const parked = await p.evaluate(() => {
      const G = VB.G, v = G.vehicles.find(e => e.owned);
      G.api.placeAtPoint(v.pos.x + 4, v.pos.y, v.pos.z);
      return { id: v.type, quality: v.inner.userData.quality, craft: G.owned, speed: v.D.max };
    });
    assert.equal(parked.id, 'northglass');
    assert.equal(parked.quality, 0);
    assert.equal(parked.speed, 144);
    assert.ok(ids.every(k => parked.craft.includes(k)));
    await p.sim(.4);
    await p.keyboard.press('KeyE');
    await p.sim(7, 1 / 30);
    assert.equal(await p.evaluate(() => VB.G.mode), 'fly');
    await p.shot('starfighter-northglass-launch');
    assert.equal(p.errs.length, 0);
    console.log('PASS eight hulls purchased from the ordinary shipyard and a selected Tier IV fighter launched on Low');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
