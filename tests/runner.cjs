// The suite's engine: runs jobs as bounded child processes, classifies how each ended, validates result files,
// compares with the baseline and saves a new baseline only after a complete, clean run. tests/suite.cjs lists the jobs;
// tests/infra.cjs checks this file against hung, killed, flaky and malformed fixtures without a browser.
const { spawn } = require('child_process'), fs = require('fs'), path = require('path');

// How a process ended. Only 'pass' counts as passing.
//   pass         exit code 0
//   fail         nonzero exit code
//   signal       killed by a signal it did not get from us (a crash, the out-of-memory killer, another process)
//   timeout      ran past its limit; we sent SIGTERM to its process group, then SIGKILL
//   spawn-error  could not be started
//   incomplete   never reached a final state (the suite was interrupted, or the runner itself failed on it)
const KINDS = ['pass', 'fail', 'signal', 'timeout', 'spawn-error', 'incomplete'];

// Every job runs in its own process group. Playwright starts its browser in a process group of its own, so the runner
// also tracks every descendant of a job (from /proc, every 2 s and before each kill, keyed by start time so a reused
// pid is never hit) and kills those too. Without /proc (not Linux) only the group is killed.
const live = new Set();
const stat = pid => { try { const s = fs.readFileSync(`/proc/${pid}/stat`, 'utf8'), f = s.slice(s.lastIndexOf(')') + 2).split(' '); return { ppid: +f[1], start: f[19], zombie: f[0] === 'Z' }; } catch { return null; } };
function descendants(root) {
  let all; try { all = fs.readdirSync('/proc').filter(d => /^\d+$/.test(d)).map(Number); } catch { return []; }
  const kids = new Map(); for (const pid of all) { const s = stat(pid); if (s) (kids.get(s.ppid) || kids.set(s.ppid, []).get(s.ppid)).push([pid, s.start]); }
  const out = [], todo = [root]; while (todo.length) for (const [pid, start] of kids.get(todo.pop()) || []) { out.push([pid, start]); todo.push(pid); } return out;
}
function track(c) { if (!c.pid) return; c.tree = c.tree || new Map(); for (const [pid, start] of descendants(c.pid)) c.tree.set(pid, start); }
function killGroup(c, sig) {
  if (!c.pid) return; if (!c.ended) track(c); // after exit the pid may be reused: use only what was tracked
  try { process.kill(-c.pid, sig); } catch { try { c.kill(sig); } catch { } }
  for (const [pid, start] of c.tree || []) { const s = stat(pid); if (s && s.start === start && !s.zombie) try { process.kill(pid, sig); } catch { } }
}

// Runs one command with a hard lifetime: timeoutMs, then SIGTERM, graceMs later SIGKILL, and if its pipes are still
// held open after that (a process that left the group), the result is returned anyway as a timeout. Never hangs.
function runProc(cmd, args, o = {}) {
  const { stdin, timeoutMs = 170000, graceMs = 5000, env = process.env, cwd } = o, t0 = Date.now();
  return new Promise(done => {
    let out = '', settled = false, timedOut = false, exited = null, spawnErr = null, c; const timers = [];
    const later = (ms, f) => timers.push(setTimeout(f, ms));
    const finish = note => {
      if (settled) return; settled = true; for (const t of timers) { clearTimeout(t); clearInterval(t); } if (c) { live.delete(c); killGroup(c, 'SIGKILL'); c.stdout?.destroy(); c.stderr?.destroy(); }
      const [code, signal] = exited || [null, null];
      const kind = spawnErr ? 'spawn-error' : timedOut ? 'timeout' : signal ? 'signal' : code === 0 ? 'pass' : code != null ? 'fail' : 'incomplete';
      if (note) out += `\n[runner] ${note}`;
      done({ kind, code, signal, out, ms: Date.now() - t0, timedOut });
    };
    try { c = spawn(cmd, args, { cwd, env, detached: process.platform !== 'win32', stdio: [stdin != null ? 'pipe' : 'ignore', 'pipe', 'pipe'] }); }
    catch (e) { spawnErr = e; return finish(`spawn failed: ${e.message}`); }
    live.add(c); track(c); const tick = setInterval(() => track(c), 2000); timers.push(tick);
    c.on('error', e => { if (!exited) { spawnErr = e; finish(`spawn failed: ${e.message}`); } });
    c.stdout.on('data', d => out += d); c.stderr.on('data', d => out += d);
    c.on('exit', (code, signal) => { exited = [code, signal]; c.ended = true; killGroup(c, 'SIGKILL'); later(3000, () => finish('pipes still open 3 s after exit; closed by the runner')); });
    c.on('close', () => finish());
    if (stdin != null) { c.stdin.on('error', () => { }); c.stdin.end(stdin); }
    later(timeoutMs, () => {
      timedOut = true; out += `\n[runner] timed out after ${Math.round(timeoutMs / 1000)} s: SIGTERM to the process group`; killGroup(c, 'SIGTERM');
      later(graceMs, () => { if (!exited) out += `\n[runner] still running ${Math.round(graceMs / 1000)} s after SIGTERM: SIGKILL`; killGroup(c, 'SIGKILL'); later(5000, () => finish('did not close 5 s after SIGKILL; abandoned')); });
    });
  });
}
const killAll = () => { for (const c of live) killGroup(c, 'SIGKILL'); live.clear(); };

const num = v => typeof v === 'number' && Number.isFinite(v), count = v => Number.isInteger(v) && v >= 0;
const readJSON = f => { if (!fs.existsSync(f)) return [null, `${path.basename(f)} missing`]; try { return [JSON.parse(fs.readFileSync(f, 'utf8')), null]; } catch (e) { return [null, `${path.basename(f)} is not valid JSON (${e.message})`]; } };

// Result files. Each returns { metrics } or { problem }.
const validators = {
  // tests/campaign.cjs writes campaign<n>.json; stuck is left out of the file when it is 0
  mission: (dir, n) => {
    const [q, e] = readJSON(path.join(dir, `campaign${n}.json`)); if (e) return { problem: e };
    if (!q || typeof q !== 'object') return { problem: `campaign${n}.json is not an object` };
    if (q.done !== true) return { problem: `campaign${n}.json says the mission was not finished (done: ${JSON.stringify(q.done)})` };
    if (!num(q.t) || q.t < 0) return { problem: `campaign${n}.json has no valid play time (t: ${JSON.stringify(q.t)})` };
    if (!count(q.deaths)) return { problem: `campaign${n}.json has no valid death count (deaths: ${JSON.stringify(q.deaths)})` };
    if (q.stuck != null && !count(q.stuck)) return { problem: `campaign${n}.json has an invalid stuck count (${JSON.stringify(q.stuck)})` };
    return { metrics: { t: q.t, deaths: q.deaths, stuck: q.stuck || 0 } };
  },
  // tests/gfx.cjs writes gfx-<part>.json (scene -> numbers) and gfx-<part>.expect.json (the scenes it was asked for)
  gfx: (dir, part) => {
    const [s, e] = readJSON(path.join(dir, `gfx-${part}.json`)); if (e) return { problem: e };
    const [want, e2] = readJSON(path.join(dir, `gfx-${part}.expect.json`)); if (e2) return { problem: e2 };
    if (!s || typeof s !== 'object' || Array.isArray(s)) return { problem: `gfx-${part}.json is not an object` };
    if (!Array.isArray(want) || !want.length) return { problem: `gfx-${part}.expect.json lists no scenes` };
    const miss = want.filter(k => !(k in s)); if (miss.length) return { problem: `gfx-${part}.json lacks scenes: ${miss.join(', ')}` };
    for (const k of want) { const q = s[k]; for (const m of ['draws', 'ktris', 'lum', 'con']) if (!q || !num(q[m])) return { problem: `gfx scene ${k} has no valid ${m}` }; }
    return { metrics: { scenes: s } };
  },
};

// Regression limits. Time and deaths are the suite's long-standing limits, now failures instead of notes.
// Stuck: the pilot counts a stall each time it stands still 1.2 s (tests/pilot.js). In the three accepted baselines
// (f0307fb, ae0cfd0, a4be73e) no mission's count moved by more than 1, and the counts run from 0 to 13, so the
// limit scales like the time limit with a margin of 4. Provisional until run-to-run spreads are recorded (QA_REPORT.md).
const LIMITS = {
  t: b => b * 1.6 + 30,
  deaths: b => b + 1,
  stuck: b => b * 1.6 + 4,
};
function missionRegressions(r, b) {
  const out = [];
  for (const k of ['t', 'deaths', 'stuck']) if (r[k] > LIMITS[k](b[k])) out.push(`${k} ${r[k]}, baseline ${b[k]}, limit ${+LIMITS[k](b[k]).toFixed(1)}`);
  return out;
}
const validMissionBase = b => b && num(b.t) && count(b.deaths) && (b.stuck == null || count(b.stuck));
function gfxChecks(scenes, base) {
  const fails = [], notes = [];
  for (const k in scenes) {
    const q = scenes[k], w = base?.scenes?.[k];
    if (q.lum < .06 || q.lum > .85 || q.con < .05) fails.push(`gfx ${k}: unreadable picture ${JSON.stringify(q)}`);
    if (w) { for (const m of ['draws', 'ktris']) if (num(w[m]) && q[m] > w[m] * 1.25 + 10) fails.push(`gfx ${k}: ${m} ${q[m]}, baseline ${w[m]}`); if (num(w.lum) && Math.abs(q.lum - w.lum) > .12) notes.push(`gfx ${k}: brightness ${q.lum}, baseline ${w.lum}`); }
    else notes.push(`gfx ${k}: no baseline yet`);
  }
  return { fails, notes };
}

const why = o => o.split('\n').filter(l => /FAIL|STOPPED|STUCK|Error|PAGEERR|\[runner\]/.test(l)).slice(0, 4).join(' | ').slice(0, 600);
// Lines a test prints as `UNAVAILABLE <what>`: a measurement the environment could not provide. Never counted as passed.
const unavailable = o => o.split('\n').filter(l => /^UNAVAILABLE\b/.test(l)).map(l => l.replace(/^UNAVAILABLE\s*/, '').trim());

// Loads the baseline. A missing file is an empty baseline; a malformed one stops the suite, since comparing with
// nothing would silently pass every regression check.
function loadBaseline(file) {
  if (!fs.existsSync(file)) return { base: {}, note: `no baseline at ${file}` };
  try { const b = JSON.parse(fs.readFileSync(file, 'utf8')); if (!b || typeof b !== 'object' || Array.isArray(b)) throw new Error('not an object'); return { base: b }; }
  catch (e) { return { error: `baseline ${file} is unreadable: ${e.message}` }; }
}

// Runs one job: job = { name, exec(attempt) -> runProc result, retry, result: [validator, arg], baseKey, expects: [files] }
async function runJob(job, ctx) {
  const rec = { name: job.name, required: job.required !== false, attempts: [], status: 'incomplete', problems: [], notes: [], unavailable: [] };
  const attempt = async () => {
    for (const f of job.expects || []) fs.rmSync(path.join(ctx.shots, f), { force: true }); // a stale file from an earlier attempt must not count
    const n = rec.attempts.length + 1, r = await job.exec(n), log = path.join(ctx.logs, `${job.name}.${n}.log`);
    fs.writeFileSync(log, r.out || ''); rec.attempts.push({ kind: r.kind, code: r.code, signal: r.signal, ms: r.ms, log: path.relative(ctx.shots, log) });
    rec.unavailable.push(...unavailable(r.out || '')); return r;
  };
  let r = await attempt();
  if (r.kind !== 'pass' && job.retry && !ctx.stopped) {
    rec.notes.push(`first try ${r.kind}${r.code != null ? ' (exit ' + r.code + ')' : ''}${r.signal ? ' (' + r.signal + ')' : ''}: ${why(r.out)}`);
    const again = await attempt();
    if (again.kind === 'pass') { rec.status = 'flaky'; rec.problems.push(`${job.name}: flaky, failed the first try (${r.kind}) and passed on retry`); r = again; }
    else { rec.status = r.kind; rec.problems.push(`${job.name}: ${r.kind} on both tries; retry ${again.kind}: ${why(again.out)}`); }
  } else if (r.kind !== 'pass') { rec.status = r.kind; rec.problems.push(`${job.name}: ${r.kind}${r.code != null ? ' (exit ' + r.code + ')' : ''}${r.signal ? ' (' + r.signal + ')' : ''}: ${why(r.out)}`); }
  else rec.status = 'pass';
  // results are read from the last attempt that exited 0; a failed run's files are never used
  if (job.result && r.kind === 'pass') {
    const [v, arg] = job.result, got = validators[v](ctx.shots, arg);
    if (got.problem) { rec.problems.push(`${job.name}: invalid result: ${got.problem}`); if (rec.status === 'pass') rec.status = 'invalid'; }
    else rec.metrics = got.metrics;
  }
  if (rec.metrics && v(job) === 'mission') {
    const b = ctx.base[job.baseKey];
    if (b === undefined) rec.notes.push(`${job.name}: no baseline yet`);
    else if (!validMissionBase(b)) { rec.problems.push(`${job.name}: baseline entry has no valid t/deaths/stuck (${JSON.stringify(b)}); regression checks impossible`); if (rec.status === 'pass') rec.status = 'invalid'; }
    else { const reg = missionRegressions(rec.metrics, { stuck: 0, ...b }); if (reg.length) { rec.problems.push(`${job.name}: regressed: ${reg.join('; ')}`); if (rec.status === 'pass') rec.status = 'regressed'; } }
  }
  if (rec.metrics && v(job) === 'gfx') {
    const g = gfxChecks(rec.metrics.scenes, ctx.base[job.baseKey]); rec.notes.push(...g.notes);
    if (g.fails.length) { rec.problems.push(...g.fails); if (rec.status === 'pass') rec.status = 'regressed'; }
  }
  return rec;
}
const v = job => job.result?.[0];

// Writes the new baseline atomically, and only when every selected job passed cleanly on its first try with valid
// results. A mission keeps its best run (fewest deaths, then shortest time); gfx scenes are merged.
function acceptBaseline(file, base, recs) {
  const blockers = recs.filter(r => r.status !== 'pass').map(r => `${r.name} ${r.status}`);
  if (blockers.length) return { saved: false, why: `not every job passed cleanly: ${blockers.join(', ')}` };
  const next = JSON.parse(JSON.stringify(base));
  for (const r of recs) {
    const k = r.baseKey;
    if (r.kind === 'mission') {
      const m = r.metrics, b = next[k]; if (!m) return { saved: false, why: `${r.name} has no metrics` };
      if (!(validMissionBase(b) && (m.deaths > b.deaths || m.deaths === b.deaths && m.t > b.t))) next[k] = { ok: true, t: m.t, deaths: m.deaths, stuck: m.stuck };
    } else if (r.kind === 'gfx') { if (!r.metrics) return { saved: false, why: `${r.name} has no metrics` }; next.gfx = { ok: true, scenes: { ...next.gfx?.scenes, ...r.metrics.scenes } }; }
    else next[k] = { ok: true };
  }
  const tmp = `${file}.tmp-${process.pid}`; fs.writeFileSync(tmp, JSON.stringify(next, null, 1) + '\n'); JSON.parse(fs.readFileSync(tmp, 'utf8')); fs.renameSync(tmp, file);
  return { saved: true };
}

const LABEL = { pass: 'ok   ', fail: 'FAIL ', flaky: 'FLAKY', timeout: 'TIME ', signal: 'KILL ', 'spawn-error': 'SPAWN', incomplete: 'INCMP', invalid: 'BAD  ', regressed: 'REGR ' };

// Runs a whole suite. opts: { jobs, shots, baseline, accept, parallel, log, out }. Resolves to { code, recs, summary }.
async function runSuite(opts) {
  const { jobs, shots, baseline, accept = false, parallel = 3, log = console.log } = opts;
  const logs = path.join(shots, 'logs'); fs.mkdirSync(logs, { recursive: true });
  const loaded = loadBaseline(baseline);
  if (loaded.error) { log('BAD   ' + loaded.error); return { code: 2, recs: [], summary: { error: loaded.error } }; }
  const ctx = { shots, logs, base: loaded.base }, recs = new Map(), q = [...jobs].sort((a, b) => (b.slow ? 1 : 0) - (a.slow ? 1 : 0)); // longest jobs first, as before if (loaded.note) log('note  ' + loaded.note);
  let stopped = null; const stop = sig => { if (stopped) { killAll(); log(`note  second ${sig}: exiting now`); process.exit(130); } stopped = ctx.stopped = sig; q.length = 0; killAll(); log(`note  interrupted by ${sig}: stopping every job, no retries (again to exit at once)`); };
  const onSig = ['SIGINT', 'SIGTERM', 'SIGHUP'].map(s => { const f = () => stop(s); process.on(s, f); return [s, f]; });
  try {
    await Promise.all(Array.from({ length: Math.max(1, parallel) }, async () => {
      while (q.length) {
        const job = q.shift(); let rec;
        try { rec = await runJob(job, ctx); } catch (e) { rec = { name: job.name, required: true, attempts: [], status: 'incomplete', problems: [`${job.name}: runner error: ${e.stack}`], notes: [], unavailable: [] }; }
        if (stopped && rec.status !== 'pass') { rec.status = 'incomplete'; rec.problems.push(`${job.name}: interrupted`); }
        rec.kind = v(job); rec.baseKey = job.baseKey; recs.set(job.name, rec);
        const m = rec.metrics, ms = rec.attempts.reduce((a, x) => a + x.ms, 0);
        log(`${LABEL[rec.status] || rec.status} ${rec.name.padEnd(14)} ${String(Math.round(ms / 1000)).padStart(4)}s${m?.t != null ? `  played ${m.t}s, deaths ${m.deaths}, stuck ${m.stuck}` : ''}${rec.attempts.length > 1 ? `  (${rec.attempts.map(a => a.kind).join(' then ')})` : ''}`);
      }
    }));
  } finally { for (const [s, f] of onSig) process.off(s, f); killAll(); }
  const all = jobs.map(j => recs.get(j.name) || { name: j.name, required: j.required !== false, attempts: [], status: 'incomplete', problems: [`${j.name}: never ran`], notes: [], unavailable: [], kind: v(j), baseKey: j.baseKey });
  for (const r of all) for (const n of r.notes) log('note  ' + n);
  for (const r of all) for (const u of r.unavailable) log(`UNAVAILABLE ${r.name}: ${u}`);
  for (const r of all) for (const p of r.problems) log('BAD   ' + p);
  const by = {}; for (const r of all) by[r.status] = (by[r.status] || 0) + 1;
  const passed = all.filter(r => r.status === 'pass').length, failing = all.filter(r => r.required && r.status !== 'pass');
  log(`${passed} of ${all.length} jobs passed  (${Object.entries(by).map(([k, n]) => `${k} ${n}`).join(', ')})`);
  let saved = null;
  if (accept) { saved = stopped ? { saved: false, why: 'the run was interrupted' } : acceptBaseline(baseline, loaded.base, all); log(saved.saved ? 'baseline saved' : `baseline not saved: ${saved.why}`); }
  const summary = { at: new Date().toISOString(), passed, total: all.length, byStatus: by, interrupted: stopped, accept: saved, jobs: all.map(({ kind, baseKey, ...r }) => r) };
  fs.writeFileSync(path.join(shots, 'suite.json'), JSON.stringify(summary, null, 1));
  return { code: stopped ? 130 : failing.length ? 1 : 0, recs: all, summary };
}

module.exports = { runProc, runJob, runSuite, acceptBaseline, loadBaseline, validators, missionRegressions, gfxChecks, LIMITS, KINDS, killAll };
