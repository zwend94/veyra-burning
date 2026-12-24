// The real round trip to Kharuun, played through input: lift off from Veyra, cross space by flying (not a debug
// teleport), land at Ashwater, run "The Dry Line" by talk, driving and a fight, buy from Nim, save and reload,
// then fly home the same way. node tests/kharuun.cjs
const path = require('path');
require('./lib.cjs').run(async p => {
  const wait = ms => p.waitForTimeout(ms);
  const addBot = async () => { if (!(await p.evaluate(() => !!window.B))) await p.addScriptTag({ path: path.join(__dirname, 'bot.js') }); await p.waitForFunction(() => window.B && B.inp, null, { polling: 50 }); };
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
      const er = B.face(e.pos.x, e.pos.y + .3, e.pos.z, .7);
      B.mouse(0, er < .06); strafe += .1; B.key('KeyD', strafe % 2.4 < 1.2); B.key('KeyA', strafe % 2.4 >= 1.2);
      B.sim(.1); t += .1; await new Promise(r => setTimeout(r));
    }
    B.mouse(0, false); B.mouse(2, false); B.key('KeyD', false); B.key('KeyA', false);
    return { t, left: alive().length, hp: VB.P.hp, alive: VB.P.alive };
  }, [tag, maxT]);
  const talk = async (npcId, wantRe) => p.evaluate(async ([npcId, wantRe]) => {
    const h = VB.G.handles.find(h => new RegExp(npcId, 'i').test(h.label || ''));
    if (!h) return false;
    let t = 0;
    while (t < 20 && Math.hypot(VB.P.pos.x - h.pos.x, VB.P.pos.z - h.pos.z) > 2.6) { B.face(h.pos.x, h.pos.y + 1, h.pos.z, .6); B.key('KeyW', true); VB.step(.2); t += .2; }
    B.key('KeyW', false); VB.step(.1); B.tap('KeyE'); await new Promise(r => setTimeout(r, 60)); VB.step(.1);
    for (let i = 0; i < 20 && VB.ui.isOpen(); i++) { const btn = [...document.querySelectorAll('.talk button.next')].find(b => b.offsetParent); if (btn) btn.click(); else { const opts = [...document.querySelectorAll('.talk .opts button')]; const want = wantRe && opts.find(b => b.offsetParent && new RegExp(wantRe, 'i').test(b.textContent)); (want || opts.find(b => b.offsetParent))?.click(); } await new Promise(r => setTimeout(r, 160)); VB.step(.1); }
    return true;
  }, [npcId, wantRe]);
  const driveTo = async (x, z, near = 10, maxT = 60) => p.evaluate(async ([x, z, near, maxT]) => {
    const v = () => VB.G.veh; let t = 0;
    while (t < maxT && v() && Math.hypot(v().pos.x - x, v().pos.z - z) > near) {
      const vv = v(), yaw = new THREE.Euler().setFromQuaternion(vv.q, 'YXZ').y, fwd = { x: -Math.sin(yaw), z: -Math.cos(yaw) };
      const dx = x - vv.pos.x, dz = z - vv.pos.z, L = Math.hypot(dx, dz) || 1, want = { x: dx / L, z: dz / L };
      const cross = fwd.x * want.z - fwd.z * want.x;
      B.key('KeyA', cross > .08); B.key('KeyD', cross < -.08); B.key('KeyW', true); B.sim(.1); t += .1; await new Promise(r => setTimeout(r));
    }
    B.key('KeyW', false); B.key('KeyA', false); B.key('KeyD', false); VB.step(.3);
    return { t, pos: v() ? [Math.round(v().pos.x), Math.round(v().pos.z)] : null };
  }, [x, z, near, maxT]);
  const exitVeh = async key => p.go(key => { B.tap(key); VB.step(.3); return { mode: VB.G.mode }; }, key);

  await addBot();
  const { KPOS, SITES } = await p.evaluate(() => import('/js/khland.js').then(m => ({ KPOS: m.KPOS, SITES: m.SITES })));
  const { PC } = await p.evaluate(() => import('/js/space.js').then(m => ({ PC: m.PC })));

  // 1: lift off from Veyra with an owned ship, climb into space for real
  await p.evaluate(() => { VB.spawnAt('halden'); const v = VB.G.vehicles.find(v => v.owned); VB.enter(v); });
  await p.shot('kh_liftoff');
  const toSpace = await flyUntilZone([0, 9000, -3000], 'space', { thr: .95, max: 220 });
  console.log('to space', JSON.stringify(toSpace));
  p.ok(toSpace.zone === 'space', 'climbed from Veyra into space for real, ' + toSpace.t + 's');

  // 2: cross space to Kharuun, by proximity, same mechanism as any other crossing
  const toKh = await flyUntilZone([KPOS.x, KPOS.y, KPOS.z], 'kharuun', { thr: 1, max: 420 });
  console.log('to kharuun', JSON.stringify(toKh));
  p.ok(toKh.zone === 'kharuun', 'crossed space to Kharuun for real, ' + toKh.t + 's');
  await p.shot('kh_arrived_space');

  // 3: land near Ashwater (any flat, low, slow approach shows "Land"/"Set down")
  const land = await p.evaluate(async () => {
    const V = VB.P.pos.constructor; let t = 0;
    while (t < 90 && VB.G.veh && VB.G.mode === 'fly') {
      const v = VB.G.veh, tg = new V(0, 5, 0);
      if (v.pos.y < 40 && v.pos.length() < 90 && /Land|Set down/.test(B.prompt())) { B.tap('KeyE'); await new Promise(r => setTimeout(r, 50)); B.sim(3); break; }
      B.flyTo(tg, v.pos.y > 200 ? .8 : v.pos.length() > 200 ? .5 : .15); B.key('Space', v.pos.y < 20);
      B.sim(.1); t += .1; await new Promise(r => setTimeout(r));
    }
    return { t, mode: VB.G.mode, zone: VB.G.zone };
  });
  console.log('landed', JSON.stringify(land));
  const arrived = await p.go(() => ({ mode: VB.G.mode, zone: VB.G.zone, place: VB.G.api.placeAt(VB.P.pos)?.id }));
  p.ok(arrived.mode === 'foot' && arrived.zone === 'kharuun' && arrived.place === 'ashwater', 'landed on foot at Ashwater: ' + JSON.stringify(arrived));
  await p.shot('kh_ashwater');

  // 4: "The Dry Line" by talk, driving and a fight
  await talk('Hadda', 'What do you need');
  p.ok((await p.go(() => VB.G.flags.kharuun?.step)) === 1, 'Hadda sends us to Juno');
  await talk('Juno', 'something faster than legs');
  const r2 = await p.go(() => ({ step: VB.G.flags.kharuun?.step, rover: VB.G.flags.kharuun?.rover }));
  p.ok(r2.step === 2 && r2.rover, 'Juno hands over the Dustrunner: ' + JSON.stringify(r2));

  const boarded = await p.go(() => { const h = VB.G.handles.find(h => /Dustrunner/.test(h.label || '')); h?.f(); return { mode: VB.G.mode, vehType: VB.G.veh?.type }; });
  p.ok(boarded.mode === 'drive' && boarded.vehType === 'rover', 'boarded the Dustrunner: ' + JSON.stringify(boarded));
  const d1 = await driveTo(SITES.wreck.x, SITES.wreck.z, 14);
  console.log('drove to the wreck', JSON.stringify(d1));
  await exitVeh('KeyE');
  const fight = await engage('wreck', 35);
  console.log('wreck fight', JSON.stringify(fight));
  p.ok(fight.left === 0 && fight.alive, 'cleared the scavengers off the coupling: ' + JSON.stringify(fight));
  await p.shot('kh_wreck');

  const back1 = await p.go(async () => {
    const h = VB.G.handles.find(h => /Dustrunner/.test(h.label || '')); let t = 0;
    while (h && t < 20 && !/Board/.test(B.prompt())) { B.face(h.pos.x, h.pos.y, h.pos.z, .6); B.key('KeyW', true); VB.step(.2); t += .2; }
    B.key('KeyW', false); B.tap('KeyE'); VB.step(.2); return { mode: VB.G.mode };
  });
  p.ok(back1.mode === 'drive', 're-boarded the Dustrunner: ' + JSON.stringify(back1));
  const d2 = await driveTo(SITES.mast.x, SITES.mast.z, 12);
  console.log('drove to the mast', JSON.stringify(d2));
  const choice = await p.go(async () => {
    let t = 0; while (t < 4 && !VB.ui.isOpen()) { VB.step(.2); t += .2; await new Promise(r => setTimeout(r, 30)); }
    const opts = [...document.querySelectorAll('.talk .opts button')], b = opts.find(b => b.offsetParent && /Rig it to read dry/i.test(b.textContent));
    b?.click(); VB.step(.3);
    return { step: VB.G.flags.kharuun?.step, choice: VB.G.flags.kharuun?.choice };
  });
  console.log('mast choice', JSON.stringify(choice));
  p.ok(choice.choice === 'rigged' && choice.step === 4, 'rigged the meter to read dry, no fight needed: ' + JSON.stringify(choice));

  const hadda = { x: SITES.well.x + 4.2, z: SITES.well.z - 1.6 };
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
  await p.click('[data-k="row-medkit"]'); await wait(150); await p.click('[data-k="do-buy"]'); await wait(200);
  const after = await p.go(() => VB.G.credits);
  p.ok(after < before, 'bought a medkit from Nim: ' + before + ' -> ' + after);
  await p.click('[data-k="close"]'); await wait(200);

  // 6: save, reload, and find Kharuun progress as it was
  await p.go(() => VB.G.api.save());
  await p.reload(); await p.waitForFunction(() => window.VB && !document.getElementById('boot'), null, { polling: 100, timeout: 90000 });
  await p.click('text=Continue'); await wait(600); await addBot();
  const restored = await p.go(() => ({ zone: VB.G.zone, mode: VB.G.mode, step: VB.G.flags.kharuun?.step, place: VB.G.api.placeAt(VB.P.pos)?.id, credits: VB.G.credits }));
  p.ok(restored.zone === 'kharuun' && restored.step === 5 && restored.place === 'ashwater', 'a reload keeps Kharuun progress: ' + JSON.stringify(restored));

  // 7: fly home to Veyra the same way, by proximity, not a teleport
  await p.evaluate(() => { const v = VB.G.vehicles.find(v => v.owned); VB.enter(v); });
  const toSpace2 = await flyUntilZone([KPOS.x, KPOS.y, KPOS.z + 9000], 'space', { thr: .95, max: 220 });
  p.ok(toSpace2.zone === 'space', 'left Kharuun for space, ' + toSpace2.t + 's');
  const toVeyra = await flyUntilZone([PC.x, PC.y, PC.z], 'city', { thr: 1, max: 420 });
  console.log('back to Veyra', JSON.stringify(toVeyra));
  p.ok(toVeyra.zone === 'city', 'crossed space back to Veyra for real, ' + toVeyra.t + 's');
  await p.shot('kh_home');
}, { w: 960, h: 540 }).catch(e => { console.log(e); process.exit(1); });
