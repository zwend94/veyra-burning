// Plays a Hush quest through input only. node tests/hush.cjs <1|2> [real seconds, default 110]
// The main story is parked, so the pilot (pilot.js) follows the quest's marker and objective instead.
const n = (+process.argv[2] || 1) - 1, secs = +process.argv[3] || 110, revised=process.argv.includes('revised'), path = require('path');
require('./lib.cjs').run(async p => {
  await p.evaluate(({n,revised}) => {
    const { G, missions } = VB; G.joined = true; G.flags.flown = 1; if (n) G.flags.blade = G.flags.hush = 1; G.credits = 2000; VB.spawnAt('halden');
    if(revised){G.story=1;G.flags.hush=1;G.flags.hushHeard=1;G.flags.act1={route:1,awake:1,firstPush:1,bladeStep:1};missions.start(3,{step:3});return;}
    delete G.flags.act1;G.story=99;missions.start();missions.callingJump(n);
    B.mk = () => missions.markers().find(m => m.kind === 'hush'); B.obj = () => { const q = missions.callingObjective(); return q ? q.text + (q.sub ? ' [' + q.sub + ']' : '') : 'Answer the call'; };
  }, {n,revised});
  await p.addScriptTag({ path: path.join(__dirname, 'pilot.js') });
  const r = await p.evaluate(async ([n, ms, revised]) => (await PILOT).play(0, ms, 1500, () => (VB.G.flags.hushQ || 0) > n && (!revised || VB.G.story>=2)), [n, secs * 1000,revised]);
  for (const l of r.log) console.log(`  ${String(l.s).padStart(4)}s  ${l.step}  (hp ${l.hp}, deaths ${l.deaths})`);
  for (const s of (r.stalls || []).slice(-6)) console.log('  STUCK', JSON.stringify(s)); if (!r.done) console.log('STOPPED AT', JSON.stringify(r.now)); await p.shot('hush-' + (n + 1));
  p.ok(r.done, `Hush quest ${n + 1} finished with input alone in ${r.t}s of game time, ${r.deaths} deaths`);
  if (!n) p.ok(await p.evaluate(() => VB.G.flags.blade && VB.G.flags.hush), 'it leaves the player with the stillblade and the Hush'); else p.ok(await p.evaluate(() => VB.G.flags.keepsakes === 3), 'it leaves the player with three keepsakes');
  if(revised)p.ok(await p.evaluate(()=>{const f=VB.G.flags.act1;return f?.bladeCut&&f?.bladeGuard&&f?.commonFrame&&f?.bladeTone&&VB.G.story>=2;}),'the full revised First Blade route includes actual cut, guard, starter frame and tone choice and advances Chapter 2');
}).catch(e => { console.log(e); process.exit(1); });
