// Runs the whole test set, three at a time, on a snapshot of the project (so files can be edited meanwhile), and compares it with tests/baseline.json.
// node tests/suite.cjs            everything (about 5 minutes)
// node tests/suite.cjs gfx m6     only jobs whose name starts with one of these
// node tests/suite.cjs --accept   also save the results as the new baseline, only if every selected job passed cleanly
// VB_JOBS=2 VB_TIMEOUT=420 node tests/suite.cjs   on a slow machine: fewer browsers at once, more seconds per job
// Exit code 0 only when every job passed on its first try with valid results and no regression; see tests/runner.cjs.
// A job that fails is retried once to show whether it is intermittent; a pass on the retry is reported as FLAKY and fails the suite.
// Logs of every attempt: tests/shots/logs/<job>.<try>.log; the whole result: tests/shots/suite.json.
const fs = require('fs'), path = require('path'), os = require('os'), { runProc, runSuite } = require('./runner.cjs');
const args = process.argv.slice(2), accept = args.includes('--accept'), only = args.filter(a => a[0] !== '-');
const BASE = path.join(__dirname, 'baseline.json'), ROOT = path.join(__dirname, '..'), SNAP = fs.mkdtempSync(path.join(os.tmpdir(), 'veyra-')), T = path.join(SNAP, 'tests'), SHOTS = path.join(T, 'shots');
const LIST = [['syntax'], ...[1, 2, 3, 4, 5, 6, 7, 8].map(n => ['m' + n, 'campaign.cjs', String(n), '300']), ...[1, 2, 3].map(n => ['gfx-' + n, 'gfx.cjs', n + '/3']), ...['factions', 'kindling', 'cantina', 'opening', 'flight', 'nolock', 'moves', 'enemies', 'weapons', 'quality', 'blade', 'saves', 'character', 'hushpowers', 'loose', 'economy', 'hijack', 'encounters', 'npc', 'finds', 'talk', 'map', 'checks', 'liberation', 'safehouse', 'garage', 'silencer', 'journey', 'silt', 'footings', 'liftmarks', 'deeps', 'deadweight', 'trade', 'trials', 'touchfly', 'duel', 'hangar', 'aloft', 'photo', 'deeplevels', 'interiors', 'rooftops', 'bounty', 'arena', 'orbital', 'orbitrespawn', 'kharuun', 'kharuun2', 'underground', 'wildlife'].map(n => [n, n + '.cjs']), ...['heist', 'rescue', 'investigation', 'escort', 'rivalry'].map(n => ['quest-' + n, 'quests.cjs', n]), ...['phone', 'phone-wide', 'tablet', 'tablet-wide'].map(n => ['touch-' + n, 'opentouch.cjs', n]), ...['phone', 'desktop'].map(n => ['budget-' + n, 'budget.cjs', n]), ...['factions', 'relations', 'econ', 'fleet', 'hangar', 'items', 'catalog', 'commerce', 'saves', 'cards', 'contracts', 'deeplevels', 'interiors', 'orbital', 'liftmarks', 'jobflight', 'jobplay', 'mapdata', 'onboarding', 'rover'].map(n => ['node-' + n, n + '.mjs']), ['node-infra', 'infra.cjs'], ['onboarding', 'onboarding.cjs'], ...['phone', 'phone-wide'].map(n => ['onboarding-' + n, 'onboarding.cjs', n]), ...['torn', 'signed'].map(n => ['opening-choice-' + n, 'opening-choice.cjs', n]), ['live-desktop', 'live.cjs', 'desktop'], ['live-phone', 'live.cjs', 'phone'], ['shop', 'shop.cjs'], ['primary-fire', 'primary-fire.cjs'], ['shop-touch', 'shop.cjs', 'touch'], ['hush-1', 'hush.cjs', '1', '300'], ['hush-2', 'hush.cjs', '2', '300'], ['story-a', 'story.cjs', '0', '3'], ['story-b', 'story.cjs', '3', '5'], ['story-c', 'story.cjs', '5', '7'], ['story-d', 'story.cjs', '6', '9']].filter(j => !only.length || only.some(o => j[0].startsWith(o)));
const env = { ...process.env, NODE_PATH: [path.join(ROOT, 'node_modules'), process.env.NODE_PATH].filter(Boolean).join(path.delimiter) };
const SLOW = /onboarding|opening-choice|kindling|journey|aloft|opentouch|quests|campaign|hush|arena\.cjs|deeplevels\.cjs|interiors\.cjs|deeps\.cjs|saves\.cjs|encounters\.cjs|bounty\.cjs|story\.cjs|kharuun2?\.cjs/;
const limit = a => (+process.env.VB_TIMEOUT || 170) * (a.some(x => SLOW.test(x)) ? 3 : 1) * 1000;
const worst = rs => rs.find(r => r.kind !== 'pass') || rs[0];

const jobs = LIST.map(([name, file, ...a]) => {
  if (name === 'syntax') return { name, baseKey: name, exec: async () => { // every module through node --check, each bounded
    const rs = [], out = []; for (const f of fs.readdirSync(path.join(SNAP, 'js')).filter(f => f.endsWith('.js'))) { const r = await runProc('node', ['--check', '--input-type=module'], { stdin: fs.readFileSync(path.join(SNAP, 'js', f)), timeoutMs: 30000, env }); rs.push(r); if (r.kind !== 'pass') out.push(`FAIL ${f} (${r.kind})\n${r.out}`); }
    if (!rs.length) return { kind: 'fail', code: 1, signal: null, out: 'FAIL no modules found', ms: 0 };
    return { ...worst(rs), out: out.join('\n'), ms: rs.reduce((s, r) => s + r.ms, 0) };
  } };
  const m = /^m(\d)$/.exec(name), g = /^gfx-(\d)$/.exec(name), argv = [path.join(T, file), ...a];
  return {
    name, baseKey: g ? 'gfx' : name, retry: !g, slow: ['m6', 'm8', 'gfx-1', 'gfx-2', 'gfx-3', 'm7', 'm5'].includes(name),
    result: m ? ['mission', +m[1]] : g ? ['gfx', +g[1]] : null,
    expects: m ? [`campaign${m[1]}.json`] : g ? [`gfx-${g[1]}.json`, `gfx-${g[1]}.expect.json`] : [],
    exec: () => runProc('node', argv, { timeoutMs: limit(argv), env }),
  };
});

(async () => {
  let code = 1;
  try {
    for (const d of ['index.html', 'css', 'js', 'assets', 'tests']) fs.cpSync(path.join(ROOT, d), path.join(SNAP, d), { recursive: true, filter: f => !f.endsWith('shots') });
    fs.mkdirSync(SHOTS, { recursive: true });
    ({ code } = await runSuite({ jobs, shots: SHOTS, baseline: BASE, accept, parallel: +process.env.VB_JOBS || 3 }));
  } catch (e) { console.log('BAD   suite error: ' + e.stack); code = 1; }
  finally {
    try { if (fs.existsSync(SHOTS)) { for (const f of ['logs', 'suite.json']) fs.rmSync(path.join(__dirname, 'shots', f), { recursive: true, force: true }); fs.cpSync(SHOTS, path.join(__dirname, 'shots'), { recursive: true }); } } catch (e) { console.log('BAD   could not copy results: ' + e.message); code = code || 1; }
    fs.rmSync(SNAP, { recursive: true, force: true });
  }
  process.exitCode = code;
})();
