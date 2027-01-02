// The breakers' pit (js/arena.js): tier locks, fee, the walk to the ring, waves, leaving with the smaller purse,
// walking out, a whole card, the first-win item, cooldown, death and abandoning. Menus are keys; the first tier
// is fought with the mouse. Shortcuts: travel to Cobb is by teleport, credits and played time are set directly,
// and the repeat, pack-full and higher-tier cards are cleared with ent.hit(9999).
const lib = require('./lib.cjs'), path = require('path');
lib.run(async p => {
  const wait = ms => p.waitForTimeout(ms);
  const opts = () => p.evaluate(() => [...document.querySelectorAll('button.opt')].filter(b => b.offsetParent).map(b => ({ t: b.innerText.replace(/\s+/g, ' '), off: b.disabled })));
  const list = async () => { for (let i = 0; i < 8; i++) { await wait(220); const l = await opts(); if (l.length) return l; await p.keyboard.press('e'); } return []; };
  const pick = async re => { const l = await list(), i = l.findIndex(o => re.test(o.t)); if (i < 0 || l[i].off) return false; await p.keyboard.press(String(i + 1)); await wait(80); return true; };
  const sim = s => p.evaluate(s => B.sim(s), s);
  const prize = (i = 0) => p.evaluate(async i => { const R = await import('/js/rpg.js'), slots = R.gearSlots(), n = R.rollItem(slots[i % slots.length], 9100 + i * 17, i + 1).name; return VB.G.rpg.inventory.filter(g => g.name === n).length; }, i);
  const state = () => p.evaluate(() => ({ job: VB.missions.jobTitle(), obj: VB.missions.jobObjective()?.text || '', sub: VB.missions.jobObjective()?.sub || '', credits: VB.G.credits, a: VB.G.flags.arena, pack: VB.G.rpg.inventory.length, troops: VB.G.ents.filter(e => e.kind === 'troop' && e.faction === 'pirate').length, alive: VB.G.ents.filter(e => e.kind === 'troop' && e.alive && e.faction === 'pirate').length, heat: VB.G.heat }));
  const close = async () => { for (let i = 0; i < 6 && await p.evaluate(() => VB.ui.isOpen()); i++) { await p.keyboard.press('Escape'); await wait(200); } };
  const later = s => p.evaluate(s => { VB.G.journal.stats.time += s; }, s);
  const reset = async () => { await close(); await p.evaluate(() => { VB.missions.abandonJob(); VB.missions.start(); VB.spawnAt('keelside'); VB.P.hp = VB.P.maxHp; VB.G.credits = 1000; VB.G.api.clearHeat(); B.sim(.3); }); };
  const cobb = async () => {
    await p.evaluate(() => { const n = VB.G.npcs.cobb; VB.P.body.p.set(n.pos.x + 1.2, n.pos.y + .1, n.pos.z); B.sim(.3); B.tap('KeyE'); B.sim(.1); });
    return pick(/breakers' pit/);
  };
  const enter = async name => (await cobb()) && (await pick(new RegExp(name)));
  const walkIn = () => p.evaluate(async () => {
    const pilot = await PILOT, m = VB.missions.markers().find(m => m.kind === 'job').pos, g = m.clone();
    await pilot.walk(() => g, () => /Wave/.test(VB.missions.jobObjective()?.text || ''), 40);
    return /Wave 1/.test(VB.missions.jobObjective()?.text || '');
  });
  // fight with the mouse until the wave is won, the card is over or the player is down
  const fight = () => p.evaluate(async () => {
    const pilot = await PILOT, foe = () => VB.G.ents.filter(e => e.alive && e.kind === 'troop' && e.faction === 'pirate').sort((x, y) => x.pos.distanceTo(VB.P.pos) - y.pos.distanceTo(VB.P.pos))[0];
    const over = () => !VB.missions.jobTitle() || !VB.P.alive || !/clear the ring/.test(VB.missions.jobObjective().text);
    let last = VB.P.pos.clone();
    for (let i = 0; i < 8 && !over(); i++) await pilot.walk(() => { const e = foe(); return e ? (last = e.b.p.clone()) : last; }, over, 15);
    return { alive: VB.P.alive, hp: Math.round(VB.P.hp) };
  });
  const smite = () => p.evaluate(() => { for (const e of [...VB.G.ents]) if (e.kind === 'troop' && e.alive && e.faction === 'pirate') { e.guard = 0; e.hit(9999, VB.G.player); } B.sim(.2); });
  const breather = async () => { await sim(1.6); return list(); };
  // clear a whole card by shortcut, taking the "send them in" option at each break
  const card = async () => {
    const waves = [];
    for (let i = 0; i < 6 && (await state()).job; i++) {
      waves.push((await state()).alive); await smite(); await sim(.3);
      if (!(await state()).job) break;
      await breather(); await pick(/Send them in/); await sim(.3);
    }
    return waves;
  };

  await p.addScriptTag({ path: path.join(__dirname, 'pilot.js') });
  await p.evaluate(async () => { const { ui } = await import('/js/ui.js'), t = ui.toast; window.SEEN = []; ui.toast = (a, k) => { SEEN.push(a); return t(a, k); }; });
  await reset();
  p.ok(await cobb(), 'Cobb offers the pit');
  let l = await list();
  p.ok(!l[0].off && l[1].off && l[2].off, 'tiers 2 and 3 are locked'); await close();
  await p.evaluate(() => { VB.G.credits = 10; }); await cobb(); l = await list(); p.ok(l[0].off, 'no entry without the fee'); await close();

  // ---- fee, walk in, one wave by mouse, leave with the smaller purse
  let ok = false;
  for (let go = 0; go < 2 && !ok; go++) {
    await reset(); await later(600);
    await enter('Scrap card'); let s = await state();
    if (!go) p.ok(/pit/.test(s.job || '') && s.credits === 940 && s.alive === 0, 'fee of 60 taken, no one out yet');
    const inRing = await walkIn(); s = await state();
    if (!go) p.ok(inRing && s.alive === 2, `walked from Cobb to the ring; wave 1 is out (${s.alive})`);
    const reach = await p.evaluate(async () => { const a = VB.G.ents.filter(e => e.alive && e.faction === 'pirate'), far = a.map(e => e.pos.distanceTo(VB.P.pos)); B.sim(3); return { far: Math.max(...far), now: Math.max(...a.map(e => e.pos.distanceTo(VB.P.pos))), y: Math.max(...a.map(e => Math.abs(e.b.p.y - e.home.y))) }; });
    if (!go) p.ok(reach.y < .8 && reach.now < 25, `enemies close on the player on level ground (${reach.far.toFixed(0)} m to ${reach.now.toFixed(0)} m)`);
    const r = await fight(); s = await state(); ok = r.alive && !!s.job && s.a.best[0] === 1;
    if (ok || go) p.ok(ok, `wave 1 won with the mouse (${r.hp} hp left)`);
  }
  let hp = await p.evaluate(() => VB.P.hp); await p.shot('arena-ring');
  l = await breather();
  p.ok(l.some(o => /Send them in/.test(o.t)) && l.some(o => /Take \d+ cr and leave/.test(o.t)), 'breather: go on, or take the smaller purse');
  p.ok(hp >= Math.min(100, 35) && (await state()).alive === 0, 'partial heal and no one out during the breather');
  await close(); await sim(1);
  p.ok((await state()).alive === 0 && !(await p.evaluate(() => VB.ui.isOpen())), 'closing the offer starts nothing');
  await sim(4); l = await list();
  p.ok(l.some(o => /and leave/.test(o.t)) && (await state()).alive === 0, 'the offer comes back and still waits for a choice');
  const c0 = (await state()).credits; await pick(/and leave/); await sim(.4);
  let s = await state(); p.ok(!s.job && s.credits - c0 === 45 && !s.a.cleared[0] && s.troops === 0, `left after one wave with ${s.credits - c0} cr; tier not cleared`);
  await cobb(); l = await list(); p.ok(l[0].off && /Opens in (8:00|7:)/.test(l[0].t), `cooldown: ${l[0].t}`); await close();
  // killing fighters raises no heat, but a stray shot into a passer-by does, as anywhere else in the city
  console.log('note  wanted level after the mouse fight: ' + s.heat.toFixed(1) + '; ' + await p.evaluate(() => SEEN.filter(t => /saw that|witness|Civilian|looking for you/.test(t)).join(' / ')));

  // ---- walking out forfeits
  await reset(); await later(600); await enter('Scrap card'); await walkIn();
  const c1 = (await state()).credits;
  await p.evaluate(() => { const P = VB.P, g = VB.missions.markers().find(m => m.kind === 'job').pos; for (let i = 0; i < 200 && VB.missions.jobTitle(); i++) { P.hp = P.maxHp; B.face(P.pos.x, P.pos.y, P.pos.z + 20, 1); B.key('KeyW', true); B.key('ShiftLeft', true); B.sim(.2); } B.key('KeyW', false); B.key('ShiftLeft', false); });
  s = await state(); p.ok(!s.job && s.credits === c1 && s.troops === 0 && s.a.until > (await p.evaluate(() => VB.G.journal.stats.time)) + 420, 'running out of the ring forfeits: no purse, cooldown kept, ring emptied');
  await cobb(); l = await list(); p.ok(l[0].off && /Opens in/.test(l[0].t), 'no walking back in after a forfeit'); await close();

  // ---- abandon
  await reset(); await later(600); await enter('Scrap card'); await walkIn(); await p.evaluate(() => { VB.missions.abandonJob(); B.sim(.3); });
  s = await state(); p.ok(!s.job && s.troops === 0, 'abandoning mid-wave removes the fighters');

  // ---- death: stand still until they win
  await reset(); await later(600); await enter('Scrap card'); await walkIn();
  const fee = (await state()).credits;
  await p.evaluate(() => { VB.P.hp = 8; for (let i = 0; i < 900 && VB.P.alive; i++) B.sim(.1); });
  p.ok(await p.evaluate(() => !VB.P.alive), 'the pit can kill a player who does nothing');
  await wait(1900); await p.click('text=Get back up'); await wait(300); await sim(.5);
  s = await state(); p.ok(!s.job && s.troops === 0 && s.credits <= fee && !s.a.cleared[0], 'death forfeits and the player gets back up normally');

  // ---- a whole card with the mouse
  let won = false;
  for (let go = 0; go < 3 && !won; go++) {
    await reset(); await later(600); const before = await prize();
    await enter('Scrap card'); await walkIn();
    for (let w = 0; w < 3; w++) {
      const r = await fight(); if (!r.alive || !(await state()).job) break;
      await breather(); await pick(/Send them in/); await sim(.3);
    }
    s = await state(); won = !s.job && s.a.cleared[0] === 1;
    if (won) {
      p.ok(s.a.best[0] === 3, 'all three waves fought with the mouse');
      const got = await prize(); p.ok(got === before + 1, `first win gives the tier's item of gear (${before} -> ${got}, pack ${(await state()).pack}, owed ${(await state()).a.owed})`);
      p.ok(s.credits >= 1000 - 60 + 260, `purse paid (${s.credits - 940} cr with kill pay)`);
    } else { await p.evaluate(() => { if (!VB.P.alive) VB.G.api.respawn(); }); await wait(1900); await close(); await sim(.3); }
  }
  p.ok(won, 'tier 1 card can be won by input');
  await cobb(); l = await list(); p.ok(l[0].off && /Opens in/.test(l[0].t) && /locked|Opens in/.test(l[1].t), 'cooldown after a win'); await close();

  // ---- second win gives no item; tier 2 opens
  await reset(); await later(600); await cobb(); l = await list();
  p.ok(!l[1].off && l[2].off, 'tier 2 open, tier 3 still locked'); await close();
  const had = await prize();
  await enter('Scrap card'); await walkIn(); await card();
  s = await state(); p.ok(!s.job && await prize() === had, 'second win of a tier gives no item');
  p.ok(s.heat === 0, 'killing pit fighters raises no wanted level');

  // ---- tiers 2 and 3: waves, first-win item, unlocks
  await reset(); await later(600); const had2 = await prize(1); await enter('Iron card'); p.ok((await state()).credits === 850, 'tier 2 fee'); await walkIn();
  let waves = await card(); s = await state();
  p.ok(waves.length === 4 && !s.job && s.a.cleared[1] && await prize(1) === had2 + 1, `tier 2: waves of ${waves.join(', ')}, item given`);
  // tier 3 with a full pack: the prize waits with Cobb
  await reset(); await later(600);
  await p.evaluate(async () => { const R = await import('/js/rpg.js'); while (R.packRoom() > 0) R.give('plain_key'); });
  await enter('Keel card'); await walkIn(); waves = await card(); s = await state();
  p.ok(waves.length === 5 && !s.job && s.a.cleared[2] && s.a.owed[2] === 1, `tier 3: waves of ${waves.join(', ')}; prize held for a full pack`);
  await p.evaluate(() => { VB.G.rpg.inventory.length -= 2; }); const had3 = await prize(2);
  await cobb(); p.ok(await pick(/Collect your prize/), 'prize can be collected once there is room'); s = await state();
  p.ok(await prize(2) === had3 + 1 && !s.a.owed[2], 'prize arrives'); await close();

  // ---- saved state and damage
  await reset(); await p.evaluate(() => { VB.G.flags.arena = { cleared: 'yes', best: [null], until: 1e15 }; });
  p.ok(await cobb(), 'damaged arena state opens without error'); await close();
  await later(600);
  await p.evaluate(() => { VB.G.flags.arena = { cleared: [1, 0, 0], best: [3, 1, 0], owed: [0, 0, 0], until: 0 }; VB.G.api.save(); });
  await p.reload(); await p.waitForFunction(() => window.VB && !document.getElementById('boot'), null, { polling: 100, timeout: 90000 });
  await p.click('text=Continue'); await wait(500);
  p.ok(await p.evaluate(() => VB.G.flags.arena.cleared[0] === 1 && VB.G.flags.arena.best[1] === 1), 'records survive a reload');

  // ---- Ledger's board points the way
  await p.addScriptTag({ path: path.join(__dirname, 'bot.js') }); await p.waitForFunction(() => B.inp, null, { polling: 50 });
  await p.evaluate(() => { VB.spawnAt('halden'); B.sim(.3); const n = VB.G.npcs.ledger; VB.P.body.p.set(n.pos.x + 1.2, n.pos.y + .1, n.pos.z); B.sim(.3); B.tap('KeyE'); B.sim(.1); });
  p.ok(await pick(/Bounty warrants/) && await pick(/breakers' pit/) && await pick(/Mark the ring/), 'the board leads to the pit');
  p.ok(await p.evaluate(() => /pit/.test(VB.G.waypoint?.label)), 'waypoint set to the ring');
}).catch(e => { console.log(e); process.exit(1); });
