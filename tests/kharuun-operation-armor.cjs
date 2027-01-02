// Focused late-leg fixture with the orbital picket already cleared. Scene
// setup positions the player near the Mast and resolves the defenders using
// the native damage path. The Titan route and capture use normal controls.
const assert = require('node:assert/strict');
const path = require('node:path');
const { open } = require('./lib.cjs');
const phone = process.argv.includes('phone');

(async () => {
  const [browser, p] = await open({ w: phone ? 844 : 1280, h: phone ? 390 : 800, touch: phone, tap: phone, freePointer: true, init: [() => {
    localStorage.setItem('veyra-burning-set', JSON.stringify({ quality: 0 }));
    localStorage.setItem('veyra-burning-2-slot1', JSON.stringify({
      v: 2, story: 99, step: 0, last: 'ashwater', lastZone: 'kharuun', ship: 'kestrel', owned: ['kestrel'],
      flags: { kharuun: { step: 5, choice: 'cut' }, militaryOperations: { 'kharuun:waterline': {
        turn: 2, morale: { kindling: 100, dominion: 90 }, strength: {
          kindling: { capital: 30, escort: 50, fighter: 300, infantry: 1000, armor: 100 },
          dominion: { capital: 29, escort: 47, fighter: 297, infantry: 1000, armor: 100 },
        }, objectives: { tender: 'kindling', 'blockade-carrier': 'dominion', picket: 'kindling', mast: 'dominion', approach: null },
      } } },
    }));
  }] });
  const act = async () => { if (phone) await p.locator('.tb[data-act=act]').tap(); else await p.keyboard.press('KeyE'); await p.sim(.24); };
  try {
    const start = p.getByRole('button', { name: 'Continue', exact: true });
    if (phone) await start.tap(); else await start.click();
    await p.waitForFunction(() => VB.G.zone === 'kharuun' && VB.G.mode === 'foot', null,
      { polling: 200, timeout: 90000 });
    await p.addScriptTag({ path: path.join(__dirname, 'bot.js') });
    await p.settleScene();
    assert.equal(await p.evaluate(() => VB.G.zone), 'kharuun');
    const position = () => p.evaluate(() => VB.G.vehicles.find(v => v.type === 'titan')?.pos.toArray());
    await p.evaluate(async () => {
      const { waterline } = await import('/js/kharuun-operation.js');
      const { placePlayer } = await import('/js/player.js');
      const { height } = await import('/js/khland.js');
      const { x, z } = waterline.marker('kharuun').pos;
      placePlayer(x + 55, height(x + 55, z + 40), z + 40, 0);
      B.sim(.12);
      const guards = VB.G.ents.filter(e => e.mission && e.faction === 'dominion' && e.kind === 'troop');
      if (guards.length !== 4) throw new Error('Expected four native defenders, got ' + guards.length);
      for (const actor of guards) actor.hit(300, VB.P);
      B.sim(.18);
    });
    const bay = await position();
    assert.ok(bay, 'existing Titan staged on supported terrain');
    assert.equal(await p.evaluate(() => VB.G.handles.some(h => h.label === 'Secure Condenser Mast approach')), false);
    await p.evaluate(async bay => {
      const { placePlayer } = await import('/js/player.js');
      const { height } = await import('/js/khland.js');
      const [x,,z] = bay;
      placePlayer(x + 4, height(x + 4, z), z, Math.PI / 2);
      B.sim(.18);
    }, bay);
    assert.match(await p.evaluate(() => B.prompt()), /Board the convoy Titan/);
    await act();
    assert.equal(await p.evaluate(() => VB.G.mode), 'drive');
    const driven = await p.evaluate(async phone => {
      const { waterline } = await import('/js/kharuun-operation.js');
      const target = waterline.marker('kharuun').pos;
      const v = VB.G.veh, forward = v.pos.clone();
      let dist = Infinity;
      const stick = phone ? document.getElementById('tl-stick') : null, box = phone ? stick.getBoundingClientRect() : null;
      const origin = phone ? [box.left + box.width * .4, box.bottom - 95] : null;
      const touch = (type,x,y) => {
        const event = new Event(type,{bubbles:true,cancelable:true});
        event.changedTouches=[{identifier:9,clientX:x,clientY:y}];
        stick.dispatchEvent(event);
      };
      if (phone) touch('touchstart',...origin);
      for (let i = 0; i < 500; i++) {
        forward.set(0, 0, -1).applyQuaternion(v.q);
        const x = target.x - v.pos.x, z = target.z - v.pos.z;
        dist = Math.hypot(x, z);
        if (dist < 7) break;
        const error = Math.atan2(x * -forward.z + z * forward.x, x * forward.x + z * forward.z);
        if (phone) {
          const sx = error > .14 ? 1 : error < -.14 ? -1 : 0;
          const sy = Math.abs(error) < .8 ? -1 : 0;
          const norm = Math.max(1,Math.hypot(sx,sy));
          touch('touchmove',origin[0]+sx*46/norm,origin[1]+sy*46/norm);
        } else { B.key('KeyD', error > .14); B.key('KeyA', error < -.14); B.key('KeyW', Math.abs(error) < .8); }
        B.sim(.04);
        if (i % 12 === 0) await new Promise(resolve => setTimeout(resolve, 0));
      }
      if (phone) touch('touchend',...origin);
      else for (const key of ['KeyA', 'KeyD', 'KeyW']) B.key(key, false);
      B.sim(.25);
      return { dist, pos: v.pos.toArray(), bay: target.toArray() };
    }, phone);
    assert.ok(driven.dist < 7, JSON.stringify(driven));
    assert.match(await p.evaluate(() => B.prompt()), /Get out/);
    await act();
    assert.equal(await p.evaluate(() => VB.G.mode), 'foot');
    const capture = await p.evaluate(() => VB.G.handles.find(h => h.label === 'Secure Condenser Mast approach')?.pos.toArray());
    assert.ok(capture, 'parked relief Titan opens the capture prompt');
    await p.evaluate(async point => {
      const { placePlayer } = await import('/js/player.js');
      placePlayer(...point, 0);
      B.sim(.18);
    }, capture);
    await act();
    const battle = await p.evaluate(() => VB.G.flags.militaryOperations['kharuun:waterline']);
    assert.equal(battle.objectives.mast, 'kindling');
    assert.equal(battle.objectives.approach, 'kindling');
    assert.equal(await p.evaluate(() => VB.G.vehicles.some(v => v.type === 'titan')), false, 'borrowed Titan released after capture');
    assert.equal(p.errs.length, 0);
    console.log('PASS '+(phone?'touch profile':'desktop')+' browser: native armored loaner, driving, dismounting, capture and cleanup');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
