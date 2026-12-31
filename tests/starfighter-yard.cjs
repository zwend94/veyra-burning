const assert = require('node:assert/strict');
const { open } = require('./lib.cjs');
const phone = process.argv.includes('phone');

(async () => {
  const [browser, p] = await open({ w: phone ? 844 : 1100, h: phone ? 390 : 680, touch: phone, tap: phone, freePointer: true, init: [() => {
    if (localStorage.getItem('veyra-burning-2-slot1')) return;
    localStorage.setItem('veyra-burning-set', JSON.stringify({ quality: 0 }));
    localStorage.setItem('veyra-burning-2-slot1', JSON.stringify({
      v: 2, story: 99, credits: 1250000, last: 'cinder', lastZone: 'space',
      ship: 'kestrel', owned: ['kestrel'], flags: { orbit: 1, flown: 1 },
    }));
  }] });
  const use = b => phone ? b.tap({timeout:90000}) : b.click({timeout:90000});
  const select = key => p.locator('.sheet [data-k="' + key + '"]');
  const choice = async key => {
    const b = select(key);
    await b.scrollIntoViewIfNeeded();
    if(phone){await b.evaluate(el=>el.scrollIntoView({block:'center',inline:'nearest'}));await p.waitForTimeout(180);}
    await use(b);
    await p.waitForTimeout(120);
  };
  try {
    await use(p.getByRole('button', { name: 'Continue', exact: true }));
    await p.settleScene();
    await p.evaluate(() => VB.G.api.hangar('yard'));
    await p.waitForTimeout(400);
    const ids = await p.evaluate(async () => Object.keys((await import('/js/starfighter-catalog.js')).STARFIGHTERS));
    for (const id of ids) await choice('buy-' + id);
    assert.ok(await p.getByText('Tier IV · Prototype · Starfighter').first().isVisible());
    await use(p.locator('.sheet').getByRole('button', { name: 'Fleet', exact: true }));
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
    if(phone) await use(p.locator('#touch [data-act="act"]')); else await p.keyboard.press('KeyE');
    await p.sim(7, 1 / 30);
    assert.equal(await p.evaluate(() => VB.G.mode), 'fly');
    await p.shot('starfighter-northglass-launch-' + (phone?'phone':'desktop'));
    assert.equal(p.errs.length, 0);
    console.log('PASS eight hulls purchased from the ordinary shipyard and a selected Tier IV fighter launched on Low');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
