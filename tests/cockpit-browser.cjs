// The cockpit by ordinary input: V (or View under More on a phone) sits you in it, the dash follows the ship, and the HUD
// panels it replaces step aside and come back.    node tests/cockpit-browser.cjs [phone] [pictures]
const { run } = require('./lib.cjs'); const phone = process.argv.includes('phone');
run(async p => {
  await p.evaluate(async () => { const { G } = VB; G.story = 99; G.flags.orbit = 1; VB.spawnAt('zenith', 'space'); B.sim(.5); VB.enter(G.vehicles.find(v => v.owned && v.zone === 'space')); for (let i = 0; i < 80 && G.mode !== 'fly'; i++) B.sim(.25); const v = G.veh; v.pos.add({ x: 700, y: 120, z: 500 }); v.vel.set(0, 0, 0);
    // Stage one real native contact through the ordinary ship factory. Random
    // civilian traffic differs across profiles; never seed G.target or fake a lock.
    const { spawnShips } = await import('/js/combat.js'); const at = v.pos.clone().addScaledVector(v.pos.clone().set(0,0,-1).applyQuaternion(v.q),1400);
    spawnShips('stiletto','pirate',1,at,{spread:0,passive:true,name:'Cockpit acceptance contact'}); B.sim(.5); });
  const seen = () => p.evaluate(() => Object.fromEntries(['.bl', '.br', '.radar', '.ret', '#tl-thr', '.tl .obj'].map(q => { const e = document.querySelector(q), s = e && getComputedStyle(e); return [q, !!(e && e.getClientRects().length && s.visibility !== 'hidden')]; })));
  const glass = () => p.evaluate(() => { let m = null; VB.cam.traverse(o => { if (o.name === 'cockpit instruments') m = o; }); return { shown: !!(m && m.parent.visible), hull: !VB.G.veh.group.visible }; });
  const out = await seen(); p.ok(out['.bl'] && out['.radar'], `the chase view keeps its panels ${JSON.stringify(out)}`);
  if (phone) { await p.getByRole('button', { name: 'More touch controls' }).tap(); const b = p.locator('.tb[data-act="view"]'); const r = await b.boundingBox(); p.ok(r && r.width >= 44 && r.height >= 44, `View is a full-size touch control ${JSON.stringify(r)}`); const clash = await p.evaluate(() => { const v = document.querySelector('.tb[data-act="view"]').getBoundingClientRect(); return [...document.querySelectorAll('.tb')].filter(e => e.dataset.act !== 'view' && e.getClientRects().length).filter(e => { const q = e.getBoundingClientRect(); return q.left < v.right - 1 && q.right > v.left + 1 && q.top < v.bottom - 1 && q.bottom > v.top + 1; }).map(e => e.dataset.act); }); p.ok(!clash.length, `View overlaps no other control ${JSON.stringify(clash)}`); await b.tap(); await p.evaluate(() => B.sim(.1)); await p.getByRole('button', { name: 'More touch controls' }).tap(); }
  else await p.evaluate(() => { B.tap('KeyV'); });
  await p.evaluate(() => B.sim(.5)); const g = await glass(), inn = await seen(); p.ok(g.shown && g.hull, `seated, with the dash in front ${JSON.stringify(g)}`);
  const needsRadar = await p.evaluate(() => document.body.classList.contains('cockpit-radar-needed'));
  p.ok(!inn['.bl'] && !inn['.br'] && inn['.radar'] === needsRadar && inn['.ret'] && (!phone || inn['#tl-thr']), `panels the dash repeats are gone; collision radar remains if needed; sight and controls stay ${JSON.stringify({inn,needsRadar})}`);
  const read = () => p.evaluate(() => { B.sim(.4); let u; VB.cam.traverse(o => { if (o.userData.instruments) u = o.userData.instruments; }); return u.redraws; });
  const a = await read();
  if (phone) {
    const th = await p.locator('#tl-thr').boundingBox(), cdp = await p.context().newCDPSession(p);
    p.ok(th && th.height > 28, 'native flight speed control is visible');
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:th.x+th.width/2,y:th.y+16}]});
    await p.sim(2);
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await cdp.detach();
  } else { await p.keyboard.down('KeyW'); await p.sim(2); await p.keyboard.up('KeyW'); }
  const fast = await p.evaluate(() => VB.G.veh.vel.length()), b = await read();
  const beforeTarget = await p.evaluate(() => ({id:VB.G.target?.id??null, eligible:VB.G.ents.filter(e=>e.alive&&!e.inv&&e.kind!=='troop'&&e.faction!=='player'&&e.pos.distanceTo(VB.G.veh.pos)<(e.kind==='sub'?3000:5000)*VB.G.veh.D.sensor).length}));
  if(phone) { await p.getByRole('button',{name:'More touch controls'}).tap(); await p.locator('.tb[data-act="target"]').tap(); await p.getByRole('button',{name:'More touch controls'}).tap(); } else await p.keyboard.press('KeyR');
  await p.sim(.12); const selected = await p.evaluate(() => VB.G.target?.alive===true);
  p.ok(beforeTarget.eligible>0 && selected, 'native Target selects a real eligible orbital contact '+JSON.stringify(beforeTarget));
  const beforeFire = await p.evaluate(() => ({gi:VB.G.veh.gi,heat:VB.G.veh.heat,cd:VB.G.veh.cd}));
  if (phone) {
    const fire = await p.locator('.tb[data-act="fire"]').boundingBox(), cdp = await p.context().newCDPSession(p);
    p.ok(fire && fire.width>=44 && fire.height>=44, 'native Fire is visible and usable');
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:fire.x+fire.width/2,y:fire.y+fire.height/2}]});
    await p.sim(.24); await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]}); await cdp.detach();
  } else { await p.keyboard.down('ControlLeft'); await p.sim(.24); await p.keyboard.up('ControlLeft'); }
  const fired = await p.evaluate(() => ({gi:VB.G.veh.gi,heat:VB.G.veh.heat,cd:VB.G.veh.cd}));
  p.ok(fired.gi>beforeFire.gi && fired.heat>beforeFire.heat, 'native Fire advances actual hardpoint counter and heat '+JSON.stringify({beforeFire,fired}));
  // Explicitly staged hull loss is an instrument readout witness, not a combat pass.
  await p.evaluate(() => { const v = VB.G.veh; v.hull = v.hullMax * .2; }); const c = await read();
  const follow = {a,b,c,fast:Math.round(fast)};
  p.ok(follow.fast > 0 && follow.b > follow.a && follow.c > follow.b, `the dash is redrawn as speed and hull change ${JSON.stringify(follow)}`); await p.waitForTimeout(600); await p.shot('cockpit-' + (phone ? 'phone' : 'desktop'));
  if (phone) { await p.getByRole('button',{name:'More touch controls'}).tap(); await p.locator('.tb[data-act="view"]').tap(); await p.getByRole('button',{name:'More touch controls'}).tap(); } else await p.keyboard.press('KeyV');
  await p.sim(.4); const back = await seen(); p.ok(back['.bl'] && back['.radar'], 'leaving the seat brings the panels back');
  if (process.argv.includes('pictures')) for (const type of ['stiletto', 'mule', 'heron', 'skycar']) { await p.evaluate(async type => { const { VEH } = await import('/js/ships.js'); let d; VB.cam.traverse(o => { if (o.userData.instruments) d = o; }); const v = VB.G.veh; v.type = type; B.tap('KeyV'); B.sim(.4); d.userData.fit(type); B.sim(.5); }, type); await p.waitForTimeout(400); await p.shot('cockpit-' + type); await p.evaluate(() => { B.tap('KeyV'); B.sim(.2); }); }
}, phone ? { w: 844, h: 390, touch: true, tap: true } : { w: 1280, h: 720 });
