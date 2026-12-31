// A staged Cinder yard inventory leaves every assignment and transfer to the ordinary Squadron sheet.
const assert = require('node:assert/strict');
const touch = process.argv.includes('phone');
require('./lib.cjs').run(async p => {
  const press = async key => {
    const b = p.locator('.sheet [data-k="' + key + '"]');
    await b.scrollIntoViewIfNeeded();
    await (touch ? b.tap() : b.click());
    await p.sim(.2);
  };
  const state = () => p.evaluate(() => ({
    credits: VB.G.credits, links: VB.G.flags.capitalCommand?.links ?? [],
    own: Object.keys(VB.G.flags.capitalFleet.owned),
    sky: VB.G.armada.own.map(v => [v.ref, v.commander ?? null]),
  }));
  const assign = async (ship, commander) => {
    if (await p.locator('.sheet [data-k="open-' + ship + '"]').count()) await press('open-' + ship);
    const button = p.locator('.sheet [data-k="assign-' + ship + '"]');
    const select = button.locator('..').getByRole('combobox', { name: 'Commanding ship' });
    await select.selectOption({ label: commander });
    await press('assign-' + ship);
  };
  await p.evaluate(async () => {
    const G = VB.G;
    G.story = 99; G.credits = 5000000;
    G.flags.orbit = G.flags.flown = 1;
    G.flags.capitalFleet = { owned: Object.fromEntries(
      ['ark', 'horizon', 'resolute', 'sentinel', 'bastion', 'wayfarer'].map(id => [id, { owned: true }])
    ), active: 'horizon' };
    VB.missions.start();
    await VB.spawnAt('cinder', 'space');
  });
  await p.sim(1);
  await p.evaluate(() => VB.G.api.hangar('squadron'));
  const before = await state();
  await assign('resolute', 'Horizon');
  await assign('sentinel', 'Resolute');
  await assign('bastion', 'Horizon');
  await press('open-wayfarer');
  const wayfarer = p.locator('.sheet [data-k="assign-wayfarer"]').locator('..').getByRole('combobox');
  assert.equal(await wayfarer.locator('option', { hasText: 'Resolute' }).count(), 0, 'a full escort cradle is unavailable');
  await assign('sentinel', 'Horizon');
  await press('unassign-sentinel');
  assert.equal((await state()).links.some(link => link.ship === 'sentinel'), false);
  await assign('sentinel', 'Resolute');
  await p.shot(touch ? 'fleet-commissioning-phone' : 'fleet-commissioning-desktop');
  await press('close');
  await p.sim(3);
  const flown = await state();
  assert.deepEqual(flown.own, before.own);
  assert.equal(flown.credits, before.credits);
  assert.deepEqual(flown.sky, [['horizon',null],['resolute','horizon'],['sentinel','resolute'],['bastion','horizon']]);
  const saved = await p.evaluate(() => JSON.parse(localStorage.getItem('veyra-burning-2-slot1')));
  assert.deepEqual(saved.flags.capitalCommand.links, flown.links);
  assert.equal(saved.credits, before.credits);
  assert.equal(p.errs.length, 0);
  console.log('PASS existing ownership commissioned, reassigned and launched through the Squadron sheet, with no charge');
}, touch ? { w: 844, h: 390, touch: true, tap: true } : { w: 1280, h: 800, freePointer: true }).catch(error => {
  console.error(error); process.exitCode = 1;
});
