// The round trip to Kharuun, played through input: from orbit, skip and fly in, land at Ashwater, run "The Dry Line" by talk, driving and a fight, buy from Nim, save and reload,
// then fly home the same way. node tests/kharuun.cjs
const path = require('path'),assert=require('node:assert/strict'),phone=process.argv.includes('phone'),narrative345=process.argv.includes('--narrative-345'),narrativeOnly=narrative345||process.argv.includes('--narrative-only');
require('./lib.cjs').run(async p => {
  const wait = ms => p.waitForTimeout(ms);
  const addBot = async () => { if (!(await p.evaluate(() => !!window.B))) await p.addScriptTag({ path: path.join(__dirname, 'bot.js') }); await p.waitForFunction(() => window.B && B.inp, null, { polling: 50 }); };
  const click=loc=>phone?loc.tap():loc.click();
  const chooseActual=async(label,expected,noteExpected)=>{
    const option=p.locator('.talk .opts button').filter({hasText:label}),next=p.locator('.talk .next');
    for(let i=0;i<12&&!await option.isVisible();i++){if(await next.isVisible())await click(next);await wait(170);}
    if(expected)assert.match(await p.locator('.talk .say').innerText(),expected);
    if(noteExpected)assert.match(await option.innerText(),noteExpected);
    await click(option);await p.sim(.15);await wait(240);
  };
  const talkActual=async(name)=>{
    assert.ok(await p.evaluate(name=>{const h=VB.G.handles.find(h=>h.label?.includes(name));if(!h)return false;for(let k=0;k<8;k++){const a=k*Math.PI/4;VB.P.body.p.set(h.pos.x+Math.sin(a)*1.8,h.pos.y+.1,h.pos.z+Math.cos(a)*1.8);B.sim(.25);B.face(h.pos.x,h.pos.y+1,h.pos.z,1);B.sim(.1);if(B.prompt()?.includes(name))return true;}return false;},name));
    if(phone)await p.tap('[data-act="act"]');else await p.keyboard.press('KeyE');await p.sim(.2);await wait(240);
  };
  const inquiry=async()=>{
    await talkActual('Warden Hadda Roun');
    const before=await p.evaluate(()=>({flags:JSON.stringify(VB.G.flags.kharuun),credits:VB.G.credits}));
    await chooseActual('Why is water scarce?',/hauler's family/);
    await chooseActual('Return to Hadda',/shared cistern, not a spring/);
    assert.deepEqual(await p.evaluate(()=>({flags:JSON.stringify(VB.G.flags.kharuun),credits:VB.G.credits})),before);
    await chooseActual('Leave');
  };
  if(narrative345){
    // Start from the already completed early local campaign fixture. Every
    // Act III–V narrative callback uses a registered physical interaction and
    // ordinary E/click or touch action/tap, with placements only to isolate travel.
    await p.evaluate(async()=>{VB.G.flags.kharuun={step:5,choice:'cut',rover:true,act2:{step:6,choice:'deal'}};await VB.spawnAt('ashwater','kharuun');});await p.settleScene();
    const initial=await p.evaluate(()=>VB.G.credits);
    await talkActual('Warden Hadda Roun');await chooseActual('Investigate the Forgotten Reach',/spring claim in its margin/);
    await talkActual('Maera Kett');await chooseActual('I will examine the three stones',/households received another demand/);
    for(const label of ['Examine the ringing arch','Examine the metal plate','Examine the listening relief']){await talkActual(label);await chooseActual('Record the observation');}
    await talkActual('Surveyor Tev Dain');await chooseActual('An ancient source of water',/fee that the Reach might pay/);await chooseActual('Leave',/sample label is not proof/);
    await talkActual('Surveyor Tev Dain');await chooseActual('An old structure with no confirmed water source');
    await talkActual('Maera Kett');await chooseActual('Lend a redacted record to both settlements',/revocable account/,/Revocable equal copies/);
    await talkActual('Warden Hadda Roun');await chooseActual('Close the Reach account',/loan can be withdrawn/);
    assert.equal(await p.evaluate(()=>VB.G.credits),initial+620);
    await talkActual('Warden Hadda Roun');await chooseActual('Open Irongrave’s ledger inquiry',/household should not pay twice/);
    for(const town of ['Glass Expanse','Redscar Canyon','Irongrave']){await talkActual('Read '+town+' receipt');await chooseActual('Record the receipt');}
    await talkActual('Yard verifier Cato Merr');await chooseActual('The receipts prove which person took the fee',/Six departed, four arrived, two were returned/);await chooseActual('Leave',/not a warrant to name a culprit/);
    await talkActual('Yard verifier Cato Merr');await chooseActual('Two undelivered containers were billed twice');
    await talkActual('Yard verifier Cato Merr');await chooseActual('Negotiate a witnessed restitution covenant',/redacted correction/,/Witnessed fee correction/);
    await talkActual('Warden Hadda Roun');await chooseActual('Close Irongrave’s account');
    assert.equal(await p.evaluate(()=>VB.G.credits),initial+620+680);
    await talkActual('Warden Hadda Roun');await chooseActual('Convene the water sitting',/freight discrepancy has a local remedy/);
    for(const [name,witness] of [['Salvage clerk Lio Venn',/challenge it without losing/],['Route witness Ressa Darr',/maintenance going between storms/],['Yard verifier Cato Merr',/without shutting the public trade/]]){
      await talkActual(name);await chooseActual('Record the local maintenance request',witness);
    }
    await talkActual('Warden Hadda Roun');await chooseActual('Broker water under a witnessed term',/earlier meter, weir and Reach records stay as written/,/Redscar Canyon filters.*10%/);
    await talkActual('Warden Hadda Roun');await chooseActual('Enter the final local settlement',/Redscar Canyon filters.*10%/);
    assert.ok(await p.evaluate(c=>VB.G.flags.kharuun.act3.choice==='shared'&&VB.G.flags.kharuun.act4.choice==='restitution'&&VB.G.flags.kharuun.act5.choice==='brokered'&&VB.G.flags.kharuun.act5.step===4&&VB.G.credits===c+620+680+840,initial));
    const before=await p.evaluate(()=>({credits:VB.G.credits,flags:JSON.stringify(VB.G.flags.kharuun)}));
    await talkActual('Route witness Ressa Darr');await chooseActual('Leave',/filters at Redscar Canyon \(10%\)/);
    assert.deepEqual(await p.evaluate(()=>({credits:VB.G.credits,flags:JSON.stringify(VB.G.flags.kharuun)})),before);
    console.log('PASS Acts III–V narrative evidence, custody, remedy and witnessed water settlement',phone?'phone':'desktop');return;
  }
  if(narrativeOnly){
    // Existing registered recovery + local contact placement isolate narrative
    // callbacks; no claim of ordinary cross-world flight or full combat.
    await p.evaluate(async()=>{VB.G.flags.kharuun={step:0};await VB.spawnAt('ashwater','kharuun');});await p.settleScene();
    await inquiry();await talkActual('Warden Hadda Roun');await chooseActual('What do you need?');await chooseActual('Leave');
    await talkActual('Juno Karsh');await chooseActual('She said you had something faster than legs',/Broken Back coupling/);
    assert.equal(await p.evaluate(()=>VB.G.flags.kharuun.step),2);
    // Skip the unaffected combat simulation. The recovered meter outcome is
    // exercised through the existing closure and ordinary Hadda interaction.
    await p.evaluate(()=>{VB.G.flags.kharuun.step=4;VB.G.flags.kharuun.choice='rigged';});
    const initial=await p.evaluate(()=>VB.G.credits);
    await talkActual('Warden Hadda Roun');await chooseActual('For the trouble',/out of the public ledger/);
    assert.equal(await p.evaluate(()=>VB.G.credits),initial+600);
    await talkActual('Warden Hadda Roun');await chooseActual('Where do I find her?',/need honest terms/);await chooseActual('Leave');
    await talkActual('Steward Ondrea Vael');await chooseActual('Someone?',/claims more springs than I can prove/);await chooseActual('I will look into it');
    await talkActual('Pike Hollin');await chooseActual('I will go and see',/both count the same bucket/);
    const tap=await p.evaluate(()=>import('/js/khland.js').then(m=>m.SITES.tap));
    await p.evaluate(t=>{VB.P.body.p.set(t.x,0,t.z);B.sim(.2);},tap);await wait(240);
    await chooseActual('Strike a bargain',/Redscar needs a lawful share/);await chooseActual('Agreed',/bucket a day/);await p.sim(.3);
    await talkActual('Steward Ondrea Vael');await chooseActual('And Ashwater?',/smaller Wells payment/);await chooseActual('I will tell her');
    await talkActual('Warden Hadda Roun');await chooseActual('Give her the terms');await chooseActual('Glad to help',/daily bucket for Redscar/);
    assert.ok(await p.evaluate(credits=>VB.G.flags.kharuun.act2.step===6&&VB.G.flags.kharuun.act2.choice==='deal'&&VB.G.credits===credits+600+450+350,initial));
    console.log('PASS local narrative inquiry, existing meter reward and Act II negotiated closure',phone?'phone':'desktop');return;
  }
  const flyUntilZone = async (target, zone, { thr = .9, max = 260 } = {}) => p.evaluate(async ([target, zone, thr, max]) => {
    const V = VB.P.pos.constructor, tg = new V(...target); let t = 0;
    B.key('ShiftLeft', true);
    while (t < max && VB.G.veh && VB.G.zone !== zone) { B.flyTo(tg, thr); B.sim(.1); t += .1; await new Promise(r => setTimeout(r)); }
    B.key('ShiftLeft', false); return { t, zone: VB.G.zone, mode: VB.G.mode };
  }, [target, zone, thr, max]);
  const engage = async (tag, maxT = 30) => p.evaluate(async ([tag, maxT]) => {
    const alive = () => VB.G.ents.filter(e => e.alive && e.khTag === tag);
    let t = 0, strafe = 0; B.mouse(2, true);
    while (t < maxT && alive().length && VB.P.alive) {
      const e = alive().sort((a, b) => a.pos.distanceTo(VB.P.pos) - b.pos.distanceTo(VB.P.pos))[0];
      if (VB.P.hp < 55) B.tap('KeyB');   // a medkit, as a player would
      const er = B.face(e.pos.x, e.pos.y + .3, e.pos.z, .7);
      B.mouse(0, er < .06 && !!e.see); strafe += .1; B.key('KeyW', !e.see || e.pos.distanceTo(VB.P.pos) > 16); B.key('KeyD', strafe % 2.4 < 1.2); B.key('KeyA', strafe % 2.4 >= 1.2);
      B.sim(.1); t += .1; await new Promise(r => setTimeout(r));
    }
    B.mouse(0, false); B.mouse(2, false); B.key('KeyW', false); B.key('KeyD', false); B.key('KeyA', false);
    return { t, left: alive().length, hp: VB.P.hp, alive: VB.P.alive };
  }, [tag, maxT]);
  const talk = async (npcId, wantRe) => p.evaluate(async ([npcId, wantRe]) => {
    const h = VB.G.handles.find(h => new RegExp(npcId, 'i').test(h.label || ''));
    if (!h) return false;
    // stand beside them (the walk there is not what this checks), then talk by the key
    let found = false;
    for (let k = 0; k < 8 && !found; k++) { const a = k * Math.PI / 4; VB.P.body.p.set(h.pos.x + Math.sin(a) * 1.8, h.pos.y + .1, h.pos.z + Math.cos(a) * 1.8); B.sim(.3); B.face(h.pos.x, h.pos.y + 1, h.pos.z, 1); B.sim(.1); found = new RegExp(npcId, 'i').test(B.prompt()); }
    if (!found) return false;
    B.tap('KeyE'); VB.step(.1); await new Promise(r => setTimeout(r, 260)); VB.step(.1);
    for (let i = 0; i < 20 && VB.ui.isOpen(); i++) { const btn = [...document.querySelectorAll('.talk button.next')].find(b => b.offsetParent); if (btn) btn.click(); else { const opts = [...document.querySelectorAll('.talk .opts button')]; const want = wantRe && opts.find(b => b.offsetParent && new RegExp(wantRe, 'i').test(b.textContent)); (want || opts.find(b => b.offsetParent))?.click(); } await new Promise(r => setTimeout(r, 160)); VB.step(.1); }
    return true;
  }, [npcId, wantRe]);
  const driveTo = async (x, z, near = 10, maxT = 60) => p.evaluate(async ([x, z, near, maxT]) => {
    const v = () => VB.G.veh; let t = 0;
    while (t < maxT && v() && Math.hypot(v().pos.x - x, v().pos.z - z) > near) {
      const vv = v(), fwd = new VB.P.pos.constructor(0, 0, -1).applyQuaternion(vv.q);
      const dx = x - vv.pos.x, dz = z - vv.pos.z, L = Math.hypot(dx, dz) || 1, want = { x: dx / L, z: dz / L };
      const cross = fwd.x * want.z - fwd.z * want.x;
      const behind = fwd.x * want.x + fwd.z * want.z < 0; B.key('KeyD', cross > .08 || behind && cross >= 0); B.key('KeyA', cross < -.08 || behind && cross < 0); B.key('KeyW', true); B.sim(.1); t += .1; await new Promise(r => setTimeout(r));
    }
    B.key('KeyW', false); B.key('KeyA', false); B.key('KeyD', false); VB.step(.3);
    return { t, pos: v() ? [Math.round(v().pos.x), Math.round(v().pos.z)] : null };
  }, [x, z, near, maxT]);
  const exitVeh = async key => p.go(key => { B.tap(key); VB.step(.3); return { mode: VB.G.mode }; }, key);

  await addBot();
  const { KPOS, SITES } = await p.evaluate(() => import('/js/khland.js').then(m => ({ KPOS: m.KPOS, SITES: m.SITES })));
  const { PC } = await p.evaluate(() => import('/js/space.js').then(m => ({ PC: m.PC })));

  // the player's own route between worlds: orbit map, skip drive, fly on
  const skipTo = async name => {
    await p.evaluate(() => { B.tap('KeyM'); VB.step(1 / 30); VB.step(1 / 30); }); await wait(400);
    const ok = await p.evaluate(name => { const li = [...document.querySelectorAll('.places li')].find(l => l.querySelector('b')?.innerText.trim().toLowerCase() === name), b = li && [...li.querySelectorAll('button')].find(b => /skip/i.test(b.innerText)); b?.click(); return !!b; }, name); await wait(600);
    await p.evaluate(async () => { for (let i = 0; i < 900 && (VB.G.skip || i < 30); i++) { VB.step(1 / 30); if (i % 30 === 0) await new Promise(r => setTimeout(r)); } });
    return ok;
  };

  // 1: in orbit over Veyra, at the helm
  await p.evaluate(() => { VB.spawnAt('meridian'); const v = VB.G.vehicles.find(v => v.owned); VB.enter(v); B.sim(8); v.pos.set(0, -2900, 0); v.vel.set(0, 0, 0); B.sim(.5); });

  // 2: skip to Kharuun and fly in
  p.ok(await skipTo('kharuun'), 'the orbit map offers a skip to Kharuun');
  await p.shot('kh_orbit');
  const toKh = await flyUntilZone([KPOS.x, KPOS.y, KPOS.z], 'kharuun', { thr: 1, max: 60 });
  p.ok(toKh.zone === 'kharuun', 'flying on reaches Kharuun: ' + JSON.stringify(toKh));
  await wait(900);

  // 3: land near Ashwater (any flat, low, slow approach shows "Land"/"Set down")
  const land = await p.evaluate(async () => {
    const V = VB.P.pos.constructor; let t = 0, why = '';
    while (t < 120 && VB.G.veh && VB.G.mode === 'fly') {
      const v = VB.G.veh, hz = Math.hypot(v.pos.x, v.pos.z - 40);
      why = B.prompt();
      if (/Land|Set down/.test(why) && hz < 75 && v.vel.length() < 25) { B.key('KeyS', false); B.key('KeyC', false); B.tap('KeyE'); B.sim(5); break; }
      if (hz > 70) { B.key('KeyC', false); B.flyTo(new V(0, Math.min(200, 25 + hz * .4), 40), hz > 300 ? .8 : .2); }
      else { B.key('KeyW', false); B.key('KeyS', v.vel.length() > 3); B.key('KeyC', true); }
      B.sim(.1); t += .1; await new Promise(r => setTimeout(r));
    }
    for (const k of ['KeyW', 'KeyS', 'KeyC']) B.key(k, false);
    return { t: Math.round(t), mode: VB.G.mode, why, pos: VB.P.pos.toArray().map(Math.round) };
  });
  console.log('landed', JSON.stringify(land));
  const arrived = await p.go(() => ({ mode: VB.G.mode, zone: VB.G.zone, place: VB.G.api.placeAt(VB.P.pos)?.id }));
  p.ok(arrived.mode === 'foot' && arrived.zone === 'kharuun' && arrived.place === 'ashwater', 'landed on foot at Ashwater: ' + JSON.stringify(arrived));
  await p.shot('kh_ashwater');

  // 4: "The Dry Line" by talk, driving and a fight
  await inquiry();
  await talk('Hadda', 'What do you need');
  p.ok((await p.go(() => VB.G.flags.kharuun?.step)) === 1, 'Hadda sends us to Juno');
  await talk('Juno', 'something faster than legs');
  const r2 = await p.go(() => ({ step: VB.G.flags.kharuun?.step, rover: VB.G.flags.kharuun?.rover }));
  p.ok(r2.step === 2 && r2.rover, 'Juno hands over the Dustrunner: ' + JSON.stringify(r2));

  const boarded = await p.go(() => { const h = VB.G.handles.find(h => /Dustrunner/.test(h.label || '')); h?.f(); return { mode: VB.G.mode, vehType: VB.G.veh?.type }; });
  p.ok(boarded.mode === 'drive' && boarded.vehType === 'rover', 'boarded the Dustrunner: ' + JSON.stringify(boarded));
  // out by the east gate and along the road, as a player would
  for (const [x, z] of [[40, -8], [70, 0], [190, -46], [300, -150], [404, -236]]) await driveTo(x, z, 9, 40);
  const d1 = await driveTo(SITES.wreck.x, SITES.wreck.z, 16);
  console.log('drove to the wreck', JSON.stringify(d1));
  await exitVeh('KeyE');
  // start on the open side of the wreck (walking round it is not what this checks)
  await p.evaluate(() => { VB.P.body.p.set(440, .2, -222); B.sim(.5); });
  const fight = await engage('wreck', 120);
  console.log('wreck fight', JSON.stringify(fight));
  p.ok(fight.left === 0 && fight.alive, 'cleared the scavengers off the coupling: ' + JSON.stringify(fight));
  await p.shot('kh_wreck');

  const back1 = await p.go(async () => {
    const h = VB.G.handles.find(h => /Dustrunner/.test(h.label || ''));
    for (let k = 0; k < 8 && h && !/Board/.test(B.prompt()); k++) { const a = k * Math.PI / 4; VB.P.body.p.set(h.pos.x + Math.sin(a) * 3, h.pos.y + .2, h.pos.z + Math.cos(a) * 3); B.sim(.4); }
    B.tap('KeyE'); VB.step(.2); return { mode: VB.G.mode };
  });
  p.ok(back1.mode === 'drive', 're-boarded the Dustrunner: ' + JSON.stringify(back1));
  const d2 = await driveTo(SITES.mast.x, SITES.mast.z, 12);
  console.log('drove to the mast', JSON.stringify(d2));
  const choice = await p.go(async () => {
    let t = 0; while (t < 4 && !VB.ui.isOpen()) { VB.step(.2); t += .2; await new Promise(r => setTimeout(r, 30)); }
    for (let i = 0; i < 12; i++) {
      const b = [...document.querySelectorAll('.talk .opts button')].find(b => b.offsetParent && /Rig it to read dry/i.test(b.textContent));
      if (b) { b.click(); break; }
      [...document.querySelectorAll('.talk button.next')].find(b => b.offsetParent)?.click(); await new Promise(r => setTimeout(r, 200)); VB.step(.1);
    }
    await new Promise(r => setTimeout(r, 200)); VB.step(.3);
    return { step: VB.G.flags.kharuun?.step, choice: VB.G.flags.kharuun?.choice };
  });
  console.log('mast choice', JSON.stringify(choice));
  p.ok(choice.choice === 'rigged' && choice.step === 4, 'rigged the meter to read dry, no fight needed: ' + JSON.stringify(choice));

  const hadda = SITES.warden;
  for (const [x, z] of [[-270, -380], [-150, -250], [20, -210], [96, -92], [70, 0], [34, 0]]) await driveTo(x, z, 9, 40);
  const d3 = await driveTo(hadda.x, hadda.z, 10);
  console.log('drove back to the well', JSON.stringify(d3));
  await exitVeh('KeyE');
  await talk('Hadda', 'For the trouble');
  const done = await p.go(() => ({ step: VB.G.flags.kharuun?.step, credits: VB.G.credits }));
  p.ok(done.step === 5, "'The Dry Line' is complete: " + JSON.stringify(done));
  await p.shot('kh_mission_done');

  // 5: buy from Nim
  await talk('Nim', 'Browse wares');
  await wait(300);
  const shopOpen = await p.go(() => document.querySelector('.sheeted h2')?.textContent || '');
  p.ok(/Tarry/.test(shopOpen), "Nim's counter opens: " + shopOpen);
  const before = await p.go(() => VB.G.credits);
  await p.shot('kh_shop'); await p.focus('[data-k="row-medkit"]'); await p.keyboard.press('Enter'); await wait(250); await p.focus('[data-k="do-buy"]'); await p.keyboard.press('Enter'); await wait(300);
  const after = await p.go(() => VB.G.credits);
  p.ok(after < before, 'bought a medkit from Nim: ' + before + ' -> ' + after);
  await p.focus('[data-k="close"]'); await p.keyboard.press('Enter'); await wait(300);

  // 6: save, reload, and find Kharuun progress as it was
  await p.go(() => VB.G.api.save());
  await p.reload({ waitUntil: 'commit' }); await p.waitForFunction(() => window.VB && !document.getElementById('boot'), null, { polling: 100, timeout: 90000 });
  await p.click('text=Continue'); await wait(600); await addBot();
  const restored = await p.go(() => ({ zone: VB.G.zone, mode: VB.G.mode, step: VB.G.flags.kharuun?.step, place: VB.G.api.placeAt(VB.P.pos)?.id, credits: VB.G.credits }));
  p.ok(restored.zone === 'kharuun' && restored.step === 5 && restored.place === 'ashwater', 'a reload keeps Kharuun progress: ' + JSON.stringify(restored));

  // 7: fly home to Veyra the same way, by proximity, not a teleport
  await p.evaluate(() => { const v = VB.G.vehicles.find(v => v.owned); VB.enter(v); });
  const toSpace2 = await p.evaluate(async () => { let t = 0; const V = VB.P.pos.constructor; B.sim(1); while (t < 90 && VB.G.zone === 'kharuun' && VB.G.veh) { const v = VB.G.veh; B.key('Space', true); B.flyTo(new V(v.pos.x, v.pos.y + 600, v.pos.z - 600), .9); B.sim(.1); t += .1; await new Promise(r => setTimeout(r)); } B.key('Space', false); return { t: Math.round(t), zone: VB.G.zone }; });
  p.ok(toSpace2.zone === 'kharuun-orbit', 'climbed from Kharuun into orbit: ' + JSON.stringify(toSpace2));
  await wait(900);
  p.ok(await skipTo('veyra'), 'the orbit map offers a skip to Veyra');
  const toVeyra = await flyUntilZone([PC.x, PC.y, PC.z], 'city', { thr: 1, max: 120 });
  console.log('back to Veyra', JSON.stringify(toVeyra));
  p.ok(toVeyra.zone === 'city', 'dived back to Veyra, ' + toVeyra.t + 's');
  await p.shot('kh_home');
}, { w: phone?844:960, h:phone?390:540, touch:phone,tap:phone,freePointer:narrativeOnly }).catch(e => { console.log(e); process.exit(1); });
