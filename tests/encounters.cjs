// Street encounters on foot. Each is started with missions.encounterJump and played by input: walk next to the
// point, press E, pick through the dialogue with the keyboard, shoot what comes out. Then: nothing left behind
// (job, interaction handles, troops, marker). Also every choice branch, the leash on every encounter, the job
// age and step timers, and the recent-history cooldown of the roll.
require('./lib.cjs').run(async p => {
  await p.evaluate(() => {
    VB.spawnAt('halden'); B.sim(.3);
    window.__t = []; window.__b = []; window.__civ = 0; { const ch = VB.G.civHurt; VB.G.civHurt = (...a) => { __civ++; return ch?.(...a); }; }
    const t = VB.ui.toast, b = VB.ui.banner;
    VB.ui.toast = (x, k) => { __t.push(x); return t(x, k); };
    VB.ui.banner = (x, y) => { __b.push(y); return b(x, y); };
    window.__new = () => VB.G.handles.filter(h => h.zone === 'city' && !__h.has(h));
    // troops the job asked for, not the district's own guards
    const sp = VB.G.api.spawnTroops; window.__job = new Set(); VB.G.api.spawnTroops = (...a) => { const l = sp(...a); for (const e of l) __job.add(e); return l; };
    window.__foes = () => VB.G.ents.filter(e => e.kind === 'troop' && e.alive && __job.has(e) && !__e.has(e));
    // a lost pointer lock pauses the game in the test browser: resume before going on
    window.__run = () => { if (VB.G.frozen) { VB.ui.close(); VB.G.frozen = false; } };
    window.__mark = () => VB.missions.markers().find(k => k.kind === 'job');
  });
  await p.mouse.click(480, 200); await p.waitForTimeout(250);

  // a clean start in a district, remembering what was there before
  const reset = (where = 'halden', credits = 1000) => p.evaluate(([where, credits]) => {
    VB.missions.abandonJob(); VB.ui.close(); VB.G.frozen = false; VB.G.api.clearHeat(); if (!VB.P.alive) VB.G.api.respawn();
    for (const f in VB.G.rpg.standing) VB.G.rpg.standing[f] = 0;
    VB.G.rpg.align = 0; VB.spawnAt(where); VB.P.hp = VB.P.maxHp; B.sim(.3); VB.G.credits = credits;
    window.__h = new Set(VB.G.handles); window.__e = new Set(VB.G.ents); __t.length = 0; __b.length = 0; __civ = 0;
  }, [where, credits]);
  const start = async id => { const ok = await p.evaluate(id => VB.missions.encounterJump(id), id); await p.sim(.4); return ok; };
  const state = () => p.evaluate(() => {
    const job = VB.missions.jobObjective();
    return { job: job && job.title, text: job && job.text, sub: job && job.sub, handles: __new().length, foes: __foes().length, marker: !!__mark(), credits: VB.G.credits, st: { ...VB.G.rpg.standing }, align: VB.G.rpg.align, open: VB.ui.isOpen(), civ: __civ, toasts: __t.slice(), pays: +(/Pays (\d+)/.exec(__b.join(' ')) || [])[1], spoils: __t.reduce((n, x) => n + (+(/destroyed\s+\+(\d+) cr/.exec(x) || [])[1] || 0), 0) };
  });
  const clean = (s, id) => p.ok(!s.job && !s.handles && !s.foes && !s.marker, `${id}: no job, handle, troop or marker left (${s.job || 'none'}, ${s.handles}, ${s.foes}, ${s.marker})`);

  // walk up to the newest point and press E; returns whether a prompt was showing
  const use = () => p.evaluate(() => { __run(); const h = __new()[0]; if (!h) return false;
    const own = () => B.prompt().includes(typeof h.label === 'function' ? h.label() : h.label);
    for (let i = 0; i < 8 && !(i && own()); i++) { const a = i * .785; VB.P.body.p.set(h.pos.x + Math.cos(a), h.pos.y + .1, h.pos.z + Math.sin(a)); B.sim(.1); B.face(h.pos.x, h.pos.y + 1, h.pos.z, 1); B.sim(.1); }
    const q = own(); B.tap('KeyE'); B.sim(.1); return q; });
  const options = () => p.evaluate(() => { const l = document.querySelector('.plate .opts'); return l && !l.hidden ? [...l.querySelectorAll('button.opt')].map(b => ({ t: b.innerText.replace(/\s+/g, ' '), off: b.disabled })) : []; });
  const press = async k => { await p.keyboard.press(k); await p.waitForTimeout(120); };
  // run an open dialogue to its end; `pick` is the option number for the first real choice
  const talk = async pick => {
    for (let i = 0; i < 30 && await p.evaluate(() => VB.ui.isOpen()); i++) {
      if (pick && (await options()).length > 1) { await press(String(pick)); pick = 0; } else await press('e');
    }
    return pick;
  };
  // shoot the troops this encounter brought, aiming with the mouse. Health is held up unless `honest`: whether the
  // bot survives is not what most of these check (pickpocket is fought without it)
  let honest = false;
  const fight = () => p.evaluate(async honest => {
    let t = 0; const c = VB.cam.position; B.mouse(2, true);
    while (t < 60 && VB.P.alive && __foes().length) {
      const e = __foes().sort((a, b) => (b.see ? 1 : 0) - (a.see ? 1 : 0) || a.pos.distanceTo(c) - b.pos.distanceTo(c))[0];
      __run(); if (!honest) VB.P.hp = VB.P.maxHp;
      const wisp = e.type === 'wisp', er = B.face(e.pos.x, e.pos.y + (wisp ? 0 : .2), e.pos.z, wisp ? 1 : .6), far = e.pos.distanceTo(VB.P.pos) > 14 || !e.see;
      B.mouse(0, er < (wisp ? .09 : .06) && e.see !== false); B.key('KeyW', far && er < .3);
      B.key('KeyD', !far && t % 2.6 < 1.3); B.key('KeyA', !far && t % 2.6 >= 1.3);
      B.sim(wisp ? 1 / 30 : .1); t += wisp ? 1 / 30 : .1; await new Promise(r => setTimeout(r));
    }
    B.mouse(0, false); B.mouse(2, false); for (const k of ['KeyW', 'KeyA', 'KeyD']) B.key(k, false);
    B.sim(.3); return VB.P.alive;
  }, honest);
  // go to the job's marker, on a walk point a few metres off it when a fight is waiting there
  const goMark = gap => p.evaluate(gap => {
    __run(); const m = __mark(); if (!m) return;
    const q = m.pos, P = VB.P.pos; if (Math.hypot(P.x - q.x, P.z - q.z) < 3 && !gap) return B.sim(1.5);
    const pl = VB.G.api.place(VB.G.api.dockedAt()), d = n => Math.hypot(n[0] - q.x, n[2] - q.z);
    const n = gap && pl && pl.nodes.filter(n => Math.abs(n[1] - q.y) < 2 && d(n) >= gap).sort((a, b) => d(a) - d(b))[0];
    VB.P.body.p.set(n ? n[0] : q.x + .3, (n ? n[1] : q.y) + .1, n ? n[2] : q.z); B.sim(.5);
  }, gap);
  // play whatever the current step asks until the job is over
  const solve = async (pick, gap = 0) => {
    for (let i = 0; i < 40; i++) {
      const s = await state(); if (!s.job) break;
      if (s.foes) await fight();
      else if (s.handles) { await use(); pick = await talk(pick); }
      else await goMark(/drone|coll|spill|warden|squad|purse|see them|friends/i.test(s.text) ? 6 : gap);
      await p.sim(.2);
    }
    await p.sim(.3);
    return state();
  };

  const ids = await p.evaluate(() => VB.missions.encounterIds()), seen = new Set();
  const only = process.env.ONLY?.split(','), want = k => !only || only.includes(k);
  p.ok(ids.length + 3 + 2 >= 25 && ids.length >= 26, `${ids.length} encounter kinds here; with mugging, distress, skirmish and the two sky calls that is ${ids.length + 5}`);

  // no choice to make (or a talk with one answer): played to the end and paid
  const plain = [
    ['pickpocket', 'halden'], ['drones', 'glass'], ['crates', 'halden'], ['valves', 'sump'], ['parcel', 'halden'], ['speaker', 'halden'], ['runner', 'sump'],
    ['busker', 'pier'], ['debt', 'keelside'], ['patient', 'ward'], ['thesis', 'collegium'], ['burst', 'foundry'], ['escape', 'ward'], ['customs', 'anchorage'], ['lantern', 'pier'],
  ];
  for (const [id, where] of plain) {
    seen.add(id); if (!want(id)) continue;
    await reset(where); honest = id === 'pickpocket';
    p.ok(await start(id) && (await state()).job, `${id}: starts as a job`);
    const s = await solve(); honest = false;
    p.ok(!s.job && s.credits >= 1000 + s.pays, `${id}: completed in ${where} and paid ${s.credits - 1000} of ${s.pays}${s.toasts.length ? ' | ' + s.toasts.slice(-2).join(' / ') : ''}`);
    clean(s, id);
  }

  // the checkpoint, both ways
  seen.add('checkpoint');
  for (const [dom, what] of want('checkpoint') ? [[0, 'waved through'], [-20, 'fought']] : []) {
    await reset(); await p.evaluate(n => { VB.G.rpg.standing.dominion = n; }, dom); await start('checkpoint');
    const mid = await state();
    p.ok(dom < 0 ? mid.text === 'Clear the checkpoint' : mid.handles === 1, `checkpoint ${what}: ${mid.text}`);
    const s = await solve();
    p.ok(!s.job && s.credits === 1000 + s.pays + s.spoils && (dom < 0 ? s.st.dominion < dom && s.st.kindling > 0 : s.st.dominion > 0), `checkpoint ${what}: paid ${s.credits - 1000} (pays ${s.pays}, kills paid ${s.spoils}), dominion ${dom} -> ${s.st.dominion}, kindling ${s.st.kindling}`);
    clean(s, `checkpoint ${what}`);
  }

  // choices. want: net credits from (pays), standing signs, calm (+) or fury (-), and whether the job was paid at all
  const up = 1, dn = -1;
  const branches = [
    ['toll', 'keelside', [
      [1, 'pay', () => -45, { traders: up }, up], [2, 'clear', n => n, { traders: up, syndicate: dn }, up],
      [3, 'share', n => n + 40, { syndicate: up, traders: dn }, dn], [4, 'walk on', () => 0, {}, 0]]],
    ['wallet', 'canopy', [[1, 'return', n => n, { traders: up }, up], [2, 'keep', n => n + 55, { traders: dn }, dn]]],
    ['informer', 'court', [[1, 'kindling', n => n, { kindling: up, dominion: dn }, up], [2, 'sell', n => n + 70, { dominion: up }, dn], [3, 'wipe', n => n - Math.round(n / 2), {}, up]]],
    ['dice', 'pier', [[1, 'call out', n => n, { traders: up }, up], [2, 'buy back', () => -60, { traders: up }, up], [3, 'take a cut', n => n + 45, { syndicate: up, traders: dn }, dn], [4, 'leave', () => 0, {}, 0]]],
    ['trooper', 'ward', [[1, 'medic', () => -70, { dominion: up }, up], [2, 'walk him', n => n, { dominion: up }, up], [3, 'take the cell', () => 0, { dominion: dn }, dn], [4, 'leave', () => 0, {}, 0]]],
    ['marked', 'sump', [[1, 'settle', () => -120, { syndicate: up }, 0], [2, 'fight', n => n, { syndicate: dn }, 0]]],
  ];
  const cells = () => p.evaluate(() => VB.G.rpg.bag?.shield_cell ?? JSON.stringify(VB.G.rpg.bag || {}).split('shield_cell').length - 1);
  for (const [id, where, list] of branches) {
    seen.add(id); if (!want(id)) continue;
    for (const [pick, name, net, st, calm] of list) {
      // the bot's shots can hit a bystander in a crowded street, and hurting or killing a bystander costs alignment and standing by design (combat.js civHurt): replay the branch
      let s, had, tries = 0;
      do { await reset(where); had = await cells(); p.ok(await start(id), `${id}/${name}: starts`); s = await solve(pick); } while (s.civ > 0 && ++tries < 4);
      if (tries) console.log(`note  ${id}/${name}: replayed ${tries} time(s) after the bot hurt a bystander`);
      const moved = Object.entries(st).every(([f, sign]) => Math.sign(s.st[f]) === sign), leaning = calm ? Math.sign(s.align) === calm : true;
      p.ok(!s.job && s.credits - 1000 - s.spoils === net(s.pays), `${id}/${name}: credits ${s.credits - 1000} (pays ${s.pays}, kills paid ${s.spoils}, expected ${net(s.pays)}) | ${s.toasts.slice(-2).join(' / ')}`);
      p.ok(moved && leaning, `${id}/${name}: standing ${JSON.stringify(s.st)}, alignment ${s.align}`);
      if (name === 'take the cell') p.ok(await cells() !== had, `${id}/${name}: a shield cell went into the pack`);
      clean(s, `${id}/${name}`);
    }
  }

  if (want('escape-key')) {
  // leaving a choice with Escape keeps it; unaffordable options are disabled
  const page = async () => { for (let i = 0; i < 10 && (await options()).length < 2; i++) await press('e'); };
  await reset('keelside', 10); await start('toll'); await use(); await page();
  let o = await options();
  p.ok(o.length === 4 && o[0].off && !o[1].off, `toll with 10 credits: paying is disabled (${o.map(x => x.off)})`);
  await press('1');
  p.ok((await state()).open && (await state()).credits === 10, 'toll: pressing the disabled option does nothing');
  await press('Escape'); await p.sim(.3);
  let s = await state();
  p.ok(!s.open && s.job && s.handles === 1, `toll: Escape leaves the job and the point in place (${s.job}, ${s.handles} handle)`);
  await use(); await page(); p.ok((await options()).length === 4, 'toll: E opens the choice again');
  await press('Escape');
  await reset(); await start('speaker'); await use(); await press('Escape'); await p.sim(.3);
  s = await state(); p.ok(s.job && s.handles === 1, 'speaker: Escape in a talk keeps the point');
  p.ok(!(await solve()).job, 'speaker: and the talk can then be finished');
  }

  // the four that have their own way of playing
  seen.add('automaton');
  if (want('automaton')) {
  await reset('collegium'); await start('automaton');
  const a = await p.evaluate(() => { const h = __new()[0], q = h.pos.clone(); B.sim(3); return h.pos.distanceTo(q); });
  p.ok(a > 2, `automaton: it moves (${a.toFixed(1)} m in 3 s)`);
  s = await solve(); p.ok(!s.job && s.credits === 1000 + s.pays, `automaton: caught and paid ${s.credits - 1000}`); clean(s, 'automaton');
  }

  seen.add('vigil');
  if (want('vigil')) {
  await reset('hollow'); await start('vigil'); await goMark();
  await p.evaluate(() => { B.sim(3); B.key('KeyS', true); B.sim(.5); B.key('KeyS', false); });
  s = await state(); p.ok(s.job && parseInt(s.sub) === 0, `vigil: moving starts the count again (${s.sub})`);
  await goMark(); await p.sim(6);
  s = await state(); p.ok(s.job && parseInt(s.sub) >= 5, `vigil: standing still counts (${s.sub})`);
  await p.sim(6);
  s = await state(); p.ok(!s.job && s.credits === 1000 + s.pays && s.align > 0, `vigil: done, paid ${s.credits - 1000}, alignment ${s.align}`); clean(s, 'vigil');
  }

  seen.add('lines');
  if (want('lines')) {
  await reset('drift'); await start('lines');
  s = await state(); p.ok(s.handles === 1 && s.sub === '0 of 4', `lines: one line at a time (${s.handles}, ${s.sub})`);
  s = await solve(); p.ok(!s.job && s.credits === 1000 + s.pays, `lines: tied in order and paid ${s.credits - 1000}`); clean(s, 'lines');
  await reset('drift'); await start('lines'); await p.sim(61, .1);
  s = await state(); p.ok(s.credits === 1000 && s.toasts.some(x => /next district/.test(x)), 'lines: the timer fails it with its message'); clean(s, 'lines timed out');
  }

  seen.add('child');
  if (want('child')) {
  await reset('anchorage'); await start('child');
  p.ok((await state()).handles === 4, 'child: four hiding places');
  s = await solve(); p.ok(!s.job && s.credits === 1000 + s.pays, `child: found and paid ${s.credits - 1000}`); clean(s, 'child');
  }

  p.ok(ids.every(id => seen.has(id)), `every encounter id played (missing: ${ids.filter(id => !seen.has(id))})`);

  if (want('leash')) {
  // the leash, on every encounter: 200 m is fine, past 220 m it fails after a few seconds
  const hold = (dx, secs) => p.evaluate(([dx, secs]) => {
    const h = VB.P.pos.clone(); h.x += dx;
    for (let i = 0; i < secs * 30; i++) { VB.P.body.p.copy(h); VB.P.hp = VB.P.maxHp; VB.step(1 / 30); }
  }, [dx, secs]);
  const bad = [];
  for (const id of ids) {
    await reset(); await start(id); await hold(235, 2);
    const early = await state(); await hold(0, 3);
    const late = await state();
    if (!early.job || late.job || late.handles || late.foes || late.marker || late.credits !== 1000 || !late.toasts.some(x => /Too far away/.test(x))) bad.push(`${id}:${!!early.job}/${!!late.job}/${late.handles}/${late.foes}`);
  }
  p.ok(!bad.length, `leash: all ${ids.length} hold for 2 s at 235 m, fail by 5 s with a message and clean up ${bad.join(' ')}`);
  await reset(); await start('crates'); await hold(190, 8);
  p.ok((await state()).job, 'leash: 190 m away is not too far');
  await reset(); await start('crates');
  await p.evaluate(() => { VB.G.zone = 'space'; VB.missions.update(1 / 60); VB.G.zone = 'city'; });
  s = await state(); p.ok(s.toasts.some(x => /left it all behind/.test(x)), 'leash: changing zone fails it'); clean(s, 'zone change');
  await reset(); await start('crates'); await p.sim(295, .1);
  p.ok((await state()).job, 'leash: still running at 295 s');
  await p.sim(8, .1);
  s = await state(); p.ok(s.toasts.some(x => /moment has passed/.test(x)), 'leash: gone after 300 s'); clean(s, 'aged out');
  }

  // cooldown of the roll, on a module instance of its own with the district and hour set by hand
  const rolls = await p.evaluate(async () => {
    const E = await import('/js/encounters.js'), A = VB.G.api, was = [A.dockedAt, A.timeOfDay, A.rain];
    const run = where => {
      A.dockedAt = () => where; A.timeOfDay = () => .1; A.rain = () => 0;
      const x = E.createEncounters({ worth: () => 0, calm: () => true }), got = [];
      for (let i = 0; i < 600; i++) { const e = x.roll(VB.P.pos.clone(), i); if (e) got.push(e.kind); }
      return got;
    };
    const out = { halden: run('halden'), court: run('court') };
    [A.dockedAt, A.timeOfDay, A.rain] = was;
    return out;
  });
  for (const [where, got] of Object.entries(rolls)) {
    const kinds = new Set(got).size, gap = Math.min(4, kinds - 1);
    const repeats = got.filter((k, i) => got.slice(Math.max(0, i - gap), i).includes(k)).length;
    p.ok(got.length > 200 && kinds >= 2 && !repeats, `cooldown in ${where}: ${got.length} rolls over ${kinds} kinds, ${repeats} repeats within the last ${gap}`);
  }

  // Unknown id is refused without starting anything
  await reset();
  p.ok(!await p.evaluate(() => VB.missions.encounterJump('no-such-encounter')), 'unknown encounter id starts nothing');

  // street events come up where somebody can stand: within reach there is level ground and no wall
  const placed = await p.evaluate(async () => {
    const W = await import('/js/world.js'), out = { n: 0, bad: 0, none: 0 }, P = VB.P, G = VB.G; G.api.clearHeat();
    const stand = q => { for (let i = 0; i < 17; i++) { const a = i * .785, d = i ? (i > 8 ? 2.4 : 1.2) : 0, x = q.x + Math.cos(a) * d, z = q.z + Math.sin(a) * d, g = W.groundAt(x, q.y + .4, z); if (Math.abs(g - (q.y - 1.1)) < 3 && !W.solid(x, g + 1, z, .35, .8).length) return true; } return false; };
    for (const id of ['court', 'sump', 'halden']) { VB.spawnAt(id); B.sim(.1); const pl = G.places.find(q => q.id === id), N = pl.nodes.filter((n, i) => pl.links[i].length);
      for (let i = 0; i < 40; i++) { const k = N[Math.floor(i / 40 * N.length)]; P.body.p.set(k[0], k[1] + .1, k[2]); P.pos.set(k[0], k[1] + 1.1, k[2]); const q = VB.missions.eventJump(); if (!q) { out.none++; continue; } out.n++; if (!stand(q)) out.bad++; } }
    return out;
  });
  p.ok(placed.n > 100 && !placed.bad, `street events are placed where somebody can stand ${JSON.stringify(placed)}`);
}).catch(e => { console.log(e); process.exit(1); });
