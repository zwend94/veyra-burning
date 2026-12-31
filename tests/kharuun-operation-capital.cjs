// Matched software-rendered resource views at the Waterline contact.
// Flight placement and the operation state are fixtures, not a piloting test.
const assert = require('node:assert/strict');
const path = require('node:path');
const { open, rendererName } = require('./lib.cjs');
const phone = process.argv[2] === 'phone';

(async () => {
  const [browser, p] = await open({ w: phone ? 844 : 1280, h: phone ? 390 : 800,
    touch: phone, tap: phone, freePointer: true, init: [() => {
      localStorage.setItem('veyra-burning-set', JSON.stringify({ quality: 0 }));
      localStorage.setItem('veyra-burning-2-slot1', JSON.stringify({
        v: 2, story: 99, last: 'owned-capital-berth', lastZone: 'kharuun-orbit',
        ship: 'kestrel', owned: ['kestrel'], flags: {
          kharuun: { step: 5, choice: 'cut' },
          capitalFleet: { owned: { sentinel: { owned: true } }, active: 'sentinel', zone: 'kharuun-orbit' },
        },
      }));
    }],
  });
  const use = loc => phone ? loc.tap() : loc.click();
  const tag = phone ? 'phone' : 'desktop';
  try {
    await use(p.getByRole('button', { name: 'Continue', exact: true }));
    await p.settleScene();
    await p.evaluate(() => VB.enter(VB.G.vehicles.find(v => v.owned)));
    await p.sim(9);
    assert.equal(await p.evaluate(() => VB.G.mode), 'fly');
    const settle = () => p.evaluate(async () => {
      const { frigatePosition } = await import('/js/waterline-frigate.js');
      const { G, P } = VB;
      G.veh.pos.copy(frigatePosition).add(P.pos.clone().set(0, 60, 950));
      G.veh.q.identity();
      G.veh.thr = 0;
      G.veh.vel.set(0, 0, 0);
      P.pos.copy(G.veh.pos);
      for (let i = 0; i < 45; i++) VB.step(1 / 60);
    });
    const sample = async name => {
      const measured = await p.evaluate(async () => {
        const { frigatePosition } = await import('/js/waterline-frigate.js');
        VB.cam.position.copy(frigatePosition).add(VB.P.pos.clone().set(280, 150, 680));
        VB.cam.lookAt(frigatePosition);
        VB.cam.updateMatrixWorld(true);
        VB.draw();
        const i = VB.renderer.info;
        return { draws: i.render.calls, triangles: i.render.triangles, geometries: i.memory.geometries,
          textures: i.memory.textures, heapMiB: performance.memory.usedJSHeapSize / 1048576 };
      });
      await p.screenshot({ path: path.join(__dirname, 'shots', 'waterline-capital-' + tag + '-' + name + '.png') });
      return measured;
    };
    await settle();
    const baseline = await sample('baseline');
    await p.evaluate(async () => {
      const { DISPATCH } = await import('/js/kharuun-operation.js');
      const { startMilitaryOperation } = await import('/js/military-operations.js');
      const battle = startMilitaryOperation(DISPATCH);
      battle.objectives.picket = 'kindling'; // isolate the capital contact
      VB.G.flags.militaryOperations = { [DISPATCH]: battle };
    });
    await settle();
    assert.equal(await p.evaluate(() => VB.G.ents.filter(e => e.capId === 'blockade-carrier' && e.alive).length), 7);
    const contact = await sample('contact');
    const limits = phone ? { draws: 210, triangles: 1460000, geometries: 550, textures: 85, heapMiB: 260 }
      : { draws: 225, triangles: 1460000, geometries: 540, textures: 100, heapMiB: 245 };
    console.log(JSON.stringify({ profile: tag, renderer: await rendererName(p), baseline, contact, limits }));
    for (const [key, limit] of Object.entries(limits)) assert.ok(contact[key] <= limit, key + ': ' + contact[key] + ' > ' + limit);
    assert.equal(p.errs.length, 0);
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
