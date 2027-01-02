// One continuous passage through ordinary controls: take the wheel, open the throttle, leave the wheel
// with way on, walk the moving deck, fly off it, come back to it and stand on it again.
const touch = process.argv[2] === 'phone', tag = 'capital-underway-' + (touch ? 'phone' : 'desktop');
require('./lib.cjs').run(async p => {
  const run = (s, dt = 1 / 30) => p.sim(s, dt), pause = ms => p.waitForTimeout(ms);
  const input = async (code, id) => { if (touch) await p.tap('[data-act="' + id + '"]'); else await p.keyboard.press(code); await run(.2); await pause(120); };
  const state = () => p.evaluate(async () => {
    const { deck } = await import('/js/capital-frame.js'), G = VB.G, b = deck.berth, v = G.vehicles.find(q => q.owned), helm = b.pl.spots.briefCapitalHelm;
    return { mode: G.mode, at: deck.at.toArray(), heading: deck.heading, speed: deck.vel.length(), aboard: deck.aboard, still: deck.still, prompt: document.querySelector('.prompt')?.textContent || '',
      pos: VB.P.pos.toArray(), base: deck.base.toArray(), craft: v.pos.toArray(), drawn: v.group.position.toArray(), helm: helm.toArray(), geometries: VB.renderer.info.memory.geometries, textures: VB.renderer.info.memory.textures };
  });
  const far = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
  await p.evaluate(() => {
    const G = VB.G; G.story = 99; G.flags.orbit = G.flags.flown = 1; G.flags.capitalFleet = { owned: { sentinel: { owned: true } }, active: 'sentinel' };
    VB.missions.start(); VB.spawnAt('owned-capital-berth', 'space'); for (let i = 0; i < 20; i++) VB.step(1 / 30);
    const h = G.places.find(q => q.id === 'owned-capital-berth').spots.briefCapitalHelm; G.api.placeAtPoint(h.x, h.y, h.z + 1); VB.P.camYaw = 0;
  });
  await run(.5);
  const craft = await p.evaluate(() => { const G = VB.G, pl = G.places.find(q => q.id === 'owned-capital-berth'), v = G.vehicles.find(q => q.owned); return v.zone === 'space' && Math.hypot(v.pos.x - pl.pads[0].x, v.pos.z - pl.pads[0].z) < 1; });
  p.ok(craft, 'the owned craft is on its pad');
  await input('KeyE', 'act');
  p.ok(await p.evaluate(() => document.body.classList.contains('helming')), 'at the wheel');
  await p.shot(tag + '-bridge');
  if(!touch){
    await p.mouse.move(640,400);await run(.1);
    const throttle=async()=>{await p.evaluate(()=>VB.draw());return Number((await p.locator('.helm-gauges > div').nth(1).locator('strong').innerText()).replace('%',''));};
    const wheel=async delta=>{await p.mouse.wheel(0,delta);await pause(70);await run(.1);};
    const start=await throttle();
    for(const mode of ['Steer','Pitch & roll','Thrusters']){
      await wheel(-100);p.ok((await throttle())>start,'capital wheel increases throttle in '+mode);
      await wheel(100);p.ok((await throttle())===start,'capital wheel decreases throttle in '+mode);
      await p.keyboard.press('KeyX');await run(.1);
    }
    p.ok((await p.locator('.helm-panel .helm-keys').innerText()).includes('Controls: Steer'),'all original helm axes restored');
  }
  if (touch) {
    const box = await p.locator('#tl-stick').boundingBox(), x = box.x + box.width * .5, y = box.y + box.height * .55, cdp = await p.context().newCDPSession(p);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + 25, y: y - 50 }] });
    await run(6); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  } else { await p.keyboard.down('KeyW'); await p.keyboard.down('KeyD'); await run(5); await p.keyboard.up('KeyD'); await run(2); await p.keyboard.up('KeyW'); }
  for (const view of ['chase', 'tactical', 'bridge']) {
    if (touch) await p.getByRole('button', { name: /^View/ }).tap(); else await p.keyboard.press('KeyV');
    await run(.3); await p.shot(tag + '-' + view);
  }
  const under = await state(); p.ok(under.speed > 20 && Math.abs(under.heading) > .1, 'under way and turning ' + Math.round(under.speed) + ' m/s');
  if (touch) { await p.getByRole('button', { name: 'Leave the wheel' }).tap(); await run(.2); } else await input('KeyE', 'act');
  const left = await state();
  p.ok(left.mode === 'foot' && left.aboard && left.speed > under.speed * .9 && far(left.at, under.at) < 60 && Math.abs(left.heading - under.heading) < .2, 'leaving the wheel keeps place, heading and way');
  p.ok(far(left.pos, left.helm) < 4, 'standing at the wheel on the physical bridge');
  await p.evaluate(() => { VB.P.camYaw = Math.PI; }); // aft, to the hangar
  await p.keyboard.down('KeyW'); await run(5); await p.keyboard.up('KeyW');
  const walked = await state();
  p.ok(far(walked.pos, left.pos) > 12 && walked.aboard && Math.abs(walked.pos[1] - left.pos[1]) < 1.5, 'walked ' + Math.round(far(walked.pos, left.pos)) + ' m of moving deck');
  p.ok(far(walked.at, left.at) > 80, 'while she travelled ' + Math.round(far(walked.at, left.at)) + ' m');
  p.ok(Math.abs(far(walked.drawn, walked.at) - far(walked.craft, walked.base)) < 3, 'the parked craft rides with her');
  await p.shot(tag + '-walk');
  await p.evaluate(() => { const v = VB.G.vehicles.find(q => q.owned); VB.G.api.placeAtPoint(v.pos.x + 6, v.pos.y, v.pos.z); }); await run(.3);
  await input('KeyE', 'act');
  let s; for (let i = 0; i < 12; i++) { await run(.5); s = await state(); if (s.mode === 'fly') break; if (i === 3) await p.shot(tag + '-launching'); }
  p.ok(s.mode === 'fly' && !s.aboard && far(s.craft, s.at) < 600, 'launched beside the moving ship, ' + Math.round(far(s.craft, s.at)) + ' m from her middle');
  await p.evaluate(() => { const v = VB.G.vehicles.find(q => q.owned); v.thr = 0; }); await run(2); await p.shot(tag + '-outside');
  const out = await state(); p.ok(far(out.at, s.at) > 20, 'she keeps going without you');
  // Bring the craft round to the mouth where she is now, then dock through the prompt.
  await p.evaluate(async () => { const { deck } = await import('/js/capital-frame.js'), v = VB.G.vehicles.find(q => q.owned), m = deck.berth.pl.mouth; v.pos.copy(deck.toWorld(m.clone().setZ(m.z + 150))); v.vel.set(0, 0, 0); });
  await run(.3); await input('KeyE', 'act');
  for (let i = 0; i < 24; i++) { await run(.5); s = await state(); if (s.mode === 'foot') break; }
  p.ok(s.mode === 'foot' && s.aboard && !s.still, 'recovered aboard while under way');
  await run(1); s = await state(); p.ok(far(s.craft, s.base) < 80 && Math.abs(far(s.drawn, s.at) - far(s.craft, s.base)) < 3, 'the craft is back on the moving deck');
  await p.shot(tag + '-aboard');
  // Save and Continue: same place, heading and lever.
  const before = await state(); await p.evaluate(() => VB.G.api.save());
  const saved = await p.evaluate(() => ({ m: VB.G.flags.capitalFleet.mooring, c: VB.G.flags.capitalCommand }));
  p.ok(Math.abs(saved.c.helm.h - before.heading) < .2 && saved.m.length === 2, 'the save holds place and heading ' + JSON.stringify(saved));
}, touch ? { w: 844, h: 390, touch: true, tap: true } : { w: 1100, h: 620 }).then(() => process.exit());
