// Runs the whole test set two at a time and compares it with tests/baseline.json.
// node tests/suite.cjs            everything (about 7 minutes)
// node tests/suite.cjs gfx m6     only jobs whose name starts with one of these
// node tests/suite.cjs --accept   also save the results of passing jobs as the new baseline
const { spawn } = require('child_process'), fs = require('fs'), path = require('path'), args = process.argv.slice(2), accept = args.includes('--accept'), only = args.filter(a => a[0] !== '-');
const BASE = path.join(__dirname, 'baseline.json'), SHOTS = path.join(__dirname, 'shots'), base = fs.existsSync(BASE) ? JSON.parse(fs.readFileSync(BASE)) : {}, read = f => { try { return JSON.parse(fs.readFileSync(path.join(SHOTS, f))); } catch { return null; } };
const JOBS = [['syntax'], ...[1, 2, 3, 4, 5, 6, 7, 8].map(n => ['m' + n, 'campaign.cjs', String(n), '110']), ['gfx', 'gfx.cjs'], ...['cantina', 'opening', 'flight', 'nolock'].map(n => [n, n + '.cjs']), ['story-a', 'story.cjs', '0', '3'], ['story-b', 'story.cjs', '3', '5'], ['story-c', 'story.cjs', '5', '7'], ['story-d', 'story.cjs', '6', '9']].filter(j => !only.length || only.some(o => j[0].startsWith(o)));
const run = (cmd, a, stdin) => new Promise(done => { const c = spawn(cmd, a, { stdio: [stdin ? 'pipe' : 'ignore', 'pipe', 'pipe'] }), t = setTimeout(() => c.kill(), 170000); let o = ''; c.stdout.on('data', d => o += d); c.stderr.on('data', d => o += d); c.on('close', code => { clearTimeout(t); done([code, o]); }); if (stdin) c.stdin.end(stdin); });
const out = {}, bad = [], warn = [];
async function job([name, file, ...a]) {
  const t0 = Date.now(); let code = 0, o = '';
  if (name === 'syntax') for (const f of fs.readdirSync(path.join(__dirname, '../js'))) { const [c, e] = await run('node', ['--check', '--input-type=module'], fs.readFileSync(path.join(__dirname, '../js', f))); if (c) { code = 1; o += f + '\n' + e; } }
  else { [code, o] = await run('node', [path.join(__dirname, file), ...a]); if (code && file !== 'gfx.cjs') { warn.push(`${name}: failed once, passed or failed again on the retry (fights are random)`); [code, o] = await run('node', [path.join(__dirname, file), ...a]); } }
  const r = { ok: !code }, b = base[name];
  if (/^m\d/.test(name)) { const q = read(`campaign${name[1]}.json`); if (q) Object.assign(r, { t: q.t, deaths: q.deaths, stuck: q.stuck || 0 }); if (b && r.ok) { if (r.t > b.t * 1.6 + 30) warn.push(`${name}: ${r.t}s of play, baseline ${b.t}s`); if (r.deaths > b.deaths + 1) warn.push(`${name}: ${r.deaths} deaths, baseline ${b.deaths}`); } }
  if (name === 'gfx') { r.scenes = read('gfx.json'); for (const k in r.scenes) { const q = r.scenes[k], w = b?.scenes?.[k]; if (q.lum < .06 || q.lum > .85 || q.con < .05) { r.ok = false; bad.push(`gfx ${k}: unreadable picture ${JSON.stringify(q)}`); } if (w) { for (const m of ['draws', 'ktris']) if (q[m] > w[m] * 1.25 + 10) { r.ok = false; bad.push(`gfx ${k}: ${m} ${q[m]}, baseline ${w[m]}`); } if (Math.abs(q.lum - w.lum) > .12) warn.push(`gfx ${k}: brightness ${q.lum}, baseline ${w.lum}`); } } }
  if (code) bad.push(`${name}: ${o.split('\n').filter(l => /FAIL|STOPPED|STUCK|Error|PAGEERR/.test(l)).slice(0, 3).join(' | ').slice(0, 500)}`);
  out[name] = r; console.log(`${r.ok ? 'ok   ' : 'FAIL '} ${name.padEnd(8)} ${String(Math.round((Date.now() - t0) / 1000)).padStart(4)}s ${r.t != null ? ` played ${r.t}s, deaths ${r.deaths}` : ''}`);
}
(async () => {
  const q = [...JOBS]; await Promise.all([0, 1].map(async () => { while (q.length) await job(q.shift()); }));
  for (const w of warn) console.log('note  ' + w); for (const b of bad) console.log('BAD   ' + b); console.log(`${JOBS.length - new Set(Object.keys(out).filter(k => !out[k].ok)).size} of ${JOBS.length} jobs passed`);
  if (accept) { for (const k in out) if (out[k].ok) base[k] = out[k]; fs.writeFileSync(BASE, JSON.stringify(base, null, 1) + '\n'); console.log('baseline saved'); } if (bad.length) process.exitCode = 1;
})();
