// The factions through the game's own screens: join at Tamsin, take and finish a contract, be promoted,
// buy peace from Moth, be ambushed, save, reload and leave. Walking to Tamsin and the drops and every dialogue choice go
// through input. Shortcuts, named where used: the campaign is skipped, travel between districts teleports,
// standing and service are set to reach thresholds, the wanted level at the end of the contract is cleared, and
// the player is stood at Moth's counter.
const { open } = require('./lib.cjs'), path = require('path');
(async () => {
  const [b, p] = await open(); let bad = 0;
  const ok = (c, t) => { console.log((c ? 'ok    ' : 'FAIL  ') + t); if (!c) bad++; };
  const boot = () => p.waitForFunction(() => window.VB && !document.getElementById('boot'), null, { polling: 100, timeout: 90000 });
  const playing = () => p.waitForFunction(() => VB.G.mode === 'foot', null, { polling: 50, timeout: 10000 });
  try {
    await p.click('text=New game'); await p.waitForTimeout(500);
    const inject = async () => {
      await p.addScriptTag({ path: path.join(__dirname, 'bot.js') }); await p.waitForFunction(() => B.inp, null, { polling: 50 });
      await p.addScriptTag({ path: path.join(__dirname, 'pilot.js') });
      await p.evaluate(async () => {
        const { G, P } = VB; const W = await import('/js/world.js'); const pilot = await PILOT; pilot.T.careful = true;
        const wait = ms => new Promise(r => setTimeout(r, ms)), prompt = () => document.querySelector('.prompt')?.innerText.replace(/\s+/g, ' ') || '';
        const run = s => { for (let i = 0; i < s * 30; i++) if (!G.frozen) VB.step(1 / 30); };
        window.H = {
          run, wait,
          async use(to, re, max = 120) {
            const near = () => re.test(prompt()) && Math.hypot(P.pos.x - to.x, P.pos.z - to.z) < 4;
            await pilot.walk(() => to, () => near() || (Math.hypot(P.pos.x - to.x, P.pos.z - to.z) < 8 && W.lineClear(P.pos, { x: to.x, y: to.y + 1.5, z: to.z })), max);
            // the walk graph routes round a counter; a player walks straight up to it
            for (let i = 0; i < 30 && !near(); i++) { B.face(to.x, to.y + 1.4, to.z, .5); B.key('KeyW', true); run(.1); } B.key('KeyW', false);
            if (!re.test(prompt())) return false;
            B.key('KeyW', false); B.key('ShiftLeft', false); B.tap('KeyE'); run(.1); await wait(700); run(.3); return true;
          },
          npc: id => { const n = G.npcs[id]; return { x: n.pos.x, y: n.pos.y, z: n.pos.z }; },
          talk: id => H.use(H.npc(id), new RegExp('Talk to ' + G.npcs[id].name, 'i')),
          buttons: () => [...document.querySelectorAll('.talk button.opt, button')].filter(x => x.offsetParent).map(x => (x.disabled ? '(off) ' : '') + x.innerText.replace(/\s+/g, ' ')),
          // pages the text through until the choices show
          async page() { for (let i = 0; i < 8; i++) { await wait(250); const n = document.querySelector('.talk button.next'); if (!n?.offsetParent) return; n.click(); } },
          // clicks through a conversation's pages until a button matching re can be pressed
          async click(re) {
            for (let i = 0; i < 24; i++) {
              await wait(250);
              const hit = [...document.querySelectorAll('button')].find(x => x.offsetParent && !x.disabled && re.test(x.innerText));
              if (hit) { hit.click(); await wait(250); run(.2); return true; }
              const next = document.querySelector('.talk button.next'), only = [...document.querySelectorAll('.talk button.opt')];
              if (next?.offsetParent) next.click(); else if (only.length === 1 && only[0].offsetParent) only[0].click(); else return false;
            }
            return false;
          },
          async close() { for (let i = 0; i < 12 && document.querySelector('.talk'); i++) if (!(await H.click(/^(\d+ )?(Leave|Not today|No)$/))) break; return !document.querySelector('.talk'); },
        };
      });
    };
    await inject();
    // shortcut: the campaign is done, so Tamsin has no story conversation of her own
    await p.evaluate(() => { const { G } = VB; G.story = 99; VB.missions.start(); G.joined = true; G.credits = 3000; VB.spawnAt('halden'); });
    await playing();

    const before = await p.evaluate(async () => { const found = await H.talk('tamsin'); await H.page(); const menu = H.buttons(); await H.close(); return { found, menu }; });
    ok(before.found && before.menu.some(t => /^\(off\).*Join the Kindling Needs standing 10/.test(t)), `below the joining standing the offer is shown, shut ${JSON.stringify(before)}`);

    const join = await p.evaluate(async () => {
      VB.G.rpg.standing.kindling = 18; // shortcut
      await H.talk('tamsin'); const a = await H.click(/Join the/), s = await H.click(/Sign on as Volunteer/); H.run(.5);
      return { a, s, fac: VB.G.flags.fac };
    });
    ok(join.a && join.s && join.fac?.in?.kindling === 1, `joined at Tamsin ${JSON.stringify(join)}`);

    const take = await p.evaluate(async () => {
      await H.talk('tamsin'); const w = await H.click(/Faction work/), t = await H.click(/Take the job/); H.run(.5);
      return { w, t, title: VB.missions.jobTitle(), objective: VB.missions.jobObjective()?.text };
    });
    ok(take.title === 'Dead drops', `a contract is offered and taken ${JSON.stringify(take)}`);

    const work = await p.evaluate(async () => {
      const { G, P } = VB;
      // the contract's district is drawn at random; it can be the one the player is already in
      const mark = VB.missions.markers().find(m => m?.label?.startsWith('the '));
      if (mark) VB.spawnAt(G.places.filter(q => q.zone === 'city' && !q.under).sort((a, c) => a.pos.distanceTo(mark.pos) - c.pos.distanceTo(mark.pos))[0].id); // shortcut: travel
      H.run(1); await H.wait(300);
      const drops = G.handles.filter(h => h.label === 'Drop').map(h => ({ x: h.pos.x, y: h.pos.y, z: h.pos.z }));
      let got = 0; for (const d of drops) { if (await H.use(d, /Drop/)) got++; }
      H.run(1); const heat = G.heat, text = VB.missions.jobObjective()?.text;
      G.api.clearHeat(); H.run(1); // shortcut: the chase
      return { to: G.api.dockedAt(), drops: drops.length, got, heat, text, after: VB.missions.jobTitle(), service: G.flags.fac.service.kindling, standing: G.rpg.standing.kindling };
    });
    ok(work.drops === 3 && work.got === 3 && work.heat > 0 && !work.after && work.service === 1, `the drops are emptied by hand and the contract counts ${JSON.stringify(work)}`);

    const promo = await p.evaluate(async () => {
      const { G } = VB; VB.spawnAt('halden'); H.run(1);
      G.flags.fac.service.kindling = 2; G.rpg.standing.kindling = 30; // shortcut: a second contract
      await H.talk('tamsin'); const r = await H.click(/Report in/); H.run(.5); await H.close();
      return { r, rank: G.flags.fac.in.kindling, jacket: G.rpg.inventory.some(i => i.id === 'kin_jacket') };
    });
    ok(promo.r && promo.rank === 2 && promo.jacket, `promoted and issued gear by reporting in ${JSON.stringify(promo)}`);
    await p.evaluate(async () => { await H.talk('tamsin'); await H.wait(600); });
    await p.shot('factions-tamsin'); await p.evaluate(() => H.close());

    const peace = await p.evaluate(async () => {
      const { G, P } = VB; VB.spawnAt('sump'); H.run(1);
      const n = G.npcs.moth; P.body.p.set(n.pos.x, n.pos.y + .05, n.pos.z + 2.5); P.body.v.set(0, 0, 0); P.pos.set(n.pos.x, n.pos.y + 1.1, n.pos.z + 2.5); H.run(1); // shortcut: stand at the counter
      G.rpg.standing.syndicate = -60; // shortcut
      const found = /Talk to Moth/.test(document.querySelector('.prompt')?.innerText || ''); B.tap('KeyE'); H.run(.1); await H.wait(700); H.run(.3); await H.page();
      const menu = H.buttons(), money = G.credits, a = await H.click(/Make amends/); H.run(.3);
      return { found, here: G.api.dockedAt(), menu, a, paid: money - G.credits, standing: G.rpg.standing.syndicate };
    });
    ok(peace.a && peace.paid === 500 && peace.standing === -40, `a hostile representative takes amends ${JSON.stringify(peace)}`);

    const ambush = await p.evaluate(async () => {
      const { G, P } = VB; await H.close(); if (VB.missions.jobTitle()) VB.missions.abandonJob(); G.rpg.standing.syndicate = 0; G.rpg.standing.traders = -60; // shortcut
      const toughs = () => G.ents.filter(e => e.kind === 'troop' && e.faction === 'pirate' && e.alive);
      G.api.removeEnts(toughs());
      let crew = 0; for (let s = 0; s < 200 && !crew; s++) { H.run(1); crew = toughs().length; }
      G.rpg.standing.traders = 0; return { crew, here: G.api.dockedAt(), mode: G.mode, talking: !!document.querySelector('.talk'), hot: VB.missions.hot(), job: VB.missions.jobTitle() };
    });
    ok(ambush.crew >= 1, `a faction that wants you hurt sends people ${JSON.stringify(ambush)}`);

    await p.evaluate(() => { VB.G.api.save(); });
    await p.reload(); await boot(); await p.click('text=Continue'); await p.waitForTimeout(800);
    // a slot list may sit between Continue and the game
    if (await p.locator('.slots button').count()) await p.locator('.slots button').first().click();
    await playing(); await inject();
    const kept = await p.evaluate(() => ({ fac: VB.G.flags.fac, standing: VB.G.rpg.standing.kindling }));
    ok(kept.fac?.in?.kindling === 2 && kept.fac.service.kindling === 2, `membership survives a save and reload ${JSON.stringify(kept)}`);

    const quit = await p.evaluate(async () => {
      const { G } = VB; VB.spawnAt('halden'); H.run(1); const was = G.rpg.standing.kindling;
      await H.talk('tamsin'); const a = await H.click(/Leave the Kindling/), c = await H.click(/Yes, I am done/); H.run(.3);
      return { a, c, rank: G.flags.fac.in.kindling || 0, lost: was - G.rpg.standing.kindling, out: G.flags.fac.out.kindling };
    });
    ok(quit.a && quit.c && quit.rank === 0 && quit.lost === 20 && quit.out === 'left', `leaving is confirmed and costs standing ${JSON.stringify(quit)}`);
    ok(!p.errs.length, 'no page errors');
  } catch (e) { console.log('FAIL  ' + e.stack); bad++; } finally { await b.close(); }
  if (bad) process.exitCode = 1;
})();
