// Act 2, "The Price of Water", played through input: Hadda sends us east, the Dustrunner takes the road to Verdant Wells, Ondrea and Pike talk, the weir is cleared by gun, the Wells pay, and Hadda hears the terms. Then Sera sells, a reload keeps it, and the other choice (a bargain) is checked.
// node tests/kharuun2.cjs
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
  const { SITES, WELLS } = await p.evaluate(() => import('/js/khland.js').then(m => ({ SITES: m.SITES, WELLS: m.WELLS })));
  const chooseOpt = async re => p.go(async re => {
    for (let i = 0; i < 14; i++) {
      const b = [...document.querySelectorAll('.talk .opts button')].find(b => b.offsetParent && new RegExp(re, 'i').test(b.textContent));
      if (b) { b.click(); await new Promise(r => setTimeout(r, 220)); VB.step(.2); return true; }
      [...document.querySelectorAll('.talk button.next')].find(b => b.offsetParent)?.click(); await new Promise(r => setTimeout(r, 200)); VB.step(.1);
    }
    return false;
  }, re);
  const closeTalk = async () => p.evaluate(async () => { for (let i = 0; i < 12 && VB.ui.isOpen(); i++) { const b = [...document.querySelectorAll('.talk .opts button, .talk button.next')].find(b => b.offsetParent && /Leave|Glad|I will tell/.test(b.textContent)) || [...document.querySelectorAll('.talk button.next')].find(b => b.offsetParent); b?.click(); await new Promise(r => setTimeout(r, 200)); VB.step(.1); } });
  const act = () => p.evaluate(() => ({ ...(VB.G.flags.kharuun?.act2 || {}), credits: VB.G.credits, mode: VB.G.mode }));

  // 1: arrive at Ashwater with "The Dry Line" done and the Dustrunner in the yard
  await p.evaluate(() => { VB.spawnAt('ashwater'); Object.assign(VB.G.flags.kharuun ||= {}, { step: 5, rover: true }); B.sim(1); VB.P.body.p.set(10, .2, 3); B.sim(.5); });
  await talk('Hadda', 'Where do I find her');
  const s1 = await act(); p.ok(s1.step === 1, 'Hadda points us at the Wells: ' + JSON.stringify(s1));
  await closeTalk();
  const obj = await p.go(() => VB.G.api.objective?.() || document.querySelector('.hud .obj, .objective')?.textContent || '');
  console.log('objective text', JSON.stringify(obj));

  // 2: the Dustrunner east along the road to Verdant Wells
  const boarded = await p.go(() => { const h = VB.G.handles.find(h => /Dustrunner/.test(h.label || '')); h?.f(); return { mode: VB.G.mode, vehType: VB.G.veh?.type }; });
  p.ok(boarded.mode === 'drive', 'boarded the Dustrunner: ' + JSON.stringify(boarded));
  for (const [x, z] of [[40, -8], [70, 0], [250, 30], [450, 70], [700, 120], [950, 185], [1200, 250], [1390, 292], [1450, 296]]) await driveTo(x, z, 12, 60);
  const dw = await driveTo(WELLS.x - 40, WELLS.z - 6, 14, 30);
  console.log('drove to Verdant Wells', JSON.stringify(dw));
  p.ok(Math.hypot(dw.pos[0] - WELLS.x, dw.pos[1] - WELLS.z) < 80, 'the road reaches Verdant Wells: ' + JSON.stringify(dw));
  await exitVeh('KeyE');
  await p.shot('kh2_wells');

  // 3: Ondrea, then Pike
  await talk('Ondrea', 'Someone');
  await chooseOpt('I will look into it'); await closeTalk();
  const s2 = await act(); p.ok(s2.step === 2, 'Ondrea sets us on the canal: ' + JSON.stringify(s2));
  await talk('Pike', 'I will go and see'); await closeTalk();
  const s3 = await act(); p.ok(s3.step === 3, 'Pike points to the weir: ' + JSON.stringify(s3));

  // 4: the weir, by foot along the canal bank, and the fight
  await p.evaluate(({ x, z }) => { VB.P.body.p.set(x + 6, .2, z + 40); B.sim(.5); }, SITES.tap);
  const asked = await p.go(async () => {
    let t = 0; for (; t < 30 && !VB.ui.isOpen(); t += .2) { B.key('KeyW', VB.P.pos.z > -180 + 0); B.face(1480, 1, -140, 1); B.sim(.2); await new Promise(r => setTimeout(r, 30)); }
    B.key('KeyW', false); return { open: VB.ui.isOpen(), t: Math.round(t), z: Math.round(VB.P.pos.z) };
  });
  p.ok(asked.open, 'the weir asks what we mean to do: ' + JSON.stringify(asked));
  await chooseOpt('Drive them off');
  const fight = await engage('tap', 120);
  console.log('weir fight', JSON.stringify(fight));
  p.ok(fight.left === 0 && fight.alive, 'the weir is cleared: ' + JSON.stringify(fight));
  await p.shot('kh2_weir');
  await p.evaluate(() => { for (let i = 0; i < 6; i++) VB.step(.2); });
  const s4 = await act(); p.ok(s4.step === 4 && s4.choice === 'fight', 'the objective turns back to the Reckoning: ' + JSON.stringify(s4));

  // 5: pay at the Reckoning, buy from Sera, then take the terms home
  await p.evaluate(({ x, z }) => { VB.P.body.p.set(x, .2, z + 18); B.sim(.5); }, { x: WELLS.x + 2, z: WELLS.z });
  const c0 = (await act()).credits;
  await talk('Ondrea', 'And Ashwater'); await chooseOpt('I will tell her'); await closeTalk();
  const s5 = await act(); p.ok(s5.step === 5 && s5.credits > c0, 'Ondrea pays for the weir: ' + JSON.stringify(s5));
  await talk('Sera', 'Browse wares'); await wait(300);
  const shopOpen = await p.go(() => document.querySelector('.sheeted h2')?.textContent || '');
  p.ok(/Quillon/.test(shopOpen), "Sera's counter opens: " + shopOpen);
  const before = (await act()).credits;
  await p.shot('kh2_shop'); await p.focus('[data-k="row-sunfruit"]'); await p.keyboard.press('Enter'); await wait(250); await p.focus('[data-k="do-buy"]'); await p.keyboard.press('Enter'); await wait(300);
  const after = (await act()).credits; p.ok(after < before, 'bought sunfruit from Sera: ' + before + ' -> ' + after);
  await p.focus('[data-k="close"]'); await p.keyboard.press('Enter'); await wait(300);
  await p.go(() => VB.G.api.save());

  // 6: a reload keeps the act, then the terms go to Hadda
  await p.reload({ waitUntil: 'commit' }); await p.waitForFunction(() => window.VB && !document.getElementById('boot'), null, { polling: 100, timeout: 90000 });
  await p.click('text=Continue'); await wait(600); await addBot();
  const rs = await p.go(() => ({ zone: VB.G.zone, step: VB.G.flags.kharuun?.act2?.step, choice: VB.G.flags.kharuun?.act2?.choice, place: VB.G.api.placeAt(VB.P.pos)?.id }));
  p.ok(rs.zone === 'kharuun' && rs.step === 5 && rs.place === 'wells', 'a reload keeps Act 2 at Verdant Wells: ' + JSON.stringify(rs));
  await p.evaluate(() => { VB.P.body.p.set(10, .2, 3); B.sim(.6); });
  const c1 = (await act()).credits;
  await talk('Hadda', 'Give her the terms'); await closeTalk();
  const s6 = await act(); p.ok(s6.step === 6 && s6.credits > c1, 'Hadda hears the terms and pays: ' + JSON.stringify(s6));

  // 7: the other choice, from a fresh state: the bargain
  await p.evaluate(({ x, z }) => { const a = VB.G.flags.kharuun.act2; a.step = 3; delete a.choice; VB.P.body.p.set(x + 6, .2, z + 120); B.sim(.6); VB.P.body.p.set(x + 6, .2, z + 16); B.sim(.5); }, SITES.tap);   // far first: the question is asked once per visit
  await p.go(async () => { let t = 0; for (; t < 20 && !VB.ui.isOpen(); t += .2) { B.sim(.2); await new Promise(r => setTimeout(r, 30)); } return VB.ui.isOpen(); });
  await chooseOpt('Strike a bargain'); await chooseOpt('Agreed'); await closeTalk();
  await p.evaluate(() => { for (let i = 0; i < 6; i++) VB.step(.2); });
  const s7 = await act(); p.ok(s7.step === 4 && s7.choice === 'deal', 'the bargain moves the objective on without a fight: ' + JSON.stringify(s7));
}, { w: 960, h: 540 }).catch(e => { console.log(e); process.exit(1); });
