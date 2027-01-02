// Existing owned-berth checkpoint. Enter the operation normally, then verify
// the orbital objective resolves through the existing game input pilot.
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const { open } = require('./lib.cjs');
const phone = process.argv.includes('phone');
const grand = process.argv.includes('grand');
const independent = process.argv.includes('independent');
assert.ok(!(grand&&independent),'choose one full Waterline route');
const grandRoute = require('./grand-battle-path.cjs');

(async () => {
  const [browser, page] = await open({ w: phone ? 844 : 1280, h: phone ? 390 : 800, touch: phone, tap: phone, freePointer: true, init: [new Function(`
    if (localStorage.getItem('veyra-burning-2-slot1')) return;
    localStorage.setItem('veyra-burning-set', JSON.stringify({ quality: 0 }));
    localStorage.setItem('veyra-burning-2-slot1', JSON.stringify({
      v: 2, story: 99, step: 0, last: '${grand||independent?'ashwater':'owned-capital-berth'}', lastZone: '${grand||independent?'kharuun':'kharuun-orbit'}',
      ship: 'kestrel', owned: ['kestrel'], flags: {
        orbit: 1, flown: 1, kharuun: { step: 5, choice: 'cut' },
        ${independent?'':`capitalFleet: { owned: { sentinel: { owned: true } }, active: 'sentinel', zone: 'kharuun-orbit' },`}
      },
    }));
  `)] });
  const use = (l, timeout) => phone ? l.tap({ timeout }) : l.click({ timeout });
  const resume = () => use(page.getByRole('button', { name: 'Continue', exact: true }), 90000);
  // The full route measures ordinary camera submissions, without forcing GC.
  const measurements=[];
  const measure=async name=>{
    if(!process.argv.includes('full'))return;
    const row=await page.evaluate(({phase,profile})=>{
      const renderer=VB.renderer, direct=renderer.renderBufferDirect;
      let titanDraws=0, titanWheelDraws=0, infantryDraws=0, infantryBatchDraws=0;
      const owners=new Map(), tags=new Map(VB.G.ents.map(e=>[e.group,`actor:${e.type}:${e.alive}`]));
      const titan=phase==='ground victory' ? VB.G.vehicles.find(v=>v.type==='titan') : null;
      if(titan || profile) renderer.renderBufferDirect=function(camera,scene,geometry,material,object,group){
        for(let a=object;a;a=a.parent)if(a===titan.group){titanDraws++;if(object.name==='titan wheel batch')titanWheelDraws++;break;}
        const before=renderer.info.render.calls,result=direct.call(this,camera,scene,geometry,material,object,group),n=renderer.info.render.calls-before;
        if(profile&&n>0){
          let tag='',chain=[];
          for(let a=object;a;a=a.parent){chain.push(a.name||a.type);if(tags.has(a)){tag=tags.get(a);break;}}
          if(tag){infantryDraws+=tag.startsWith('actor:')&&['trooper','officer','marksman','baton','rebel'].includes(tag.split(':')[1])?n:0;if(object.name==='Waterline rigid-joint infantry')infantryBatchDraws+=n;}
          const key=(tag||chain.slice(-4).join('/'))+' | '+(material.name||material.type);
          owners.set(key,(owners.get(key)||0)+n);
        }
        return result;
      };
      try{VB.draw();}finally{renderer.renderBufferDirect=direct;}
      const i=renderer.info;
      return {zone:VB.G.zone,mode:VB.G.mode,draws:i.render.calls,triangles:i.render.triangles,
        geometries:i.memory.geometries,textures:i.memory.textures,
        heapMiB:performance.memory?.usedJSHeapSize/1048576,...(titan?{titanDraws,titanWheelDraws}:{}),...(profile?{infantryDraws,infantryBatchDraws,owners:[...owners].sort((a,b)=>b[1]-a[1])}:{})};
    },{phase:name,profile:process.env.VB_WATERLINE_PROFILE==='1'&&name==='ground victory'});
    measurements.push({name,...row});
    console.log('PHASE',JSON.stringify({name,...row}));
    const limits=phone?{draws:210,triangles:1460000,geometries:550,textures:85,heapMiB:260}:{draws:225,triangles:1460000,geometries:540,textures:100,heapMiB:245};
    for(const [key,limit] of Object.entries(limits)) assert.ok(row[key]<=limit,name+' '+key+': '+row[key]+' > '+limit);
  };
  try {
    await resume();
    await page.addScriptTag({ path: path.join(__dirname, 'bot.js') });
    if (phone) await page.addScriptTag({ path: path.join(__dirname, 'touchbot.js') });
    await page.addScriptTag({ path: path.join(__dirname, 'pilot.js') });
    await page.settleScene();
    const getState = () => page.evaluate(() => ({
      zone: VB.G.zone, mode: VB.G.mode, credits: VB.G.credits,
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
    assert.equal(initial.zone, grand||independent?'kharuun':'kharuun-orbit');
    assert.equal(initial.mode, 'foot');
    assert.equal(initial.dispatch, undefined);
    if(grand||independent){
      await measure('Hadda enrollment approach');
      await grandRoute.enlistAndDock(page,{phone,use,act,walk,measure,getState,independent});
      assert.equal((await getState()).zone,'kharuun-orbit');
      assert.equal((await getState()).mode,independent?'fly':'foot');
    }
    if(!independent){
    await measure('initial berth');
    const berth = await page.evaluate(() => {
      const p = VB.G.places.find(place => place.id === 'owned-capital-berth');
      const axial = [15, -5, -30, -48, -62].map(z => [p.cap.pos.x, p.y, p.cap.pos.z + z]);
      const dispatch = VB.G.handles.find(h => h.label === 'Read the Waterline dispatch');
      return { axial, dispatch: dispatch.pos.toArray(), helm: p.spots.briefCapitalHelm.toArray() };
    });
    for (const point of berth.axial) await walk(point);
    await walk(berth.dispatch, 'Read the Waterline dispatch');
    if (grand) {
      await grandRoute.breakBlockade(page,{phone,use,act,walk,measure,getState,berth});
    } else {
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
    if (phone) { await use(page.locator('.helm-panel').getByRole('button', {name:'Leave the wheel', exact:true})); await page.sim(.25); }
    else await act();
    assert.equal(await page.locator('.helm-panel').isVisible(), false);
    }
    for (const point of berth.axial.reverse()) await walk(point);
    const pad = await page.evaluate(() => VB.G.vehicles.find(v => v.owned).pos.toArray());
    await walk(pad, 'Board');
    await act();
    await page.sim(8);
    assert.equal((await getState()).mode, 'fly');
    }
    assert.equal((await getState()).dispatch?.objectives.picket, 'dominion');
    if(phone) await page.locator('.tb[data-act=map]').tap();
    else await page.keyboard.press('KeyM');
    await page.sim(.25);
    const row = page.locator('.places li').filter({hasText:'Waterline picket'});
    await row.waitFor({state:'visible',timeout:10000});
    // The map suppresses the opening pointer for 180ms of real time.
    // Stopped-RAF simulation time is not that input guard's clock.
    await page.waitForTimeout(220);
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
    await measure('orbital picket won');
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
      await measure('atmosphere arrival');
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
      await measure('air corridor won');
      if (process.argv.includes('full')) {
        const landed = await page.evaluate(async ()=>{
          const {G,P}=VB,{groundAt}=await import('/js/world.js'), craft=G.veh;
          const place=G.places.find(q=>q.zone==='kharuun'&&q.id==='ashwater'), at=G.api.padAt(place), V=P.pos.constructor;
          const clear=()=>{for(const k of ['KeyW','KeyS','KeyC','Space','ShiftLeft'])B.key(k,false)};
          let elapsed=0,requested=false;
          while(G.mode!=='foot'&&P.alive&&elapsed<150){
            if(G.crossing||G.mode==='auto'){clear();B.sim(.08);}
            else if(G.mode==='fly'){
              const h=Math.hypot(craft.pos.x-at.x,craft.pos.z-at.z),up=craft.pos.y-at.y;
              if(/Land|Set down/.test(B.prompt())&&h<70){clear();B.tap('KeyE');B.sim(.08);if(G.mode==='auto')requested=true;}
              else if(h<19&&up<230&&groundAt(craft.pos.x,craft.pos.y+1,craft.pos.z)>at.y-2){B.key('KeyW',false);B.key('KeyS',true);B.key('KeyC',true);B.sim(.08);}
              else {B.key('KeyC',false);B.key('KeyS',false);const dest=new V(at.x,at.y+(h>450?Math.min(480,Math.max(60,h*.6)):h<100?26:65),at.z),d=craft.pos.distanceTo(dest);B.flyTo(dest,Math.min(.75,Math.max(.06,d/440)));B.sim(.08);}
            }else break;
            elapsed+=.08;if(Math.round(elapsed/.08)%6===0)await new Promise(r=>setTimeout(r,0));
          }
          clear();return {mode:G.mode,zone:G.zone,alive:P.alive,requested,parked:craft.parked,position:P.pos.toArray(),elapsed};
        });
        assert.ok(landed.mode==='foot'&&landed.zone==='kharuun'&&landed.alive&&landed.requested&&landed.parked,JSON.stringify(landed));
        console.log('PASS ordinary landing after air objective',JSON.stringify(landed));
        await measure('Ashwater landing');
        const ground = await page.evaluate(async ()=>{
          const {G,P}=VB, {waterline}=await import('/js/kharuun-operation.js'), pilot=await PILOT;
          const point=waterline.marker('kharuun').pos.clone();
          const arrived=await pilot.walk(()=>point,()=>G.vehicles.some(v=>v.type==='titan'),180);
          pilot.free();return {arrived,alive:P.alive,position:P.pos.toArray(),point:point.toArray(),vehicle:G.vehicles.find(v=>v.type==='titan')?.pos.toArray(),stalls:pilot.T.stalls?.slice(-2)};
        });
        assert.ok(ground.arrived&&ground.alive&&ground.vehicle,JSON.stringify(ground));
        console.log('PASS ordinary ground encounter unlocks relief Titan',JSON.stringify(ground));
        await measure('ground victory');
        await walk(ground.vehicle,'Board the convoy Titan');
        await act();
        assert.equal((await getState()).mode,'drive');
    const driven = await page.evaluate(async phone => {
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
    assert.match(await page.evaluate(() => B.prompt()), /Get out/);
    await act();
    assert.equal(await page.evaluate(() => VB.G.mode), 'foot');
        const capture = await page.evaluate(()=>VB.G.handles.find(h=>h.label==='Secure Condenser Mast approach')?.pos.toArray());
        assert.ok(capture,'capture prompt after parking');
        await walk(capture,'Secure Condenser Mast approach');
        await act();
        const captured=await getState();
        assert.equal(captured.dispatch.objectives.mast,'kindling');
        assert.equal(captured.dispatch.objectives.approach,'kindling');
        console.log('PASS actual ground capture and relief delivery');
        await measure('ground capture');
        if(independent){
          await grandRoute.reportAtHadda(page,{phone,use,act,walk,measure,getState});
          assert.equal(page.errs.length,0);
          console.log('PHASES',JSON.stringify(measurements));
          return;
        }
    // Use the game's own Call Ship interaction from the relief site, then
    // board through the normal prompt. No repositioning is injected.
    const recovery = await page.evaluate(async () => {
      const pilot=await PILOT,{G,P}=VB; const ship=G.vehicles.find(v=>v.owned);
      await pilot.board(); await pilot.tick(.3);
      return {mode:G.mode,alive:P.alive,prompt:B.prompt(),player:P.pos.toArray(),ship:ship?.pos.toArray()};
    });
    assert.ok(recovery.alive, JSON.stringify(recovery));
    await page.sim(8);
    assert.equal((await getState()).mode, 'fly', JSON.stringify(recovery));
    const climbed = await page.evaluate(async () => {
      const { G, P } = VB, craft = G.veh, V = P.pos.constructor;
      let t = 0;
      while (t < 90 && G.zone === 'kharuun' && G.veh && P.alive) {
        if (G.crossing) { B.sim(.1); }
        else {
          B.key('Space', true);
          B.flyTo(new V(craft.pos.x, craft.pos.y + 600, craft.pos.z - 600), .9);
          B.sim(.1);
        }
        t += .1;
        await new Promise(resolve => setTimeout(resolve, 0));
      }
      for (const key of ['Space','KeyW','KeyS']) B.key(key, false);
      return { zone:G.zone, mode:G.mode, same:G.veh===craft, alive:P.alive, t };
    });
    assert.equal(climbed.zone, 'kharuun-orbit', JSON.stringify(climbed));
    assert.equal(climbed.mode, 'fly');
    assert.ok(climbed.same && climbed.alive);
    await page.settleScene();
    if (phone) await page.locator('.tb[data-act=map]').tap();
    else await page.keyboard.press('KeyM');
    await page.sim(.25);
    const near = page.locator('.places li').filter({ hasText: 'Sentinel • your ship' });
    await near.waitFor({state:'visible',timeout:10000});
    const jump = near.getByRole('button', {name:/skip drive/i});
    if(grand)console.log('RETURN chart selected',JSON.stringify(await grandRoute.dockSnapshot(page)));
    await use(jump);
    if(grand)console.log('RETURN Skip started',JSON.stringify(await grandRoute.dockSnapshot(page)));
    await page.waitForTimeout(400);
    await page.evaluate(async () => {
      for (let i=0;i<900 && (VB.G.skip || i<30);i++) {
        VB.step(1/60);
        if (i%30===0) await new Promise(resolve => setTimeout(resolve,0));
      }
    });
    await page.sim(.25);
    if(grand)console.log('RETURN Sky arrival',JSON.stringify(await grandRoute.dockSnapshot(page)));
    assert.match(await page.evaluate(() => B.prompt()), /Dock at Sentinel/);
    await act();
    await page.sim(7);
    assert.equal((await getState()).mode, 'foot');
    assert.equal(await page.evaluate(() => VB.G.api.dockedAt()), 'owned-capital-berth');
    await measure('return berth');
    const destinationBerth = await page.evaluate(() => {
      const p = VB.G.places.find(place => place.id === 'owned-capital-berth');
      const axial = [15, -5, -30, -48, -62].map(z => [p.cap.pos.x, p.y, p.cap.pos.z + z]);
      const dispatch = VB.G.handles.find(h => h.label === 'File the Waterline convoy receipt');
      return { axial, dispatch: dispatch.pos.toArray(), helm: p.spots.briefCapitalHelm.toArray() };
    });
    for (const point of destinationBerth.axial) await walk(point);
    await walk(destinationBerth.dispatch, 'File the Waterline convoy receipt');
    await act();
    const beforeReceipt = await page.evaluate(()=>VB.G.credits);
    const receipt = page.getByRole('dialog', { name: 'Hold the Waterline' });
    await receipt.waitFor();
    const witnesses = receipt.getByRole('button', { name: /Put the ledger under local witness/ });
    for (let i = 0; i < 6 && !await witnesses.isVisible(); i++) {
      const next = receipt.getByRole('button', { name: 'Next', exact: true });
      if (await next.isVisible()) await use(next);
    }
    await use(witnesses);
    const done = await getState();
    assert.equal(done.dispatch?.settlement, 'witnesses');
    assert.equal(done.dispatch?.ended, true);
    assert.equal(done.credits, beforeReceipt + 720);
    await page.sim(.5);
    await act();
    assert.equal((await getState()).credits, done.credits, 'repeat interaction cannot pay twice');

        if (phone) assert.ok(await page.evaluate(() => B.used.stick > 0), 'touch walking used');
        const slot = await page.evaluate(() => JSON.parse(localStorage.getItem('veyra-burning-2-slot1')));
        if(grand){assert.equal(slot.flags.militaryOperations['kharuun:waterline'].pathway,'flagship');assert.equal(slot.flags.militaryOperations['kharuun:waterline'].objectives['blockade-line'],'kindling');}
        assert.equal(slot.flags.militaryOperations['kharuun:waterline'].settlement, 'witnesses');
        fs.writeFileSync(path.join(__dirname, 'shots', 'waterline-receipt-' + (grand?'grand-':'') + (phone ? 'phone' : 'desktop') + '.json'), JSON.stringify(slot, null, 2));
        console.log('PASS receipt, payment once and saved settlement');
        await page.reload();
        await page.waitForFunction(() => window.VB && !document.getElementById('boot'), null, { polling: 100, timeout: 90000 });
        await resume();
        await page.settleScene();
        const continued = await getState();
        assert.equal(continued.dispatch?.ended, true);
        assert.equal(continued.dispatch?.settlement, 'witnesses');
        if(grand) assert.equal(continued.dispatch.objectives['blockade-line'],'kindling');
        assert.equal(continued.credits, done.credits);
        console.log('PASS full same-operation route from '+(grand?'Hadda + owned blockade victory':'dispatch')+' through receipt and Continue');
      }
    }
    assert.equal(page.errs.length, 0);
    if (phone && !process.argv.includes('full')) assert.ok(await page.evaluate(() => B.used.stick > 0), 'touch walking used');
    if(measurements.length)console.log('PHASES',JSON.stringify(measurements));
    console.log('PASS '+(phone?'touch profile':'desktop')+' browser: Continue, dispatch, helm, walk to hangar and launch with the same operation');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
