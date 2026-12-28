// Real DOM keyboard/mouse or touch input through the complete prologue.
// node tests/prologue.cjs [desktop|phone|phone-wide|tablet]
const assert = require('node:assert/strict');
const path = require('node:path');
const { open } = require('./lib.cjs');
const device = process.argv[2] || 'desktop', touch = device !== 'desktop';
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
      } else if (['walk','relay','survey','confront'].includes(which)) {
        if (['relay','survey','confront'].includes(which) && /Send the manifest|Inspect the tally|Speak to Lord Malek/.test(B.prompt())) { stop(); B.tap('KeyE'); B.sim(.06); return { t, stage: VB.prologue.stage, open: VB.ui.isOpen(), alive: VB.P.alive }; }
        if (q) { const err = B.face(q.pos.x, q.pos.y + 1.2, q.pos.z, .7); B.key('KeyW', err < .24); }
      } else if(which==='duel') {
        if(VB.P.weapon!==3){if(B.inp.touch){if(Math.round(t/.06)%6===0)B.tap('KeyQ');}else B.tap('Digit4');}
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
    assert.equal((await local()).flags.prologue, 'briefing');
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
    assert.match(await screen.innerText(), /cannot certify a delivery/);
    await shot('valech');
    await click(btn('Read the dispatch'));
    await shot('dispatch-evidence');
    await click(btn('Unseal the civilian manifest'));
    await click(btn('Take the dispatch'));
    await shot('flagship-exterior');
    await click(btn('Launch the cutter'));
    await bot();
    await p.sim(.1);
    assert.equal(await stage(), 'flight');
    assert.equal(await p.evaluate(() => VB.G.zone), 'space');
    await p.waitForTimeout(1700); await shot('veyra-orbit');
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
    assert.equal((await local()).credits, 250);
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
    if(touch){
      const more=p.getByRole('button',{name:'More touch controls'});
      if(await more.getAttribute('aria-expanded')!=='true')await more.tap();
      for(let i=0;i<3;i++)await pressAction('missile','Digit4');
    } else await pressAction('missile','Digit4');
    await p.sim(.2);
    assert.equal(await p.evaluate(()=>VB.P.weapon===3&&VB.P.bladeK>.8&&VB.P.rig.userData.j.blade.visible),true,'actual ribbon selected, mounted and ignited');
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
    assert.equal(borrowedSave.credits,250,'memory grants no campaign reward');
    await shot('kharuun-relay');

    await reload(); await click(btn('Continue'));
    await bot();
    assert.equal(await stage(), 'walk');
    assert.equal(await p.evaluate(() => VB.G.zone), 'kharuun');
    assert.equal(await p.evaluate(async()=>{const {memoryKit}=await import('/js/prologue-state.js');return memoryKit(VB.G)&&VB.P.focus===VB.P.focusMax&&VB.P.weapon===0;}),true,'Continue restores only borrowed kit, not prior weapon state');
    assert.equal((await runUntil('walk', ['walk'], 18)).stage, 'survey');
    const chooseMemory = async (which,expected,option) => {
      const dialog=await runUntil(which,[which],18);assert.equal(dialog.open,true,JSON.stringify(dialog));
      for(let i=0;i<7&&await p.locator('.talk button.next:visible').count();i++){await p.waitForTimeout(220);await click(p.locator('.talk button.next:visible'));}
      await click(p.locator('.talk button.opt').filter({hasText:option}));assert.equal(await stage(),expected);
    };
    await chooseMemory('survey','defend',/Keep the tally open/);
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
    await reload(); await click(btn('Continue')); await bot(); await p.sim(.12);
    assert.equal(await stage(), 'defend');
    assert.equal(await p.evaluate(()=>[...document.querySelectorAll('.mk.k-enemy')].filter(e=>!e.hidden).length),2,'save/reload recreates exactly two indicators');
    const drones = await runUntil('drones', ['defend'], 30);
    assert.equal(await p.evaluate(()=>[...document.querySelectorAll('.mk.k-enemy')].filter(e=>!e.hidden).length),0,'cleared mission has no enemy indicators');
    assert.equal(drones.stage, 'confront', JSON.stringify(drones));
    await chooseMemory('confront','duel',/Stand between Malek and the relay/);
    await shot('malek-duel');
    const duel=await runUntil('duel',['duel'],50);
    assert.equal(duel.stage,'listen',JSON.stringify(duel));
    assert.equal(await p.evaluate(()=>[...document.querySelectorAll('.mk.k-enemy')].filter(e=>!e.hidden).length),0);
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
    await shot('kharuun-orbital-confrontation');
    await click(btn('Watch the confrontation'));
    await p.sim(2);await shot('kharuun-orbital-crossing');
    await click(btn('Follow the receipt'));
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
    await click(btn('Continue to Halden Terrace'));
    await p.sim(.2);
    assert.equal(await stage(), null);
    assert.equal(await p.evaluate(() => VB.G.zone), 'city');
    assert.match(await p.evaluate(() => VB.missions.objective().text), /Odessa/);
    const save = await local();
    assert.equal(save.v, 2); assert.equal(save.story, 0); assert.equal(save.credits, 250);
    assert.equal(save.flags.prologue, undefined); assert.equal(save.flags.hush, undefined); assert.equal(save.flags.blade,undefined);
    assert.equal(await p.evaluate(async()=>{const {memoryKit,hushAvailable,bladeAvailable}=await import('/js/prologue-state.js');return !memoryKit(VB.G)&&!hushAvailable(VB.G)&&!bladeAvailable(VB.G)&&VB.P.weapon===0&&VB.P.focus===0&&VB.P.pushCd===0&&VB.P.pullCd===0;}),true,'borrowed kit fully revoked on campaign handoff');
    assert.equal(save.flags.kharuun, undefined, 'the historical visit does not advance Kharuun’s campaign');
    await p.waitForTimeout(1790); await shot('halden');
    await reload(); await click(btn('Continue'));
    assert.equal(await stage(), null);
    assert.match(await p.evaluate(() => VB.missions.objective().text), /Odessa/);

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
    assert.equal((await local(1)).story, 0);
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
