// Checks the suite's own machinery without a browser: tests/runner.cjs against disposable fixtures that hang, ignore
// SIGTERM, die by signal, leave stuck children, fail then pass, write missing or malformed results, regress, or try to
// overwrite the baseline; tests/liveness.cjs against frozen, paused and healthy samples. Healthy controls must pass.
// node tests/infra.cjs          about 30 s; exits 1 if any control misbehaves
// node tests/infra.cjs --e2e    also runs the real tests/suite.cjs on a disposable copy of the project with faults put in
const fs = require('fs'), path = require('path'), os = require('os'), { spawn, spawnSync } = require('child_process');
const { runProc, runSuite, validators } = require('./runner.cjs'), { classify, pictures, telemetry } = require('./liveness.cjs');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'veyra-infra-')), FIX = path.join(TMP, 'fix');
let bad = 0; const ok = (c, t) => { console.log((c ? 'ok    ' : 'FAIL  ') + t); if (!c) bad++; };
// a killed process may linger as a zombie when nothing reaps it (pid 1 in a container), so read its state
const alive = pid => { try { return !/\) Z /.test(fs.readFileSync(`/proc/${pid}/stat`, 'utf8')); } catch { try { process.kill(pid, 0); return !fs.existsSync('/proc/self'); } catch { return false; } } };
const sleep = ms => new Promise(r => setTimeout(r, ms));
fs.mkdirSync(FIX, { recursive: true });
const fixture = (name, src) => { const f = path.join(FIX, name + '.cjs'); fs.writeFileSync(f, src); return f; };

const F = {
  pass: fixture('pass', `console.log('ok    fine')`),
  fail: fixture('fail', `console.log('FAIL  broken'); process.exitCode = 3`),
  hang: fixture('hang', `console.log('started'); setInterval(() => {}, 1e6)`),
  stubborn: fixture('stubborn', `process.on('SIGTERM', () => console.log('ignoring SIGTERM')); console.log('started'); setInterval(() => {}, 1e6)`),
  selfkill: fixture('selfkill', `console.log('about to die'); process.kill(process.pid, 'SIGKILL')`),
  abort: fixture('abort', `process.abort()`),
  // exits 0 at once but leaves a child that ignores SIGTERM and holds the output pipe open
  orphan: fixture('orphan', `const { spawn } = require('child_process'); const c = spawn(process.execPath, ['-e', "process.on('SIGTERM',()=>{}); setInterval(()=>{},1e6)"], { stdio: ['ignore', 'inherit', 'inherit'] }); c.unref(); require('fs').writeFileSync(process.argv[2], String(c.pid)); console.log('ok    parent done')`),
  // fails on its first run, passes on later ones (state in the file named by argv[2])
  flaky: fixture('flaky', `const fs = require('fs'), f = process.argv[2], n = fs.existsSync(f) ? +fs.readFileSync(f) : 0; fs.writeFileSync(f, String(n + 1)); if (!n) { console.log('FAIL  first try'); process.exitCode = 1; } else console.log('ok    second try')`),
  // writes a mission result: argv[2] shots dir, argv[3] mission, argv[4] JSON text (or MISSING), argv[5] exit code
  mission: fixture('mission', `const fs = require('fs'), path = require('path'), [dir, n, body, code] = process.argv.slice(2); if (body !== 'MISSING') fs.writeFileSync(path.join(dir, 'campaign' + n + '.json'), body); process.exitCode = +code || 0`),
  // first try writes a valid result then fails; the retry passes and writes nothing
  stale: fixture('stale', `const fs = require('fs'), path = require('path'), [dir, n, st] = process.argv.slice(2), k = fs.existsSync(st) ? 1 : 0; fs.writeFileSync(st, '1'); if (!k) { fs.writeFileSync(path.join(dir, 'campaign' + n + '.json'), JSON.stringify({ done: true, t: 10, deaths: 0, stuck: 0 })); process.exitCode = 1; }`),
  // like Playwright: starts a 'browser' in a process group of its own, then hangs ignoring SIGTERM
  browser: fixture('browser', `const { spawn } = require('child_process'); const c = spawn(process.execPath, ['-e', "process.on('SIGTERM',()=>{}); setInterval(()=>{},1e6)"], { detached: true, stdio: 'ignore' }); require('fs').writeFileSync(process.argv[2], String(c.pid)); process.on('SIGTERM', () => {}); setInterval(() => {}, 1e6)`),
  unavail: fixture('unavail', `console.log('UNAVAILABLE heap: no performance.memory'); console.log('ok    rest')`),
};
const node = (f, ...a) => ({ timeoutMs = 60000, graceMs = 1000 } = {}) => runProc(process.execPath, [f, ...a], { timeoutMs, graceMs });

async function processes() {
  console.log('-- process endings');
  let t = Date.now(), r = await node(F.pass)(); ok(r.kind === 'pass' && r.code === 0, `healthy exit 0 is pass (${r.kind})`);
  r = await node(F.fail)(); ok(r.kind === 'fail' && r.code === 3, `exit 3 is fail (${r.kind}, ${r.code})`);
  t = Date.now(); r = await node(F.hang)({ timeoutMs: 1500 }); const ms = Date.now() - t;
  ok(r.kind === 'timeout' && ms < 1500 + 1000 + 3000, `hung process is a timeout and is stopped in ${ms} ms (${r.kind})`);
  t = Date.now(); r = await node(F.stubborn)({ timeoutMs: 1200, graceMs: 800 }); const ms2 = Date.now() - t;
  ok(r.kind === 'timeout' && /SIGKILL/.test(r.out) && ms2 < 1200 + 800 + 3000, `a process ignoring SIGTERM is killed with SIGKILL in ${ms2} ms (${r.kind})`);
  r = await node(F.selfkill)(); ok(r.kind === 'signal' && r.signal === 'SIGKILL' && r.code === null, `a process killed by a signal is not a pass (${r.kind}, ${r.signal})`);
  r = await node(F.abort)(); ok(r.kind === 'signal' && r.signal === 'SIGABRT', `an aborted process is not a pass (${r.kind}, ${r.signal})`);
  r = await runProc(path.join(FIX, 'no-such-program'), [], { timeoutMs: 5000 }); ok(r.kind === 'spawn-error', `a program that cannot start is a spawn error (${r.kind})`);
  const pidf = path.join(TMP, 'orphan.pid'); t = Date.now(); r = await node(F.orphan, pidf)({ timeoutMs: 20000 }); const kid = +fs.readFileSync(pidf, 'utf8'); await sleep(300);
  ok(r.kind === 'pass' && Date.now() - t < 8000 && !alive(kid), `a stuck child left behind is killed and the job still ends (${r.kind}, ${Date.now() - t} ms, child ${alive(kid) ? 'ALIVE' : 'gone'})`);
  if (alive(kid)) try { process.kill(kid, 'SIGKILL'); } catch { }
  const bpid = path.join(TMP, 'browser.pid'); t = Date.now(); r = await node(F.browser, bpid)({ timeoutMs: 2500, graceMs: 500 }); const bk = +fs.readFileSync(bpid, 'utf8'); await sleep(300);
  ok(r.kind === 'timeout' && !alive(bk), `a browser started in its own process group is killed with its job (${r.kind}, ${Date.now() - t} ms, browser ${alive(bk) ? 'ALIVE' : 'gone'})`);
  if (alive(bk)) try { process.kill(bk, 'SIGKILL'); } catch { }
}

// A disposable suite: its own shots folder and baseline file.
let n = 0;
async function suite(jobs, baseline, o = {}) {
  const dir = path.join(TMP, 's' + (++n)), shots = path.join(dir, 'shots'), file = path.join(dir, 'baseline.json'); fs.mkdirSync(shots, { recursive: true });
  if (baseline !== undefined) fs.writeFileSync(file, typeof baseline === 'string' ? baseline : JSON.stringify(baseline, null, 1) + '\n');
  const lines = [], before = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
  const res = await runSuite({ jobs: jobs(shots, dir), shots, baseline: file, accept: !!o.accept, parallel: 2, log: l => lines.push(l) });
  return { ...res, lines, out: lines.join('\n'), before, after: fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null, shots, dir };
}
const job = (name, f, a = [], extra = {}) => ({ name, baseKey: name, retry: true, exec: () => runProc(process.execPath, [f, ...a], { timeoutMs: extra.timeoutMs || 30000, graceMs: 500 }), ...extra });
const mjob = (name, k, body, code = 0, extra = {}) => shots => ({ ...job(name, F.mission, [shots, String(k), typeof body === 'string' ? body : JSON.stringify(body), String(code)]), result: ['mission', k], expects: [`campaign${k}.json`], ...extra });
const BASE = { syntax: { ok: true }, m1: { ok: true, t: 100, deaths: 0, stuck: 2 }, m2: { ok: true, t: 50, deaths: 1, stuck: 0 } };
const status = (res, name) => res.recs.find(r => r.name === name)?.status;

async function suites() {
  console.log('-- suite statuses');
  let s = await suite(sh => [job('a', F.pass), job('b', F.pass), mjob('m1', 1, { done: true, t: 90, deaths: 0, stuck: 1 })(sh)], BASE);
  ok(s.code === 0 && s.recs.every(r => r.status === 'pass'), `healthy suite exits 0 (${s.code}; ${s.recs.map(r => r.status)})`);
  s = await suite(sh => [job('a', F.pass), job('flaky', F.flaky, [path.join(sh, '..', 'count')])], {});
  ok(s.code === 1 && status(s, 'flaky') === 'flaky' && /flaky/.test(s.out), `a fail then a pass on retry is FLAKY and fails the suite (${status(s, 'flaky')}, exit ${s.code})`);
  s = await suite(() => [job('hang', F.hang, [], { timeoutMs: 1000, retry: false })], {});
  ok(s.code === 1 && status(s, 'hang') === 'timeout', `a hung job is a timeout and fails the suite (${status(s, 'hang')}, exit ${s.code})`);
  s = await suite(() => [job('stubborn', F.stubborn, [], { timeoutMs: 1000 })], {});
  ok(s.code === 1 && status(s, 'stubborn') === 'timeout' && s.recs[0].attempts.length === 2, `a job ignoring SIGTERM times out on both tries and fails (${status(s, 'stubborn')}, ${s.recs[0].attempts.map(a => a.kind)})`);
  s = await suite(() => [job('killed', F.selfkill)], {});
  ok(s.code === 1 && status(s, 'killed') === 'signal', `a signal-killed job fails the suite (${status(s, 'killed')}, exit ${s.code})`);
  s = await suite(() => [{ name: 'nostart', baseKey: 'nostart', exec: () => runProc(path.join(FIX, 'missing-binary'), [], { timeoutMs: 2000 }) }], {});
  ok(s.code === 1 && status(s, 'nostart') === 'spawn-error', `a job that cannot start fails the suite (${status(s, 'nostart')})`);
  s = await suite(() => [{ name: 'throws', baseKey: 'throws', exec: async () => { throw new Error('runner bug'); } }], {});
  ok(s.code === 1 && status(s, 'throws') === 'incomplete', `a job the runner could not finish is incomplete and fails (${status(s, 'throws')})`);
  s = await suite(() => [job('u', F.unavail)], {});
  ok(s.recs[0].unavailable.length === 1 && /UNAVAILABLE u: heap/.test(s.out), `UNAVAILABLE lines are reported, not dropped (${s.recs[0].unavailable})`);
  const logs = fs.readdirSync(path.join(s.shots, 'logs')); ok(logs.includes('u.1.log') && fs.existsSync(path.join(s.shots, 'suite.json')), `every attempt's output is kept, with a summary file (${logs})`);

  console.log('-- result files');
  for (const [what, body, code] of [['missing', 'MISSING', 0], ['malformed', '{"done": tru', 0], ['unfinished', { done: false, t: 10, deaths: 0 }, 0], ['without deaths', { done: true, t: 10 }, 0], ['with NaN time', '{"done":true,"t":"NaN","deaths":0}', 0], ['with a bad stuck count', { done: true, t: 10, deaths: 0, stuck: -1 }, 0]]) {
    s = await suite(sh => [mjob('m1', 1, body, code)(sh)], BASE, { accept: true });
    ok(s.code === 1 && status(s, 'm1') === 'invalid' && s.after === s.before, `a ${what} mission result is invalid and the baseline is untouched (${status(s, 'm1')}, saved ${s.after !== s.before})`);
  }
  s = await suite(sh => [{ ...job('m1', F.stale, [sh, '1', path.join(sh, '..', 'st')]), result: ['mission', 1], expects: ['campaign1.json'] }], BASE, { accept: true });
  ok(s.code === 1 && status(s, 'm1') !== 'pass' && s.after === s.before, `a failed try's result file is never used by its retry (${status(s, 'm1')}; ${s.recs[0].problems.join(' / ').slice(0, 120)})`);
  { const d = path.join(TMP, 'gfxv'); fs.mkdirSync(d); fs.writeFileSync(path.join(d, 'gfx-1.json'), JSON.stringify({ a: { draws: 1, ktris: 1, lum: .3, con: .2 } })); fs.writeFileSync(path.join(d, 'gfx-1.expect.json'), JSON.stringify(['a', 'b']));
    const g = validators.gfx(d, 1); ok(/lacks scenes: b/.test(g.problem || ''), `a graphics result missing a scene is invalid (${g.problem})`);
    fs.rmSync(path.join(d, 'gfx-1.expect.json')); ok(/expect\.json missing/.test(validators.gfx(d, 1).problem || ''), 'a graphics result without its scene list is invalid'); }

  console.log('-- regressions');
  for (const [what, m, want] of [['11 deaths against a baseline of 0', { done: true, t: 90, deaths: 11, stuck: 1 }, 'regressed'], ['too long', { done: true, t: 191, deaths: 0, stuck: 1 }, 'regressed'], ['at the time limit', { done: true, t: 190, deaths: 1, stuck: 7 }, 'pass'], ['stuck too often', { done: true, t: 90, deaths: 0, stuck: 8 }, 'regressed']]) {
    s = await suite(sh => [mjob('m1', 1, m)(sh)], BASE); ok(status(s, 'm1') === want && (want === 'pass') === (s.code === 0), `a mission ${what} is ${want} (${status(s, 'm1')}; ${s.recs[0].problems.join(' / ').slice(0, 90)})`);
  }
  s = await suite(sh => [mjob('m1', 1, { done: true, t: 90, deaths: 0 })(sh)], { ...BASE, m1: { ok: true } });
  ok(s.code === 1 && status(s, 'm1') === 'invalid', `a mission baseline erased to {ok:true} fails instead of skipping the checks (${status(s, 'm1')})`);
  s = await suite(sh => [mjob('m3', 3, { done: true, t: 90, deaths: 0 })(sh)], BASE);
  ok(s.code === 0 && /m3: no baseline yet/.test(s.out), `a mission with no baseline yet passes with a note (${status(s, 'm3')})`);

  console.log('-- baseline updates');
  s = await suite(sh => [job('a', F.pass), job('killed', F.selfkill)], BASE, { accept: true });
  ok(s.after === s.before && /baseline not saved/.test(s.out), 'accept after a killed job leaves the baseline byte for byte');
  s = await suite(sh => [job('a', F.pass), job('flaky', F.flaky, [path.join(sh, '..', 'count')]), mjob('m1', 1, { done: true, t: 80, deaths: 0, stuck: 1 })(sh)], BASE, { accept: true });
  ok(s.after === s.before, 'accept after a flaky job leaves the baseline untouched, even for the jobs that passed');
  s = await suite(sh => [job('a', F.pass), job('hang', F.hang, [], { timeoutMs: 800, retry: false }), mjob('m1', 1, { done: true, t: 80, deaths: 0, stuck: 1 })(sh)], BASE, { accept: true });
  ok(s.after === s.before, 'accept after a timed-out job leaves the baseline untouched');
  s = await suite(sh => [mjob('m1', 1, { done: true, t: 300, deaths: 0, stuck: 1 })(sh)], BASE, { accept: true });
  ok(s.after === s.before && status(s, 'm1') === 'regressed', 'accept after a regression leaves the baseline untouched');
  s = await suite(sh => [job('a', F.pass)], '{"m1": {"t": 1', { accept: true });
  ok(s.code === 2 && s.after === s.before && /unreadable/.test(s.out), `a malformed baseline stops the suite before anything runs and is not rewritten (exit ${s.code})`);
  s = await suite(sh => [job('a', F.pass), mjob('m1', 1, { done: true, t: 80, deaths: 0, stuck: 1 })(sh), mjob('m2', 2, { done: true, t: 60, deaths: 1, stuck: 0 })(sh)], BASE, { accept: true });
  let nb = null; try { nb = JSON.parse(s.after); } catch { }
  ok(s.code === 0 && nb && nb.m1.t === 80 && nb.m1.stuck === 1 && nb.m2.t === 50 && nb.a?.ok && /baseline saved/.test(s.out), `a clean run saves the baseline, keeping each mission's best run (m1 ${nb?.m1?.t}, m2 ${nb?.m2?.t})`);
  ok(!fs.readdirSync(s.dir).some(f => /\.tmp-/.test(f)), 'the baseline is written through a temporary file that does not remain');

  console.log('-- interruption');
  { const t0 = Date.now(), p1 = suite(() => [job('hang', F.hang, [], { timeoutMs: 20000 })], BASE, { accept: true }); await sleep(700); process.emit('SIGINT'); const s1 = await p1;
    ok(s1.code === 130 && s1.recs[0].attempts.length === 1 && Date.now() - t0 < 5000 && s1.after === s1.before, `an interrupt does not start a retry (${s1.recs[0].attempts.length} attempt, ${Date.now() - t0} ms, exit ${s1.code})`); }
  const p = suite(() => [job('hang', F.hang, [], { timeoutMs: 60000, retry: false }), job('later', F.pass)], BASE, { accept: true });
  await sleep(700); process.emit('SIGINT'); s = await p;
  ok(s.code === 130 && status(s, 'hang') === 'incomplete' && s.after === s.before, `an interrupted run stops its jobs, reports them incomplete and saves nothing (exit ${s.code}, ${s.recs.map(r => r.name + ' ' + r.status)})`);
}

function live() {
  console.log('-- liveness judgement (pure; the browser half is tests/live.cjs)');
  const run = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const S = (i, o = {}) => ({ at: i * 250, frames: i * 5, gtime: i * .25, frozen: false, loading: false, hidden: false, ...o });
  const st = s => classify(s).state;
  ok(st(run(9, i => S(i))) === 'running', 'healthy samples are running');
  ok(st(run(9, i => S(i, { frames: 40 }))) === 'loop-stopped', 'no new frames is a stopped loop, a freeze');
  ok(st(run(9, i => S(i, { frames: 40, frozen: true }))) === 'loop-stopped', 'no new frames is a freeze even while paused, since a paused game still draws');
  ok(st(run(9, i => S(i, { gtime: 3 }))) === 'clock-stalled', 'frames with a standing clock and nothing paused is a freeze');
  ok(st(run(9, i => S(i, { gtime: 3, frozen: true }))) === 'paused', 'frames with a standing clock while a menu is open is a legitimate pause');
  ok(st(run(9, i => S(i, { gtime: 3, frozen: i > 4 }))) === 'clock-stalled', 'a pause that covers only part of the window does not excuse a standing clock');
  ok(st(run(9, i => S(i, { frames: 0, gtime: 0, loading: true }))) === 'loading', 'the boot screen is loading, not a freeze');
  ok(st(run(9, i => S(i, { frames: 0, hidden: i === 3 }))) === 'hidden', 'a hidden page gets no verdict');
  ok(st(run(9, i => S(i, { frames: i >> 2 }))) === 'slow', 'one frame a second is reported as slow');
  ok(st(run(13, i => S(i, { frames: i < 12 ? 0 : 60, gtime: i < 12 ? 0 : 3 }))) === 'loop-stopped', 'a 2.75 s freeze inside the window is caught though the counters moved overall');
  ok(st(run(13, i => S(i, { gtime: i < 2 ? i * .25 : i < 9 ? .5 : i * .25 }))) === 'clock-stalled', 'a 1.75 s standing clock inside the window, with nothing paused, is a freeze');
  ok(st(run(13, i => S(i, { gtime: i < 4 ? i * .25 : i < 9 ? 1 : (i - 5) * .25, frozen: i >= 4 && i < 9 }))) === 'running', 'a pause inside a running window is legitimate');
  ok(st(run(3, i => S(i))) === 'no-data' && st([S(0), { ...S(1), gtime: NaN }, S(8)]) === 'no-data', 'too short a window or a broken sample gives no verdict, never running');
  const P = (h, lum = .3, con = .1) => ({ lum, con, hash: h });
  ok(pictures([P(1), P(2), P(3)]).ok, 'changing readable pictures are continuous');
  ok(!pictures([P(1), P(1), P(1)]).ok, 'an unchanging picture fails while moving');
  ok(!pictures([P(1, 0), P(2, 0)]).ok, 'blank pictures fail');
  ok(!pictures([P(1), P(2, 0, 0)]).ok, 'a blank read does not count as a changed picture');
  ok(!pictures([]).ok && !pictures([null, { err: 'x' }]).ok, 'no readable picture fails');
  const t = telemetry({ fps: 20 }); ok(t.find(m => m.name === 'heap').unavailable && !('value' in t.find(m => m.name === 'heap')), 'missing heap telemetry is unavailable, not a value');
}

// The real tests/suite.cjs on a disposable copy of the project, with faults put into the copy.
function e2e() {
  console.log('-- the real suite on a disposable copy');
  const R = path.join(__dirname, '..'), C = path.join(TMP, 'copy');
  for (const d of ['index.html', 'asset-showroom.html', 'css', 'js', 'assets', 'tests']) fs.cpSync(path.join(R, d), path.join(C, d), { recursive: true, filter: f => !/[\\/]shots([\\/]|$)/.test(f) });
  const base = path.join(C, 'tests', 'baseline.json'), before = fs.readFileSync(base, 'utf8');
  const sh = (args, env = {}) => spawnSync(process.execPath, [path.join(C, 'tests', 'suite.cjs'), ...args], { encoding: 'utf8', timeout: 240000, env: { ...process.env, ...env } });
  let r = sh(['node-fleet', 'node-items']); ok(r.status === 0, `healthy jobs pass through the real suite (exit ${r.status})`);
  const read = r => { try { return JSON.parse(r.stdout); } catch { return {}; } };
  let selected = sh(['--tier=1', 'node-fleet', '--json']), report = read(selected);
  ok(selected.status === 0 && report.total === 2 && report.passed === 2 && report.failures?.length === 0
    && report.durationMs > 0 && report.artifacts?.report && fs.existsSync(report.artifacts.report),
    'Tier 1 runs syntax and one selected job and emits a single JSON summary');
  ok(JSON.stringify(JSON.parse(fs.readFileSync(report.artifacts.summary, 'utf8'))) === JSON.stringify(report)
    && report.uncompleted === 0 && report.jobs.length === 2 && report.jobs.every(j => j.durationMs > 0),
    'persisted compact summary matches stdout and includes each selected job duration');
  selected = sh(['--json']); report = read(selected);
  ok(selected.status === 0 && report.total === 1 && report.jobs[0].name === 'syntax', 'default invocation runs syntax only');
  for (const args of [['--tier=1', 'primary-fire'], ['--tier=2', 'node-fleet'], ['--tier=3', 'node-fleet'], ['--tier=1', '--accept']]) {
    selected = sh([...args, '--json']); report = read(selected);
    ok(selected.status === 2 && report.artifacts === null && fs.readFileSync(base, 'utf8') === before,
      `unsafe tier selection is rejected without baseline changes: ${args.join(' ')}`);
  }
  selected = sh(['--tier=2', '--json']); report = read(selected);
  ok(selected.status === 2 && report.artifacts === null && /requires/.test(report.error), 'Tier 2 requires a filter');
  selected = sh(['--tier=1', 'node-fleet', 'unknown-job', '--json']); report = read(selected);
  ok(selected.status === 2 && report.artifacts === null && /unknown-job/.test(report.error), 'a mistyped filter fails before any job runs');

  { const f = path.join(C, 'tests', 'items.mjs'); fs.writeFileSync(f, 'setInterval(() => {}, 1e6); await new Promise(() => {});\n' + fs.readFileSync(f, 'utf8')); } // hangs before its first check
  r = sh(['node-fleet', 'node-items', '--accept', '--json'], { VB_TIMEOUT: '4' });
  report = read(r);
  const timeout = report.failures?.find(f => f.name === 'node-items');
  ok(r.status === 1 && report.passed === 1 && report.failed === 1 && report.timedOutAttempts === 2 && timeout?.status === 'timeout'
    && timeout.durationMs >= 8000 && timeout.reasons?.length > 0
    && timeout.attempts.every(a => fs.existsSync(path.join(report.artifacts.directory, a.log))) && fs.readFileSync(base, 'utf8') === before, `a hung job times out, fails the real suite and --accept leaves the baseline (exit ${r.status})`);
  fs.writeFileSync(path.join(C, 'js', 'zz-broken.js'), 'export const = 1;\n');
  r = sh(['syntax', '--accept']); if (!/FAIL\s+syntax/.test(r.stdout)) console.log(r.stdout.slice(-800)); ok(r.status === 1 && /FAIL\s+syntax/.test(r.stdout) && fs.readFileSync(base, 'utf8') === before, `a broken module fails the syntax job and the baseline stays (exit ${r.status})`);
  fs.rmSync(path.join(C, 'js', 'zz-broken.js'));
  fs.writeFileSync(base, '{broken');
  r = sh(['--tier=1', 'node-fleet', '--json']); report = read(r);
  ok(r.status === 2 && report.uncompleted === 2 && report.passed === 0 && report.error
    && JSON.parse(fs.readFileSync(report.artifacts.summary, 'utf8')).exitCode === 2,
    'baseline setup failure persists an error and uncompleted count, never a clean verdict');
  fs.writeFileSync(base, before);
  r = sh(['node-fleet', '--accept']); const after = JSON.parse(fs.readFileSync(base, 'utf8'));
  ok(r.status === 0 && after['node-fleet']?.ok === true && after.m7?.t === JSON.parse(before).m7.t, `a clean narrowed run with --accept saves only its own jobs (exit ${r.status})`);
}

// Real suite interruption after a job starts, with a previous passing verdict seeded first.
async function staleSummaries() {
  const C = path.join(TMP, 'copy'), shots = path.join(C, 'tests', 'shots');
  const summary = path.join(shots, 'summary.json'), detail = path.join(shots, 'suite.json');
  const base = path.join(C, 'tests', 'baseline.json'), before = fs.readFileSync(base, 'utf8');
  for (const signal of ['SIGTERM', 'SIGKILL']) {
    const ready = path.join(TMP, signal + '.ready');
    fs.writeFileSync(path.join(C, 'tests', 'fleet.mjs'), `import fs from 'node:fs';
fs.writeFileSync(${JSON.stringify(ready)}, JSON.stringify({ pid: process.pid, dir: import.meta.url }));
setInterval(() => {}, 1000); await new Promise(() => {});`);
    for (const f of [summary, detail]) fs.writeFileSync(f, JSON.stringify({ exitCode: 0, passed: 99 }));
    const child = spawn(process.execPath, [path.join(C, 'tests', 'suite.cjs'), 'node-fleet', '--accept', '--json'], { stdio: ['ignore', 'pipe', 'pipe'] });
    let out = ''; child.stdout.on('data', d => out += d); child.stderr.resume();
    const ended = new Promise(resolve => child.on('close', (code, sig) => resolve({ code, sig })));
    let fixture;
    try {
      const deadline = Date.now() + 10000;
      while (!fs.existsSync(ready) && child.exitCode === null && Date.now() < deadline) await sleep(50);
      if (!fs.existsSync(ready)) throw new Error('interruption fixture did not start');
      fixture = JSON.parse(fs.readFileSync(ready, 'utf8'));
      ok(!fs.existsSync(summary) && !fs.existsSync(detail), `${signal}: previous compact and detailed verdicts are removed before execution`);
      child.kill(signal);
      const result = await Promise.race([ended, sleep(10000).then(() => { throw new Error('suite did not stop'); })]);
      if (signal === 'SIGTERM') {
        const report = JSON.parse(fs.readFileSync(summary, 'utf8'));
        ok(result.code === 130 && report.exitCode === 130 && report.interrupted === signal
          && report.failed === 1 && report.jobs[0].status === 'incomplete' && JSON.parse(out).exitCode === 130,
          'handled interruption publishes an incomplete verdict, never the old pass');
      } else ok(result.sig === signal && !fs.existsSync(summary) && !fs.existsSync(detail),
        'SIGKILL leaves no stale verdict');
      ok(fs.readFileSync(base, 'utf8') === before, `${signal}: baseline stays unchanged`);
    } finally {
      child.kill('SIGKILL');
      if (fixture) {
        try { process.kill(-fixture.pid, 'SIGKILL'); } catch { }
        const snapshot = path.dirname(path.dirname(require('url').fileURLToPath(fixture.dir)));
        fs.rmSync(snapshot, { recursive: true, force: true });
      }
    }
  }
}

(async () => {
  try { await processes(); await suites(); live(); if (process.argv.includes('--e2e')) { e2e(); await staleSummaries(); } }
  catch (e) { ok(false, 'infra error: ' + e.stack); }
  finally { fs.rmSync(TMP, { recursive: true, force: true }); }
  console.log(bad ? `${bad} control${bad > 1 ? 's' : ''} misbehaved` : 'every control behaved'); process.exitCode = bad ? 1 : 0;
})();
