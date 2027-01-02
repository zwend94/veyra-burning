// A capital action played through ordinary controls: orders from the wheel, the broadside, the walk to the hangar,
// a fighter flown into the same battle, back aboard, and a save that keeps what it cost.
// Arguments: desktop | phone, then the action (veyra-cordon | habes-lanterns).
const touch = process.argv[2] === 'phone', id = process.argv[3] || 'veyra-cordon', habes = id.startsWith('habes'), zone = habes ? 'habes-orbit' : 'space', tag = `fleet-${habes ? 'habes' : 'veyra'}-${touch ? 'phone' : 'desktop'}`;
const title = { 'veyra-cordon': 'Break the Cordon', 'habes-lanterns': 'The Lantern Road' }[id];
const assert=require('node:assert/strict');
require('./lib.cjs').run(async p => {
  await p.emulateMedia({reducedMotion:'reduce'});
  const run = (s, dt = 1 / 24) => p.sim(s, dt), pause = ms => p.waitForTimeout(ms);
  const press = async (code, act) => { if (touch) await p.tap(`#touch [data-act="${act}"]`); else await p.keyboard.press(code); await run(.15); await pause(100); };
  // A desktop pilot's mouse is captured, so every button at the wheel also has a key.
  const KEY = { Leave: 'KeyE', Navigation: 'KeyM',  View: 'KeyV', Fleet: 'Digit9', Target: 'KeyR', Launch: 'KeyG', Broadside: 'Digit2' };
  const button = async re => { if (!touch) { await p.keyboard.press(KEY[re.source]); await run(.15); return pause(100); } const b = p.locator('.fleet-panel button:visible, .helm-panel button:visible').filter({ hasText: re }).first(); if (touch) await b.tap(); else await b.click(); await run(.15); };
  const pick = async re => { await p.locator('.panel').first().waitFor({ timeout: 8000 }); await pause(240); const next = p.locator('.panel .btn.next:visible'); for (let i = 0; i < 6 && await next.count(); i++) { await next.click(); await pause(60); } const b = p.locator('.panel .opt').filter({ hasText: re }).first(); await b.waitFor({ timeout: 5000 }); if (touch) await b.tap(); else await b.click(); await pause(120); await run(.1); };
  const state = () => p.evaluate(async () => {
    const { deck } = await import('/js/capital-frame.js'), G = VB.G, f = G.armada, r = f.report(), v = G.vehicles.find(q => q.owned), i = VB.renderer.info;
    return { mode: G.mode, aboard: deck.aboard, at: deck.at.toArray(), hot: f.hot, phase: f.action?.phase, result: f.action?.result || null, ids: f.battle.vessels.map(q => q.id), names: f.battle.vessels.map(q => q.name + ':' + q.faction), own: f.own.length, mark: f.mark?.name, up: r.wings.up, all: r.wings.all, order: f.order,
      hull: f.flag?.hullShare, dmg: f.flag && f.battle.shares(f.flag), craft: v.pos.toArray(), faces: f.flag?.faces.slice(), foe: f.battle.vessels.filter(q => q.angry).map(q => q.hullShare), calls: i.render.calls, tris: i.render.triangles, geo: i.memory.geometries, tex: i.memory.textures };
  });
  await p.evaluate(async zone => {
    const C = await import('/js/capital-command.js'), G = VB.G; G.story = 99; G.flags.orbit = G.flags.flown = 1; G.flags.capitalFleet = { owned: { horizon: { owned: true } }, active: 'horizon', ...(zone === 'space' ? {} : { zone }) };
    G.flags.capitalCommand = { hulls: { horizon: { mods: ['hangar', 'batteries'], wing: ['superiority', 'bomber', 'interceptor', 'superiority', 'bomber'].map((k, i) => ({ id: i + 1, k })) } }, next: 20 };
    for (const h of ['aegis', 'resolute', 'bastion', 'sentinel']) C.addEscort(G, h);
    VB.missions.start(); await VB.spawnAt('owned-capital-berth', zone); for (let i = 0; i < 20; i++) VB.step(1 / 30);
    const h = G.places.find(q => q.id === 'owned-capital-berth').spots.briefCapitalHelm; G.api.placeAtPoint(h.x, h.y, h.z + 1); VB.P.camYaw = 0;
  }, zone);
  await run(4); let s = await state();
  const fleet = s.own; p.ok((touch ? fleet >= 4 : fleet === 5) && !s.hot, fleet - 1 + ' escorts are in the sky with the flagship, at peace'); const idle = s;
  // Rooms are dressed one a drawn frame, and a dressed room opens its glass on the orbit.
  const live = await p.evaluate(async () => { for (let i = 0; i < 14; i++) { VB.step(1 / 60); VB.draw(); } const { deck } = await import('/js/capital-frame.js'); let n = 0; deck.berth.cap.group.traverse(o => { n += o.name === 'live window'; }); return n; });
  p.ok(live > 0, 'the bridge glass is open on the orbit, ' + live + ' live panes');
  await p.shot(tag + '-windows');
  await press('KeyE', 'act'); p.ok(await p.evaluate(() => document.body.classList.contains('helming')), 'at the wheel');
  await button(/View/); await run(.5); await p.shot(tag + '-formation'); await button(/View/); await button(/View/);
  await button(/Fleet/); await pick(/Squadron roster/); await pause(240);
  p.ok(await p.locator('.talk .say span:not(.ghost)').innerText().then(t=>/Kite.*Ada Renn.*Horizon/.test(t)),'actual visible squadron roster identifies the berthed pilot and ship');
  await pick(/Back/);
  await pick(/Actions in this orbit/); await pick(new RegExp(title)); await pause(240); await p.shot(tag + '-brief');
  const briefNext=p.locator('.panel .btn.next:visible'); if(await briefNext.count()){if(touch)await briefNext.tap();else await briefNext.click();await pause(80);}
  p.ok(await p.locator('.talk .say span:not(.ghost)').innerText().then(t=>/Objective:.*Advice:/s.test(t)),'actual visible action briefing includes objective and advice');
  await pick(/Begin/); await pause(200); await run(1);
  for (let i = 0; i < 45 && !(s = await state()).hot; i++) await run(2, 1 / 12);
  p.ok(s.hot && s.phase, 'closed with the enemy: ' + s.names.join(', ')); await run(3);
  await button(/Target/); s = await state(); p.ok(!!s.mark, 'marked ' + s.mark);
  await button(/Launch/); await run(8); s = await state(); p.ok(s.up > 1 && s.up <= 5, s.up + ' of ' + s.all + ' fighters are flying');
  await p.shot(tag + '-bridge'); await button(/View/); await run(.4); await p.shot(tag + '-outside'); await button(/View/); await run(.4); await p.shot(tag + '-overhead'); await button(/View/);
  // Put her side to them and give the word.
  const side = () => p.evaluate(() => { const f = VB.G.armada, s = f.report().side; return JSON.stringify([f.mark?.name, f.mark && Math.round(f.mark.at.distanceTo(f.flag.at)), s, f.enemies().length, f.action?.result]); });
  let fired = false, near = 9e9; for (let i = 0; i < 60 && near > 1900; i++) { if (i % 15 === 1) { const name = await p.evaluate(() => VB.G.armada.mark?.name); if (name) { await button(/Navigation/); await pick(new RegExp('Set course: ' + name)); } } await run(1.5, 1 / 15); near = await p.evaluate(() => { const f = VB.G.armada; const d = v => v.at.distanceTo(f.flag.at); f.setMark(f.enemies().sort((a, b) => d(a) - d(b))[0]); return f.mark ? f.mark.at.distanceTo(f.flag.at) : 9e9; }); }
  // Put the wheel over and hold it there: the stick on a phone, D on a keyboard.
  const cdp = touch && await p.context().newCDPSession(p), box = touch && await p.locator('#tl-stick').boundingBox(), touchAt = (type, dx) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: box.x + box.width / 2 + dx, y: box.y + box.height / 2 }] });
  let over = false; const wheel = async on => { if (on === over) return; over = on; if (!touch) return on ? p.keyboard.down('KeyD') : p.keyboard.up('KeyD'); if (on) { await touchAt('touchStart', 0); await touchAt('touchMove', 48); } else await touchAt('touchEnd', 0); };
  await wheel(true); for (let i = 0; i < 30 && !fired; i++) { await run(.7); fired = await p.evaluate(() => { const r = VB.G.armada.report(); return r.side.bearing > 0 && r.side.range && r.side.ready >= .99; }); if (i > 16) await wheel(false); }
  await wheel(false);
  if (fired) { await button(/Broadside/); await run(.4); fired = await p.evaluate(() => VB.G.armada.report().side.ready < .9); await p.shot(tag + '-broadside'); }
  p.ok(fired, 'the broadside waits for the order and answers it ' + (fired ? '' : Math.round(near) + ' m, ' + await side()));
  // Orders with the battle held still.
  if (!touch) { await press('Digit9'); const t0 = await p.evaluate(() => VB.G.armada.action.clock); await run(2); p.ok(Math.abs(await p.evaluate(() => VB.G.armada.action.clock) - t0) < .1, 'the battle waits while orders are given'); await pick(/Escort orders/); await pick(/All escorts/); await pick(/Attack the marked/); await run(.3); p.ok(await p.evaluate(() => VB.G.armada.own.slice(1).every(v => v.order === 'attack')), 'escorts take the order'); }
  // Leave the wheel, go to the hangar, take a fighter into the same fight.
  const before = await state(); await button(/Leave/); s = await state(); p.ok(s.mode === 'foot' && s.aboard && s.hot && s.ids.filter(i => before.ids.includes(i)).length >= s.ids.length - 1, 'on the bridge again with the battle still going');
  await run(3); await p.shot(tag + '-foot'); s = await state(); p.ok(s.order === 'attack' || s.result, 'the watch fights the ship');
  await p.evaluate(() => { const v = VB.G.vehicles.find(q => q.owned); VB.G.api.placeAtPoint(v.pos.x + 6, v.pos.y, v.pos.z); }); await run(.3); const mid = await state(); await press('KeyE', 'act');
  for (let i = 0; i < 16; i++) { await run(.5); s = await state(); if (s.mode === 'fly') break; }
  await run(.2); s = await state(); p.ok(s.mode === 'fly' && !s.aboard && s.hull <= mid.hull + 1e-6 && s.ids[0] === before.ids[0], 'launched into the same battle ' + JSON.stringify([s.mode, s.aboard, s.hull, mid.hull]) + (s.mode === 'fly' ? '' : await p.evaluate(() => { const G = VB.G, v = G.vehicles.find(q => q.owned); return JSON.stringify([VB.P.alive, VB.P.pos.toArray(), v.pos.toArray(), v.parked, document.querySelector('.prompt')?.textContent, [...document.querySelectorAll('.sheet,.dialog,[role=dialog]')].map(e => e.textContent.slice(0, 60)), G.armada.action?.result, G.armada.flag?.alive]); })));
  await run(2); await p.shot(tag + '-fighter'); const flown = await state(); await run(8); s = await state();
  p.ok(Math.hypot(...s.at.map((v, i) => v - flown.at[i])) > 5 || s.result, 'she fights on without you');
  await p.evaluate(async () => { const { deck } = await import('/js/capital-frame.js'), v = VB.G.vehicles.find(q => q.owned), m = deck.berth.pl.mouth; v.pos.copy(deck.toWorld(m.clone().setZ(m.z + 150))); v.vel.set(0, 0, 0); });
  await run(.3); await press('KeyE', 'act'); for (let i = 0; i < 24; i++) { await run(.5); s = await state(); if (s.mode === 'foot') break; }
  p.ok(s.mode === 'foot' && s.aboard, 'back aboard in the middle of it');
  for (let i = 0; i < 70 && !s.result && s.phase; i++) { await run(4, 1 / 15); s = await state(); }
  // Losing the flagship ends it too: she is under tow and no action is left.
  p.ok(!!s.result || !s.phase, 'the action ends: ' + (s.result || 'lost, under tow') + ', flagship ' + Math.round((s.hull ?? 0) * 100) + '%, ' + s.own + ' ships left'); await p.shot(tag + '-end');
  for (let i = 0; i < 12; i++) { await run(6, 1 / 15); s = await state(); if (i > 1 && !s.up) break; } p.ok(!s.up, 'the fighters are home' + (s.up ? ' ' + await p.evaluate(() => { const f = VB.G.armada; return JSON.stringify([f.battle.hot, f.own.map(v => [v.name, v.wingOrder, v.sortie, v.hangar, Math.round(v.vel.length()), v.wing.map(x => [x.id, !!x.up, !!x.out])]), [...f.wings.up].map(([e, x]) => [x.v.name, x.rec.id, e.homing, e.alive, VB.G.ents.includes(e), e.pos.distanceTo(x.v.at) | 0, e.vel.length() | 0, e.zone, e.ai.st, e.ai.brk])]); }) : ''));
  const told=await p.evaluate(()=>{const d=VB.G.armada.debrief,table=VB.G.flags.squadron||{};return d&&{id:d.def.id,report:d.report,table,saved:Object.keys(table).filter(k=>/^\d+$/.test(k)).length};});
  p.ok(told?.id===id&&told.report.rows.length>0&&told.saved>0&&told.report.rows.every(r=>r.lost?!told.table[r.id]:told.table[r.id]?.sorties===r.sorties),'debrief records each actual sortie, including lost craft, without duplicate pilots');
  await p.evaluate(() => VB.G.api.save()); const kept = await p.evaluate(() => { const C = VB.G.flags.capitalCommand; const r = VB.G.armada.report(); return { afloat: r.own.filter(v => v.alive).length - 1 + r.queue, c: C, dmg: VB.G.armada.battle.shares(VB.G.armada.flag) }; });
  p.ok(JSON.stringify(kept.c.hulls?.horizon?.dmg || {}) === JSON.stringify(kept.dmg) && (kept.c.escorts || []).length === kept.afloat && !(kept.c.hulls?.horizon?.wing || []).some(f => f.out), 'the save holds damage, losses and every surviving fighter ' + JSON.stringify(kept) + s.own);
  const savedSquadron=await p.evaluate(()=>structuredClone(VB.G.flags.squadron));
  await p.reload();await p.waitForFunction(()=>window.VB&&!document.getElementById('boot'),null,{polling:100,timeout:90000});
  const resume=p.getByRole('button',{name:'Continue',exact:true});await resume.waitFor({timeout:15000});if(touch)await resume.tap();else await resume.click();
  await p.waitForFunction(()=>VB.G.mode==='foot'&&!VB.ui.isOpen(),null,{polling:50,timeout:30000});await run(.5);
  const restored=await p.evaluate(()=>({table:VB.G.flags.squadron,report:VB.G.armada.debrief?.report}));
  assert.deepEqual(restored.table,savedSquadron,'ordinary Continue preserves all exact pilot records and last debrief');
  assert.deepEqual(restored.report,told.report,'actual fleet command reload exposes the same exact debrief');
  p.ok(true,'ordinary Continue restores identical pilot records and debrief without additional payout');
  await p.evaluate(()=>{const G=VB.G,h=G.places.find(q=>q.id==='owned-capital-berth')?.spots.briefCapitalHelm;if(!h)throw Error('owned helm unavailable after Continue');G.api.placeAtPoint(h.x,h.y,h.z+1);VB.P.camYaw=0;});
  await run(.4);await press('KeyE','act');p.ok(await p.evaluate(()=>document.body.classList.contains('helming')),'actual restored helm available after Continue');
  await button(/Fleet/);await pick(/Debriefing/);await pause(240);
  p.ok(await p.locator('.talk .say span:not(.ghost)').innerText().then(t=>/Result: objective (met|failed)/.test(t)),'actual restored debrief displays the recorded result');
  await p.shot(tag+'-debrief-continue');
  console.log('  scene: peace ' + idle.calls + ' draws ' + idle.tris + ' tris ' + idle.geo + ' geometries; battle ' + before.calls + ' draws ' + before.tris + ' tris ' + before.geo + ' geometries; after ' + s.geo + ' geometries');
}, touch ? { w: 844, h: 390, touch: true, tap: true } : { w: 1100, h: 620 }).then(() => process.exit());
