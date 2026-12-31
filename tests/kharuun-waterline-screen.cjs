// Staged post-enrollment flight position; the Fleet control and order changes are actual user inputs.
const assert = require('node:assert/strict');
const { open } = require('./lib.cjs');
const phone = process.argv.includes('phone');
(async () => {
  const [browser, p] = await open({ w: phone ? 844 : 1280, h: phone ? 390 : 800, touch: phone, tap: phone, freePointer: true,
    init: [() => {
      localStorage.setItem('veyra-burning-set', JSON.stringify({ quality: 0 }));
      localStorage.setItem('veyra-burning-2-slot1', JSON.stringify({
        v: 2, story: 99, last: 'dry-measure', lastZone: 'kharuun-orbit', ship: 'kestrel', owned: ['kestrel'],
        flags: { orbit: 1, flown: 1, kharuun: { step: 5, choice: 'cut' } },
      }));
    }] });
  const use = b => phone ? b.tap() : b.click();
  const measure = async label => {
    const result = await p.evaluate(() => {
      VB.draw(); const i = VB.renderer.info;
      const g = VB.G;
      return { draws: i.render.calls, triangles: i.render.triangles, geometries: i.memory.geometries,
        textures: i.memory.textures, heapMiB: performance.memory.usedJSHeapSize / 1048576,
        vessels: g.armada.battle.vessels.length };
    });
    console.log(label, JSON.stringify(result));
    const limits = phone ? { draws:210, triangles:1460000, geometries:550, textures:85, heapMiB:260 } :
      { draws:225, triangles:1460000, geometries:540, textures:100, heapMiB:245 };
    for (const [key, limit] of Object.entries(limits)) assert.ok(result[key] <= limit, label + ' ' + key + ': ' + result[key]);
    assert.ok(result.vessels <= 7, 'Low hull cap');
  };
  const roster = () => p.evaluate(() => VB.G.armada.battle.vessels.filter(v => v.screen).map(v => ({ name:v.name, faction:v.faction, hold:!!v.hold, alive:v.alive })));
  const order = async name => {
    if (phone) await p.locator('#touch [data-act="fleet"]').tap(); else await p.keyboard.press('Digit9');
    await p.sim(.25);
    const dialog = p.getByRole('dialog', { name:'Hold the Waterline' });
    const choice = dialog.getByRole('button', { name });
    for (let i=0; i<8 && !await choice.isVisible(); i++) {
      const next = dialog.getByRole('button', { name:'Next', exact:true });
      if (await next.isVisible()) await use(next);
      await p.waitForTimeout(150);
    }
    await use(choice); await p.sim(.35);
  };
  try {
    await use(p.getByRole('button', { name:'Continue', exact:true }));
    await p.settleScene();
    await p.evaluate(() => VB.enter(VB.G.vehicles.find(v => v.owned)));
    await p.sim(9);
    assert.equal(await p.evaluate(() => VB.G.mode), 'fly');
    await p.evaluate(async () => {
      const { startMilitaryOperation } = await import('/js/military-operations.js');
      const { waterline, DISPATCH } = await import('/js/kharuun-operation.js');
      const g = VB.G, op = startMilitaryOperation(DISPATCH);
      op.pathway = 'pilot'; g.flags.militaryOperations = { [DISPATCH]: op };
      const point = waterline.marker('kharuun-orbit').pos;
      g.veh.pos.copy(point).add(VB.P.pos.clone().set(0, 110, 1000));
      g.veh.vel.set(0,0,0); g.veh.thr = 0; VB.P.pos.copy(g.veh.pos);
    });
    await p.sim(1.2);
    await p.waitForFunction(() => VB.G.armada.battle.vessels.filter(v=>v.screen).length === 2);
    assert.deepEqual((await roster()).map(v=>v.name).sort(), ['Inspection cutter Quota','Relief cutter Open Well']);
    assert.equal(await p.evaluate(() => VB.G.flags.capitalFleet?.active ?? null), null);
    await measure('active screen');
    await order(/Hold fire/);
    assert.equal(await p.evaluate(() => VB.G.flags.militaryOperations['kharuun:waterline'].orders.orbit), 'hold');
    assert.ok((await roster()).find(v=>v.faction==='player').hold);
    await order(/Engage nearby opposition/);
    assert.equal(await p.evaluate(() => VB.G.flags.militaryOperations['kharuun:waterline'].orders.orbit), 'engage');
    assert.equal((await roster()).find(v=>v.faction==='player').hold,false);
    const credits=await p.evaluate(()=>VB.G.credits);
    // Leave the staged local encounter boundary without claiming a natural travel route.
    await p.evaluate(() => { VB.G.veh.pos.x += 6500; VB.P.pos.copy(VB.G.veh.pos); VB.G.veh.vel.set(0,0,0); });
    await p.sim(1.2);
    assert.equal((await roster()).length,0);
    assert.equal(await p.evaluate(()=>VB.G.credits),credits);
    assert.equal(await p.evaluate(()=>VB.G.flags.capitalFleet?.active ?? null),null);
    await measure('departed screen');
    assert.equal(p.errs.length,0);
    console.log('PASS staged independent flight screen, actual Fleet hold/resume, hull budget and disposal without ownership/reward');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});
