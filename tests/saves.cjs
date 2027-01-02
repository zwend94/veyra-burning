// Saves through the real menus: format 1 migration, mid-chapter checkpoints, three slots, export and import, bad files, role-playing data.
const { open } = require('./lib.cjs'), fs = require('fs');
(async () => {
  const [b, p] = await open(); let bad = 0; const ok = (c, t) => { console.log((c ? 'ok    ' : 'FAIL  ') + t); if (!c) bad++; };
  const K = n => 'veyra-burning-2-slot' + n, read = n => p.evaluate(k => JSON.parse(localStorage.getItem(k)), K(n));
  const boot = () => p.waitForFunction(() => window.VB && !document.getElementById('boot'), null, { polling: 100, timeout: 90000 });
  const reload = async () => { await p.reload({ waitUntil: 'commit' }); await boot(); };
  const beat = () => p.waitForTimeout(250); // menus ignore input for their first 180 ms
  const btn = async t => { await beat(); await p.locator('button', { hasText: t }).last().click(); };
  const playing = () => p.waitForFunction(() => VB.G.mode === 'foot', null, { polling: 50, timeout: 10000 });
  // everything a save has to bring back
  const state = () => p.evaluate(async () => { const R = await import('/js/rpg.js'), J = await import('/js/journal.js'), { G } = VB, g = { rpg: R.rpgSave(), journal: J.journalSave() }; delete g.journal.stats; for (const k of ['credits', 'story', 'joined', 'flags', 'upgrades', 'cargo', 'owned', 'ship', 'paint', 'rep', 'last', 'lastZone', 'mods', 'fleet']) g[k] = G[k]; g.step = VB.missions.step(); return JSON.parse(JSON.stringify(g)); });
  try {
    // ---- a save from before slots existed
    const old = { credits: 777, story: 3, joined: true, flags: { flown: 1 }, upgrades: { laser: 2, shield: 1, engine: 0, blaster: 1, pack: 0, missiles: 0 }, cargo: { scrap: 2 }, rep: 5, last: 'glass', t: .3 };
    await p.evaluate(o => { localStorage.clear(); localStorage.setItem('veyra-burning-1', JSON.stringify(o)); }, old); await reload();
    await btn('Continue'); await playing();
    let g = await p.evaluate(() => ({ credits: VB.G.credits, story: VB.G.story, joined: VB.G.joined, laser: VB.G.upgrades.laser, scrap: VB.G.cargo.scrap, last: VB.G.last, lastZone: VB.G.lastZone, zone: VB.G.zone, level: VB.G.rpg.level }));
    ok(g.credits === 777 && g.story === 3 && g.joined && g.laser === 2 && g.scrap === 2 && g.last === 'glass' && g.lastZone === 'city' && g.zone === 'city' && g.level === 1, `a format 1 save continues with everything it held ${JSON.stringify(g)}`);
    const migrated = await read(1);
    ok(migrated.v === 2 && migrated.last==='glass' && migrated.lastZone==='city', 'and is kept as format 2 in slot 1, with the original city scope');
    ok(await p.evaluate(()=>{const p=VB.G.places.find(q=>q.id==='glass'&&q.zone==='city')?.spots.spawn;return !!p&&Math.hypot(VB.P.body.p.x-p.x,VB.P.body.p.z-p.z)<2;}),'legacy Continue physically restores Glass Market spawn, not just its name');

    // ---- a checkpoint in the middle of a chapter
    const cp = await p.evaluate(() => { VB.G.story = 1; let n = 0; for (let k = 1; k < 9 && !n; k++) { VB.missions.start(k); n = VB.missions.step(); } const o = VB.missions.objective(); VB.G.api.save(); return { step: n, text: o.text }; });
    await reload(); await btn('Continue'); await playing();
    const back = await p.evaluate(() => ({ step: VB.missions.step(), text: VB.missions.objective().text, story: VB.G.story }));
    ok(cp.step > 0 && back.story === 1 && back.step === cp.step && back.text === cp.text, `loading resumes at checkpoint ${cp.step}: ${back.text}`);

    // ---- role-playing and journal data
    const put = await p.evaluate(async () => { const R = await import('/js/rpg.js'), J = await import('/js/journal.js'); R.addXp(1200, 'test'); R.learn('keen'); const it = R.give('duel_grip'); R.equip(it.uid); R.shift(-12); R.addStanding('traders', 9); J.unlock('pier'); J.note('A test was here'); VB.G.flags.blade = 1; VB.G.api.save(); return JSON.stringify([R.rpgSave(), J.journalSave().codex, J.log().length]); });
    await reload(); await btn('Continue'); await playing();
    const got = await p.evaluate(async () => { const R = await import('/js/rpg.js'), J = await import('/js/journal.js'); return [JSON.stringify([R.rpgSave(), J.journalSave().codex, J.log().length]), VB.G.flags.blade, R.equippedItem('grip')?.id, R.rank('keen')]; });
    ok(got[0] === put && got[1] === 1 && got[2] === 'duel_grip' && got[3] === 1, 'experience, skills, gear, alignment, standing, codex and log survive a reload');

    // ---- three slots
    await reload(); const one = await read(1); await btn('Begin story'); // leaving the page saves, so read the slot after it
    await btn('Empty'); await p.skipStory(); await playing(); // the last empty one: slot 3
    await p.evaluate(() => { VB.G.credits = 31; VB.G.api.save(); });
    ok(JSON.stringify(await read(1)) === JSON.stringify(one) && (await read(3)).credits === 31 && !(await read(2)), 'a new game in slot 3 leaves slots 1 and 2 alone');
    ok(await p.evaluate(() => VB.G.rpg.level === 1 && !VB.G.flags.blade && !VB.G.rpg.inventory.length), 'a new game starts without the other slot\'s level, blade or gear');
    await reload(); await btn('Load game'); await beat(); await p.locator('button.opt').first().click(); await playing();
    ok(await p.evaluate(c => VB.G.credits === c && VB.G.rpg.level > 1, one.credits), 'Load game opens slot 1');
    await p.evaluate(() => VB.G.api.save()); // Continue and export follow the slot saved last

    // ---- export, then import into another slot
    await reload(); await btn('Settings'); const [dl] = await Promise.all([p.waitForEvent('download'), btn('Export save')]); const text = fs.readFileSync(await dl.path(), 'utf8'), out = JSON.parse(text);
    ok(/slot1\.json$/.test(dl.suggestedFilename()) && out.v === 2 && out.credits === one.credits, `export writes ${dl.suggestedFilename()}`);
    const give = async t => { const [fc] = await Promise.all([p.waitForEvent('filechooser'), btn('Import save')]); await fc.setFiles({ name: 'a.json', mimeType: 'application/json', buffer: Buffer.from(t) }); await p.waitForTimeout(250); };
    const was = await p.evaluate(() => JSON.stringify(localStorage)); let wrong = 0;
    for (const t of ['not json', '[]', 'null', '{"a":1}', '{"v":3,"story":1}', '{"story":-1}', '{"story":1,"credits":"lots"}', '{"story":1,"ship":"toaster"}', '{"story":1,"owned":["toaster"]}']) { await give(t); if (await p.evaluate(() => JSON.stringify(localStorage)) !== was) { wrong++; console.log('  accepted', t); } }
    ok(!wrong, 'files that are not saves are refused and change nothing');
    await p.evaluate(k => { localStorage.removeItem(k); }, K(1)); await give(text); await p.waitForTimeout(100);
    const again = await read(1), strip = o => JSON.stringify({ ...o, at: 0 }); ok(again && strip(again) === strip(out), 'an exported file imports back unchanged');
    await reload(); await btn('Continue'); await playing(); ok(await p.evaluate(c => VB.G.credits === c, one.credits), 'and the imported save plays');

    // ---- leaving saves, and everything the hero owns or has done comes back
    const want = await p.evaluate(async () => {
      const R = await import('/js/rpg.js'), { G } = VB, F = await import('/js/fleet.js'); G.credits = 4321; G.joined = true; G.last = 'glass'; G.lastZone = 'city';
      Object.assign(G.flags, { hush: 1, finds: ['echo-test'], checks: { a_check: 1 }, posts: { halden: 7, glass: 2 }, hushQ: 1 });
      if (!G.owned.includes('heron')) G.owned.push('heron'); const mod = Object.keys(F.MODS).find(k => F.MODS[k].price > 0); G.mods = [mod]; const c = F.fitOf(G, 'heron'); c.pattern = 2; c.colors = [1, 2, 3]; c.mods[F.MODS[mod].slot] = mod;
      R.addItem('stim', 1); return null;
    }).then(() => state());
    await reload(); await btn('Continue'); await playing(); const have = await state();
    ok(JSON.stringify(have) === JSON.stringify(want), `closing the page keeps everything ${JSON.stringify(have) === JSON.stringify(want) ? '' : JSON.stringify([want, have])}`);

    // ---- the wanted level: kept over a reload, as a search that can be escaped; never where it would be unfair
    const wanted = async f => { await p.evaluate(f); await p.evaluate(() => VB.G.api.save()); await reload(); await btn('Continue'); await playing(); return p.evaluate(() => ({ heat: VB.G.heat, hidden: VB.G.hidden, near: VB.G.ents.filter(e => e.alive && e.faction === 'dominion' && e.pos.distanceTo(VB.P.pos) < 60).length, hunt: VB.G.hunt.distanceTo(VB.P.pos), zone: VB.G.zone })); };
    const chased = await wanted(() => { const { G } = VB; G.story = 99; VB.missions.start(); VB.spawnAt('halden'); G.api.clearHeat(); G.api.addHeat(3); });
    ok(chased.heat > 2.5 && chased.heat <= 3, `reloading keeps the wanted level ${JSON.stringify(chased)}`); ok(chased.hidden && !chased.near && chased.hunt < 5, 'patrols search from where the hero wakes, and none is waiting there');
    const lit = () => p.evaluate(() => { VB.step(1 / 60); return document.querySelectorAll('.heat .pip.lit').length; }); ok(await lit() === 3, 'and the HUD shows it');
    const lost = await p.evaluate(() => { const { G, P } = VB; let t = 0; for (; t < 60 && G.heat > 0; t += 1 / 30) { P.hp = P.maxHp; VB.step(1 / 30); } return { t: Math.round(t), heat: G.heat }; }); ok(lost.heat === 0 && lost.t > 5, `it fades by staying out of sight ${JSON.stringify(lost)}`);
    ok((await wanted(() => { VB.G.api.clearHeat(); })).heat === 0, 'no wanted level, none after a reload');
    ok((await wanted(() => { VB.G.api.addHeat(3); VB.P.alive = false; })).heat === 0, 'leaving while down does not keep it: getting up clears it too');
    ok((await wanted(() => { const { G } = VB; G.story = 1; for (let k = 1; k < 9; k++) { VB.missions.start(k); if (VB.missions.fighting()) break; } if (!VB.missions.fighting()) throw new Error('no fight to test with'); G.api.addHeat(3); })).heat === 0, 'a checkpoint inside a fight starts without it');
    const trip = await wanted(() => { const { G } = VB; G.story = 5; VB.missions.start(0); if (!VB.missions.hot() || VB.missions.fighting()) throw new Error('not the quiet hot checkpoint this is about'); VB.spawnAt('halden'); G.api.clearHeat(); G.api.addHeat(4); }); ok(trip.heat > 3.5 && trip.hidden, `a checkpoint on the way somewhere, with no fight, keeps it ${JSON.stringify(trip)}`);
    const space = await wanted(() => { const { G } = VB; G.story = 99; G.joined = true; VB.missions.start(); G.api.addHeat(3); G.last = 'cinder'; G.lastZone = 'space'; }); ok(space.heat === 0 && space.zone === 'space', `nor does it follow into orbit ${JSON.stringify(space)}`);
    const raw = async heat => { await p.evaluate(() => { VB.spawnAt('halden'); VB.G.api.clearHeat(); VB.G.api.save(); }); await reload(); await p.evaluate(([k, heat]) => { const s = JSON.parse(localStorage.getItem(k)); if (heat === undefined) delete s.heat; else s.heat = heat; localStorage.setItem(k, JSON.stringify(s)); }, [K(1), heat]); await btn('Continue'); await playing(); return p.evaluate(() => ({ heat: VB.G.heat, credits: VB.G.credits })); };
    const none = await raw(undefined), junk = await raw('lots'), much = await raw(900); ok(none.heat === 0 && none.credits === 4321 && junk.heat === 0 && junk.credits === 4321 && much.heat <= 5 && much.heat > 4, `old saves, damaged and absurd levels all load ${JSON.stringify([none, junk, much])}`);
    await p.evaluate(() => { VB.G.api.clearHeat(); VB.G.api.save(); });

    // ---- a slot that cannot be read is not empty, and its backup comes back
    await p.evaluate(() => { VB.G.api.save(); }); await reload(); const good = await read(1);
    const wreck = async t => { await p.evaluate(([k, t]) => { localStorage.setItem(k, t); }, [K(1), t]); await reload(); };
    for (const [t, label] of [['{"v":2,"sto', 'Damaged save'], ['{"v":3,"story":1}', 'Made by a newer version'], ['{"v":2,"story":2,"credits":"x"}', 'Damaged save']]) {
      await wreck(t); await btn('Begin story'); await beat(); const row = await p.locator('button.opt').first().textContent();
      ok(row.includes(label) && row.includes('Backup'), `${t} is shown as: ${row}`); await p.locator('button.opt').first().click(); await beat();
      ok(await p.evaluate(([k, t]) => localStorage.getItem(k) === t, [K(1), t]), 'and picking it for a new game asks first');
    }
    await reload(); await btn('Load game'); await beat(); await p.locator('button.opt').first().click(); await btn('Restore'); await beat();
    const mended = await read(1); ok(mended?.v === 2 && mended.credits === good.credits && mended.story === good.story, 'the backup is restored');
    ok(await p.evaluate(k => localStorage.getItem(k + '-damaged') === '{"v":2,"story":2,"credits":"x"}', K(1)), 'and the unreadable data is set aside');

    // ---- another tab played the slot since; storage that refuses
    await reload(); await btn('Continue'); await playing(); await p.evaluate(k => { const s = JSON.parse(localStorage.getItem(k)); s.credits = 9; s.at = Date.now() + 5000; localStorage.setItem(k, JSON.stringify(s)); }, K(1));
    await reload(); ok((await read(1)).credits === 9, 'leaving an old tab does not undo a newer one'); await btn('Continue'); await playing();
    ok(await p.evaluate(() => { const set = Storage.prototype.setItem; Storage.prototype.setItem = () => { throw new Error('full'); }; try { VB.G.api.save(); } finally { Storage.prototype.setItem = set; } return /Could not save/.test(document.body.textContent); }), 'a save that cannot be written says so');
    // Modern same-ID Kharuun recovery remains strictly scoped even when
    // the old Veyra Glass market is simultaneously registered.
    const modern = { ...old, v:2, step:0, lastZone:'kharuun', at:Date.now()+60000 };
    await p.evaluate(({k,s})=>localStorage.setItem(k,JSON.stringify(s)),{k:K(3),s:modern});
    await reload(); await btn('Load game'); await beat(); await p.locator('button.opt').filter({has:p.locator('kbd',{hasText:/^3$/})}).first().click(); await playing();
    const remote = await p.evaluate(()=>{const q=VB.G.places.find(p=>p.id==='glass'&&p.zone==='kharuun')?.spots.spawn;return {id:VB.G.last,zone:VB.G.zone,scope:VB.G.lastZone,d:q?Math.hypot(VB.P.body.p.x-q.x,VB.P.body.p.z-q.z):null};});
    ok(remote.id==='glass'&&remote.zone==='kharuun'&&remote.scope==='kharuun'&&remote.d!==null&&remote.d<2,'modern scoped Continue physically restores the desert Glass Expanse '+JSON.stringify(remote));
    ok(!p.errs.length, 'no page errors');
  } catch (e) { ok(false, e.message.split('\n').slice(0, 4).join(' ')); await p.screenshot({ path: __dirname + '/shots/saves-stopped.png' }); } finally { await b.close(); }
  if (bad) process.exitCode = 1;
})().catch(e => { console.log(e); process.exit(1); });
