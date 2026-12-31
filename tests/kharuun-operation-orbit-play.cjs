// Existing owned-berth checkpoint. Enter the operation normally, then verify
// the orbital objective resolves through the existing game input pilot.
const assert = require('node:assert/strict');
const path = require('node:path');
const { open } = require('./lib.cjs');
const phone = process.argv.includes('phone');

(async () => {
  const [browser, page] = await open({ w: phone ? 844 : 1280, h: phone ? 390 : 800, touch: phone, tap: phone, freePointer: true, init: [() => {
    if (localStorage.getItem('veyra-burning-2-slot1')) return;
    localStorage.setItem('veyra-burning-set', JSON.stringify({ quality: 0 }));
    localStorage.setItem('veyra-burning-2-slot1', JSON.stringify({
      v: 2, story: 99, step: 0, last: 'owned-capital-berth', lastZone: 'kharuun-orbit',
      ship: 'kestrel', owned: ['kestrel'], flags: {
        orbit: 1, flown: 1, kharuun: { step: 5, choice: 'cut' },
        capitalFleet: { owned: { sentinel: { owned: true } }, active: 'sentinel', zone: 'kharuun-orbit' },
      },
    }));
  }] });
  const use = l => phone ? l.tap() : l.click();
  try {
    await use(page.getByRole('button', { name: 'Continue', exact: true }));
    await page.addScriptTag({ path: path.join(__dirname, 'bot.js') });
    if (phone) await page.addScriptTag({ path: path.join(__dirname, 'touchbot.js') });
    await page.addScriptTag({ path: path.join(__dirname, 'pilot.js') });
    await page.settleScene();
    const getState = () => page.evaluate(() => ({
      zone: VB.G.zone, mode: VB.G.mode,
      dispatch: VB.G.flags.militaryOperations?.['kharuun:waterline'],
    }));
    const walk = (point, prompt) => page.evaluate(async ({ point, prompt }) => {
      const { P } = VB, target = new P.pos.constructor(...point);
      const goal = () => Math.hypot(P.pos.x - target.x, P.pos.z - target.z) < 2.6 &&
        (!prompt || B.prompt().includes(prompt));
      const result = await (await PILOT).walk(() => target, goal, 65);
      B.key('KeyW', false);
      return { result, pos: P.pos.toArray(), prompt: B.prompt() };
    }, { point, prompt }).then(row => assert.ok(row.result, JSON.stringify({ point, prompt, ...row })));
    const act = async () => {
      if (phone) await page.locator('.tb[data-act=act]').tap();
      else await page.keyboard.press('KeyE');
      await page.sim(.25);
      await page.waitForTimeout(350);
    };
    const initial = await getState();
    assert.equal(initial.zone, 'kharuun-orbit');
    assert.equal(initial.mode, 'foot');
    assert.equal(initial.dispatch, undefined);
    const berth = await page.evaluate(() => {
      const p = VB.G.places.find(place => place.id === 'owned-capital-berth');
      const axial = [15, -5, -30, -48, -62].map(z => [p.cap.pos.x, p.y, p.cap.pos.z + z]);
      const dispatch = VB.G.handles.find(h => h.label === 'Read the Waterline dispatch');
      return { axial, dispatch: dispatch.pos.toArray(), helm: p.spots.briefCapitalHelm.toArray() };
    });
    for (const point of berth.axial) await walk(point);
    await walk(berth.dispatch, 'Read the Waterline dispatch');
    await act();
    assert.equal((await getState()).dispatch?.objectives.picket, 'dominion');
    await act();
    const orders = page.getByRole('dialog', { name: 'Hold the Waterline' });
    await orders.waitFor();
    const priority = orders.getByRole('button', { name: /Prioritize the picket leader/ });
    for (let i = 0; i < 6 && !await priority.isVisible(); i++) {
      const next = orders.getByRole('button', { name: 'Next', exact: true });
      if (await next.isVisible()) await use(next);
    }
    await use(priority);
    assert.equal((await getState()).dispatch?.orders.orbit, 'priority');
    await walk(berth.helm, 'Take the helm');
    await act();
    assert.ok(await page.locator('.helm-panel').isVisible());
    if (phone) { await use(page.locator('.helm-panel').getByRole('button', {name:'Hold position'})); await page.sim(.25); }
    else await act();
    assert.equal(await page.locator('.helm-panel').isVisible(), false);
    for (const point of berth.axial.reverse()) await walk(point);
    const pad = await page.evaluate(() => VB.G.vehicles.find(v => v.owned).pos.toArray());
    await walk(pad, 'Board');
    await act();
    await page.sim(8);
    assert.equal((await getState()).mode, 'fly');
    assert.equal((await getState()).dispatch?.objectives.picket, 'dominion');
    if(phone) await page.locator('.tb[data-act=map]').tap();
    else await page.keyboard.press('KeyM');
    await page.sim(.25);
    const row = page.locator('.places li').filter({hasText:'Waterline picket'});
    await row.waitFor({state:'visible',timeout:10000});
    await use(row.getByRole('button',{name:'Set waypoint',exact:true}));
    await page.sim(.25);
    assert.equal(await page.evaluate(()=>VB.G.waypoint?.label),'Waterline picket');
    const result = await page.evaluate(async () => {
      const {G,P}=VB, pilot=await PILOT;
      const point=G.waypoint.pos.clone(), op=()=>G.flags.militaryOperations['kharuun:waterline'];
      let elapsed=0;
      while (G.mode==='fly' && P.alive && elapsed<160 && op().objectives.picket!=='kindling' && !op().ended) {
        const enemy=G.ents.find(e=>e.alive && e.waterlineLeader);
        const local=enemy || G.ents.find(e=>e.alive && e.kind==='ship' && e.faction==='dominion' && e.pos.distanceTo(point)<2300 && e.mission);
        if(local) await pilot.dogfight(local);
        else { B.flyTo(point,.65); await pilot.tick(.1); }
        elapsed+=.1;
      }
      pilot.free();pilot.fire(false);
      return {elapsed,alive:P.alive,zone:G.zone,mode:G.mode,position:P.pos.toArray(),picket:op().objectives.picket,ended:op().ended};
    });
    assert.ok(result.alive && result.picket==='kindling', JSON.stringify(result));
    console.log('PASS actual orbital objective through existing ordinary game input',JSON.stringify(result));
    if (process.argv.includes('surface')) {
      const descent = await page.evaluate(async () => {
        const {G,P}=VB, {surfaceFor}=await import('/js/universe.js'), planet=surfaceFor('kharuun'), craft=G.veh;
        const pilot=await PILOT;
        let elapsed=0;
        while (G.zone==='kharuun-orbit' && P.alive && elapsed<120) {
          if (!G.crossing && G.mode==='fly') B.flyTo(planet.center,.78);
          await pilot.tick(.1); elapsed+=.1;
        }
        pilot.free();
        return {zone:G.zone,mode:G.mode,alive:P.alive,same:G.veh===craft,elapsed};
      });
      assert.ok(descent.zone==='kharuun' && descent.mode==='fly' && descent.alive && descent.same,JSON.stringify(descent));
      await page.settleScene();
      console.log('PASS actual atmospheric transition after objective',JSON.stringify(descent));
      if(phone) await page.locator('.tb[data-act=map]').tap();
      else await page.keyboard.press('KeyM');
      await page.sim(.25);
      const corridor = page.locator('.places li').filter({hasText:'Waterline air corridor'});
      await corridor.waitFor({state:'attached',timeout:30000});
      const mark=corridor.getByRole('button',{name:'Set waypoint',exact:true});
      await mark.scrollIntoViewIfNeeded({timeout:30000});
      await use(mark);
      await page.sim(.25);
      assert.equal(await page.evaluate(()=>VB.G.waypoint?.label),'Waterline air corridor');
      const air = await page.evaluate(async () => {
        const {G,P}=VB, pilot=await PILOT, point=G.waypoint.pos.clone(), op=()=>G.flags.militaryOperations['kharuun:waterline'];
        let elapsed=0;
        while (G.mode==='fly' && P.alive && elapsed<160 && op().objectives['air-lane']!=='kindling' && !op().ended) {
          const enemy=G.ents.find(e=>e.alive && e.waterlineLeader);
          if (enemy) await pilot.dogfight(enemy);
          else { B.flyTo(point,.45); await pilot.tick(.1); }
          elapsed+=.1;
        }
        pilot.free();pilot.fire(false);
        return {elapsed,zone:G.zone,mode:G.mode,alive:P.alive,position:P.pos.toArray(),picket:op().objectives.picket,air:op().objectives['air-lane']};
      });
      assert.ok(air.alive && air.picket==='kindling' && air.air==='kindling', JSON.stringify(air));
      console.log('PASS actual air objective in same operation',JSON.stringify(air));
    }
    assert.equal(page.errs.length, 0);
    if (phone) assert.ok(await page.evaluate(() => B.used.stick > 0), 'touch walking used');
    console.log('PASS '+(phone?'touch profile':'desktop')+' browser: Continue, dispatch, helm, walk to hangar and launch with the same operation');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
