// The Kindling arc, "After the Lid", and Tamsin's "Three Names", played through: four jobs taken at Tamsin and Varro, fought, flown,
// walked and talked through input (tests/pilot.js drives it at the job's marker), two different endings,
// flight from a fight, a death at a checkpoint, a save and reload mid-mission, and no reward twice.
// Shortcuts, named where used: the campaign is skipped and membership, standing and level are set; travel
// to whoever offers a job teleports; one death is forced; the second ending replays only the finale with
// Tamsin's trust and the floor's standing set.
const { open } = require('./lib.cjs'), path = require('path');
// Optional named checkpoint: prior browser evidence reached the Sump objective.
// The default still exercises the entire arc, including the clerk and guards.
const fromSump = process.argv.includes('--from-sump');
const quietOnly = process.argv.includes('--quiet-exit-only');
(async () => {
  const [b, p] = await open(fromSump ? { init: [() => {
    localStorage.setItem('veyra-burning-set', JSON.stringify({ quality: 0 }));
  }] } : {}); let bad = 0;
  const ok = (c, t) => { console.log((c ? 'ok    ' : 'FAIL  ') + t); if (!c) bad++; };
  const boot = () => p.waitForFunction(() => window.VB && !document.getElementById('boot'), null, { polling: 100, timeout: 90000 });
  const inject = async () => {
    await p.addScriptTag({ path: path.join(__dirname, 'bot.js') }); await p.waitForFunction(() => B.inp, null, { polling: 50 });
    await p.addScriptTag({ path: path.join(__dirname, 'pilot.js') });
    await p.addScriptTag({ path: path.join(__dirname, 'talkkit.js') }); await p.waitForFunction(() => window.H, null, { polling: 50 });
    await p.evaluate(async () => {
      const pilot = await PILOT; pilot.T.careful = true;
      // The clerk and guards can land on opposite sides of the same Court deck.
      // Follow its walk graph instead of boarding just because the target is over 230 m away.
      pilot.T.sameDistrictRange = Math.hypot(312, 312);
      // the pilot follows the story's marker and objective; here it follows the job's
      B.mk = () => VB.missions.markers().find(m => m.kind === 'job');
      B.obj = () => { const q = VB.missions.jobObjective(); return q ? q.text + (q.sub ? ' [' + q.sub + ']' : '') : ''; };
      const K = await import('/js/kindling.js');
      window.A = {
        state: () => ({ ...K.progress(), title: VB.missions.jobTitle(), step: VB.missions.jobObjective()?.text }),
        rel: who => VB.G.flags.rel?.[who]?.v || 0,
        // play until the job ends or until() is true, pressing want[] whenever it is offered
        async drive(want = [], until = () => false, secs = 900) {
          const seen = [], options = [], end = pilot.T.t + secs, real = performance.now() + 420000; let trust = null;
          while (VB.missions.jobTitle() && !until() && pilot.T.t < end && performance.now() < real) {
            const o = VB.missions.jobObjective()?.text; if (o && !seen.includes(o)) seen.push(o);
            if (VB.ui.isOpen()) {
              await H.wait(220);
              const next = document.querySelector('.talk button.next');
              if (next?.offsetParent) { next.click(); continue; }
              const all = [...document.querySelectorAll('button')].filter(x => x.offsetParent);
              if (all.some(x => /An accord between/.test(x.innerText))) trust = { tamsin: A.rel('tamsin'), traders: VB.G.rpg.standing.traders, rank: VB.G.flags.fac.in.kindling }; // what the accord was judged on
              for (const x of all) { const t = (x.disabled ? '(off) ' : '') + x.innerText.replace(/\s+/g, ' '); if (!options.includes(t)) options.push(t); }
              const hit = want.map(re => all.find(x => !x.disabled && re.test(x.innerText))).find(Boolean)
                || all.find(x => /get back up|respawn|continue|try again|wake/i.test(x.innerText)) || (all.length === 1 ? all[0] : null);
              if (hit) hit.click(); else B.tap('KeyE');
              VB.step(1 / 30); continue;
            }
            await pilot.play(0, 4000, pilot.T.t + 20, () => VB.ui.isOpen() || !VB.missions.jobTitle() || until());
          }
          return { trust, seen, options, done: !VB.missions.jobTitle(), t: Math.round(pilot.T.t), deaths: pilot.T.deaths, now: VB.missions.jobObjective()?.text, zone: VB.G.zone, mode: VB.G.mode };
        },
        // shortcut: travel to whoever has the job, then take it through their menu
        async take(who, title) {
          if (VB.missions.jobTitle()) VB.missions.abandonJob(); // shortcut: a street job picked up on the way
          VB.spawnAt(who === 'varro' ? 'patience' : 'halden'); H.run(1); await H.wait(400);
          const talked = await H.talk(who); const a = await H.click(title), c = await H.click(/Take the job/); H.run(.5);
          return { talked, a, c, title: VB.missions.jobTitle() };
        },
      };
    });
  };
  const state = () => p.evaluate(() => A.state());
  try {
    await p.click('text=New game'); await p.waitForTimeout(500); await inject();
    await p.evaluate(() => { // shortcut: chapters done, a Volunteer, level 6
      const { G } = VB; G.story = 99; VB.missions.start(); G.joined = true; G.credits = 3000;
      G.flags.fac = { in: { kindling: 1 }, service: { kindling: 0 }, out: {} }; G.rpg.standing.kindling = 30; G.rpg.level = 6; G.rpg.xp = 1850;
      VB.spawnAt('halden'); H.run(2);
    });

    // ---- 1: Quiet Exit, the loud way
    const t1 = await p.evaluate(() => A.take('tamsin', /Quiet Exit/));
    ok(t1.title === 'Quiet Exit', `Tamsin offers the first job ${JSON.stringify(t1)}`);
    if (fromSump) {
      // Named fixture shortcut: restore the job's real fourth checkpoint, preserving its seed
      // and quoted reward. The clerk/guard choices are NOT retested in this mode.
      const restored = await p.evaluate(() => {
        const { G, missions } = VB;
        const accepted = missions.jobState();
        if (accepted?.kind !== 'fac_kin1') throw new Error('Quiet Exit was not accepted');
        G.flags.arc ||= {};
        G.flags.arc.kin = { ...G.flags.arc.kin, at: 0, pick: { quiet: 'fight' } };
        VB.spawnAt('court');
        missions.start(0, { job: { ...accepted, i: 3 } });
        return { job: missions.jobState(), objective: missions.jobObjective()?.text,
          balance: G.credits, service: G.flags.fac.service.kindling || 0 };
      });
      ok(restored.job.i === 3 && restored.objective === 'Fly the family down to the Sump',
        `resumed the named Sump checkpoint ${JSON.stringify(restored)}`);
      if (bad) throw new Error('Sump fixture did not restore the expected checkpoint');
      const m1 = await p.evaluate(() => A.drive([/Are they all right|Good\./]));
      const final = await p.evaluate(() => ({ ...A.state(), rel: A.rel('tamsin'),
        balance: VB.G.credits, service: VB.G.flags.fac.service.kindling }));
      ok(m1.done && final.at === 1 && final.pick.quiet === 'fight' &&
        m1.seen.includes('Fly the family down to the Sump') &&
        m1.seen.includes('Tell Tamsin they are out') && final.rel === 0,
        `Sump flight and report completed by input ${JSON.stringify({ m1, final })}`);
      ok(final.balance - restored.balance === restored.job.reward && final.service === restored.service + 1,
        'the restored job pays its quoted reward and counts service once');
    } else {
      const m1 = await p.evaluate(() => A.drive([/Take the file by force/, /Are they all right|Good\./]));
      const s1 = await state(), r1 = await p.evaluate(() => A.rel('tamsin')); // +4 for joining, -4 for the noise
      ok(m1.done && s1.at === 1 && s1.pick.quiet === 'fight' && r1 === 0 && m1.seen.includes('Get through the Court guards'), `the family is fought out and Tamsin remembers how ${JSON.stringify({ m1, r1 })}`);
      ok(m1.options.some(t => /^\(off\).*Talk them out/.test(t)) && m1.options.some(t => /Pay to lose/.test(t)), 'the other ways through are offered, the unmet one shut');
    }
    if (quietOnly) { ok(!p.errs.length, 'no page errors'); if (bad) process.exitCode = 1; return; }

    // ---- 2: The Commander's Arithmetic: flee, then take it, with a reload on the way
    const t2 = await p.evaluate(() => A.take('varro', /Arithmetic/));
    ok(t2.title === 'The Commander\'s Arithmetic', `Varro offers the second ${JSON.stringify(t2)}`);
    const fled = await p.evaluate(async () => {
      const met = () => VB.G.ents.some(e => e.alive && e.kind === 'ship' && e.name === 'Munitions hauler');
      const out = await A.drive([], met);
      const step = VB.missions.jobObjective().text, ships = met();
      VB.spawnAt('halden'); H.run(3); // shortcut: run for home mid-fight
      return { out: { t: out.t, zone: out.zone }, ships, step, after: VB.missions.jobObjective()?.text, title: VB.missions.jobTitle(), at: A.state().at };
    });
    ok(fled.ships && fled.after === fled.step && fled.title === 'The Commander\'s Arithmetic' && fled.at === 1, `flying away does not count as winning ${JSON.stringify(fled)}`);
    const chose = await p.evaluate(() => A.drive([/Take it to Keelside/], () => !!A.state().pick.cargo));
    ok((await state()).pick.cargo === 'take', `the escort is beaten by input and the choice made ${JSON.stringify(chose)}`);
    await p.evaluate(() => VB.G.api.save()); await p.reload({ waitUntil: 'commit' }); await boot(); await p.click('text=Continue'); await p.waitForTimeout(800);
    if (await p.locator('.slots button').count()) await p.locator('.slots button').first().click();
    await p.waitForTimeout(800); await inject();
    const back = await state();
    ok(back.title === 'The Commander\'s Arithmetic' && back.pick.cargo === 'take' && back.at === 1, `a reload resumes the job with the choice kept ${JSON.stringify(back)}`);
    const m2 = await p.evaluate(() => A.drive([/Keelside has water|That sounds like her/]));
    await p.evaluate(() => H.run(2)); // her view is taken once a second
    const s2 = await state(), r2 = await p.evaluate(() => A.rel('tamsin')); // +8 for the pumps, +4 for two services
    ok(m2.done && s2.at === 2 && r2 === 12, `the pumps reach Keelside and Varro hears of it ${JSON.stringify({ m2, r2 })}`);

    // ---- 3: The Runner
    const t3 = await p.evaluate(() => A.take('tamsin', /The Runner/));
    ok(t3.title === 'The Runner', `the third opens ${JSON.stringify(t3)}`);
    const m3 = await p.evaluate(() => A.drive([/Let Tamsin handle it/, /I know|When are you ever/]));
    const s3 = await state(), r3 = await p.evaluate(() => A.rel('tamsin'));
    ok(m3.done && s3.at === 3 && s3.pick.runner === 'tamsin' && r3 === 20, `the runner is found and left to Tamsin ${JSON.stringify({ m3, r3 })}`);
    ok(m3.options.some(t => /Turn them/.test(t) && !/^\(off\)/.test(t)), `Tamsin's trust, earned over two missions, opens a way to turn the runner ${JSON.stringify(m3.options)}`);

    // ---- 4: After the Lid, with a death in the raid
    const before = await p.evaluate(() => ({ credits: VB.G.credits, flags: JSON.stringify(VB.G.flags) }));
    const t4 = await p.evaluate(() => A.take('tamsin', /After the Lid/));
    ok(t4.title === 'After the Lid', `the finale opens ${JSON.stringify(t4)}`);
    const died = await p.evaluate(async () => {
      const foes = () => VB.G.ents.filter(e => e.alive && e.kind === 'troop' && e.faction === 'dominion').length;
      await A.drive([], () => VB.missions.jobObjective()?.text === 'Break the guard on the records door' && foes() > 0);
      const step = VB.missions.jobObjective().text;
      VB.P.dodge = 0; VB.P.hit(1e6, null); // shortcut: a forced death
      for (let i = 0; i < 120 && !VB.ui.isOpen(); i++) { H.run(.1); await H.wait(100); }
      for (let i = 0; i < 20 && (VB.ui.isOpen() || !VB.P.alive); i++) { const x = [...document.querySelectorAll('button')].find(q => q.offsetParent && !q.disabled); if (x) x.click(); else B.tap('KeyE'); H.run(.2); await H.wait(250); }
      return { step, alive: VB.P.alive, after: VB.missions.jobObjective()?.text, title: VB.missions.jobTitle() };
    });
    ok(died.alive && died.title === 'After the Lid' && died.after === died.step, `a death sets the raid back to its checkpoint ${JSON.stringify(died)}`);
    const m4 = await p.evaluate(() => A.drive([/A council of the cells/, /And you|Tamsin\?/]));
    const s4 = await state(), after = await p.evaluate(() => ({ paid: VB.G.credits, granted: VB.G.flags.granted?.['arc:kin'], codex: VB.G.journal.codex, kits: VB.G.rpg.bag.find(s => s.id === 'medkit')?.n || 0 }));
    ok(m4.done && s4.at === 4 && s4.end === 'council' && after.granted === 1 && after.paid > before.credits, `the council ending is reached and rewarded ${JSON.stringify({ m4, s4, paid: after.paid - before.credits })}`);
    ok(m4.options.some(t => /^\(off\).*An accord between them/.test(t)), 'the accord needs more trust than this run earned');

    const world = await p.evaluate(async () => {
      VB.spawnAt('halden'); H.run(1); await H.wait(300);
      await H.talk('tamsin'); await H.page(); const text = document.querySelector('.talk')?.innerText || '', menu = H.buttons(); await H.close();
      const K = await import('/js/kindling.js');
      return { text: text.replace(/\s+/g, ' ').slice(0, 200), offers: menu.filter(t => /Quiet Exit|Arithmetic|The Runner|After the Lid/.test(t)), end: K.progress().end };
    });
    ok(/Meetings\. You did this to me/.test(world.text) && !world.offers.length, `Tamsin greets the ending and offers no mission again ${JSON.stringify(world)}`);

    // ---- the other ending: the finale again, with the trust an accord asks
    await p.evaluate(() => { // shortcut: rewind to before the finale, with Tamsin a friend and the floor's standing
      const { G } = VB; const k = G.flags.arc.kin; k.at = 3; delete k.end; delete k.pick.end; G.flags.rel.tamsin = { v: 30, seen: { kin1: 1, kin2: 1, kin3: 1 } };
    });
    const again = await p.evaluate(() => ({ credits: VB.G.credits }));
    await p.evaluate(() => A.take('tamsin', /After the Lid/));
    const raid = await p.evaluate(() => A.drive([], () => /^Settle who speaks/.test(VB.missions.jobObjective()?.text || '')));
    // shortcut: the floor's standing is set at the moment of the choice, since stray fire in the raid moves it
    await p.evaluate(() => { VB.G.rpg.standing.traders = 15; });
    const m5 = await p.evaluate(() => A.drive([/An accord between them/, /And you|Tamsin\?/]));
    const s5 = await state(), twice = await p.evaluate(() => ({ credits: VB.G.credits, granted: VB.G.flags.granted?.['arc:kin'] }));
    ok(m5.done && s5.end === 'accord', `the accord ending is reached ${JSON.stringify({ m5, s5 })}`);
    ok(twice.granted === 1, `the ending's reward was handed out once ${JSON.stringify({ gained: twice.credits - again.credits })}`);

    // ---- Tamsin, "Three Names": she asks once she is a friend; three parts, then what she hears
    const asked = await p.evaluate(async () => {
      VB.spawnAt('halden'); H.run(3); await H.wait(300);
      return { heard: VB.G.flags.arc.names?.heard, rel: A.rel('tamsin') };
    });
    ok(asked.heard && asked.rel >= 30, `a friend is asked to help ${JSON.stringify(asked)}`);
    const t6 = await p.evaluate(() => A.take('tamsin', /Three Names/));
    ok(t6.title === 'Three Names', `the job is taken from her ${JSON.stringify(t6)}`);
    const m6 = await p.evaluate(() => A.drive([/All of it/, /She asks after you|I will\.|May I|Thank you|Sit down first/]));
    const s6 = await p.evaluate(() => { H.run(2); return { names: VB.G.flags.arc.names, rel: A.rel('tamsin'), codex: VB.G.journal.codex }; });
    ok(m6.done && s6.names.end === 'stayed' && s6.names.told === 'all' && JSON.stringify(s6.codex).includes('rel_names'), `the three are found by input and she stays ${JSON.stringify({ m6: { ...m6, options: m6.options.length }, names: s6.names, rel: s6.rel })}`);

    const sheet = await (async () => {
      await p.evaluate(async () => { await H.close(); B.tap('KeyI'); H.run(.1); await H.wait(300); });
      await p.click('.char [data-k="tab-factions"]'); await p.waitForTimeout(200);
      const t = await p.locator('.char .body').innerText(); await p.click('.char [data-k="close"]'); return t.replace(/\s+/g, ' ');
    })();
    ok(/People.*Tamsin (Friend|Confidant)/.test(sheet), 'the character screen says where she stands');

    // left alone, she does it herself; and signing for the Dominion estranges her until an apology
    const later_ = await p.evaluate(async () => {
      const { G } = VB; delete G.flags.arc.names; H.run(2); // shortcut: the question not yet asked
      G.journal.stats.jobs = (G.journal.stats.jobs || 0) + 8; H.run(2); // shortcut: eight jobs elsewhere
      const alone = G.flags.arc.names.end;
      G.flags.fac = { in: { dominion: 1 }, service: { dominion: 0 }, out: { kindling: 'left' } }; G.rpg.standing.dominion = 10; H.run(2); // shortcut: signed
      const estranged = A.rel('tamsin');
      G.flags.fac = { in: {}, service: {}, out: { dominion: 'left' } };
      VB.spawnAt('halden'); H.run(1); await H.talk('tamsin'); const a = await H.click(/Apologise/);
      for (let i = 0; i < 6 && document.querySelector('.talk'); i++) await H.click(/I was wrong|I will take it/);
      H.run(1); return { alone, estranged, a, repaired: A.rel('tamsin') };
    });
    ok(later_.alone === 'stepped', `left alone, it resolves without the player ${JSON.stringify(later_)}`);
    ok(later_.estranged <= -20 && later_.a && later_.repaired === later_.estranged + 45, 'the Dominion estranges her and an apology mends it');
    ok(!p.errs.length, 'no page errors');
  } catch (e) { console.log('FAIL  ' + e.stack); bad++; } finally { await b.close(); }
  if (bad) process.exitCode = 1;
})();
