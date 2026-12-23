// Plays missions through input only, from the start of each to its end. Missions are numbered 1-8, as players see them.
// node tests/campaign.cjs <mission> [real seconds, default 85]     exits 1 if the mission was not finished
const n = (+process.argv[2] || 1) - 1, secs = +process.argv[3] || 85, START = ['halden', 'halden', 'halden', 'patience', 'patience', 'patience', 'patience', 'patience'], path = require('path'), fs = require('fs');
require('./lib.cjs').run(async p => {
  await p.evaluate(([n, at]) => { const G = VB.G; G.story = n; G.joined = n > 1; G.flags.flown = 1; if (n > 6) G.flags.breached = G.flags.gensOpen = G.flags.gensDead = true; VB.spawnAt(at); VB.missions.start(); }, [n, START[n]]);
  await p.addScriptTag({ path: path.join(__dirname, 'pilot.js') }); const r = await p.evaluate(async ([n, ms]) => (await PILOT).play(n + 1, ms, 1500), [n, secs * 1000]);
  for (const l of r.log) console.log(`  ${String(l.s).padStart(4)}s  ${l.step}  (hp ${l.hp}${l.hull == null ? '' : ', hull ' + l.hull}, deaths ${l.deaths})`);
  const { log, now, ...sum } = r; console.log(JSON.stringify(sum)); if (!r.done) console.log('STOPPED AT', JSON.stringify(now)); fs.mkdirSync(path.join(__dirname, 'shots'), { recursive: true }); fs.writeFileSync(path.join(__dirname, 'shots', `campaign${n + 1}.json`), JSON.stringify(r)); await p.shot('campaign' + (n + 1));
  p.ok(r.done, `mission ${n + 1} finished with input alone in ${r.t}s of game time, ${r.deaths} deaths`);
}).catch(e => { console.log(e); process.exit(1); });
