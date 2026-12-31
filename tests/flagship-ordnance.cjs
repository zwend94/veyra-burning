// Staged target positions leave the helm, target lock and all firing to player controls.
const assert = require('node:assert/strict');
const touch = process.argv.includes('phone');
require('./lib.cjs').run(async p => {
  const panel = p.locator('.fleet-panel');
  const use = async node => touch ? node.tap() : node.click();
  const key = async k => { await p.keyboard.press(k); await p.sim(.15, 1 / 30); };
  const beside = async (x, z) => p.evaluate(([x, z]) => {
    const G = VB.G, fleet = G.armada, flag = fleet.flag;
    let target = fleet.battle.vessels.find(v => v.name === 'Range cutter');
    if (!target) {
      target = fleet.battle.add({ hull: 'horizon', model: 'horizon', name: 'Range cutter', faction: 'pirate', angry: true, paint: 'raider', pos: flag.at.clone() });
      target.hold = true;
    }
    target.at.copy(flag.at);
    target.at.x += x; target.at.z += z;
  }, [x, z]);
  const sample = () => p.evaluate(async () => {
    const G = VB.G, fleet = G.armada, t = fleet.battle.vessels.find(v => v.name === 'Range cutter');
    const { bolts } = await import('/js/fx.js');
    return {
      marked: fleet.mark?.name, locked: fleet.report().locked, reason: fleet.report().secondary,
      hull: t?.stations?.list().reduce((hp, e) => hp + e.hull, 0), shield: t?.faces.reduce((n, hp) => n + hp, 0),
      ordnance: bolts.filter(s => s.on && s.own?.vessel === fleet.flag).map(s => ({ type: s.ordnance, core: s.core })),
      stores: (await import('/js/capital-command.js')).capitalSupply(G).now,
    };
  });
  await p.evaluate(async () => {
    const G = VB.G; G.story = 99; G.flags.orbit = G.flags.flown = 1;
    G.flags.capitalFleet = { owned: { horizon: { owned: true } }, active: 'horizon' };
    G.flags.capitalCommand = { next: 18, hulls: { horizon: { wing: [{id:17,k:'interceptor'}] } } };
    VB.missions.start();
    await VB.spawnAt('owned-capital-berth', 'space');
    const h = G.places.find(pl => pl.id === 'owned-capital-berth').spots.briefCapitalHelm;
    G.api.placeAtPoint(h.x, h.y, h.z + 1);
  });
  await p.sim(.8, 1 / 30);
  if (touch) await use(p.locator('.tb[data-act=act]')); else await key('KeyE');
  await p.sim(.35, 1 / 30);
  assert.ok(await panel.isVisible());
  await beside(60, -1200);
  await p.sim(4, 1 / 30);
  if (touch) await use(panel.getByRole('button', { name: 'Target' })); else await key('KeyR');
  await p.sim(1, 1 / 30);
  const initial = await sample();
  assert.equal(initial.marked, 'Range cutter');
  assert.ok(initial.locked >= 1);
  await p.evaluate(() => VB.draw());
  await p.sim(.2);
  assert.ok(await p.locator('.helm-reticle').isVisible());
  const shoot = async button => {
    if (touch) await use(panel.getByRole('button', { name: button === 'left' ? /^Primary/ : /^Fire secondary:/ }));
    else await p.mouse.click(620, 365, { button });
    await p.sim(.12, 1 / 30);
  };
  await shoot('left');
  assert.ok((await sample()).ordnance.some(s => s.core && !s.type), 'left click or its touch button fires an emerald volley');
  await p.sim(2.4, 1 / 30);
  const afterPrimary = await sample();
  assert.ok(afterPrimary.shield < initial.shield);
  await shoot('right');
  const missile = await sample();
  assert.ok(missile.ordnance.some(s => s.type === 'missile'));
  assert.equal(initial.stores - missile.stores, 2);
  await p.sim(2.6, 1 / 30);
  if (touch) await use(panel.getByRole('button', { name: /Cycle secondary:/ })); else await key('KeyQ');
  await p.sim(.9, 1 / 30);
  await shoot('right');
  const ion = await sample();
  assert.equal(missile.stores - ion.stores, 3);
  assert.ok(ion.ordnance.some(s => s.type === 'ion') || ion.shield < missile.shield);
  await p.sim(1.3, 1 / 30);
  if (touch) await use(panel.getByRole('button', { name: /Cycle secondary:/ })); else await key('KeyQ');
  await beside(920, -860);
  await p.sim(1.2, 1 / 30);
  const approach = await sample();
  assert.equal(approach.reason, '');
  assert.equal(await p.evaluate(() => VB.G.armada.report().wings.all), 1);
  if (touch) assert.ok(await panel.locator('button').evaluateAll(nodes => nodes.filter(b => !b.hidden).every(b => {
    const r = b.getBoundingClientRect(), panel = b.closest('.fleet-panel').getBoundingClientRect();
    return r.height >= 40 && r.bottom <= Math.min(innerHeight,panel.bottom) + 1 && r.top >= Math.max(0,panel.top) - 1;
  })), 'the full routine firing panel including the fighter row is reachable with 40px targets in landscape');
  await p.shot(touch ? 'flagship-ordnance-phone' : 'flagship-ordnance-desktop');
  await shoot('right');
  const torpedo = await sample();
  assert.ok(torpedo.ordnance.some(s => s.type === 'torpedo'), JSON.stringify(torpedo));
  assert.equal(ion.stores - torpedo.stores, 5);
  await p.sim(3.8, 1 / 30);
  const impact = await sample();
  assert.ok(impact.shield < approach.shield || impact.hull < approach.hull);
  assert.equal(p.errs.length, 0);
  console.log('PASS ordinary targeting and firing controls, lock, every manual weapon, resource consumption and actual impact');
}, touch ? { w: 844, h: 390, touch: true, tap: true } : { w: 1280, h: 800, freePointer: true }).catch(error => {
  console.error(error); process.exitCode = 1;
});
