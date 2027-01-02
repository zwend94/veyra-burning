// Real DOM keyboard/mouse or touch input through the complete prologue.
// node tests/prologue.cjs [desktop|phone|phone-wide|tablet]
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { open } = require('./lib.cjs');
const {shipboard}=require('./prologue-shipboard-browser.cjs');
const device = process.argv[2] || 'desktop', touch = device !== 'desktop', liberationCheckpoint = process.argv.includes('liberation-checkpoint'), liberation = process.argv.includes('liberation') || liberationCheckpoint;
const sizes = { desktop: [1280, 800], phone: [390, 844], 'phone-wide': [844, 390], tablet: [820, 1180] };
if (!Object.hasOwn(sizes, device)) throw new Error(`Unknown prologue viewport: ${device}`);

(async () => {
  const [w, h] = sizes[device];
  const [b, p] = await open({ w, h, touch, tap: touch, init: [() => {
    localStorage.setItem('veyra-burning-set', JSON.stringify({ quality: 0 }));
  }] });
  const stage = () => p.evaluate(() => VB.prologue.stage);
  const bot = async () => {
    await p.addScriptTag({ path: path.join(__dirname, 'bot.js') });
    await p.waitForFunction(() => window.B?.inp, null, { polling: 50 });
    if (touch) await p.addScriptTag({ path: path.join(__dirname, 'touchbot.js') });
  };
  // Kharuun's scene is fetched on arrival.
  const onKharuun = () => p.waitForFunction(() => VB.G.zone === 'kharuun' && VB.G.mode === 'foot', null, { polling: 50, timeout: 15000 });
  const click = loc => touch ? loc.tap() : loc.click();
  const btn = name => p.getByRole('button', { name, exact: true });
  const local = (n = 1) => p.evaluate(i => JSON.parse(localStorage.getItem('veyra-burning-2-slot' + i)), n);
  const reload = async () => {
    await p.reload({ waitUntil: 'commit' });
    await p.waitForFunction(() => window.VB && !document.getElementById('boot'), null, { polling: 100, timeout: 90000 });
  };
  const pickSlot = n => click(p.locator('.slots .opt').filter({ has: p.locator('kbd', { hasText: new RegExp('^' + n + '$') }) }));
  const filmReady = () => p.waitForTimeout(220);
  const shot = name => p.shot(`prologue-${device}-${name}`);
  // Owner evidence: CI uploads tests/shots/logs, so keep a copy of this picture there.
  const evidence = async name => {
    await shot(name);
    const logs = path.join(__dirname, 'shots', 'logs');
    fs.mkdirSync(logs, { recursive: true });
    fs.copyFileSync(path.join(__dirname, 'shots', `prologue-${device}-${name}.png`), path.join(logs, `prologue-${device}-${name}.png`));
  };
  // What a player can actually see and reach: on screen, not hidden, not covered.
  const hudState = () => p.evaluate(() => {
    const box = e => { const r = e.getBoundingClientRect(); return { x0: r.left, y0: r.top, x1: r.right, y1: r.bottom }; };
    const seen = e => !!e && !e.closest('[hidden]') && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden' && e.getBoundingClientRect().width > 0;
    const inside = r => r.x0 >= 0 && r.y0 >= 0 && r.x1 <= innerWidth + 1 && r.y1 <= innerHeight + 1;
    const hits = (a, b) => a.x0 < b.x1 - 1 && b.x0 < a.x1 - 1 && a.y0 < b.y1 - 1 && b.y0 < a.y1 - 1;
    const tip = document.querySelector('.tip[data-id="memory-kit"]');
    const buttons = [...document.querySelectorAll('#touch .tb')].filter(seen);
    const name = e => e.dataset.act || e.textContent.trim();
    const reach = act => {
      const e = document.querySelector(`#touch .tb[data-act="${act}"]`);
      if (!seen(e)) return false;
      const r = box(e), top = document.elementFromPoint((r.x0 + r.x1) / 2, (r.y0 + r.y1) / 2);
      return inside(r) && e.contains(top);
    };
    const overlaps = [];
    for (const a of buttons) if (['push', 'pull'].includes(a.dataset.act)) for (const c of buttons) if (c !== a && hits(box(a), box(c))) overlaps.push(name(a) + ' x ' + name(c));
    if (seen(tip)) for (const c of buttons) if (hits(box(tip), box(c))) overlaps.push('tip x ' + name(c));
    return { tip: seen(tip) && inside(box(tip)) ? tip.innerText : null, tipBox: seen(tip) ? box(tip) : null,
      push: reach('push'), pull: reach('pull'), swap: reach('missile'), overlaps,
      more: document.querySelector('.touch-more')?.getAttribute('aria-expanded') ?? null,
      weapon: VB.P.weapon, blade: VB.P.bladeK, shown: !!VB.P.rig.userData.j.blade.visible, gunBar: document.querySelector('.bar.blade')?.innerText || '' };
  });
  const runUntil = (which, modes, budget) => p.evaluate(async ({ which, modes, budget }) => {
    const V = VB.P.pos.constructor;
    const pause = () => new Promise(r => setTimeout(r, 0));
    const stop = () => {
      for (const k of ['KeyW', 'KeyS', 'KeyD', 'KeyA', 'ShiftLeft']) B.key(k, false);
      B.mouse(0, false); B.mouse(2, false);
    };
    let t = 0, targetUsed = false;
    for (; t < budget && modes.includes(VB.prologue.stage) && VB.P.alive; t += .06) {
      const q = VB.prologue.markers()[0];
      if (which === 'rings' || which === 'descend') {
        if (q && VB.G.veh && !VB.G.skip && !VB.G.crossing) B.flyTo(q.pos, which === 'rings' ? .48 : .85);
      } else if (which === 'land') {
        if (VB.G.mode === 'fly' && !VB.G.crossing && q && VB.G.veh) {
          const v = VB.G.veh, d = v.pos.distanceTo(q.pos);
          B.flyTo(q.pos, Math.min(.5, Math.max(.045, d / 230)));
          if (/\bLand\b/.test(B.prompt())) { stop(); B.tap('KeyE'); B.sim(.06); }
        }

      } else if (which === 'dogfight') {
        const v = VB.G.veh;
        const e = VB.G.ents.filter(e => e.alive && /^Rake /.test(e.name)).sort((a, b) => a.pos.distanceTo(v.pos) - b.pos.distanceTo(v.pos))[0];
        if (e) {
          const d = e.pos.distanceTo(v.pos), at = e.pos.clone().addScaledVector(e.vel, d / 1050);
          B.flyTo(at, .35);
          if (!targetUsed) { B.tap('KeyR'); targetUsed = true; }
          const forward = new V(0, 0, -1).applyQuaternion(v.q);
          B.mouse(0, forward.dot(at.clone().sub(v.pos).normalize()) > .986);
        }
      } else if (['walk','relay','survey','confront','reliefCollect','reliefDeliver'].includes(which)) {
        if (['relay','survey','confront','reliefCollect','reliefDeliver'].includes(which) && /Send the manifest|Inspect the tally|Speak to Lord Malek|Recover medical supplies|Deliver medical supplies/.test(B.prompt())) { stop(); B.tap('KeyE'); B.sim(.06); return { t, stage: VB.prologue.stage, open: VB.ui.isOpen(), alive: VB.P.alive }; }
        if (q) { const err = B.face(q.pos.x, q.pos.y + 1.2, q.pos.z, .7); B.key('KeyW', err < .24); }
      } else if(which==='duel') {
        if(VB.P.weapon!==3 && Math.round(t/.06)%6===0)B.tap('KeyQ');
        if(q){const err=B.face(q.pos.x,q.pos.y,q.pos.z,.75);B.key('KeyW',err<.25 && VB.P.pos.distanceTo(q.pos)>2.1);B.mouse(0,err<.25 && Math.floor(t/ .4)%2===0);}
      } else if (which === 'drones') {
        const e = VB.G.ents.filter(e => e.alive && e.prologue && e.faction === 'pirate' && e.kind === 'troop').sort((a,b)=>a.pos.distanceTo(VB.P.pos)-b.pos.distanceTo(VB.P.pos))[0];
        if (e) B.mouse(0, B.face(e.pos.x, e.pos.y, e.pos.z, .75) < .13);
      }
      B.sim(.06);
      if (Math.round(t / .06) % 5 === 0) await pause();
    }
    stop();
    return { t, stage: VB.prologue.stage, zone: VB.G.zone, alive: VB.P.alive, used: B.used, blocked: B.blocked };
  }, { which, modes, budget });
  try {
    await click(btn('Begin story'));
    assert.equal(await stage(), 'briefing');
    const freshHistorical=await local();
    assert.equal(freshHistorical.flags.prologue,'briefing');
    // Fresh ordinary campaigns now start unfunded; the tutorial completion is
    // the separate payout boundary. Snapshot actual persistent inventory, ship
    // and fleet fields so no historical branch can mint any of them.
    assert.equal(freshHistorical.credits,0,'fresh campaign is unfunded during the historical prologue');
    assert.deepEqual(freshHistorical.flags.startingCreditsGrant,{pending:true},'ordinary tutorial grant is eligible but not yet paid');
    // Continue uses Format-2 upgrade() to materialize stock fittings for
    // existing owned ships (the brand-new raw snapshot has no fleet field yet).
    // Derive the canonical expected baseline only: compare actual later saves
    // verbatim, so any extra hull, fitting or item still fails the assertion.
    const expectedHistorical=await p.evaluate(async raw=>{const {upgrade}=await import('/js/saves.js');const {VEH}=await import('/js/ships.js');return upgrade(raw,VEH);},freshHistorical);
    assert.deepEqual(expectedHistorical.owned,['kestrel']);
    assert.deepEqual(Object.keys(expectedHistorical.fleet),['kestrel']);
    const noMemoryGrants = save => {
      assert.equal(save.credits,freshHistorical.credits,'historical play leaves ordinary credits unchanged');
      for(const key of ['owned','fleet','ship','cargo','upgrades','mods'])assert.deepEqual(save[key],expectedHistorical[key],`historical play leaves ${key} unchanged`);
      assert.deepEqual(save.rpgx?.inventory,expectedHistorical.rpgx?.inventory,'historical play leaves inventory unchanged');
      assert.deepEqual(save.flags.capitalFleet,expectedHistorical.flags.capitalFleet,'historical play leaves capital ownership unchanged');
      assert.deepEqual(save.flags.startingCreditsGrant,{pending:true},'historical checkpoint, Continue and Halden retain unpaid tutorial eligibility');
    };
    assert.equal(await p.evaluate(() => VB.G.mode), 'cine');
    await filmReady();
    assert.equal(await p.evaluate(() => document.pointerLockElement !== null), false, 'new briefing keeps the pointer free');
    await reload(); await click(btn('Continue')); await filmReady();
    const screen = p.getByRole('dialog', { name: 'Measured Horizon' });
    assert.ok(await screen.isVisible(), 'Continue resumes the ship briefing');
    assert.equal(await p.evaluate(() => document.pointerLockElement !== null), false, 'resumed briefing keeps the pointer free');
    await p.sim(2.5); await shot('veyra-flagship-reveal');
    if (touch) await click(btn('Enter the command deck')); else await p.keyboard.press('Enter');
    await shot('flagship-bridge');
    await click(btn('Hear Mara’s report'));
    assert.match(await screen.innerText(), /ready to receive/);
    await click(btn('Hear Valech'));
    assert.match(await screen.innerText(), /do not know who reached safety/);
    assert.match(await screen.innerText(), /my name on it, not Serrat’s/);
    await shot('valech');
    await click(btn('Read the dispatch'));
    await shot('dispatch-evidence');
    await click(btn('Unseal the civilian manifest'));
    await click(btn('Take the dispatch'));
    await shot('flagship-exterior');
    await click(btn('Proceed to the flight deck'));
    assert.equal(await stage(),'bridgeOrders');
    assert.equal((await local()).flags.prologue,'bridgeOrders');
    await bot();await p.settleScene();await shot('shipboard-orders');
    await shipboard(p,touch,{onReached:async(id,next)=>{
      assert.equal((await local()).flags.prologue,next);noMemoryGrants(await local());
      if(id==='bridgeManifest'){
        await reload();await click(btn('Continue'));await bot();await p.sim(.2);
        assert.equal(await stage(),'bridgeLift');
      }
      if(next==='bridgeDispatch')await shot('shipboard-dispatch');
    }});
    await p.sim(.1);
    assert.equal(await stage(), 'flight');
    assert.equal(await p.evaluate(() => VB.G.zone), 'space');
    await p.waitForTimeout(1700); await shot('veyra-orbit');
    if(!touch){
      await p.mouse.move(w/2,h/2);await p.sim(.05);const throttle=()=>p.evaluate(()=>VB.G.veh.thr),start=await throttle();
      const delta=start<.8?-100:100,wheel=async d=>{await p.mouse.wheel(0,d);await p.waitForTimeout(70);await p.sim(.05);};
      await wheel(delta);assert.ok(delta<0?(await throttle())>start:(await throttle())<start,'historical tutorial craft changes actual throttle by wheel');
      await wheel(-delta);assert.ok(Math.abs(await throttle()-start)<1e-6,'historical tutorial lever restored by opposite wheel');
    }
    assert.equal((await runUntil('rings', ['flight'], 26)).stage, 'battle', 'both guide rings passed by input');
    assert.equal((await local()).flags.prologue, 'battle');

    // A named negative-control fixture hits the ship; retry is the real UI button.
    await p.evaluate(() => VB.P.hit(9999));
    await btn('Get back up').waitFor({timeout:15000});
    await p.waitForTimeout(220); // real screen click-through guard, never bypass it
    await click(btn('Get back up'));
    assert.equal(await p.evaluate(()=>VB.P.alive),true,'actual retry revives the pilot');
    assert.equal(await stage(), 'battle');
    assert.equal(await p.evaluate(() => VB.G.ents.filter(e => e.alive && /^Rake /.test(e.name)).length), 1);
    noMemoryGrants(await local());
    const lostEscortId=await p.evaluate(() => {
      const shuttle = VB.G.ents.find(e => e.alive && e.name === 'Ashwater relay shuttle');
      if(!shuttle)throw Error('missing living escort before the loss fixture');
      shuttle.hit(9999, VB.G.ents.find(e => e.alive && /^Rake /.test(e.name)));
      return shuttle.id;
    });
    // RAF is intentionally paused in this browser fixture. A delayed pointer-lock
    // exit after Get back up can open the real pause menu on the first step;
    // B.sim silently skips frozen frames. Resume via the actual UI and then
    // bound the wait for a *different* living escort, never force a checkpoint.
    let recovered;
    for(let i=0;i<30;i++){
      if(await btn('Resume').isVisible()){await p.waitForTimeout(220);await click(btn('Resume'));}
      await p.evaluate(()=>B.sim(.06));
      recovered=await p.evaluate(()=>({stage:VB.prologue.stage,frozen:!!VB.G.frozen,safe:!!VB.G.safe,open:VB.ui.isOpen(),
        alive:VB.P.alive,escorts:VB.G.ents.filter(e=>e.alive&&e.name==='Ashwater relay shuttle').map(e=>e.id),
        fighters:VB.G.ents.filter(e=>e.alive&&/^Rake /.test(e.name)).length}));
      if(recovered.stage==='battle'&&recovered.escorts.length===1&&recovered.escorts[0]!==lostEscortId&&!recovered.frozen&&!recovered.open)break;
      await p.waitForTimeout(25);
    }
    assert.equal(recovered.stage,'battle','the loss of the escort rewinds the interception');
    assert.deepEqual([recovered.alive,recovered.frozen,recovered.open,recovered.escorts.length,recovered.fighters],[true,false,false,1,1],JSON.stringify(recovered));
    assert.notEqual(recovered.escorts[0],lostEscortId,'actual recovery must replace the lost escort');
    await shot('dogfight');
    const dogfight = await runUntil('dogfight', ['battle'], 84);
    assert.equal(dogfight.stage, 'chart', JSON.stringify(dogfight));

    await p.evaluate(() => { B.tap('KeyM'); B.sim(.06); });
    await p.waitForTimeout(300);
    const kh = p.locator('.map .places li').filter({ has: p.locator('b', { hasText: /^Kharuun$/ }) });
    await shot('chart');
    await click(kh.getByRole('button', { name: /skip drive/i }));
    assert.equal(await p.evaluate(() => VB.G.skip?.name), 'Kharuun', 'the chart action starts the skip drive');
    await p.evaluate(async () => {
      for (let i = 0; i < 300 && VB.G.skip; i++) { B.sim(.05); if (i % 20 === 0) await new Promise(r => setTimeout(r, 0)); }
    });
    assert.equal(await p.evaluate(() => VB.G.zone), 'kharuun-orbit', 'the registered orbital transfer completes before descent');
    await p.evaluate(() => { window.inboundCraft = VB.G.veh; });
    const descent = await runUntil('descend', ['chart'], 42);
    assert.equal(descent.stage, 'landing', JSON.stringify(descent));
    assert.equal(await p.evaluate(() => VB.G.zone), 'kharuun');
    assert.equal(await p.evaluate(() => VB.G.mode), 'fly');
    assert.equal(await p.evaluate(() => VB.G.veh === inboundCraft && !inboundCraft.parked && inboundCraft.pos.y > 500), true, 'same aircraft, fly mode, high approach after crossing');
    assert.equal((await local()).flags.prologue, 'landing');
    assert.equal(await p.evaluate(async()=>{const {hushAvailable,bladeAvailable}=await import('/js/prologue-state.js');return hushAvailable(VB.G)||bladeAvailable(VB.G);}),false,'no borrowed kit before actual touchdown');
    assert.equal((await local()).last, 'halden', 'portable save anchor is still Halden');
    await p.waitForTimeout(800); await p.sim(.18); await shot('kharuun-descent');
    const landed = await runUntil('land', ['landing'], 75);
    assert.equal(landed.stage, 'walk', JSON.stringify(landed));
    assert.equal(await p.evaluate(async () => { const {height}=await import('/js/khland.js'); return VB.G.mode==='foot' && VB.G.veh===null && inboundCraft.parked && Math.abs(inboundCraft.pos.y-height(inboundCraft.pos.x,inboundCraft.pos.z)-inboundCraft.D.rest)<.1; }), true, 'landed by input before on-foot handoff');
    await p.sim(.15);
    assert.equal(await p.evaluate(async()=>{const {memoryKit}=await import('/js/prologue-state.js');return memoryKit(VB.G)&&VB.P.focus===VB.P.focusMax&&!VB.G.flags.blade&&!VB.G.flags.hush;}),true,'landing grants memory kit without permanent flags');
    const pressAction=async (action,key)=>{
      if(touch) await p.locator('.tb[data-act="'+action+'"]').tap();
      else await p.keyboard.press(key);
      await p.sim(.15);
    };
    // Straight off the ramp, with no weapon or menu input at all.
    await p.sim(.4);
    const landedHud = await hudState();
    console.log('post-landing HUD', JSON.stringify(landedHud));
    await evidence('post-landing-hud');
    assert.equal(landedHud.weapon, 3, 'the stillblade is the active weapon on exit');
    assert.ok(landedHud.blade > .8 && landedHud.shown, 'and it is drawn and ignited: ' + JSON.stringify(landedHud));
    assert.match(landedHud.tip || '', /stillblade or gun/i, 'the Swap instruction is on screen: ' + JSON.stringify(landedHud));
    assert.match(landedHud.tip, /Push/); assert.match(landedHud.tip, /Pull/);
    if (touch) {
      assert.equal(landedHud.more, 'false', 'More was never opened');
      assert.deepEqual([landedHud.push, landedHud.pull, landedHud.swap], [true, true, true], 'Push, Pull and Swap are all reachable: ' + JSON.stringify(landedHud));
      assert.deepEqual(landedHud.overlaps, [], 'controls and instructions do not cover each other');
    }
    await pressAction('missile', 'KeyQ');
    assert.equal(await p.evaluate(() => VB.P.weapon), 0, 'Swap goes to the gun');
    await pressAction('missile', 'KeyQ');
    await p.sim(.2);
    assert.equal(await p.evaluate(()=>VB.P.weapon===3&&VB.P.bladeK>.8&&VB.P.rig.userData.j.blade.visible),true,'Swap goes back to the stillblade');
    await p.evaluate(()=>{B.mouse(2,true);B.sim(.3);});
    assert.ok(await p.evaluate(()=>VB.P.block>.5),'actual held guard');
    await p.evaluate(()=>{B.mouse(2,false);B.sim(.15);B.mouse(0,true);B.sim(.06);B.mouse(0,false);B.sim(.1);});
    assert.ok(await p.evaluate(()=>VB.P.combo>0),'actual light-cut animation');
    const focusBefore=await p.evaluate(()=>VB.P.focus);
    await pressAction('push','KeyF');
    assert.ok(await p.evaluate(n=>VB.P.pushCd>0&&VB.P.focus<n&&VB.P.sel===null,focusBefore),'actual Push uses temporary focus, no learned cast');
    await pressAction('pull','KeyR');
    assert.ok(await p.evaluate(()=>VB.P.pullCd>0),'actual Pull input routes to Hush even before target encounter');
    await shot('memory-stillblade');
    const borrowedSave=await local();
    assert.equal(borrowedSave.flags.hush,undefined);assert.equal(borrowedSave.flags.blade,undefined);
    noMemoryGrants(borrowedSave);
    await shot('kharuun-relay');

    await reload(); await click(btn('Continue'));
    await bot();
    await onKharuun();
    assert.equal(await stage(), 'walk');
    assert.equal(await p.evaluate(() => VB.G.zone), 'kharuun');
    assert.equal(await p.evaluate(async()=>{const {memoryKit}=await import('/js/prologue-state.js');return memoryKit(VB.G)&&VB.P.focus===VB.P.focusMax&&VB.P.weapon===3;}),true,'Continue restores the borrowed kit with the stillblade drawn');
    assert.equal((await runUntil('walk', ['walk'], 18)).stage, 'survey');
    const chooseMemory = async (which,expected,option) => {
      const dialog=await runUntil(which,[which],18);assert.equal(dialog.open,true,JSON.stringify(dialog));
      for(let i=0;i<7&&await p.locator('.talk button.next:visible').count();i++){await p.waitForTimeout(220);await click(p.locator('.talk button.next:visible'));}
      await click(p.locator('.talk button.opt').filter({hasText:option}));assert.equal(await stage(),expected);
    };
    await chooseMemory('survey','reliefCollect',/Recover the medical supplies first/);
    assert.equal((await local()).flags.prologue, 'reliefCollect');
    await shot('relief-collect');
    const collected=await runUntil('reliefCollect',['reliefCollect'],25);
    assert.equal(collected.stage,'reliefDeliver',JSON.stringify(collected));
    assert.equal((await local()).flags.prologue,'reliefDeliver');
    await reload(); await click(btn('Continue')); await bot(); await onKharuun();
    assert.equal(await stage(),'reliefDeliver','Continue retains the historical aid handover checkpoint');
    await shot('relief-deliver');
    const delivered=await runUntil('reliefDeliver',['reliefDeliver'],25);
    assert.equal(delivered.stage,'defend',JSON.stringify(delivered));
    const reliefSave=await local();
    noMemoryGrants(reliefSave);
    assert.equal(reliefSave.flags.hush,undefined); assert.equal(reliefSave.flags.blade,undefined);
    assert.deepEqual(await p.evaluate(() => VB.G.ents.filter(e=>e.alive&&e.prologue&&e.faction==='pirate').map(e=>e.type).sort()), ['thug','wisp']);
    // Real alert makes generic enemy markers eligible in addition to mission
    // objectives. Inspect the DOM actually drawn, including after each kill.
    const markerCounts = await p.evaluate(() => {
      const count = () => [...document.querySelectorAll('.mk.k-enemy')].filter(e => !e.hidden).length;
      const targets = () => VB.G.ents.filter(e => e.alive && e.prologue && e.faction === 'pirate');
      for (let i=0;i<180 && !targets().every(e=>e.alert);i++) B.sim(.06);
      return { actors: targets().length, alerted: targets().every(e=>e.alert), markers: count() };
    });
    assert.deepEqual(markerCounts,{actors:2,alerted:true,markers:2},'two alert actors, two visible HUD enemy markers');
    // Both abilities act on the real raider through the same controls.
    const aimRaider = () => p.evaluate(async () => {
      const e = VB.G.ents.find(e => e.alive && e.prologue && e.type === 'thug');
      for (let i = 0; i < 120; i++) { const err = B.face(e.pos.x, e.pos.y, e.pos.z, .75), far = e.pos.distanceTo(VB.P.pos) > 10; B.key('KeyW', far && err < .24); B.sim(.06); if (!far && err < .1) break; }
      B.key('KeyW', false); B.sim(.06);
      return { id: e.id, hull: e.hull, d: e.pos.distanceTo(VB.P.pos), focus: VB.P.focus };
    });
    const raider = () => p.evaluate(() => { const e = VB.G.ents.find(e => e.alive && e.prologue && e.type === 'thug'); return e ? { hull: e.hull, d: e.pos.distanceTo(VB.P.pos), focus: VB.P.focus } : { hull: 0, d: null, focus: VB.P.focus }; });
    const beforePull = await aimRaider();
    await pressAction('pull', 'KeyR'); await p.sim(.6);
    const pulled = await raider();
    assert.ok(pulled.focus < beforePull.focus && pulled.d < beforePull.d - 1.5, 'Pull drags the raider closer: ' + JSON.stringify([beforePull, pulled]));
    await p.sim(1);
    const beforePush = await aimRaider();
    await pressAction('push', 'KeyF'); await p.sim(.3);
    const pushed = await raider();
    assert.ok(pushed.hull < beforePush.hull, 'Push hurts and throws the raider: ' + JSON.stringify([beforePush, pushed]));
    await reload(); await click(btn('Continue')); await bot(); await onKharuun(); await p.sim(.12);
    assert.equal(await stage(), 'defend');
    assert.equal(await p.evaluate(()=>[...document.querySelectorAll('.mk.k-enemy')].filter(e=>!e.hidden).length),2,'save/reload recreates exactly two indicators');
    await pressAction('missile', 'KeyQ');
    assert.equal(await p.evaluate(() => VB.P.weapon), 0, 'Swap to the gun for the drone');
    const drones = await runUntil('drones', ['defend'], 30);
    assert.equal(await p.evaluate(()=>[...document.querySelectorAll('.mk.k-enemy')].filter(e=>!e.hidden).length),0,'cleared mission has no enemy indicators');
    assert.equal(drones.stage, 'confront', JSON.stringify(drones));
    await chooseMemory('confront','duel',/Stand between Malek and the relay/);
    await p.sim(.3);
    assert.equal(await p.evaluate(()=>VB.P.weapon===3&&VB.P.bladeK>.8),true,'Malek’s challenge draws the borrowed blade');
    await shot('malek-duel');
    const hues=await p.evaluate(()=>{
      const sum=b=>{const t=[0,0,0];b?.traverse(m=>{const c=m.geometry?.attributes?.color;if(!c||!m.visible)return;for(let i=0;i<c.count;i++)for(let k=0;k<3;k++)t[k]+=c.array[i*3+k];});return t.map(v=>+v.toFixed(1));};
      const malek=VB.G.ents.find(e=>e.act1Role==='memoryMalek');
      return {player:sum(VB.P.rig.userData.j.blade),malek:sum(malek.group.userData.j.blade),key:VB.P.rig.userData.bladeAppearance};
    });
    console.log('duel blade color sums',JSON.stringify(hues));
    assert.ok(hues.player[1]>hues.player[0]*2&&hues.player[1]>hues.player[2]*2,'the player duel blade reads emerald');
    assert.ok(hues.malek[0]>hues.malek[1]*2.5&&hues.malek[0]>hues.malek[2]*2.5,'Malek duel blade reads crimson');
    await p.evaluate(()=>{const {P,cam}=VB,V=P.pos.constructor,e=VB.G.ents.find(e=>e.act1Role==='memoryMalek'),mid=P.pos.clone().add(e.pos).multiplyScalar(.5),d=P.pos.clone().sub(e.pos).setY(0).normalize(),side=new V(-d.z,0,d.x);cam.position.copy(mid).addScaledVector(side,3.6).add(new V(0,1.5,0));cam.lookAt(mid.x,mid.y+1.3,mid.z);cam.updateMatrixWorld();});
    await shot('malek-duel-blades');
    const duel=await runUntil('duel',['duel'],50);
    assert.equal(duel.stage,'listen',JSON.stringify(duel));
    assert.equal(await p.evaluate(async()=>{const {memoryKit}=await import('/js/prologue-state.js');return VB.P.alive&&VB.P.hp<=VB.P.maxHp*.42&&VB.P.weapon===0&&VB.P.focus===0&&!memoryKit(VB.G)&&!VB.ui.isOpen();}),true,'historical defeat, not death/retry, disarms Ivo and loses his borrowed kit');
    assert.equal(await p.evaluate(()=>[...document.querySelectorAll('.mk.k-enemy')].filter(e=>!e.hidden).length),0);
    await shot('malek-defeat');
    await shot('relay-clear');
    const handoff = await runUntil('relay', ['listen'], 14);
    assert.equal(handoff.open, true, JSON.stringify(handoff));
    for (let i = 0; i < 7 && await p.locator('.talk button.next:visible').count(); i++) {
      await p.waitForTimeout(220); await click(p.locator('.talk button.next:visible'));
    }
    await click(p.locator('.talk button.opt').filter({ hasText: /Transmit and close the relay/ }));
    assert.equal(await stage(), 'debrief');
    assert.equal((await local()).flags.prologue, 'debrief');
    await reload(); await click(btn('Continue')); await filmReady();
    assert.equal(await stage(), 'debrief');
    assert.equal(await p.evaluate(() => document.pointerLockElement !== null), false, 'resumed stinger keeps the pointer free');
    // First battle cut now stages bounded original fleet fittings; wait for the existing cue gate's bounded completion.
    await p.waitForTimeout(2550);await p.sim(.1);await shot('kharuun-orbital-confrontation');
    await click(btn('Watch the confrontation'));
    await p.sim(2);await shot('kharuun-orbital-crossing');
    await click(btn('Follow the receipt'));
    await p.sim(3.4);await shot('kharuun-long-patience-escape');
    await click(btn('Watch the relief approach'));
    await filmReady();await shot('kharuun-relief-approach');
    await click(btn('Open the private channel'));
    await click(btn('Look at the returns'));
    await shot('private-two-returns');
    await click(btn('Inspect the earlier records'));
    assert.match(await screen.innerText(), /before the pilot launched/);
    await shot('valech-stinger');
    await click(btn('Watch the relief convoy arrive'));
    await p.sim(3); await shot('kharuun-flagship-arrival');
    await click(btn('Years later · See Veyra'));await p.sim(3);await filmReady();
    assert.match(await screen.innerText(),/Veyra.*Years later.*Halden Terrace/s);
    assert.match(await screen.innerText(),/Ivo carried Mara’s manifest.*Odessa/s);
    assert.equal(await stage(),'debrief','the contemporary page remains in the isolated historical checkpoint until Continue');
    assert.equal((await local()).flags.prologue,'debrief');noMemoryGrants(await local());
    await shot('contemporary-veyra-return');
    await click(btn('Continue to Halden Terrace'));
    await p.sim(.2);
    assert.equal(await stage(), null);
    assert.equal(await p.evaluate(() => VB.G.zone), 'city');
    assert.match(await p.evaluate(() => VB.missions.objective().text), /Odessa/);
    const save = await local();
    assert.equal(save.v, 2); assert.equal(save.story, 0); noMemoryGrants(save);
    assert.equal(save.flags.prologue, undefined); assert.equal(save.flags.hush, undefined); assert.equal(save.flags.blade,undefined);
    assert.equal(await p.evaluate(async()=>{const {memoryKit,hushAvailable,bladeAvailable}=await import('/js/prologue-state.js');return !memoryKit(VB.G)&&!hushAvailable(VB.G)&&!bladeAvailable(VB.G)&&VB.P.weapon===0&&VB.P.focus===0&&VB.P.pushCd===0&&VB.P.pullCd===0;}),true,'borrowed kit fully revoked on campaign handoff');
    assert.equal(save.flags.kharuun, undefined, 'the historical visit does not advance Kharuun’s campaign');
    await p.waitForTimeout(1790); await shot('halden');
    await reload(); await click(btn('Continue'));
    assert.equal(await stage(), null);
    assert.match(await p.evaluate(() => VB.missions.objective().text), /Odessa/);

    // Opt-in extended continuity witness: the same naturally completed
    // historical slot, without Skip, test flags, direct movement or new save.
    if (liberation) {
      const state = () => p.evaluate(async () => {
        const {rpgState}=await import('/js/rpg.js'), {journalState}=await import('/js/journal.js'), {G}=VB;
        return {story:G.story,credits:G.credits,access:G.worldAccess.mode,preference:G.startingCredits,
          grant:G.flags.startingCreditsGrant,paid:rpgState().stats['cr.starting-credits']||0,
          chapters:journalState().stats.chapters||0,earned:journalState().stats.earned||0,
          joined:G.joined,first:G.flags.convergence?.first,objective:VB.missions.objective()?.text,
          zone:G.zone,mode:G.mode};
      });
      const begin = await state();
      assert.equal(begin.story,0); assert.equal(begin.credits,0);
      assert.equal(begin.access,'open-world'); assert.equal(begin.preference,10000000);
      assert.deepEqual(begin.grant,{pending:true}); assert.equal(begin.paid,0);
      await bot(); await p.addScriptTag({path:path.join(__dirname,'pilot.js')});
      const play = async (until,ms) => p.evaluate(async ([n,ms]) => {
        const L=await PILOT; L.T.careful=true;
        return L.play(n,ms,2200);
      },[until,ms]);
      const tutorial = await play(1,400000);
      const rewarded = await state();
      console.log('NATURAL CONTEMPORARY TUTORIAL',JSON.stringify({rewarded,result:tutorial}));
      assert.ok(tutorial.done,JSON.stringify(tutorial.now)); assert.equal(rewarded.story,1);
      assert.equal(rewarded.access,'open-world'); assert.notEqual(rewarded.first,true);
      assert.deepEqual(rewarded.grant,{amount:10000000}); assert.equal(rewarded.paid,10000000);
      assert.ok(rewarded.credits>=10000400);
      assert.equal(rewarded.chapters,begin.chapters+1); assert.equal(rewarded.earned,begin.earned+400);
      assert.match(rewarded.objective,/Brannik/);
      await shot('liberation-brannik-objective');
      await reload(); await click(btn('Continue')); await p.sim(.3);
      assert.deepEqual(await state(),rewarded,'actual Continue restores tutorial and exact one-time funding, not prologue replay');
      if (liberationCheckpoint) {
        // Export the same naturally earned Format-2 slot through the actual
        // player-facing title Settings, never synthesize a continuation save.
        await reload(); await click(btn('Settings')); await p.waitForTimeout(220);
        const [download]=await Promise.all([p.waitForEvent('download'),click(btn('Export save'))]);
        const raw=fs.readFileSync(await download.path(),'utf8'), exported=JSON.parse(raw);
        assert.equal(exported.v,2); assert.equal(exported.story,1);
        assert.equal(exported.credits,rewarded.credits);
        assert.deepEqual(exported.flags.startingCreditsGrant,rewarded.grant);
        fs.mkdirSync(path.join(__dirname,'shots'),{recursive:true});
        fs.writeFileSync(path.join(__dirname,'shots','natural-liberation-story1.json'),raw);
        fs.writeFileSync(path.join(__dirname,'shots','natural-liberation-witness.json'),JSON.stringify(rewarded));
        console.log('PASS full natural continuity checkpoint',JSON.stringify({story:exported.story,credits:exported.credits,sha256:require('node:crypto').createHash('sha256').update(raw).digest('hex')}));
        assert.deepEqual(p.errs,[]); return;
      }
      await bot(); await p.addScriptTag({path:path.join(__dirname,'pilot.js')});
      const contact = await play(2,400000);
      const operational = await state();
      console.log('NATURAL LIBERATION CONTACT',JSON.stringify({operational,result:contact}));
      assert.ok(contact.done,JSON.stringify(contact.now)); assert.equal(operational.story,2);
      assert.equal(operational.joined,true); assert.equal(operational.access,'open-world');
      assert.notEqual(operational.first,true); assert.deepEqual(operational.grant,rewarded.grant);
      assert.equal(operational.paid,10000000);
      assert.equal(operational.chapters,rewarded.chapters+1); assert.ok(operational.earned>=rewarded.earned+300,'ordinary resistance chapter reward plus any earned calling rewards, independently of travel costs');
      assert.match(operational.objective,/orbit/i);
      await shot('liberation-first-operational-objective');
      await reload(); await click(btn('Continue')); await p.sim(.3);
      assert.deepEqual(await state(),operational,'actual Continue retains resistance contact and exact balance without a duplicate grant');
      console.log('PASS full historical continuity to contemporary Liberation opening, default Open World, tutorial and contact rewards persist');
    }

    if (touch) {
      for (const k of ['thr', 'stick', 'fire', 'target', 'map']) assert.ok(dogfight.used?.[k] || landed.used?.[k] || drones.used?.[k], k + ' used by touch');
    }
    await reload(); await click(btn('Begin story')); await p.waitForTimeout(220); await pickSlot(2);
    await filmReady(); await click(btn('Skip briefing'));
    assert.equal(await stage(), 'flight', 'skip of the scene still launches the playable lesson');
    await bot();
    // This fixture stops RAF, so advance the first gameplay frames after
    // leaving the briefing before using the newly mounted flight HUD. A real
    // touch must hit the visible Menu control, not a synthetic Escape while
    // body still reports cinematic mode.
    await p.sim(.12);
    if (touch) {
      await p.locator('.tb[data-act="menu"]').tap();
      await p.sim(.06);
    } else {
      await p.evaluate(() => { B.tap('Escape'); B.sim(.06); });
    }
    assert.ok(await p.evaluate(()=>VB.ui.isOpen()),'the gameplay pause menu opened');
    await p.waitForTimeout(220); await click(btn('Skip to Halden Terrace'));
    assert.equal(await stage(), null, 'skip of the whole prologue goes to the normal campaign');
    assert.equal((await local(2)).flags.prologue, undefined);
    assert.equal((await local(1)).story, liberation?2:0);
    await reload(); assert.equal(await btn('New game').count(),0,'no redundant New game option'); await click(btn('Begin story')); await p.waitForTimeout(220); await pickSlot(3);
    await filmReady(); assert.equal(await stage(),'briefing','sole new-story entry opens full cinematic'); await p.skipStory();
    assert.equal(await stage(), null, 'explicit prologue skip preserves other slots');
    assert.equal((await local(3)).flags.prologue, undefined);
    assert.match(await p.evaluate(() => VB.missions.objective().text), /Odessa/);
    assert.deepEqual(p.errs, []);
    console.log(`ok    ${device}: flagship, dispatch, orbital flight and battle, retry, chart and landing, ground defenses, stinger, Skip, Continue and protected new story`);
  } finally {
    await b.close();
  }
})().catch(e => { console.error(e); process.exitCode = 1; });
