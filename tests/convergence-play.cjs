// The Convergence played from a new game with ordinary input: the tutorial chapter, then all eight chapters, on one save.
// node tests/convergence-play.cjs [phone] [b] [until=cv_kharuun] [ending=stewards] [from=save.json] [secs=900]
// `b` makes the other choice at every fork. A bounded run exports its real save; `from` imports that file unchanged through Settings.
const path = require('node:path'), fs = require('node:fs'), { open } = require('./lib.cjs');
const began=Date.now(),phase=(name,more={})=>console.log('QA_PHASE '+JSON.stringify({test:'convergence-ordinary',phase:name,wallMs:Date.now()-began,...more}));
const arg = k => process.argv.find(a => a.startsWith(k + '='))?.slice(k.length + 1), has = k => process.argv.includes(k);
const phone = has('phone'), b = has('b'), until = arg('until') || 'cv_lane', from = arg('from'), secs = +(arg('secs') || 900), tag = `cvplay${phone ? '-phone' : ''}${b ? '-b' : ''}${arg('ending') ? '-' + arg('ending') : ''}`;
const WANT = b ? { witness: 'hidden', route: 'joint', kharuun: 'cistern', elyndra: 'open', chandra: 'count', habes: 'plain', varrow: 'driven', rescue: 'berth', passage: 'standing', custody: 'local', oversight: 'house', ending: 'open' }
  : { witness: 'public', route: 'hearing', kharuun: 'families', elyndra: 'sealed', chandra: 'voices', habes: 'crest', varrow: 'spared', rescue: 'hold', passage: 'temporary', custody: 'copies', oversight: 'rotating', ending: 'charter' };
if (arg('ending')) WANT.ending = arg('ending');
(async () => {
  const [browser, p] = await open(phone ? { w: 844, h: 390, touch: true, init: [() => localStorage.setItem('veyra-burning-set', JSON.stringify({ quality: 0 }))] } : {}); let bad = 0;
  const ok = (c, t) => { console.log((c ? 'ok    ' : 'FAIL  ') + t); if (!c) bad++; };
  const boot = async () => { await p.waitForFunction(() => window.VB && !document.getElementById('boot'), null, { polling: 100, timeout: 90000 }); await p.waitForTimeout(300); };
  const press = async t => { await p.waitForTimeout(260); await p.getByRole('button', { name: t, exact: true }).click(); };
  const tools = async () => { for (const f of ['bot.js', ...(phone ? ['touchbot.js'] : []), 'pilot.js', 'convergence-play.js']) { await p.addScriptTag({ path: path.join(__dirname, f) }); if (f === 'bot.js') await p.waitForFunction(() => window.B?.inp, null, { polling: 50 }); }
    await p.evaluate(()=>{window.CV_QA_PHASE=async(name,work)=>{
      const L=await PILOT,at=performance.now(),t0=L.T.t;
      const report=()=>{try{console.log('QA_PROGRESS '+JSON.stringify({phase:name,elapsedMs:Math.round(performance.now()-at),simSeconds:Math.round(L.T.t-t0),zone:VB.G.zone,mode:VB.G.mode,alive:VB.P.alive,frozen:!!VB.G.frozen,modal:VB.ui.isOpen()}));}catch{}};
      report();const interval=setInterval(report,25000);
      try{return await work(L);}finally{clearInterval(interval);report();}
    };});
  };
  p.on('console', m => { if (m.text().startsWith('CV ')||m.text().startsWith('QA_PROGRESS ')) console.log(m.text()); });
  phase('browser-open-returned');
  try {
    await p.startHalden();phase('ordinary-opening-returned');
    if (from) {
      await p.reload(); await boot(); await press('Settings');
      const [fc] = await Promise.all([p.waitForEvent('filechooser'), press('Import save')]); await fc.setFiles({ name: 'cv.json', mimeType: 'application/json', buffer: fs.readFileSync(from) });
      await p.waitForTimeout(500); await p.reload(); await boot(); await press('Continue'); await p.waitForTimeout(600); await p.sim(.3);
    } else await p.waitForTimeout(500);
    await tools();phase('ordinary-pilot-ready');
    if (!from) {
      phase('tutorial-eval-start');
      const r = await p.evaluate(async () => CV_QA_PHASE('convergence-tutorial',async L=>{ const r = await L.play(1, 400000, 1500); return { done: r.done, t: r.t, now: r.now, first: VB.G.flags.convergence?.first, obj: VB.missions.objective() }; }));
      phase('tutorial-eval-returned',{done:r.done,simSeconds:r.t});
      ok(r.done, `the tutorial chapter by ordinary input, ${r.t}s`); if (!r.done) console.log(JSON.stringify(r.now));
      ok(r.first === true && /Odessa/.test(r.obj?.text), `the Convergence is the first campaign afterwards: ${r.obj?.title}: ${r.obj?.text}`);
    }
    phase('campaign-eval-start');
    const r = await p.evaluate(async ([want, until, ms]) => CV_QA_PHASE('convergence-campaign',async()=> (await CVPLAY).play(want, { until, ms })), [WANT, until, secs * 1000]);
    phase('campaign-eval-returned',{ok:r.ok,simSeconds:r.t});
    for (const l of r.log.filter(l => /said|DIED|STUCK/.test(l))) console.log(l);
    ok(r.ok, `played to the end of ${until} in ${r.t}s of game time, ${r.deaths} deaths`); console.log(JSON.stringify({ ...r, log: undefined })); await p.shot(tag + '-' + until);
    if (phone) { const u = await p.evaluate(() => ({ used: B.used, blocked: B.blocked })); console.log('THUMBS', JSON.stringify(u)); }
    if (r.ok && until === 'cv_lane') { ok(r.rec.resolution === WANT.ending, 'the ending chosen is the one recorded: ' + r.rec.resolution); const s = await p.evaluate(() => { VB.step(.1); return { story: VB.G.story, o: VB.missions.objective() }; }); ok(s.story === 1 && !!s.o && !/Convergence/.test(s.o.title), 'Veyra’s own campaign opens next: ' + s.o?.title + ': ' + s.o?.text); }
    // A real reload keeps it
    phase('save-reload-start');await p.evaluate(() => VB.G.api.save()); const mine = await p.evaluate(() => VB.G.flags.convergence); await p.reload(); await boot(); await press('Settings');
    const [dl] = await Promise.all([p.waitForEvent('download'), press('Export save')]); const file = path.join(__dirname, 'shots', `${tag}-${until}.json`); fs.copyFileSync(await dl.path(), file); console.log('SAVE', file);
    await p.reload(); await boot(); await press('Continue'); await p.waitForTimeout(400); const again = await p.evaluate(() => VB.G.flags.convergence);
    phase('continue-returned');ok(JSON.stringify(mine) === JSON.stringify(again), 'Continue restores the same campaign record'); ok(!p.errs.length, 'no page errors');
  } finally { await browser.close(); }
  process.exit(bad ? 1 : 0);
})().catch(e => { console.log(e); process.exit(1); });
