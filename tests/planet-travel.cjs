// Smoke fixture for registration and lifecycle. Boards at Halden and positions the ship just inside
// atmospheric boundaries. The Kharuun playtest covers the full approach by input and campaign.
const assert = require('node:assert/strict');
const { open } = require('./lib.cjs');

(async () => {
  const [browser, page] = await open({ w: 640, h: 400, init: [() => {
    localStorage.setItem('veyra-burning-set', JSON.stringify({ quality: 0 }));
  }] });
  try {
    await page.getByRole('button', { name: 'New game', exact: true }).click();
    const result = await page.evaluate(async () => {
      const { G, enter, step } = VB;
      const { surfaceFor, destinationsFrom } = await import('/js/universe.js');
      const veyra = surfaceFor('city'), kharuun = surfaceFor('kharuun');
      const zones = [];
      const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
      const settled = async () => {
        for (let i = 0; i < 200 && G.crossing; i++) await wait(20);
        if (G.crossing) throw new Error('Atmospheric transition did not settle');
        zones.push(G.zone);
      };
      const crossBoundary = async () => {
        for (let i = 0; i < 3 && !G.crossing; i++) step(1 / 60);
        if (!G.crossing) throw new Error(`Flight did not trigger a transition from ${G.zone}`);
        await settled();
      };

      enter(G.vehicles.find(v => v.owned));
      G.api.toSpace();
      await settled();
      await wait(800);
      G.api.openMap();
      const offered = [...document.querySelectorAll('.places li b')].map(b => b.textContent);
      VB.ui.close();
      G.frozen = false;

      G.veh.pos.copy(kharuun.center);
      G.veh.pos.z += kharuun.entryRadius - 10;
      await crossBoundary();
      const nimPresent = () => G.handles.some(h => /talk.*nim/i.test(h.label));
      const loaded = G.places.some(p => p.id === 'ashwater') && nimPresent();
      G.veh.pos.y = kharuun.top + 100;
      G.veh.vel.set(0, 0, 0);
      await crossBoundary();
      const unloaded = !nimPresent();
      G.veh.pos.copy(veyra.center);
      G.veh.pos.y += veyra.entryRadius - 10;
      await crossBoundary();
      return { zones, offered, loaded, unloaded, destinations: destinationsFrom('space').map(p => p.id) };
    });
    assert.deepEqual(result.zones, ['space', 'kharuun', 'space', 'city']);
    assert.deepEqual(result.destinations, ['veyra', 'kharuun']);
    assert.ok(result.offered.includes('Veyra') && result.offered.includes('Kharuun'));
    assert.ok(result.loaded && result.unloaded);
    console.log('ok    both registered destinations appear and Kharuun loads and unloads on the round trip');
  } finally {
    await browser.close();
  }
})().catch(e => { console.error(e); process.exitCode = 1; });
