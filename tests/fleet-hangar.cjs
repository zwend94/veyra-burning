// Fleet yard staging supplies owned craft; ordinary Squadron controls do all commissioning and transfers.
const assert = require('node:assert/strict');
const touch = process.argv.includes('phone');
const { open } = require('./lib.cjs');

(async () => {
  const [browser, p] = await open({
    ...(touch ? { w: 844, h: 390, touch: true, tap: true } : { w: 1280, h: 800, freePointer: true }),
    init: [() => {
      if (localStorage.getItem('veyra-burning-2-slot1')) return;
      localStorage.setItem('veyra-burning-2-slot1', JSON.stringify({
        v: 2, story: 99, credits: 5000000, last: 'owned-capital-berth', lastZone: 'space',
        ship: 'kestrel', owned: ['kestrel', 'stiletto', 'mule', 'heron', 'vanguard', 'phantom', 'spectre', 'sovereign', 'rill', 'saltfin', 'atlas', 'leviathan'],
        flags: { orbit: 1, flown: 1, capitalFleet: { owned: Object.fromEntries(
          ['ark', 'horizon', 'resolute', 'sentinel'].map(ref => [ref, { owned: true }])
        ), active: 'ark' } },
      }));
    }],
  });
  try {
    const resume = p.getByRole('button', { name: 'Continue', exact: true });
    await (touch ? resume.tap({ timeout: 90000 }) : resume.click({ timeout: 90000 }));
    await p.settleScene();
    const button = key => p.locator('.sheet [data-k="' + key + '"]');
    const press = async key => {
      const b = button(key);
      await b.scrollIntoViewIfNeeded();
      await (touch ? b.tap() : b.click());
      await p.sim(.12);
    };
    const ui = async (key, btn) => {
      if (touch) await p.tap('[data-act="' + btn + '"]');
      else await p.keyboard.press(key);
      await p.sim(.3, 1 / 30);
    };
    const record = () => p.evaluate(() => {
      const G = VB.G, c = G.flags.capitalCommand, hulls = c?.hulls || {};
      return { credits: G.credits, owned: G.owned, ship: G.ship, mode: G.mode,
        decks: Object.fromEntries(Object.entries(hulls).map(([ref, kit]) => [ref, kit.wing || []])) };
    });
    await p.evaluate(() => VB.G.api.hangar('squadron'));
    await p.waitForTimeout(400);
    await p.sim(.7);
    await p.evaluate(() => { window.testHangarFlag = VB.G.armada.flag; });
    assert.ok(await p.evaluate(() => Boolean(window.testHangarFlag)));
    const before = await record();
    const commission = async (ref, craft) => {
      const commit = button('commission-fighter-' + ref);
      const select = commit.locator('..').getByRole('combobox', { name: 'Owned fighter' });
      await select.selectOption(craft);
      await press('commission-fighter-' + ref);
    };
    for (const craft of ['stiletto', 'mule', 'sovereign', 'phantom']) await commission('ark', craft);
    await press('open-horizon');
    for (const craft of ['heron', 'vanguard', 'spectre', 'rill', 'saltfin']) await commission('horizon', craft);
    await press('open-resolute');
    await commission('resolute', 'kestrel');
    await commission('resolute', 'leviathan');
    await press('open-sentinel');
    await commission('sentinel', 'atlas');
    await press('open-resolute');
    const commissioned = await record();
    assert.equal(commissioned.decks.sentinel[0].k, 'freighter');
    assert.equal(commissioned.decks.resolute.find(f => f.craft === 'leviathan').k, 'freighter');
    assert.equal(await p.evaluate(() => VB.G.armada.flag === window.testHangarFlag), true, 'fighter assignments reuse the live hull and hangar projection');
    const slot = commissioned.decks.resolute[0].id;
    const transfer = button('transfer-fighter-' + slot).locator('..').getByRole('combobox', { name: 'Destination hangar' });
    assert.equal(await transfer.locator('option', { hasText: 'Horizon' }).count(), 0);
    await transfer.selectOption({ label: 'Ark' });
    await press('transfer-fighter-' + slot);
    await press('open-ark');
    await p.shot(touch ? 'fleet-hangar-phone' : 'fleet-hangar-desktop');
    const pilot = commissioned.decks.ark.find(row => row.craft === 'stiletto').id;
    await press('pilot-' + pilot);
    await press('close');
    assert.equal((await record()).ship, 'stiletto');
    // Position at the flight deck controls and then at the moving docking approach.
    // Boarding, departure, docking and ownership changes use the game controls.
    await p.evaluate(() => {
      const v = VB.G.vehicles.find(e => e.owned);
      VB.G.api.placeAtPoint(v.pos.x + 4, v.pos.y, v.pos.z);
    });
    await p.sim(.5);
    await ui('KeyE', 'act');
    await p.sim(6, 1 / 30);
    const flying = await record();
    assert.equal(flying.mode, 'fly');
    assert.equal(flying.decks.ark.find(r => r.id === pilot).pilot, true);
    await p.evaluate(async () => {
      const { deck } = await import('/js/capital-frame.js'), v = VB.G.vehicles.find(e => e.owned), m = deck.berth.pl.mouth;
      v.hull = v.hullMax * .83;
      v.pos.copy(deck.toWorld(m.clone().setZ(m.z + 150)));
      v.vel.set(0, 0, 0); v.thr = 0;
    });
    await p.sim(.3, 1 / 30);
    await ui('KeyE', 'act');
    await p.sim(9, 1 / 30);
    const recovered = await record();
    assert.equal(recovered.mode, 'foot');
    assert.equal(recovered.decks.ark.find(r => r.id === pilot).pilot, undefined);
    assert.equal(recovered.decks.ark.find(r => r.id === pilot).hp, .83);
    assert.equal(recovered.decks.ark.find(r => r.craft === 'kestrel').id, slot);
    assert.equal(recovered.credits, before.credits);
    assert.deepEqual(recovered.owned, before.owned);
    const saved = await p.evaluate(() => JSON.parse(localStorage.getItem('veyra-burning-2-slot1')));
    assert.deepEqual(saved.flags.capitalCommand.hulls.ark.wing, recovered.decks.ark);
    await p.reload();
    await p.waitForFunction(() => window.VB && !document.getElementById('boot'), null, {polling:150,timeout:90000});
    const again = p.getByRole('button', {name:'Continue',exact:true});
    await (touch ? again.tap() : again.click());
    await p.waitForFunction(() => VB.G.zone === 'space' && VB.G.mode === 'foot', null, {polling:150,timeout:90000});
    await p.settleScene();
    const restored = await record();
    assert.deepEqual(restored.decks, recovered.decks);
    assert.deepEqual([...restored.owned].sort(), [...recovered.owned].sort());
    assert.equal(restored.credits, recovered.credits);
    assert.equal(restored.ship, 'stiletto');
    assert.equal(restored.decks.ark.find(r=>r.id===pilot).hp, .83);
    assert.equal(p.errs.length, 0);
    console.log('PASS ordinary owned-berth Continue, eight fighter assignments, live hull reuse, transfer, sortie, recovery, damage and real Continue');
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error); process.exitCode = 1;
});
