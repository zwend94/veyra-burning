// Runs the whole test set, three at a time, on a snapshot of the project (so files can be edited meanwhile), and compares it with tests/baseline.json.
// node tests/suite.cjs            everything (about 5 minutes)
// node tests/suite.cjs gfx m6     only jobs whose name starts with one of these
// node tests/suite.cjs --accept   also save the results of passing jobs as the new baseline
// VB_JOBS=2 VB_TIMEOUT=420 node tests/suite.cjs   on a slow machine: fewer browsers at once, more seconds per job
const { spawn } = require('child_process'), fs = require('fs'), path = require('path'), args = process.argv.slice(2), accept = args.includes('--accept'), only = args.filter(a => a[0] !== '-');
const BASE = path.join(__dirname, 'baseline.json'), ROOT = path.join(__dirname, '..'), SNAP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'veyra-')), T = path.join(SNAP, 'tests'), SHOTS = path.join(T, 'shots'), base = fs.existsSync(BASE) ? JSON.parse(fs.readFileSync(BASE)) : {}, read = f => { try { return JSON.parse(fs.readFileSync(path.join(SHOTS, f))); } catch { return null; } };
const JOBS = [['syntax'], ...[1, 2, 3, 4, 5, 6, 7, 8].map(n => ['m' + n, 'campaign.cjs', String(n), '110']), ...[1, 2, 3].map(n => ['gfx-' + n, 'gfx.cjs', n + '/3']), ...['cantina', 'opening', 'flight', 'nolock', 'moves', 'enemies', 'weapons', 'quality', 'blade', 'saves', 'character', 'hushpowers', 'loose', 'economy', 'hijack', 'encounters', 'npc', 'finds', 'talk', 'map', 'checks', 'liberation'].map(n => [n, n + '.cjs']), ...['phone', 'desktop'].map(n => ['budget-' + n, 'budget.cjs', n]), ['hush-1', 'hush.cjs', '1', '110'], ['hush-2', 'hush.cjs', '2', '110'], ['story-a', 'story.cjs', '0', '3'], ['story-b', 'story.cjs', '3', '5'], ['story-c', 'story.cjs', '5', '7'], ['story-d', 'story.cjs', '6', '9']].filter(j => !only.length || only.some(o => j[0].startsWith(o)));
const run = (cmd, a, stdin) => new Promise(done => { const c = spawn(cmd, a, { stdio: [stdin ? 'pipe' : 'ignore', 'pipe', 'pipe'], env: { ...process.env, NODE_PATH: [path.join(ROOT, 'node_modules'), process.env.NODE_PATH].filter(Boolean).join(path.delimiter) } }), t = setTimeout(() => c.kill(), (+process.env.VB_TIMEOUT || 170) * 1000); let o = ''; c.stdout.on('data', d => o += d); c.stderr.on('data', d => o += d); c.on('close', code => { clearTimeout(t); done([code, o]); }); if (stdin) c.stdin.end(stdin); });
for (const d of ['index.html', 'css', 'js', 'tests']) fs.cpSync(path.join(ROOT, d), path.join(SNAP, d), { recursive: true, filter: f => !f.endsWith('shots') }); fs.mkdirSync(SHOTS);
const out = {}, bad = [], warn = [];
const why = o => o.split('\n').filter(l => /FAIL|STOPPED|STUCK|Error|PAGEERR/.test(l)).slice(0, 3).join(' | ').slice(0, 600);
async function job([name, file, ...a]) {
  const t0 = Date.now(); let code = 0, o = '';
  if (name === 'syntax') for (const f of fs.readdirSync(path.join(SNAP, 'js')).filter(f => f.endsWith('.js'))) { const [c, e] = await run('node', ['--check', '--input-type=module'], fs.readFileSync(path.join(SNAP, 'js', f))); if (c) { code = 1; o += f + '\n' + e; } }
  else { [code, o] = await run('node', [path.join(T, file), ...a]); if (code && file !== 'gfx.cjs') { warn.push(`${name}: failed the first try: ${why(o)}`); [code, o] = await run('node', [path.join(T, file), ...a]); } }
  const r = { ok: !code }, b = base[name.startsWith('gfx') ? 'gfx' : name];
  if (/^m\d/.test(name)) { const q = read(`campaign${name[1]}.json`); if (q) Object.assign(r, { t: q.t, deaths: q.deaths, stuck: q.stuck || 0 }); if (b && r.ok) { if (r.t > b.t * 1.6 + 30) warn.push(`${name}: ${r.t}s of play, baseline ${b.t}s`); if (r.deaths > b.deaths + 1) warn.push(`${name}: ${r.deaths} deaths, baseline ${b.deaths}`); } }
  if (name.startsWith('gfx')) { r.scenes = read(name + '.json'); for (const k in r.scenes) { const q = r.scenes[k], w = b?.scenes?.[k]; if (q.lum < .06 || q.lum > .85 || q.con < .05) { r.ok = false; bad.push(`gfx ${k}: unreadable picture ${JSON.stringify(q)}`); } if (w) { for (const m of ['draws', 'ktris']) if (q[m] > w[m] * 1.25 + 10) { r.ok = false; bad.push(`gfx ${k}: ${m} ${q[m]}, baseline ${w[m]}`); } if (Math.abs(q.lum - w.lum) > .12) warn.push(`gfx ${k}: brightness ${q.lum}, baseline ${w.lum}`); } } }
  if (code) bad.push(`${name}: ${why(o)}`);
  out[name] = r; console.log(`${r.ok ? 'ok   ' : 'FAIL '} ${name.padEnd(8)} ${String(Math.round((Date.now() - t0) / 1000)).padStart(4)}s ${r.t != null ? ` played ${r.t}s, deaths ${r.deaths}` : ''}`);
}
(async () => {
  const slow = ['m6', 'm8', 'gfx-1', 'gfx-2', 'gfx-3', 'm7', 'm5']; const q = [...JOBS].sort((a, b) => (slow.includes(b[0]) - slow.includes(a[0]))); await Promise.all(Array.from({ length: +process.env.VB_JOBS || 3 }, async () => { while (q.length) await job(q.shift()); }));
  for (const w of warn) console.log('note  ' + w); for (const b of bad) console.log('BAD   ' + b); console.log(`${JOBS.length - new Set(Object.keys(out).filter(k => !out[k].ok)).size} of ${JOBS.length} jobs passed`);
  // a mission keeps its best run as the baseline
  if (accept) { for (const k in out) if (out[k].ok && !(base[k]?.t && (out[k].deaths > base[k].deaths || out[k].deaths === base[k].deaths && out[k].t > base[k].t))) k.startsWith('gfx') ? base.gfx = { ok: true, scenes: { ...base.gfx?.scenes, ...out[k].scenes } } : base[k] = out[k]; fs.writeFileSync(BASE, JSON.stringify(base, null, 1) + '\n'); console.log('baseline saved'); } fs.cpSync(SHOTS, path.join(__dirname, 'shots'), { recursive: true }); fs.rmSync(SNAP, { recursive: true }); if (bad.length) process.exitCode = 1;
})();
