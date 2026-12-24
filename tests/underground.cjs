// The underground campaign's opening chapter, "Names on the Wall" (js/underground.js), played through input:
// offered by Vessa, three leads across the Silt, the Footings and the Undercroft, a merchant stop at Mabry's
// for the Ratchet yard's alternate resolution, the yard itself (bribe, tested; the fight is covered by every
// other job's kill() step, e.g. silt.cjs and deeplevels.cjs), the decision at Vessa, then a death mid-chapter,
// a save and reload, and the merchant consequence the decision leaves behind.
const { open } = require('./lib.cjs'), path = require('path');
(async () => {
  const [b, p] = await open(); let bad = 0;
  const ok = (c, t) => { console.log((c ? 'ok    ' : 'FAIL  ') + t); if (!c) bad++; };
  const boot = () => p.waitForFunction(() => window.VB && !document.getElementById('boot'), null, { polling: 100, timeout: 90000 });
  const reload = async () => { await p.reload(); await boot(); };
  const beat = () => p.waitForTimeout(250);
  const btn = async t => { await beat(); await p.locator('button', { hasText: t }).last().click(); };
  const playing = () => p.waitForFunction(() => VB.G.mode === 'foot', null, { polling: 50, timeout: 10000 });
  try {
    await p.click('text=New game'); await p.waitForTimeout(500);
    await p.addScriptTag({ path: path.join(__dirname, 'bot.js') }); await p.waitForFunction(() => B.inp, null, { polling: 50 });
    await p.addScriptTag({ path: path.join(__dirname, 'pilot.js') });

    // (re)builds window.H, the input-only helper, without touching game state: needed again after a reload,
    // which wipes every injected script and global along with it.
    const defineH = async () => p.evaluate(async () => {
      const { G, P } = VB; window.W = await import('/js/world.js'); const pilot = await PILOT; pilot.T.careful = true;
      const wait = ms => new Promise(r => setTimeout(r, ms)), prompt = () => document.querySelector('.prompt')?.innerText.replace(/\s+/g, ' ') || '';
      const run = s => { for (let i = 0; i < s * 30; i++) { if (!G.frozen) VB.step(1 / 30); } };
      const tile = id => G.api.place(id), at = (id, x, z) => { const t = tile(id); return { x: t.x + x, y: t.y, z: t.z + z }; };
      window.H = { run, prompt, tile, at, pilot, wait, here: () => G.api.placeAt(P.pos)?.id,
        // the walk-graph planner treats a counter or desk as a wall and routes around it; a player can walk
        // straight up to one, so step up directly when the target is near and in plain sight (as silt.cjs does)
        async use(to, re, max = 120) {
          const near = () => re.test(prompt()) && Math.hypot(P.pos.x - to.x, P.pos.z - to.z) < 4;
          if (Math.hypot(P.pos.x - to.x, P.pos.z - to.z) < 8 && W.lineClear(P.pos, { x: to.x, y: to.y + 1.5, z: to.z })) { for (let i = 0; i < 30 && !near(); i++) { B.face(to.x, to.y + 1.4, to.z, .5); B.key('KeyW', true); run(.1); } B.key('KeyW', false); }
          await pilot.walk(() => to, near, max);
          if (!re.test(prompt())) return false; B.key('KeyW', false); B.key('ShiftLeft', false); B.tap('KeyE'); run(.1); await wait(700); run(.3); return true;
        },
        // the Footings has real fall hazards the pilot can wander into on a long blind walk; recognize the
        // "You went down" modal and click through it (player.js's die(), 1.5s real delay before it appears)
        async recoverIfDead() {
          for (let i = 0; i < 25 && !H.hasButton(/Get back up/); i++) await wait(100);
          if (!(await H.click(/Get back up/))) return false;
          await wait(300); run(.5); return true;
        },
        async go(to, max = 120) {
          for (let attempt = 0; attempt < 3; attempt++) {
            const near = () => Math.hypot(P.pos.x - to.x, P.pos.z - to.z) < 1.6;
            if (Math.hypot(P.pos.x - to.x, P.pos.z - to.z) < 8 && W.lineClear(P.pos, { x: to.x, y: to.y + 1.5, z: to.z })) { for (let i = 0; i < 30 && !near(); i++) { B.face(to.x, to.y + 1.4, to.z, .5); B.key('KeyW', true); run(.1); } B.key('KeyW', false); }
            const ok = await pilot.walk(() => to, near, max); B.key('KeyW', false); B.key('ShiftLeft', false); run(.3);
            if (ok || P.alive) return ok;
            await H.recoverIfDead();
          }
          return false;
        },
        async click(re) {
          for (let i = 0; i < 12; i++) {
            await wait(250);
            const b = [...document.querySelectorAll('button')].find(b => b.offsetParent && !b.disabled && re.test(b.innerText)); if (b) { b.click(); await wait(250); run(.2); return true; }
            const n = document.querySelector('.talk button.next'); if (!n || !n.offsetParent) return false; n.click();
          }
          return false;
        },
        hasButton(re) { return [...document.querySelectorAll('button')].some(b => b.offsetParent && !b.disabled && re.test(b.innerText)); },
        // a two-line converse() page has one reply button, whatever its own text; click it once the typing finishes
        async any() {
          for (let i = 0; i < 12; i++) {
            await wait(250);
            const o = document.querySelector('.talk button.opt'); if (o && o.offsetParent) { o.click(); await wait(250); run(.2); return true; }
            const n = document.querySelector('.talk button.next'); if (!n || !n.offsetParent) return false; n.click();
          }
          return false;
        },
        // drains any dialogue left open (e.g. one a job step opens on its own) by clicking through to the end
        async closeTalk(max = 10) {
          for (let i = 0; i < max && document.querySelector('.talk'); i++) { if (!(await H.any())) break; }
          return !document.querySelector('.talk');
        },
        // the Footings' five lifts are placed handles (G.handles), not named spots; find the nearest one with a matching label
        async liftByLabel(re) {
          const cands = G.handles.filter(h => re.test(h.label)); if (!cands.length) return { ok: false, found: 0 };
          const h = cands.slice().sort((a, c) => a.pos.distanceTo(P.pos) - c.pos.distanceTo(P.pos))[0];
          const ok = await H.use(h.pos, re); run(1); return { ok, found: cands.length, label: h.label, here: H.here() };
        },
        npc: id => { const n = G.npcs[id]; return { x: n.pos.x, y: n.pos.y, z: n.pos.z }; },
        async job(id, ask) { if (!(await H.use(H.npc(id), new RegExp('Talk to ' + G.npcs[id].name, 'i')))) return 'no prompt'; if (!(await H.click(ask))) return 'no offer'; if (!(await H.click(/Take the job/))) return 'not taken'; run(.5); return VB.missions.jobTitle(); },
      };
    });
    const setup = async () => { await p.evaluate(async () => {
      const { G } = VB; G.story = 99; VB.missions.start(); G.joined = true; G.credits = 2000; G.rep = 10;
      for (const k of ['met_blade', 'met_hush', 'met_lift']) G.flags[k] = 1;
      VB.spawnAt('silt');
    }); await defineH(); };
    await setup(); await playing();

    // ---- the opening: offered by Vessa, who can be reached and talked to
    const start = await p.evaluate(async () => {
      const got = await H.job('vessa', /What do you make of this/);
      return { got, leads: VB.G.flags.ug?.leads };
    });
    ok(start.got === 'Names on the Wall', `the chapter is offered by Vessa and taken ${JSON.stringify(start)}`);

    // ---- lead 1: Tallant, at the Silt's tally house
    const l1 = await p.evaluate(async () => {
      const spots = H.tile('silt').spots; await H.go(spots.door); await H.go(spots.tally);
      const ok = await H.use(H.npc('tallant'), /Talk to Odo Tallant/); await H.any(); await H.any(); await H.closeTalk(); H.run(.3);
      return { ok, lead: VB.G.flags.ug?.leads?.tallant, title: VB.missions.jobTitle() };
    });
    ok(l1.ok && l1.lead === 1 && l1.title === 'Names on the Wall', `Tallant's lead is asked and recorded ${JSON.stringify(l1)}`);

    // ---- lead 2: Dessa, after a lift down to the Footings; then a stop at Mabry's for the Ratchet yard's quiet option
    const toFootings = await p.evaluate(async () => H.liftByLabel(/Lift down to the Footings/));
    ok(toFootings.ok && toFootings.here === 'footings', `the lift takes the player down to the Footings ${JSON.stringify(toFootings)}`);
    const l2 = await p.evaluate(async () => {
      const ok = await H.use(H.npc('dessa'), /Talk to Dessa/); await H.any(); await H.any(); await H.closeTalk(); H.run(.3);
      return { ok, lead: VB.G.flags.ug?.leads?.dessa };
    });
    ok(l2.ok && l2.lead === 1, `Dessa's lead is asked and recorded ${JSON.stringify(l2)}`);

    // ---- the merchant stop: buy two bottles of Mabry's stout before the Ratchets, as the design calls for
    const buy = await p.evaluate(async () => {
      const R = await import('/js/rpg.js'), before = R.itemCount('dock_stout');
      const atMabry = await H.use(H.npc('mabry'), /Talk to Mabry/); await H.click(/Browse wares/); await H.wait(400);
      const row = () => document.querySelector('.sheeted [data-k="row-dock_stout"]');
      row()?.click(); await H.wait(150); document.querySelector('.sheeted [data-k="do-buy"]')?.click(); await H.wait(150);
      row()?.click(); await H.wait(150); document.querySelector('.sheeted [data-k="do-buy"]')?.click(); await H.wait(150);
      document.querySelector('.sheeted [data-k="close"]')?.click(); await H.wait(300); H.run(.2);
      return { atMabry, before, after: R.itemCount('dock_stout') };
    });
    ok(buy.atMabry && buy.after - buy.before === 2, `the stout is bought from Mabry's stall ${JSON.stringify(buy)}`);

    // ---- lead 3: Lusk, after a lift up to the Undercroft (one of the Footings' own five lifts)
    const toDeeps = await p.evaluate(async () => H.liftByLabel(/Lift up to the Undercroft/));
    ok(toDeeps.ok && toDeeps.here === 'deeps', `the lift takes the player up to the Undercroft ${JSON.stringify(toDeeps)}`);
    const l3 = await p.evaluate(async () => {
      const ok = await H.use(H.npc('lusk'), /Talk to Corvina Lusk/); await H.any(); await H.any(); await H.closeTalk(); H.run(.3);
      return { ok, lead: VB.G.flags.ug?.leads?.lusk };
    });
    ok(l3.ok && l3.lead === 1, `Lusk's lead is asked and recorded ${JSON.stringify(l3)}`);

    // ---- a death mid-chapter: the job survives it and the completed leads are not re-asked.
    // die() (player.js) opens "You went down" 1.5s of real time after the hit, and only clicking its
    // own button calls G.api.respawn() (which revives the player and calls missions.onDeath() itself);
    // forcing P.alive back on without that leaves the modal to pop up, unhandled, much later.
    const died = await p.evaluate(async () => {
      const { P } = VB; P.hit(9999, null); H.run(.3);
      for (let i = 0; i < 30 && !H.hasButton(/Get back up/); i++) await H.wait(100);
      const got = await H.click(/Get back up/); H.run(.3);
      return { got, alive: P.alive, title: VB.missions.jobTitle(), leads: { ...VB.G.flags.ug?.leads } };
    });
    ok(died.got && died.alive && died.title === 'Names on the Wall' && died.leads.tallant === 1 && died.leads.dessa === 1 && died.leads.lusk === 1,
      `death mid-chapter keeps the completed leads ${JSON.stringify(died)}`);

    // ---- back to the Footings, to the Ratchet yard: both the bribe and the fight are offered, with the stout bought
    const toYard = await p.evaluate(async () => H.liftByLabel(/Lift down to the Footings/));
    ok(toYard.ok && toYard.here === 'footings', `back down to the Footings for the yard ${JSON.stringify(toYard)}`);
    const yard = await p.evaluate(async () => {
      const den = H.tile('footings').spots.den; await H.go(den, 150);
      const seen = await (async () => { for (let i = 0; i < 20; i++) { H.run(.2); if (H.hasButton(/Offer them the stout|Go in loud/)) return true; } return false; })();
      const bribeOffered = H.hasButton(/Offer them the stout/), fightOffered = H.hasButton(/Go in loud/);
      await H.click(/Offer them the stout/); H.run(1); await H.closeTalk(); H.run(.3);
      const R = await import('/js/rpg.js');
      return { seen, bribeOffered, fightOffered, stoutLeft: R.itemCount('dock_stout'), freed: VB.G.flags.ug?.freed, foes: VB.G.ents.filter(e => e.alive && e.kind === 'troop' && e.faction === 'pirate').length };
    });
    ok(yard.seen && yard.bribeOffered && yard.fightOffered, `both resolutions are offered at the yard ${JSON.stringify(yard)}`);
    ok(yard.stoutLeft === 0 && yard.freed === 1 && yard.foes === 0, `the bribe spends the stout, frees Dannet, and starts no fight ${JSON.stringify(yard)}`);

    // ---- the decision, back at Vessa
    const toSilt2 = await p.evaluate(async () => H.liftByLabel(/Lift up to the Silt/));
    ok(toSilt2.ok && toSilt2.here === 'silt', `back up to the Silt for the decision ${JSON.stringify(toSilt2)}`);
    const decide = await p.evaluate(async () => {
      const standBefore = (await import('/js/rpg.js')).rpgState().standing.traders;
      const ok = await H.use(H.npc('vessa'), /Give Vessa your decision/);
      await H.click(/Keep it on the Floor/); H.run(.5); await H.closeTalk(); H.run(.3);
      const R = await import('/js/rpg.js');
      return { ok, holder: VB.G.flags.ug?.holder, floorFlag: VB.G.flags.ug_floor, done: VB.G.flags.ug?.done, title: VB.missions.jobTitle(), standBefore, standAfter: R.rpgState().standing.traders };
    });
    ok(decide.ok && decide.holder === 'floor' && decide.floorFlag === 1 && decide.done === 1 && !decide.title,
      `the decision is made, the chapter ends, and the choice is recorded ${JSON.stringify(decide)}`);
    ok(decide.standAfter > decide.standBefore, 'keeping it on the Floor raises standing with the traders');

    // ---- not offered again
    const again = await p.evaluate(async () => {
      await H.use(H.npc('vessa'), /Talk to Vessa/);
      for (let i = 0; i < 10 && !document.querySelector('.talk button.opt'); i++) { document.querySelector('.talk button.next')?.click(); await H.wait(200); H.run(.1); }
      const has = H.hasButton(/What do you make of this/); await H.closeTalk(); H.run(.3); return has;
    });
    ok(!again, 'the chapter is not offered a second time');

    // ---- save, reload, and the persistent consequence: Vessa's stock now carries the choir sheet
    await p.evaluate(() => VB.G.api.save());
    await reload(); await btn('Continue'); await playing();
    await p.addScriptTag({ path: path.join(__dirname, 'bot.js') }); await p.waitForFunction(() => B.inp, null, { polling: 50 });
    await p.addScriptTag({ path: path.join(__dirname, 'pilot.js') }); await defineH();
    const after = await p.evaluate(async () => {
      const { G } = VB, ok = await H.use(H.npc('vessa'), /Talk to Vessa/); await H.click(/Browse wares/); await H.wait(400);
      const rows = [...document.querySelectorAll('.sheeted [data-k^="row-"]')].map(b => b.getAttribute('data-k'));
      document.querySelector('.sheeted [data-k="close"]')?.click();
      return { ok, holder: G.flags.ug?.holder, done: G.flags.ug?.done, leads: { ...G.flags.ug?.leads }, rows };
    });
    ok(after.ok && after.holder === 'floor' && after.done === 1 && after.leads.tallant === 1 && after.leads.lusk === 1,
      `the chapter's state survives a save and reload ${JSON.stringify({ holder: after.holder, done: after.done, leads: after.leads })}`);
    ok(after.rows.includes('row-choir_sheet'), `Vessa's stock carries the consequence of keeping the page on the Floor ${JSON.stringify(after.rows)}`);

  } catch (e) { console.log('FAIL  threw: ' + (e?.stack || e)); bad++; }
  if (p.errs?.length) { console.log('FAIL  page errors: ' + p.errs.join('\n')); bad++; } else console.log('ok    no page errors');
  await b.close();
  if (bad) process.exitCode = 1;
})();
