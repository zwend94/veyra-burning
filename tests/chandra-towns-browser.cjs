// Chandra's towns in the running game: walk in off the south walk with real
// input, buy from a keeper, take and deliver a parcel, stay inside the shared
// budget, reload, and see the town released behind the visitor.
// node tests/chandra-towns-browser.cjs [touch]
const touch = process.argv[2] === 'touch', tag = 'chandra-towns-' + (touch ? 'touch' : 'desktop');
require('./lib.cjs').run(async p => {
  const act = async () => { if (touch) await p.tap('[data-act="act"]'); else await p.keyboard.press('KeyE'); await p.sim(.2); };
  const talk = p.locator('.talk');
  const pick = async text => { const b = talk.locator('.opts button').filter({ hasText: text }), next = talk.getByRole('button', { name: 'Next', exact: true }); for (let i = 0; i < 8 && !await b.isVisible(); i++) { if (await next.isVisible()) await (touch ? next.tap() : next.click()); await p.waitForTimeout(120); } await (touch ? b.first().tap() : b.first().click()); await p.sim(.2); };
  const stats = () => p.evaluate(() => { VB.draw(); const i = VB.renderer.info; return { draws: i.render.calls, ktris: Math.round(i.render.triangles / 1000), geometries: i.memory.geometries, textures: i.memory.textures }; });
  // Real keys and the real camera (tests/bot.js), in straight clear legs.
  const shut = async () => { const leave = talk.getByRole('button', { name: 'Leave' }).first(), next = talk.getByRole('button', { name: 'Next', exact: true }); for (let i = 0; i < 8 && await p.evaluate(() => VB.ui.isOpen()); i++) { await p.waitForTimeout(250); if (await next.isVisible()) await (touch ? next.tap() : next.click()); else if (await leave.isVisible()) await (touch ? leave.tap() : leave.click()); else await p.keyboard.press('Escape'); await p.sim(.2); } };
  const go = (to, r = 1) => p.evaluate(async ([to, r]) => { const { height } = await import('/js/chandra-data.js'), P = VB.P, B = window.B, d = () => Math.hypot(P.pos.x - to[0], P.pos.z - to[1]); for (let i = 0; i < 300 && d() > r; i++) { B.face(to[0], height(...to) + 1.4, to[1], .6); B.key('KeyW', true); for (let k = 0; k < 6; k++) VB.step(1 / 60); if (i % 12 === 0) await new Promise(f => setTimeout(f, 0)); } B.key('KeyW', false); VB.step(1 / 60); return d() <= r + .5; }, [to, r]);
  const settle = async at => { await p.evaluate(async ([x, z]) => { const { height } = await import('/js/chandra-data.js'); VB.G.api.placeAtPoint(x, height(x, z), z); for (let i = 0; i < 30; i++) { VB.step(1 / 30); await new Promise(r => setTimeout(r, 20)); } }, at); };

  await p.evaluate(async () => { await VB.spawnAt('chandra-votive', 'chandra'); VB.G.credits = 500; for (let i = 0; i < 40; i++) { VB.step(1 / 30); await new Promise(r => setTimeout(r, 25)); } });
  const D = await p.evaluate(async () => { const D = await import('/js/chandra-towns-data.js'); return { door: D.doorstep('bakery'), counter: D.counterFront('bakery'), post: D.doorstep('post'), postCounter: D.counterFront('post') }; });
  await settle([D.door[0], D.door[1] - 5]);
  p.ok(await go(D.door) && await go(D.counter), 'walked from the south walk through the Tallyhouse door to the counter');
  await p.shot(tag + '-bakery');
  await act(); await p.getByText('Bram Tesse').first().waitFor({ timeout: 8000 }); await pick('Browse The Tallyhouse');
  p.ok(await p.getByText('Steam bun').first().isVisible(), 'the Tallyhouse sells its own stock');
  const before = await p.evaluate(() => VB.G.credits);
  await p.waitForTimeout(250); // screens ignore taps for their first moment
  const buy = p.getByRole('button', { name: 'Buy', exact: true }).last(); await (touch ? buy.tap() : buy.click()); await p.sim(.3);
  p.ok(await p.evaluate(() => VB.G.credits) < before, 'a purchase was charged');
  { const close = p.getByRole('button', { name: 'Close', exact: true }).first(); await (touch ? close.tap() : close.click()); await p.sim(.3); }
  await shut();
  p.ok(await go(D.door) && await go([D.door[0], 114]) && await go([D.post[0], 114]) && await go(D.post) && await go(D.postCounter), 'walked along the row into Votive Post');
  await act(); await p.getByText('Ilan Dovey').first().waitFor({ timeout: 8000 }); await pick('Take a parcel round');
  const round = await p.evaluate(() => VB.G.flags.chandraTowns.post.parcels);
  p.ok(round && round.length === 3, 'took a parcel round ' + JSON.stringify(round));
  await shut();
  p.ok(await p.evaluate(() => !VB.ui.isOpen()), 'dialogue closed');
  const drop = await p.evaluate(async id => (await import('/js/chandra-towns-data.js')).drop(id).at, round[0]);
  const paid = await p.evaluate(() => VB.G.credits); await settle([drop[0], drop[1] + 1.3]); await act();
  p.ok(await p.evaluate(() => VB.G.credits) > paid && await p.evaluate(() => VB.G.flags.chandraTowns.post.done > 0), 'delivered the first parcel and was paid');
  await settle([0, 110]);
  const town = await stats(), most = touch ? { draws: 210, ktris: 1460, geometries: 550, textures: 85 } : { draws: 225, ktris: 1460, geometries: 540, textures: 100 };
  p.ok(Object.keys(most).every(k => town[k] <= most[k]), 'Votive inside the shared budget: ' + JSON.stringify(town));
  await p.shot(tag + '-row');
  // The other two towns are held to the same budget, read from their own lanes.
  for (const [name, at] of [['Orchard Rise', [-318, 238]], ['Lakecrest', [291.6, -200]]]) {
    await settle(at);
    const built = await p.evaluate(key => { let n = 0; VB.scene.traverse(o => { if (o.name === 'Chandra town ' + key) n++; }); return n; }, name === 'Lakecrest' ? 'lakecrest' : 'orchard');
    const here = await stats();
    p.ok(built === 1 && Object.keys(most).every(k => here[k] <= most[k]), name + ' built and inside the shared budget: ' + JSON.stringify(here));
    await p.shot(tag + '-' + name.split(' ')[0].toLowerCase());
  }
  await settle([0, 110]);
  const saved = await p.evaluate(() => { VB.G.last = 'chandra-votive'; VB.G.lastZone = 'chandra'; VB.G.api.save(); return Object.values(localStorage).some(v => /"chandraTowns":\{"post"/.test(v)); });
  p.ok(saved, 'town work is in the save');
  await p.evaluate(async () => { await VB.spawnAt('chandra-glasswood', 'chandra'); for (let i = 0; i < 40; i++) VB.step(1 / 30); VB.draw(); });
  p.ok(await p.evaluate(() => { let n = 0; VB.scene.traverse(o => { if (o.name === 'Chandra town votive') n++; }); return n === 0; }), 'Votive is released from the far side of the valley');
  await p.reload(); await p.waitForFunction(() => window.VB && !document.getElementById('boot'), null, { polling: 100, timeout: 90000 }); const cont = p.getByRole('button', { name: /continue/i }).first(); await (touch ? cont.tap() : cont.click()); await p.waitForTimeout(900); await p.sim(.5);
  p.ok(await p.evaluate(() => VB.G.zone === 'chandra' && VB.G.flags.chandraTowns?.post.parcels?.length === 3 && VB.G.flags.chandraTowns.post.done > 0), 'the round survives reload');
}, { w: touch ? 844 : 960, h: touch ? 390 : 540, touch, tap: touch, freePointer: true });
