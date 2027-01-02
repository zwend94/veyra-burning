// The Squadron page of the hangar at a real shipyard: an escort commissioned, a module and a fighter fitted, damage repaired,
// and the same ships in the sky afterwards. Arguments: desktop | phone.
const touch = process.argv[2] === 'phone', tag = 'fleet-yard-' + (touch ? 'phone' : 'desktop');
require('./lib.cjs').run(async p => {
  const tapOn = async key => { const b = p.locator(`.sheet [data-k="${key}"]`); await b.scrollIntoViewIfNeeded(); if (touch) await b.tap(); else await b.click(); await p.waitForTimeout(80); };
  await p.evaluate(async () => {
    const G = VB.G; G.story = 99; G.credits = 5e6; G.flags.orbit = G.flags.flown = 1; G.flags.capitalFleet = { owned: { horizon: { owned: true } }, active: 'horizon' };
    G.flags.capitalCommand = { hulls: { horizon: { dmg: { core: .6, 'engine-1': 0 } } } }; VB.missions.start(); await VB.spawnAt('cinder', 'space');
  });
  await p.sim(1, 1 / 30); await p.evaluate(() => VB.G.api.hangar('squadron')); await p.waitForTimeout(200);
  const kit = () => p.evaluate(() => ({ cr: VB.G.credits, c: VB.G.flags.capitalCommand, sky: VB.G.armada.battle.vessels.filter(v => v.faction === 'player').length }));
  p.ok(await p.locator('.sheet h3', { hasText: 'Squadron' }).count() === 1, 'the page opens'); await p.shot(tag + '-open');
  const a = await kit(); await tapOn('fix-horizon'); let b = await kit(); p.ok(!b.c?.hulls?.horizon?.dmg && b.cr < a.cr, 'repaired for ' + (a.cr - b.cr));
  await tapOn('fit-hangar'); await tapOn('buy-bomber'); await tapOn('escort-aegis'); await tapOn('escort-sentinel'); b = await kit();
  p.ok(b.c.hulls.horizon.mods.includes('hangar') && b.c.hulls.horizon.wing.length === 1 && b.c.escorts.length === 2, 'module, bomber and two escorts bought'); await p.shot(tag + '-bought');
  p.ok(await p.locator('.sheet [data-k="buy-escort-ark"], .sheet [data-k="escort-ark"]').count() === 0, 'a cruiser is not offered a battlecruiser escort');
  await tapOn('close'); await p.sim(3, 1 / 30); b = await kit(); p.ok(b.sky === 3, 'flagship and both escorts are outside, ' + b.sky);
  await p.evaluate(() => VB.G.api.hangar('squadron')); await p.waitForTimeout(200); await tapOn('open-' + b.c.escorts[1].id); await tapOn('post-' + b.c.escorts[1].id); await tapOn('close'); await p.sim(1, 1 / 30);
  b = await kit(); p.ok(b.sky === 2 && b.c.escorts.length === 2, 'one sent to moorings, still owned');
}, touch ? { w: 844, h: 390, touch: true, tap: true } : { w: 1100, h: 620 }).then(() => process.exit());
