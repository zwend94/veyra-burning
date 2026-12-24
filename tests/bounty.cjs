// Bounty warrants (js/bounties.js): the board by keyboard, leads, the peaceful, bribe and force paths, cooldown,
// save and reload, abandoning, slipping away, every target, then one touch run. Talk and fights are input events.
// Shortcuts: travel is by teleport, credits, played time and hunter rank are set directly.
const lib = require('./lib.cjs'), path = require('path');
const flow = (async () => {
  await lib.run(async p => {
    const wait = ms => p.waitForTimeout(ms);
    const opts = () => p.evaluate(() => [...document.querySelectorAll('button.opt')].filter(b => b.offsetParent).map(b => ({ t: b.innerText.replace(/\s+/g, ' '), off: b.disabled })));
    const list = async () => { for (let i = 0; i < 8; i++) { await wait(220); const l = await opts(); if (l.length) return l; await p.keyboard.press('e'); } return []; };
    // choose the option whose text matches, with its number key
    const pick = async re => { const l = await list(), i = l.findIndex(o => re.test(o.t)); if (i < 0 || l[i].off) return false; await p.keyboard.press(String(i + 1)); await wait(80); return true; };
    const sim = s => p.evaluate(s => B.sim(s), s);
    const near = async (x, y, z, d = 1.2) => p.evaluate(([x, y, z, d]) => { VB.P.body.p.set(x + d, y + .1, z); VB.P.body.v.set(0, 0, 0); B.sim(.3); }, [x, y, z, d]);
    const state = () => p.evaluate(() => ({ job: VB.missions.jobTitle(), obj: VB.missions.jobObjective()?.text || '', credits: VB.G.credits, b: VB.G.flags.bounty, align: VB.G.rpg.align, traders: VB.G.rpg.standing.traders, troops: VB.G.ents.filter(e => e.kind === 'troop').length, handles: VB.G.handles.length, ui: VB.ui.isOpen() }));
    const close = async () => { for (let i = 0; i < 6 && await p.evaluate(() => VB.ui.isOpen()); i++) { await p.keyboard.press('Escape'); await wait(200); } };
    const later = s => p.evaluate(s => { VB.G.journal.stats.time += s; }, s);
    const reset = async () => { await close(); await p.evaluate(() => { VB.missions.abandonJob(); VB.missions.start(); VB.spawnAt('halden'); VB.P.hp = VB.P.maxHp; B.sim(.3); }); };
    const ledger = async () => {
      const n = await p.evaluate(() => VB.G.npcs.ledger.pos.toArray()); await near(...n);
      await p.evaluate(() => { B.tap('KeyE'); B.sim(.1); });
      return pick(/Bounty warrants/);
    };
    const accept = async name => (await ledger()) && (await pick(new RegExp(name))) && (await pick(/Take the warrant/));
    const handle = label => p.evaluate(label => VB.G.handles.find(h => h.label.startsWith(label))?.pos.toArray(), label);
    const leads = async () => { for (let i = 0; i < 3; i++) { const h = await handle('Look for a lead'); if (!h) break; await near(...h, .8); await p.evaluate(() => { B.tap('KeyE'); B.sim(.2); }); if (/^Confront/.test((await state()).obj)) break; } };
    // go to the target's spot (from 20 m, so he appears), then stand in front and talk
    const find = async name => {
      const m = await p.evaluate(() => VB.missions.markers().find(m => m.kind === 'job').pos.toArray()); await near(m[0], m[1] - (m[1] % 1), m[2], 20); await sim(.3);
      return p.evaluate(name => { const e = VB.G.ents.find(e => e.name === name); return e && { pos: e.b.p.toArray(), faction: e.faction, hull: e.hull }; }, name);
    };
    const talk = async t => { await near(...t.pos, 1.5); await p.evaluate(() => { B.tap('KeyE'); B.sim(.1); }); };

    await p.addScriptTag({ path: path.join(__dirname, 'pilot.js') });
    await reset();
    p.ok(await ledger(), 'Ledger board opens the bounty warrants by keyboard');
    let l = await list();
    p.ok(/Dapper Sool/.test(l[0].t) && !l[0].off, `tier 1 posted: ${l[0].t}`);
    p.ok(l[1].off && l[2].off && /locked/.test(l[1].t), 'tiers 2 and 3 are locked at rank 0');
    await close();

    // ---- peaceful: pay what they owe
    await p.evaluate(() => { VB.G.credits = 500; });
    p.ok(await accept('Dapper Sool'), 'warrant accepted');
    let s = await state(); p.ok(s.job === 'Warrant: Dapper Sool' && /Ask around/.test(s.obj), `job runs: ${s.job}, ${s.obj}`);
    await leads(); s = await state(); p.ok(/Confront/.test(s.obj), 'the lead turns up the target');
    let t = await find('Dapper Sool'); p.ok(t && t.faction === 'civil' && t.hull > 45, `target stands waiting, toughened (${t && t.hull} hull)`);
    const before = await state(); await talk(t);
    await p.shot('bounty-confront');
    p.ok(await pick(/Settle what they owe/), 'paid option taken'); await sim(.4);
    s = await state();
    p.ok(!s.job && s.b.won === 1 && s.b.c[0] === 1, `taken in peacefully: rank ${s.b.won}`);
    p.ok(s.credits > before.credits && s.align > before.align && s.traders > before.traders, `paid ${s.credits - before.credits} net of the 90 cr, Calm and traders up`);
    p.ok(s.troops === 0 && s.handles === before.handles - 1, 'target and interaction removed');

    // ---- cooldown
    await ledger(); l = await list();
    p.ok(l[0].off && /New warrant in (6:00|5:)/.test(l[0].t), `slot cooling: ${l[0].t}`); await close();
    await later(400); await ledger(); l = await list();
    p.ok(/Rivet Annagh/.test(l[0].t) && !l[0].off, 'after the cooldown the next target is posted, not the same one'); await close();

    // ---- save and reload keep the board
    await p.evaluate(() => VB.G.api.save());
    await p.reload(); await p.waitForFunction(() => window.VB && !document.getElementById('boot'), null, { polling: 100, timeout: 90000 });
    await p.click('text=Continue'); await wait(500);
    await p.addScriptTag({ path: path.join(__dirname, 'bot.js') }); await p.waitForFunction(() => B.inp, null, { polling: 50 }); await p.addScriptTag({ path: path.join(__dirname, 'pilot.js') });
    await p.evaluate(() => { VB.spawnAt('halden'); B.sim(.3); });
    s = await state(); await ledger(); l = await list();
    p.ok(s.b.won === 1 && s.b.c[0] === 1 && /Rivet Annagh/.test(l[0].t), 'rank and posted warrant survive a reload'); await close();

    // ---- force, fought with input
    let done = false;
    for (let go = 0; go < 2 && !done; go++) {
      await reset(); await accept('Rivet Annagh'); await leads(); t = await find('Rivet Annagh'); await talk(t);
      const a = await state(); await pick(/by force/); await sim(.2);
      s = await state(); if (!go) p.ok(/down/.test(s.obj) && s.troops >= 2, `fight starts with escorts (${s.troops} on the field)`);
      const r = await p.evaluate(async () => {
        const pilot = await PILOT, foe = () => VB.G.ents.filter(e => e.alive && e.kind === 'troop' && e.faction === 'pirate').sort((x, y) => x.pos.distanceTo(VB.P.pos) - y.pos.distanceTo(VB.P.pos))[0];
        let last = null, hurt = false;
        for (let i = 0; i < 6 && VB.missions.jobTitle() && VB.P.alive; i++) { await pilot.walk(() => { const e = foe(); return e ? (last = e.b.p.clone()) : last || VB.P.pos; }, () => !VB.missions.jobTitle() || !VB.P.alive, 15); hurt ||= VB.P.hp < VB.P.maxHp; }
        return { alive: VB.P.alive, hp: Math.round(VB.P.hp), hurt, job: VB.missions.jobTitle() };
      });
      s = await state(); done = !s.job && r.alive && s.b.won === 2;
      if (done || go) p.ok(done && s.credits > a.credits, `taken by force with the mouse: rank ${s.b.won}, +${s.credits - a.credits} cr, ${r.hp} hp left`);
    }
    p.ok((await state()).troops <= 4, 'only bodies left, which fade');
    await sim(8); const rest = await p.evaluate(() => VB.G.ents.filter(e => e.kind === 'troop').map(e => `${e.type} ${e.faction} ${e.alive ? 'alive' : 'dead ' + Math.round(e.dead)}`)); p.ok(!rest.length, `bodies gone ${rest.join(', ')}`);

    // ---- rank 2 opens tier 2
    await later(400); await ledger(); l = await list();
    p.ok(!l[1].off && /Marrow Kell/.test(l[1].t) && l[2].off, 'two warrants open tier 2, not tier 3');
    await pick(/Marrow Kell/); await pick(/Mark the district/);
    p.ok(await p.evaluate(() => VB.G.waypoint?.label === 'Ember Foundry'), 'district can be set as a map waypoint'); await close();

    // ---- locked talk option, then abandon mid-fight
    await reset(); const h0 = (await state()).handles;
    await accept('Marrow Kell'); await leads(); t = await find('Marrow Kell'); await talk(t);
    l = await list(); const soft = l.find(o => /Come quietly/.test(o.t));
    p.ok(soft && soft.off, 'the skill talk-down is shown locked without the skill');
    await pick(/by force/); await sim(1);
    await p.evaluate(() => { VB.missions.abandonJob(); B.sim(.3); });
    s = await state(); p.ok(!s.job && s.troops === 0 && s.handles === h0 && s.b.c[1] === 0, `abandon mid-fight leaves no troops or handles and keeps the warrant (${s.troops} troops, ${s.handles - h0} handles)`);
    await ledger(); l = await list(); p.ok(l[1].off && /New warrant in/.test(l[1].t), 'a warrant dropped mid-fight closes its slot for a while'); await close(); await later(400);

    // ---- with the skill, the same man comes quietly
    await p.evaluate(() => { VB.G.rpg.skills.sway = 1; });
    await reset(); await accept('Marrow Kell'); await leads(); t = await find('Marrow Kell'); await talk(t);
    p.ok(await pick(/Come quietly/), 'talk-down open with the skill'); await sim(.4);
    s = await state(); p.ok(!s.job && s.b.won === 3 && s.b.c[1] === 1, 'talked in: counts towards rank');

    // ---- bribe: money, no rank, Fury
    await later(400); await reset(); await accept('Pennyweight Orlo'); await leads(); t = await find('Pennyweight Orlo');
    const b4 = await state(); await talk(t); await pick(/Take their money/); await sim(.4);
    s = await state(); p.ok(!s.job && s.b.won === b4.b.won && s.b.c[0] === b4.b.c[0] + 1 && s.credits > b4.credits && s.align < b4.align && s.traders < b4.traders, `bribe: +${s.credits - b4.credits} cr, no rank, Fury and traders down`);
    p.ok(s.troops === 0, 'bribed target leaves the world');

    // ---- drawing first starts the fight
    await later(400); await reset(); await accept('Dapper Sool'); await leads(); t = await find('Dapper Sool');
    await near(...t.pos, 5);
    await p.evaluate(() => { const e = VB.G.ents.find(e => e.name === 'Dapper Sool'); for (let i = 0; i < 40 && e.faction === 'civil'; i++) { B.face(e.pos.x, e.pos.y + .2, e.pos.z, .8); B.sim(.1); B.mouse(0, true); B.sim(.1); } B.mouse(0, false); });
    s = await state(); p.ok(/down/.test(s.obj), 'shooting the target before talking starts the fight');

    // ---- leaving the district loses them; death too
    await p.evaluate(() => { VB.P.body.p.x += 700; B.sim(.2); }); s = await state(); p.ok(!s.job && s.troops === 0, 'leaving the district far behind fails the warrant and cleans up');

    // ---- damaged saved state
    await p.evaluate(() => { VB.G.flags.bounty = { won: 'x', c: 7, until: [null, 1e12, {}] }; }); await reset(); await ledger(); l = await list();
    p.ok(/Dapper Sool/.test(l[0].t) && (await state()).b.won === 0, 'damaged bounty state is repaired, not thrown'); await close();

    // ---- every target has somewhere to stand in its district
    const all = ['Dapper Sool', 'Rivet Annagh', 'Pennyweight Orlo', 'Marrow Kell', 'Ilsabet Crane', 'Tam Ferrule', 'Vey Harrowgate', 'Gault Nine-Keys', 'Mother Quench'];
    for (let k = 0; k < 9; k++) {
      const tier = k / 3 | 0, name = all[k];
      await reset(); await p.evaluate(([tier, n]) => { const c = [0, 0, 0]; c[tier] = n; VB.G.flags.bounty = { won: 5, c, until: [0, 0, 0] }; }, [tier, k % 3]);
      await accept(name); await leads(); t = await find(name); await sim(1.5);
      const y = await p.evaluate(name => { const e = VB.G.ents.find(e => e.name === name); return e && e.alive ? e.b.p.y - e.home.y : -99; }, name);
      p.ok(t && Math.abs(y) < .8, `${name}: lead and target placed on solid ground`);
    }
    await reset();
  });

  // ---- touch: the same way in with the on-screen Act button and taps on the dialogue
  await lib.run(async p => {
    await p.addScriptTag({ path: path.join(__dirname, 'touchbot.js') });
    const tap = async re => { for (let i = 0; i < 8; i++) { await p.waitForTimeout(220); const b = p.locator('button.opt:visible', { hasText: re }); if (await b.count()) { await b.first().click(); return true; } const n = p.locator('button.next:visible'); if (await n.count()) await n.first().click(); } return false; };
    const act = async id => p.evaluate(id => { const n = VB.G.npcs[id]; VB.P.body.p.set(n.pos.x + 1.2, n.pos.y + .1, n.pos.z); B.sim(.3); B.tap('KeyE'); B.sim(.2); return B.used.act | 0; }, id);
    await p.evaluate(() => { VB.spawnAt('halden'); VB.G.credits = 500; B.sim(.3); });
    p.ok(await act('ledger') > 0, 'touch: Act button talks to Ledger');
    p.ok(await tap(/Bounty warrants/) && await tap(/Dapper Sool/) && await tap(/Take the warrant/), 'touch: warrant accepted by taps');
    p.ok(await p.evaluate(() => VB.missions.jobTitle() === 'Warrant: Dapper Sool'), 'touch: the warrant is running');
    await p.evaluate(() => { VB.missions.abandonJob(); VB.spawnAt('keelside'); B.sim(.5); });
    await act('cobb');
    p.ok(await tap(/breakers' pit/) && await tap(/Scrap card/), 'touch: arena entered by taps');
    p.ok(await p.evaluate(() => /^The pit/.test(VB.missions.jobTitle()) && VB.G.credits === 440), 'touch: fee paid and the pit is running');
  }, { touch: true, w: 844, h: 390 });
})();
flow.catch(e => { console.log(e); process.exit(1); });
