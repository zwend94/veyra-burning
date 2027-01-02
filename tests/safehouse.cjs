// Safehouses: a door in each of five districts, buying, the shared stash, the wardrobe, the bed, travel between rooms, and saving.
require('./lib.cjs').run(async p => {
  await p.evaluate(async () => {
    const { G, P } = VB; window.S = await import('/js/safehouse.js'); window.R = await import('/js/rpg.js'); window.W = await import('/js/world.js'); window.I = await import('/js/interiors.js');
    G.story = 99; VB.missions.start(); G.credits = 20000; VB.spawnAt('halden');
    window.H = { run: s => { for (let i = 0; i < s * 30; i++) VB.step(1 / 30); }, door: id => S.doorList().find(q => q.id === id),
      at: q => { VB.G.zone === 'city' || VB.spawnAt(q.id); P.body.p.set(q.front[0], q.front[1] + .1, q.front[2]); P.body.v.set(0, 0, 0); P.pos.set(q.front[0], q.front[1] + 1.1, q.front[2]); H.run(.4); },
      key: code => { for (const c of ['keydown', 'keyup']) { dispatchEvent(new KeyboardEvent(c, { code })); H.run(1 / 30); } }, prompt: () => document.querySelector('.prompt')?.textContent || '',
      press: k => { const b = document.querySelector(`.sheeted [data-k="${k}"]`); if (!b || b.disabled) return false; b.click(); return true; } };
    // inside an owned room: stand at one of its uses (the bed, the map of back doors) by its label
    H.use = (room, label) => I.roomList().find(r => r.id === room).uses.find(u => u.label === label).pos;
    H.stand = pos => { P.body.p.set(pos[0], pos[1] + .1, pos[2]); P.body.v.set(0, 0, 0); P.pos.set(pos[0], pos[1] + 1.1, pos[2]); H.run(.4); };
  });
  // The original five surface homes and the later orbital Crown Suite occupy
  // different zones. Collision queries here use the active city providers.
  const doors = await p.evaluate(() => {
    const list=S.doorList(), city=['sump','halden','anchorage','canopy','glass'], zenith=list.find(q=>q.id==='zenith');
    return { city:list.filter(q=>city.includes(q.id)).map(q => ({ id: q.id, stand: Math.abs(W.groundAt(q.front[0], q.front[1] + .5, q.front[2]) - q.front[1]) < .3, wall: W.solid(q.front[0] - q.out[0] * 1.5, q.front[1] + 1.2, q.front[2] - q.out[1] * 1.5, .2).length > 0 })),
      ids:list.map(q=>q.id).sort(), zenith:!!zenith&&VB.G.handles.some(h=>h.zone==='space'&&h.pos&&h.pos.distanceTo(new VB.P.pos.constructor(...zenith.front))<.01&&/Crown Suite/.test(h.label)) };
  });
  p.ok(doors.ids.join(',')==='anchorage,canopy,glass,halden,sump,zenith' && doors.city.length === 5 && doors.city.every(d => d.stand && d.wall) && doors.zenith, `five city doors with wall and ground, plus separately registered orbital residence ${JSON.stringify(doors)}`);
  const wait = ms => p.waitForTimeout(ms);
  const ask = await p.evaluate(() => { H.at(H.door('halden')); const prompt = H.prompt(); H.key('KeyE'); return { prompt, name: document.querySelector('.panel h2')?.textContent }; });
  p.ok(/for sale/.test(ask.prompt) && /Bakery/.test(ask.name || ''), `the door says what it is and offers the room ${JSON.stringify(ask)}`);
  await wait(200); await p.evaluate(() => { for (let i = 0; i < 4 && !document.querySelector('.panel .opt'); i++) document.querySelector('.panel .next')?.click(); }); await wait(100);
  await p.shot('safehouse-door'); await p.evaluate(() => [...document.querySelectorAll('.panel .opt')].find(b => /Buy it/.test(b.textContent))?.click()); await wait(300);
  const bought = await p.evaluate(() => ({ own: S.owned('halden'), cr: VB.G.credits, open: !!document.querySelector('.sheeted'), frozen: VB.G.frozen }));
  p.ok(bought.own && bought.cr === 18600 && bought.open && bought.frozen, `buying charges once and opens the room ${JSON.stringify(bought)}`);

  const stash = await p.evaluate(() => {
    const it = R.give(R.rollItem('coat', 5, 2)), worn = R.give(R.rollItem('gun', 6, 1)); R.equip(worn.uid); R.addItem('chit', 7); const o = { kits: R.itemCount('medkit'), chits: R.itemCount('chit') };
    H.press('tab-stash'); o.wornKept = !H.press('g' + worn.uid); H.press('g' + it.uid); H.press('Ichit'); o.packGear = R.rpgState().inventory.length; o.chitsAfter = R.itemCount('chit'); o.used = S.stashUsed();
    o.back = H.press('G0') && R.rpgState().inventory.some(i => i.name === it.name); H.press('tchit'); o.chitsOne = R.itemCount('chit'); H.press('all'); o.end = { gear: S.homes().gear.length, chits: S.homes().bag.find(e => e.id === 'chit')?.n, kits: S.homes().bag.find(e => e.id === 'medkit')?.n, pack: R.packUsed() }; return o;
  });
  p.ok(stash.wornKept && stash.chitsAfter === 0 && stash.used === 2 && stash.back && stash.chitsOne === 1, `gear and stacks go in and come out ${JSON.stringify(stash)}`);
  p.ok(stash.end.gear === 1 && stash.end.chits === stash.chits && stash.end.kits === stash.kits && stash.end.pack === 1, 'store all leaves only what is worn, and nothing is lost'); await p.shot('safehouse-stash');

  const coat = await p.evaluate(() => { H.press('tab-wardrobe'); const locked = !H.press('c-crown'), on = H.press('c-garden'), look = VB.P.rig.userData.look.coat; H.press('tab-trophies'); const hooks = document.querySelectorAll('.sheeted .card').length; H.press('tab-travel'); const shut = document.querySelector('[data-k="go-sump"]').disabled; H.press('close'); return { locked, on, look, hooks, shut, inScene: !!VB.P.rig.parent, blade: !!VB.P.rig.userData.j.blade, frozen: VB.G.frozen }; });
  p.ok(coat.locked && coat.on && coat.look === 0x4f6a44 && coat.inScene && coat.blade, `the coat changes and locked coats stay locked ${JSON.stringify(coat)}`); p.ok(coat.shut && !coat.frozen && coat.hooks > 25, 'travel to a room that is not owned is off, and closing resumes play');
  await p.evaluate(() => H.run(1)); await p.shot('safehouse-coat');

  // an owned street door walks into its room (interiors.js initInteriors); the map of back doors is a use inside it
  await p.evaluate(() => { VB.G.flags.homes.own.push('sump'); H.at(H.door('halden')); H.key('KeyE'); }); await wait(900);
  const inside = await p.evaluate(() => ({ y: VB.P.pos.y }));
  p.ok(inside.y > 5500, `an owned street door fades into its room ${JSON.stringify(inside)}`);
  await p.evaluate(() => { H.stand(H.use('home_halden', 'Look at the map of back doors')); H.key('KeyE'); }); await wait(400);
  await p.evaluate(() => H.press('go-sump')); await wait(900);
  const gone = await p.evaluate(() => { H.run(.5); return { place: VB.G.api.dockedAt(), d: Math.hypot(VB.P.pos.x - H.door('sump').front[0], VB.P.pos.z - H.door('sump').front[2]), cr: VB.G.credits }; });
  p.ok(gone.place === 'sump' && gone.d < 1.5 && gone.cr === 18600, `the back door leads to the other room ${JSON.stringify(gone)}`);
  // sleep in the Boiler Loft: in by its street door, then lie down on the bed inside
  await p.evaluate(() => { VB.P.hp = 20; VB.env.t = .5; H.at(H.door('sump')); H.key('KeyE'); }); await wait(900);
  await p.evaluate(() => { H.stand(H.use('home_sump', 'Lie down on the bed')); H.key('KeyE'); }); await wait(400); await p.evaluate(() => H.press('morning')); await wait(900);
  const slept = await p.evaluate(() => ({ hp: VB.P.hp, max: VB.P.maxHp, t: VB.env.t })); p.ok(slept.hp === slept.max && Math.abs(slept.t - .8) < .02, `sleep heals and moves the clock ${JSON.stringify(slept)}`);
  const chased = await p.evaluate(() => { VB.G.heat = 2; H.at(H.door('sump')); H.key('KeyE'); const o = !document.querySelector('.sheeted'); VB.G.api.clearHeat(); return o; }); p.ok(chased, 'no hiding in a room while wanted');

  // uid is a run-time id: rpg.js rpgLoad hands every item a new one, so it is left out of the comparison (cleanGear, rpg.js:212, is the saved shape)
  await p.evaluate(() => VB.G.api.save()); const was = await p.evaluate(() => JSON.stringify(S.homes(), (k, v) => k === 'uid' ? undefined : v));
  await p.reload(); await p.waitForFunction(() => window.VB && !document.getElementById('boot'), null, { polling: 100, timeout: 90000 }); await p.click('text=Continue'); await p.waitForTimeout(400);
  const now = await p.evaluate(async () => { const S = await import('/js/safehouse.js'); return { homes: JSON.stringify(S.homes(), (k, v) => k === 'uid' ? undefined : v), look: VB.P.rig.userData.look.coat }; });
  p.ok(now.homes === was && now.look === 0x4f6a44, `rooms, stash and coat are there after a reload ${JSON.stringify({ same: now.homes === was, look: now.look, was, now: now.homes })}`);
  const bad = await p.evaluate(async () => { const S = await import('/js/safehouse.js'); VB.G.flags.homes = { own: ['halden', 'halden', 'moon'], gear: [null, { slot: 'x' }, 4], bag: [{ id: 'constructor', n: 2 }, { id: 'medkit', n: 'x' }, { id: 'medkit', n: 3 }], coat: 9 }; return S.homes(); });
  p.ok(bad.own.length === 1 && !bad.gear.length && bad.bag.length === 1 && bad.bag[0].n === 3 && bad.coat === 'rust', `nonsense in a save is dropped ${JSON.stringify(bad)}`);
}).catch(e => { console.log(e); process.exit(1); });
