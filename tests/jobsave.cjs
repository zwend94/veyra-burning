// Side work survives: a job taken from the board is still running after a reload, death sets it back instead of voiding it,
// dropping it sticks, and a Hush calling chapter resumes at its checkpoint. Save plumbing only; the jobs themselves are played elsewhere.
const { open } = require('./lib.cjs');
(async () => {
  const [b, p] = await open(); let bad = 0; const ok = (c, t) => { console.log((c ? 'ok    ' : 'FAIL  ') + t); if (!c) bad++; };
  const K = 'veyra-burning-2-slot', read = n => p.evaluate(k => JSON.parse(localStorage.getItem(k)), K + n);
  const boot = () => p.waitForFunction(() => window.VB && !document.getElementById('boot'), null, { polling: 100, timeout: 90000 });
  const reload = async () => { await p.reload(); await boot(); };
  const beat = () => p.waitForTimeout(250); // menus and dialogues ignore input for their first 180 ms
  const btn = async t => { await beat(); await p.locator('button', { hasText: t }).last().click(); };
  const playing = () => p.waitForFunction(() => VB.G.mode === 'foot' && !VB.ui.isOpen(), null, { polling: 50, timeout: 10000 });
  const cont = async () => { await btn('Continue'); await playing(); };
  try {
    await p.evaluate(() => localStorage.clear()); await reload();
    await btn('New game'); await playing();
    await p.evaluate(() => { VB.G.story = 99; VB.missions.start(); VB.spawnAt('halden'); VB.G.credits = 500; VB.G.api.save(); });

    // ---- a job from the board is in the save and comes back after a reload
    await p.evaluate(() => { VB.missions.talkTo('ledger'); });
    for (let n = 0; n < 8 && !await p.locator('button.opt').count(); n++) { await beat(); await p.locator('button.next').click(); } // the dialogue pages its text before the options
    await beat(); await p.locator('button.opt').first().click(); await p.waitForTimeout(150);
    const took = await p.evaluate(() => ({ title: VB.missions.jobTitle(), state: VB.missions.jobState() }));
    ok(!!took.title && !!took.state && typeof took.state.kind === 'string' && Number.isFinite(took.state.seed), `the board gave a job and the save knows it ${JSON.stringify(took)}`);
    const slot = await read(1); // startJob saved on acceptance
    ok(slot?.job?.kind === took.state.kind && slot.job.seed === took.state.seed, 'accepting the job wrote it to the slot');
    await reload(); await cont();
    const back = await p.evaluate(() => ({ title: VB.missions.jobTitle(), text: VB.missions.jobObjective()?.text }));
    ok(back.title === took.title && !!back.text, `the job is still running after a reload: ${back.title}, ${back.text}`);

    // ---- death sets the job back instead of voiding it
    const dead = await p.evaluate(() => { VB.G.api.respawn(); return { title: VB.missions.jobTitle(), toast: document.body.textContent.includes('back to the last safe point') }; });
    ok(dead.title === took.title, 'going down keeps the job, set back to its last safe point');

    // ---- dropping it sticks across a reload
    await p.evaluate(() => { VB.missions.abandonJob(); });
    ok((await read(1)).job == null, 'dropping the job clears it from the slot');
    await reload(); await cont();
    ok(await p.evaluate(() => VB.missions.jobTitle() == null), 'and it stays dropped after a reload');

    // ---- a one-off found in the street is not saved, and going down still ends it
    const once = await p.evaluate(() => { VB.spawnAt('halden'); const started = VB.missions.encounterJump(VB.missions.encounterIds()[0]), title = VB.missions.jobTitle(), state = VB.missions.jobState(); VB.G.api.respawn(); return { started, title, state, after: VB.missions.jobTitle() }; });
    ok(once.started && !!once.title && once.state === null && once.after === null, `a street encounter ends when the hero goes down ${JSON.stringify(once)}`);

    // ---- a Hush calling chapter resumes at its checkpoint
    const set = await p.evaluate(() => {
      VB.G.story = 2; VB.missions.callingJump(0, 3); VB.G.api.save();
      return { step: VB.missions.hushStep(), text: VB.missions.callingObjective()?.text };
    });
    ok(set.step === 3 && !!set.text, `the calling stands at checkpoint ${set.step}: ${set.text}`);
    ok((await read(1)).hstep === 3, 'and the slot holds that checkpoint');
    await reload(); await cont(); await p.sim(0.5);
    const hush = await p.evaluate(() => ({ step: VB.missions.hushStep(), text: VB.missions.callingObjective()?.text }));
    ok(hush.step === set.step && hush.text === set.text, `the calling resumes where it stood: ${JSON.stringify(hush)}`);

    // ---- an old save without the new fields still loads
    await p.evaluate(k => { const s = JSON.parse(localStorage.getItem(k)); delete s.job; delete s.hstep; s.flags.hushIn = undefined; localStorage.setItem(k, JSON.stringify(s)); }, K + 1);
    await reload(); await cont();
    ok(await p.evaluate(() => VB.missions.jobTitle() == null && VB.G.mode === 'foot'), 'a save without the new fields plays as before');
    ok(!p.errs.length, 'no page errors');
  } catch (e) { bad++; console.log('FAIL  ' + e.message.split('\n').slice(0, 4).join(' ')); await p.screenshot({ path: __dirname + '/shots/jobsave-stopped.png' }); } finally { await b.close(); }
  if (bad) process.exitCode = 1;
})().catch(e => { console.log(e); process.exit(1); });
