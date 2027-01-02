// Acceptance verdict: evaluates ACTUAL per-test outcomes, never just "the workflow finished".
// Inputs are the checked-in plan (what was selected and why), the GitHub job conclusions, and the
// compact summaries written by tests/suite.cjs. Output is a machine-readable verdict plus an exit
// code suitable for one stable branch-protection check ("Acceptance").
//
//   node tools/ci-verdict.cjs --sha SHA --collected DIR --jobs plan=success,verify=success,browser=success [--out F] [--markdown F]
//
// Outcomes: PASS FAIL SKIPPED TIMEOUT CANCELLED NOT_APPLICABLE.
// Accepted only when every selected mandatory entry is PASS (or NOT_APPLICABLE). A selected test that
// never ran, was cancelled, timed out, failed, or passed only on retry (FLAKY) cannot be accepted.
const fs = require('node:fs');
const path = require('node:path');

const OUTCOMES = ['PASS', 'FAIL', 'SKIPPED', 'TIMEOUT', 'CANCELLED', 'NOT_APPLICABLE'];
const JOB_OUTCOME = { success: 'PASS', failure: 'FAIL', cancelled: 'CANCELLED', skipped: 'SKIPPED' };

// tests/runner.cjs statuses -> outcome. flaky/regressed/invalid/incomplete never count as a pass.
function classifyJob(rec) {
  const s = rec && rec.status;
  if (s === 'pass') return { outcome: 'PASS', reasons: [] };
  const reasons = [...(rec.problems || [])];
  if (s === 'timeout') return { outcome: 'TIMEOUT', reasons };
  if (s === 'flaky') return { outcome: 'FAIL', reasons: reasons.length ? reasons : ['flaky: failed first try, passed on retry'] };
  if (s === 'incomplete' && reasons.some(r => /interrupted|never ran/.test(r))) return { outcome: 'CANCELLED', reasons };
  return { outcome: 'FAIL', reasons: reasons.length ? reasons : ['status ' + s] };
}

const sum = a => a.reduce((n, x) => n + x, 0);
const duration = rec => sum((rec.attempts || []).map(a => a.ms || 0)) || rec.durationMs || 0;

// Which concrete jobs does a selector (a name prefix, as tests/suite.cjs resolves it) cover?
const covers = (selector, name) => name.startsWith(selector);

// Expand one group of selectors against the jobs a summary actually reports.
function resolve({ group, selectors, summary, gate, shard, implicit = [] }) {
  const entries = [];
  const jobs = summary && Array.isArray(summary.jobs) ? summary.jobs : [];
  for (const rec of jobs) {
    const c = classifyJob(rec);
    const prior = entries.find(e => e.name === rec.name);
    if (prior) { if (c.outcome !== 'PASS' && prior.outcome === 'PASS') { prior.outcome = c.outcome; prior.reasons = c.reasons; } continue; }
    entries.push({ name: rec.name, group, shard, outcome: c.outcome, durationMs: duration(rec), reasons: c.reasons });
  }
  const whole = [];
  if (summary) {
    if (jobs.length === 0) whole.push('suite reported zero jobs');
  }
  for (const selector of [...implicit, ...selectors]) {
    if (entries.some(e => covers(selector, e.name))) continue;
    // Selected but no job executed under it. Cause depends on what happened to the whole group.
    const g = gate;
    const outcome = g === 'cancelled' ? 'CANCELLED' : g === 'failure' ? 'FAIL' : 'SKIPPED';
    const why = summary ? 'selected but absent from the suite result'
      : g === 'cancelled' ? 'job cancelled (or exceeded its job time limit) before producing a result'
      : g === 'failure' ? 'job failed before producing a result'
      : 'selected but never executed';
    entries.push({ name: selector, group, shard, outcome, durationMs: 0, reasons: [why] });
  }
  return { entries, whole };
}

// Summarize any budget-*.json evidence: maxima per metric across measured scenes. Software rendering only.
function budgetMeasurements(files) {
  const out = {};
  for (const [name, data] of files) {
    const rows = Object.values(data).filter(r => r && typeof r === 'object');
    const max = {};
    for (const r of rows) for (const [k, v] of Object.entries(r)) if (typeof v === 'number') max[k] = Math.max(max[k] ?? -Infinity, v);
    out[name] = { scenes: rows.length, max };
  }
  return out;
}

function buildVerdict({ sha, event, runId, attempt, plan, jobs, summaries = {}, budgets = [], artifacts = [], now = new Date(), requireBrowser = true }) {
  const gates = { plan: jobs.plan, verify: jobs.verify, browser: jobs.browser };
  const verdict = {
    schema: 1, sha, event: event || null, runId: runId || null, attempt: attempt || null,
    generatedAt: now.toISOString(),
    rendering: 'software (SwiftShader/Chromium on a hosted runner); not physical-device or hardware-GPU performance',
    gates, plan: null, selection: null, tests: [], counts: {}, measurements: {}, artifacts, failures: [],
    acceptance: 'REJECTED', reasons: [],
  };
  const reject = r => verdict.reasons.push(r);

  if (gates.plan !== 'success' || !plan) {
    reject(`plan job ${gates.plan || 'missing'}${plan ? '' : '; no plan.json'}: nothing can be accepted`);
    return finish(verdict);
  }
  verdict.plan = { mode: plan.mode, risk: plan.risk, sha: plan.sha || null };
  verdict.selection = { rationale: plan.rationale || null, files: plan.files || [], deterministic: plan.deterministic || [], browser: plan.browser || [], shards: (plan.shards || []).map(s => ({ id: s.id, jobs: s.jobs, release: !!s.release })) };
  if (plan.sha && sha && plan.sha !== sha) { reject(`plan was computed for ${plan.sha}, verdict is for ${sha}`); }
  if (plan.deferred) {
    verdict.acceptance = 'NOT_APPLICABLE';
    verdict.reasons.push(plan.rationale || 'scheduled run deferred: no new runtime/test content to validate (not a test pass)');
    return finish(verdict);
  }

  const tests = verdict.tests;
  // Required job gate: Integration validation must have run and passed (static + CI orchestration + Tier 1).
  tests.push({ name: 'gate:integration-validation', group: 'gate', outcome: JOB_OUTCOME[gates.verify] || 'SKIPPED', durationMs: 0, reasons: gates.verify === 'success' ? [] : ['Integration validation ' + (gates.verify || 'missing')] });

  if (plan.mode === 'documentation' || plan.mode === 'policy') {
    for (const g of ['deterministic', 'browser']) tests.push({ name: g + ':gameplay-and-browser', group: g, outcome: 'NOT_APPLICABLE', durationMs: 0, reasons: [plan.mode + '-only change: ' + (plan.rationale || 'no gameplay coverage required')] });
  } else {
    // Tier 1 (deterministic). Release mode selects every node- job; runtime mode selects the plan's names.
    const detSelectors = plan.mode === 'release' ? ['node-'] : (plan.deterministic || []);
    const t1 = resolve({ group: 'deterministic', selectors: detSelectors, summary: summaries.tier1, gate: gates.verify, implicit: detSelectors.length ? ['syntax'] : [] });
    tests.push(...t1.entries);
    if (detSelectors.length) for (const w of t1.whole) tests.push({ name: 'tier1:suite', group: 'deterministic', outcome: 'FAIL', durationMs: 0, reasons: [w] });
    if (!requireBrowser) {
      tests.push({ name: 'browser:advisory', group: 'browser', required: false, outcome: 'SKIPPED', durationMs: 0, reasons: ['Hosted software browser CI is advisory; inspect its separate evidence if explicitly run. Not a test pass.'] });
    } else {
    // Tier 2 shards, or the Tier 3 software-browser release.
    const shards = plan.shards || [];
    if (shards.length) tests.push({ name: 'gate:software-browser', group: 'gate', outcome: JOB_OUTCOME[gates.browser] || 'SKIPPED', durationMs: 0, reasons: gates.browser === 'success' ? [] : ['software browser job(s) ' + (gates.browser || 'missing')] });
    if (!shards.length && (plan.browser || []).length) tests.push({ name: 'browser:shards', group: 'browser', outcome: 'SKIPPED', durationMs: 0, reasons: ['browser tests selected but the plan defines no shard to run them'] });
    for (const sh of shards) {
      if (sh.release) {
        const t3 = resolve({ group: 'browser', shard: sh.id, selectors: [], summary: summaries.tier3, gate: gates.browser });
        tests.push(...t3.entries);
        if (!summaries.tier3) tests.push({ name: 'release:software-browser', group: 'browser', shard: sh.id, outcome: gates.browser === 'cancelled' ? 'CANCELLED' : gates.browser === 'failure' ? 'FAIL' : 'SKIPPED', durationMs: 0, reasons: ['no Tier 3 result was produced'] });
        for (const w of t3.whole) tests.push({ name: 'tier3:suite', group: 'browser', shard: sh.id, outcome: 'FAIL', durationMs: 0, reasons: [w] });
      } else {
        const r = resolve({ group: 'browser', shard: sh.id, selectors: sh.jobs, summary: summaries['tier2-' + sh.id], gate: gates.browser });
        tests.push(...r.entries);
        for (const w of r.whole) tests.push({ name: 'tier2:' + sh.id, group: 'browser', shard: sh.id, outcome: 'FAIL', durationMs: 0, reasons: [w] });
      }
    }
    }
  }

  verdict.measurements = { browserBudget: budgetMeasurements(budgets) };
  return finish(verdict);

  function finish(v) {
    const count = {};
    for (const o of OUTCOMES) count[o] = 0;
    for (const t of v.tests) count[t.outcome] = (count[t.outcome] || 0) + 1;
    v.counts = { total: v.tests.length, ...count };
    v.failures = v.tests.filter(t => !['PASS', 'NOT_APPLICABLE'].includes(t.outcome)).map(t => ({ name: t.name, outcome: t.outcome, reasons: t.reasons }));
    if (v.acceptance !== 'NOT_APPLICABLE') {
      const requiredFailures = v.tests.filter(t => t.required !== false && !['PASS', 'NOT_APPLICABLE'].includes(t.outcome));
      const bad = requiredFailures.length > 0 || v.reasons.length > 0;
      v.acceptance = bad ? 'REJECTED' : 'ACCEPTED';
      if (v.acceptance === 'REJECTED' && !v.reasons.length) v.reasons.push(requiredFailures.length + ' required selected entr' + (requiredFailures.length === 1 ? 'y' : 'ies') + ' did not pass');
    }
    return v;
  }
}

function markdown(v) {
  const L = [`## Acceptance: ${v.acceptance}`, '', `Commit \`${v.sha}\` · ${v.plan ? `${v.plan.mode} / ${v.plan.risk}` : 'no plan'} · software-rendered evidence only (no physical-device claim)`, ''];
  if (v.selection && v.selection.rationale) L.push('Selection: ' + v.selection.rationale, '');
  L.push('| ' + OUTCOMES.join(' | ') + ' |', '|' + OUTCOMES.map(() => '---').join('|') + '|', '| ' + OUTCOMES.map(o => v.counts[o] || 0).join(' | ') + ' |', '');
  for (const r of v.reasons) L.push('- ' + r);
  for (const f of v.failures.slice(0, 40)) L.push(`- **${f.outcome}** \`${f.name}\`: ${(f.reasons[0] || '').slice(0, 240)}`);
  return L.join('\n') + '\n';
}

function findFiles(dir, re, acc = []) {
  if (!dir || !fs.existsSync(dir)) return acc;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) findFiles(p, re, acc); else if (re.test(e.name)) acc.push(p);
  }
  return acc;
}
const readJson = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };

function collect(dir) {
  const summaries = {}, budgets = [], artifacts = [];
  const plans = findFiles(dir, /^plan\.json$/);
  for (const f of findFiles(dir, /^tier(1|3|2-[A-Za-z0-9_-]+)\.json$/)) {
    const s = readJson(f);
    if (s) summaries[path.basename(f, '.json')] = s;
    artifacts.push(path.relative(dir, f));
  }
  for (const f of findFiles(dir, /^budget-.*\.json$/)) { const d = readJson(f); if (d) { budgets.push([path.basename(f, '.json'), d]); artifacts.push(path.relative(dir, f)); } }
  return { plan: plans.length ? readJson(plans[0]) : null, summaries, budgets, artifacts: [...new Set([...plans.map(p => path.relative(dir, p)), ...artifacts])].sort() };
}

if (require.main === module) {
  const a = process.argv.slice(2), arg = n => { const i = a.indexOf('--' + n); return i < 0 ? null : a[i + 1]; };
  const jobs = {};
  for (const kv of (arg('jobs') || '').split(',').filter(Boolean)) { const [k, v] = kv.split('='); jobs[k] = v; }
  const got = collect(arg('collected'));
  const v = buildVerdict({ sha: arg('sha'), event: process.env.GITHUB_EVENT_NAME, runId: process.env.GITHUB_RUN_ID, attempt: process.env.GITHUB_RUN_ATTEMPT, plan: got.plan, jobs, summaries: got.summaries, budgets: got.budgets, artifacts: got.artifacts, requireBrowser: !a.includes('--deterministic-only') });
  const out = arg('out');
  if (out) { fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, JSON.stringify(v, null, 1) + '\n'); }
  const md = markdown(v);
  if (arg('markdown')) fs.appendFileSync(arg('markdown'), md);
  process.stdout.write(md);
  process.exitCode = v.acceptance === 'REJECTED' ? 1 : 0;
}

module.exports = { buildVerdict, classifyJob, markdown, collect, OUTCOMES };
