// Smoke fixture for registration and lifecycle. Boards at Halden and positions the ship just inside
// atmospheric boundaries. The Kharuun playtest covers the full approach by input and campaign.
const assert = require('node:assert/strict');
const { open } = require('./lib.cjs');

(async () => {
  const [browser, page] = await open({ w: 640, h: 400, init: [() => {
    localStorage.setItem('veyra-burning-set', JSON.stringify({ quality: 0 }));
  }] });
  try {
    await page.startHalden();
    const result = await page.evaluate(async () => {
      const { G, enter, step } = VB;
      const { surfaceFor, orbitFor, localCampaignFor, destinationsFrom, registerOrbit } = await import('/js/universe.js');
      const veyra = surfaceFor('city'), kharuun = surfaceFor('kharuun');
      const { roots, setFloor, groundAt } = await import('/js/world.js');
      const zones = [];
      const activeRoots = [];
      const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
      const settled = async () => {
        for (let i = 0; i < 200 && G.crossing; i++) await wait(20);
        if (G.crossing) throw new Error('Atmospheric transition did not settle');
        zones.push(G.zone);
        activeRoots.push(Object.keys(roots).filter(zone => roots[zone].visible));
      };
      const crossBoundary = async () => {
        for (let i = 0; i < 3 && !G.crossing; i++) step(1 / 60);
        if (!G.crossing) throw new Error(`Flight did not trigger a transition from ${G.zone}`);
        await settled();
      };

      const travel = async (name, expectedZone) => {
        const ship = G.veh;
        G.api.openMap();
        await wait(220);
        const row = [...document.querySelectorAll('.places li')].find(li => li.querySelector('b')?.textContent === name);
        const button = [...(row?.querySelectorAll('button') ?? [])].find(b => /skip drive/i.test(b.textContent));
        if (!button) throw new Error(`Missing skip offer for ${name}: ${JSON.stringify({zone:G.zone,mode:G.mode,crossing:G.crossing,pos:VB.P.pos.toArray(),alive:VB.P.alive,skip:G.skip?.name,rows:[...document.querySelectorAll(".places li b")].map(b=>b.textContent)})}`);
        button.click();
        await wait(300);
        for (let i = 0; i < 900 && G.skip; i++) {
          step(1 / 60);
          if (i % 30 === 0) await wait(0);
        }
        if (G.skip || G.zone !== expectedZone || G.veh !== ship || ship.zone !== G.zone) throw new Error(`Skip to ${name} did not carry the same craft into ${expectedZone}`);
        zones.push(G.zone);
        activeRoots.push(Object.keys(roots).filter(zone => roots[zone].visible));
      };
      enter(G.vehicles.find(v => v.owned));
      const interrupted = G.api.toSpace();
      VB.ui.fade(false, 0);
      const result = await Promise.race([interrupted, wait(1000).then(() => 'pending')]);
      if (result !== false || G.crossing || G.zone !== 'city') throw Error('An interrupted atmospheric fade left the flight transition locked: ' + result);
      G.api.toSpace();
      await settled();
      await wait(800);
      // Position the ship outside Cinder Dock's minimum skip distance, then plot through the chart.
      G.veh.pos.set(-11000, 1000, 1000);
      VB.P.pos.copy(G.veh.pos);
      G.api.openMap();
      const offered = [...document.querySelectorAll('.places li b')].map(b => b.textContent);
      await wait(220); // the map suppresses input for the first 180 ms
      const dockRow = [...document.querySelectorAll('.places li')].find(li => li.querySelector('b')?.textContent === 'Cinder Dock');
      const dockButton = [...(dockRow?.querySelectorAll('button') ?? [])].find(b => /skip drive/i.test(b.textContent));
      dockButton?.click();
      const cinder = VB.caps.cinder;
      const expected = cinder.pos.clone().add(cinder.pos.clone().set(cinder.dock.mouth[0], cinder.dock.mouth[1] + 40, cinder.dock.mouth[2] + 950));
      const dockCourse = { plotted: G.skip?.dst.toArray(), expected: expected.toArray(),
        buttons: [...(dockRow?.querySelectorAll('button') ?? [])].map(b => b.textContent),
        distance: G.skip?.dst.distanceTo(expected), mode: G.mode };
      // Clear the plotted course so the boundary fixtures still start just inside each atmosphere.
      G.skip = null;
      VB.ui.close();
      G.frozen = false;

      await travel('Kharuun', kharuun.orbit);
      const tender = G.places.some(p => p.zone === kharuun.orbit && p.id === 'dry-measure' && p.pads.length > 0);
      const copper = G.places.find(p => p.zone === kharuun.orbit && p.id === 'copper-ledger');
      const chart = orbitFor(kharuun.orbit).chart().places;
      if (!copper?.pads.length || !chart.some(p=>p.id===copper.id&&p.arrival) || !chart.some(p=>p.id==='silent-hauler')) throw Error('Expanded Kharuun orbit is not registered');
      const sundial=G.places.find(p=>p.zone===kharuun.orbit&&p.id==='sundial-works');
      if(!sundial?.pads.length || !chart.some(p=>p.id===sundial.id&&p.arrival) ||
         !['dustward-beacon','pale-derrick'].every(id=>chart.some(p=>p.id===id&&p.arrival&&p.heading)))throw Error('Sundial route is not registered');
      step(1/60);
      if (!VB.scene.getObjectByName('celestial:veyra')?.visible) throw Error('Shared sky did not show Veyra');
      G.veh.pos.copy(kharuun.center);
      G.veh.pos.z += kharuun.entryRadius - 10;
      await crossBoundary();
      const nimPresent = () => G.handles.some(h => /talk.*nim/i.test(h.label));
      const loaded = G.places.some(p => p.id === 'ashwater') && nimPresent() && localCampaignFor(G.zone) === kharuun.campaign;
      G.veh.pos.y = kharuun.top + 100;
      G.veh.vel.set(0, 0, 0);
      await crossBoundary();
      const unloaded = !nimPresent();
      if (!VB.P.pos.equals(G.veh.pos)) throw Error('The chart still reads the surface position after reaching orbit');
      await travel('Veyra', veyra.orbit);
      step(1/60);
      if (VB.scene.getObjectByName('celestial:veyra')?.visible || !VB.scene.getObjectByName('celestial:kharuun')?.visible) throw Error('Shared sky did not swap distant planets');
      G.veh.pos.copy(veyra.center);
      G.veh.pos.y += veyra.entryRadius - 10;
      await crossBoundary();
      // Patience's friendly escorts use the persistent combat flag. Re-entry
      // within the same orbit must replace the patrol instead of adding to it.
      VB.spawnAt('patience', 'space');
      const pilotShip = G.vehicles.find(v => v.owned);
      enter(pilotShip);
      for (const altitude of [900, 8400, 900, 8400, 900]) {
        pilotShip.pos.copy(VB.caps.patience.pos);
        pilotShip.pos.y += altitude;
        pilotShip.vel.set(0, 0, 0);
        pilotShip.thr = 0;
        for (let i = 0; i < 115; i++) step(1 / 30);
        const escorts = G.ents.filter(e => e.kind === 'ship' && e.faction === 'kindling' && !e.mission && e.alive);
        if (escorts.length !== (altitude === 900 ? 4 : 0)) throw Error('Wrong Patience patrol size: ' + escorts.length);
      }
      // A disposable fixture zone exercises mounting and teardown for a second registered orbit.
      const calls = [];
      let removeFloor;
      registerOrbit({
        zone: 'test-orbit', name: 'Test orbit',
        load() { calls.push('load'); removeFloor = setFloor('test-orbit', () => 14); },
        unload() { calls.push('unload'); removeFloor(); },
      });
      VB.setZone('test-orbit');
      VB.setZone('test-orbit');
      const extraRoot = roots['test-orbit']?.parent === VB.scene && roots['test-orbit'].visible;
      const floor = groundAt(0, 20, 0);
      VB.setZone('city');
      const extraHidden = !roots['test-orbit'].visible;
      return { zones, activeRoots, calls, dockCourse, extraRoot, extraHidden, floor, offered, loaded, unloaded, tender, orbit: orbitFor('space')?.name, destinations: destinationsFrom('space').map(p => p.id) };
    });
    assert.deepEqual(result.zones, ['space', 'kharuun-orbit', 'kharuun', 'kharuun-orbit', 'space', 'city']);
    assert.deepEqual(result.activeRoots, result.zones.map(zone => [zone]));
    assert.equal(result.orbit, 'Veyra orbit');
    assert.deepEqual(result.calls, ['load', 'unload']);
    assert.ok(result.extraRoot && result.extraHidden);
    assert.equal(result.floor, 14);
    assert.ok(result.dockCourse.distance < 1e-6, `Cinder Dock skip plots the terminal approach from the chart: ${JSON.stringify(result.dockCourse)}`);
    assert.deepEqual(result.destinations, ['veyra'], 'only local planets allow positional descent');
    assert.ok(result.offered.includes('Veyra') && result.offered.includes('Kharuun'));
    assert.ok(result.loaded && result.unloaded && result.tender);
    console.log('ok    both registered destinations appear and Kharuun loads and unloads on the round trip');
  } finally {
    await browser.close();
  }
})().catch(e => { console.error(e); process.exitCode = 1; });
