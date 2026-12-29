// Deterministic fixtures for change-aware selection routing and the acceptance verdict.
// No browser, network or Git needed: node tests/ci-verdict.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { plan, shard, rationale } = require('../tools/ci-plan.cjs');
const { buildVerdict, classifyJob, collect, markdown } = require('../tools/ci-verdict.cjs');

const SHA = 'a'.repeat(40);
const ok = { plan: 'success', verify: 'success', browser: 'success' };
const job = (name, status = 'pass', extra = {}) => ({ name, status, attempts: [{ kind: status, ms: 1200 }], problems: status === 'pass' ? [] : [name + ': ' + status], notes: [], unavailable: [], ...extra });
const summary = (tier, jobs, extra = {}) => ({ tier, exitCode: jobs.every(j => j.status === 'pass') ? 0 : 1, total: jobs.length, uncompleted: 0, jobs, error: null, ...extra });
// Build the plan exactly as the CLI does.
function planFor(files, release = false) {
  const p = plan(files, release);
  const shards = p.mode === 'release' ? [{ id: 'release', jobs: [], release: true }] : p.mode === 'runtime' ? shard(p.browser) : [];
  return { ...p, sha: SHA, rationale: rationale(p), shards, deferred: false };
}
const verdictFor = (p, jobs, summaries, budgets = []) => buildVerdict({ sha: SHA, event: 'pull_request', plan: p, jobs, summaries, budgets });
// A complete passing result set for a plan: one real job per selector.
function allPass(p) {
  const s = {};
  if (p.mode === 'runtime') s.tier1 = summary(1, [job('syntax'), ...p.deterministic.map(d => job(d.endsWith('-') ? d + 'x' : d))]);
  if (p.mode === 'release') { s.tier1 = summary(1, [job('syntax'), job('node-a')]); s.tier3 = summary(3, [job('gfx-1'), job('budget-phone')]); }
  for (const sh of p.shards || []) if (!sh.release) s['tier2-' + sh.id] = summary(2, sh.jobs.map(j => job(j + 'x')));
  return s;
}

// ---- Selection routing -------------------------------------------------------------------------
const docs = planFor(['README.md', 'docs/CI_CD.md']);
assert.equal(docs.mode, 'documentation'); assert.deepEqual(docs.shards, []); assert.match(docs.rationale, /documentation-only/);

const infra = planFor(['.github/workflows/validation.yml', 'tools/ci-verdict.cjs', 'tests/ci-verdict.cjs']);
assert.equal(infra.mode, 'policy'); assert.deepEqual(infra.browser, []);

const gameplay = planFor(['js/pod-race.js']);
assert.equal(gameplay.risk, 'targeted'); assert.ok(gameplay.deterministic.includes('node-pod-race')); assert.ok(gameplay.browser.some(b => b.startsWith('pod-race-')));
assert.ok(gameplay.browser.length < 20, 'a minor source change must not select the whole browser suite');

const rendering = planFor(['js/planet-art.js']);
assert.equal(rendering.risk, 'targeted'); assert.ok(rendering.browser.some(b => /native-orbital-flight/.test(b)) || rendering.browser.some(b => /budget|quality/.test(b)));

const planetary = planFor(['js/elyndra.js']);
assert.equal(planetary.risk, 'targeted'); assert.ok(planetary.browser.includes('elyndra-desktop') && planetary.browser.includes('elyndra-phone'), 'desktop and phone profiles both selected');

const persistence = planFor(['js/saves.js']);
assert.equal(persistence.risk, 'broad', 'persistence is shared foundational: ambiguous dependencies select the broader suite');
assert.ok(persistence.deterministic.includes('node-'));

const foundational = planFor(['js/core.js']);
assert.equal(foundational.risk, 'broad'); assert.ok(foundational.browser.length > gameplay.browser.length * 3, 'shared change selects broader coverage');
assert.ok(foundational.browser.includes('live-functional-desktop') && foundational.browser.includes('live-functional-phone'));
assert.equal(planFor(['js/totally-unknown-module.js']).risk, 'broad', 'unknown paths escalate, never silently narrow');

// Explicit manual browser selection: exactly the named jobs, validated, no deterministic selection.
{
  const { execFileSync } = require('node:child_process');
  const run = a => JSON.parse(execFileSync(process.execPath, [path.join(__dirname, '../tools/ci-plan.cjs'), 'HEAD', 'HEAD', a], { encoding: 'utf8' }));
  const m = run('--browser=mini-golf-desktop mini-golf-phone');
  assert.deepEqual(m.browser, ['mini-golf-desktop', 'mini-golf-phone']); assert.deepEqual(m.deterministic, []); assert.equal(m.shards.length, 1); assert.match(m.rationale, /manual/);
  assert.throws(() => run('--browser=x; rm -rf /'), /usage/);
  const mp = { ...m, sha: SHA };
  const sm = { 'tier2-1': summary(2, [job('mini-golf-desktop'), job('mini-golf-phone')]) };
  assert.equal(verdictFor(mp, ok, sm).acceptance, 'ACCEPTED');
  assert.equal(verdictFor(mp, ok, { 'tier2-1': summary(2, [job('mini-golf-desktop')]) }).acceptance, 'REJECTED');
}

// Release selects everything via the dedicated Tier 3 shard.
const release = planFor([], true); assert.equal(release.mode, 'release'); assert.equal(release.shards.length, 1); assert.equal(release.shards[0].release, true);

// Sharding: deterministic, complete, no duplicates, bounded.
const sh1 = shard(foundational.browser), sh2 = shard([...foundational.browser].reverse());
assert.deepEqual(sh1, sh2, 'shard assignment is independent of input order');
assert.ok(sh1.length >= 2 && sh1.length <= 4);
assert.deepEqual(sh1.flatMap(s => s.jobs).sort(), [...new Set(foundational.browser)].sort());
assert.equal(shard(gameplay.browser).length, 1, 'small selections use one runner, not a fan-out');
assert.deepEqual(shard([]), []);

// ---- Outcome classification --------------------------------------------------------------------
assert.equal(classifyJob(job('x')).outcome, 'PASS');
assert.equal(classifyJob(job('x', 'fail')).outcome, 'FAIL');
assert.equal(classifyJob(job('x', 'timeout')).outcome, 'TIMEOUT');
assert.equal(classifyJob(job('x', 'flaky')).outcome, 'FAIL', 'passing only on retry is not a pass');
assert.equal(classifyJob(job('x', 'regressed')).outcome, 'FAIL');
assert.equal(classifyJob(job('x', 'incomplete', { problems: ['x: interrupted'] })).outcome, 'CANCELLED');

// ---- Acceptance scenarios ----------------------------------------------------------------------
// Documentation only: lightweight validation, gameplay NOT_APPLICABLE, accepted.
let v = verdictFor(docs, ok, {});
assert.equal(v.acceptance, 'ACCEPTED'); assert.ok(v.tests.some(t => t.outcome === 'NOT_APPLICABLE')); assert.equal(v.sha, SHA);
v = verdictFor(docs, { ...ok, verify: 'failure' }, {});
assert.equal(v.acceptance, 'REJECTED', 'link/whitespace validation failure still rejects docs-only');
v = verdictFor(infra, ok, {}); assert.equal(v.acceptance, 'ACCEPTED');

// Successful targeted browser acceptance: real jobs ran and passed.
let s = allPass(gameplay);
v = verdictFor(gameplay, ok, s, [['budget-phone', { 'street:a': { draws: 120, heapMB: 80 }, 'fly:b': { draws: 150, heapMB: 90 } }]]);
assert.equal(v.acceptance, 'ACCEPTED');
assert.ok(v.counts.PASS >= 3 && v.counts.FAIL === 0);
assert.ok(v.tests.some(t => t.group === 'browser' && t.outcome === 'PASS' && t.durationMs === 1200), 'browser tests really recorded with durations');
assert.deepEqual(v.measurements.browserBudget['budget-phone'], { scenes: 2, max: { draws: 150, heapMB: 90 } });
assert.match(v.rendering, /software/); assert.match(v.rendering, /not physical/);
assert.ok(v.selection.rationale && v.selection.shards.length === 1);

// Gameplay change where a browser test fails: rejected even though the workflow "completed".
s = allPass(gameplay); const fs2 = s['tier2-1']; fs2.jobs[0] = job(fs2.jobs[0].name, 'fail'); fs2.exitCode = 1;
v = verdictFor(gameplay, { ...ok, browser: 'failure' }, s);
assert.equal(v.acceptance, 'REJECTED'); assert.equal(v.counts.FAIL, 2, 'the failed test plus the failed browser gate'); assert.ok(v.failures.some(f => f.outcome === 'FAIL' && /fail/.test(f.reasons[0])));
// Even if the GitHub job conclusion were (wrongly) success, the per-test outcome still rejects.
assert.equal(verdictFor(gameplay, ok, s).acceptance, 'REJECTED');

// Timeout.
s = allPass(gameplay); s['tier2-1'].jobs[0] = job(s['tier2-1'].jobs[0].name, 'timeout'); s['tier2-1'].exitCode = 1;
v = verdictFor(gameplay, { ...ok, browser: 'failure' }, s);
assert.equal(v.acceptance, 'REJECTED'); assert.equal(v.counts.TIMEOUT, 1);

// Unexpectedly skipped mandatory selection: browser job skipped, no result at all.
v = verdictFor(gameplay, { ...ok, browser: 'skipped' }, { tier1: allPass(gameplay).tier1 });
assert.equal(v.acceptance, 'REJECTED'); assert.ok(v.counts.SKIPPED >= 1);
assert.ok(v.failures.every(f => f.outcome === 'SKIPPED'), 'reported as SKIPPED, not silently green');
// A selector that executed zero jobs inside an otherwise passing shard is also SKIPPED.
s = allPass(gameplay); s['tier2-1'].jobs.pop();
assert.equal(verdictFor(gameplay, ok, s).acceptance, 'REJECTED');
// A selected deterministic check that is absent from Tier 1.
s = allPass(gameplay); s.tier1.jobs = s.tier1.jobs.filter(j => j.name !== 'node-pod-race');
v = verdictFor(gameplay, ok, s); assert.equal(v.acceptance, 'REJECTED'); assert.ok(v.tests.some(t => t.name === 'node-pod-race' && t.outcome === 'SKIPPED'));

// Cancelled run: no results, jobs cancelled.
v = verdictFor(gameplay, { plan: 'success', verify: 'cancelled', browser: 'cancelled' }, {});
assert.equal(v.acceptance, 'REJECTED'); assert.ok(v.counts.CANCELLED >= 1);
assert.equal(v.tests.find(t => t.name === 'gate:integration-validation').outcome, 'CANCELLED');

// Browser shard job died before writing a summary (failure) => FAIL, not skipped/green.
s = allPass(foundational); delete s['tier2-2'];
v = verdictFor(foundational, { ...ok, browser: 'failure' }, s);
assert.equal(v.acceptance, 'REJECTED'); assert.ok(v.tests.some(t => t.shard === '2' && t.outcome === 'FAIL'));

// Shared foundational change fully passing across shards.
v = verdictFor(foundational, ok, allPass(foundational));
assert.equal(v.acceptance, 'ACCEPTED'); assert.equal(v.selection.shards.length, foundational.shards.length);

// Suite-level summary flags do not add rejections beyond per-test outcomes (acceptance is not stricter than the tests).
s = allPass(gameplay); s.tier1.uncompleted = 2; s['tier2-1'].error = 'note';
assert.equal(verdictFor(gameplay, ok, s).acceptance, 'ACCEPTED');
// A never-run selected job is still recorded per test by the runner and rejects.
s = allPass(gameplay); s.tier1.jobs.push(job('node-never', 'incomplete', { problems: ['node-never: never ran'] }));
assert.equal(verdictFor(gameplay, ok, s).acceptance, 'REJECTED');
// A suite that reports zero jobs tested nothing.
s = allPass(gameplay); s['tier2-1'].jobs = [];
assert.equal(verdictFor(gameplay, ok, s).acceptance, 'REJECTED');

// Reviewer finding: a failed browser job (e.g. baseline drift, late step failure) must reject even if every recorded test passed.
assert.equal(verdictFor(gameplay, { ...ok, browser: 'failure' }, allPass(gameplay)).acceptance, 'REJECTED');
assert.equal(verdictFor(gameplay, { ...ok, browser: 'cancelled' }, allPass(gameplay)).acceptance, 'REJECTED');
// Duplicate records for one job name: any non-pass wins.
s = allPass(gameplay); s['tier2-1'].jobs.push(job(s['tier2-1'].jobs[0].name, 'fail'));
assert.equal(verdictFor(gameplay, ok, s).acceptance, 'REJECTED');

// Plan failure / wrong commit / missing plan.
assert.equal(verdictFor(gameplay, { ...ok, plan: 'failure' }, {}).acceptance, 'REJECTED');
assert.equal(buildVerdict({ sha: SHA, plan: null, jobs: ok, summaries: {} }).acceptance, 'REJECTED');
assert.equal(buildVerdict({ sha: 'b'.repeat(40), plan: docs, jobs: ok, summaries: {} }).acceptance, 'REJECTED', 'plan for another commit');

// Release: Tier 3 software browser results are required.
const rel = planFor([], true);
v = verdictFor(rel, ok, allPass(rel)); assert.equal(v.acceptance, 'ACCEPTED');
s = allPass(rel); delete s.tier3; assert.equal(verdictFor(rel, { ...ok, browser: 'cancelled' }, s).acceptance, 'REJECTED');
s = allPass(rel); s.tier3.jobs[0] = job('gfx-1', 'fail'); s.tier3.exitCode = 1; assert.equal(verdictFor(rel, ok, s).acceptance, 'REJECTED');

// Required CI can be deterministic-only without treating unrun browser
// evidence as a pass. The default strict verdict remains available.
const advisory = buildVerdict({sha:SHA,plan:gameplay,jobs:{...ok,browser:'skipped'},summaries:{tier1:allPass(gameplay).tier1},requireBrowser:false});
assert.equal(advisory.acceptance,'ACCEPTED');assert.equal(advisory.tests.find(t=>t.name==='browser:advisory').outcome,'SKIPPED');
assert.equal(buildVerdict({sha:SHA,plan:gameplay,jobs:{...ok,verify:'failure'},summaries:{},requireBrowser:false}).acceptance,'REJECTED');
assert.equal(buildVerdict({sha:SHA,plan:gameplay,jobs:ok,summaries:{},requireBrowser:false}).acceptance,'REJECTED');

// Scheduled idle run: explicitly NOT_APPLICABLE, never presented as a test pass.
v = buildVerdict({ sha: SHA, plan: { mode: 'deferred', deferred: true, sha: SHA, rationale: 'no new content', shards: [] }, jobs: { plan: 'success', verify: 'skipped', browser: 'skipped' }, summaries: {} });
assert.equal(v.acceptance, 'NOT_APPLICABLE'); assert.equal(v.counts.PASS, 0);

// ---- Machine-readable round trip through the artifact directory -------------------------------
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'veyra-verdict-'));
try {
  const p = planFor(['js/pod-race.js']), sm = allPass(p);
  fs.mkdirSync(path.join(dir, 'ci-plan-1'), { recursive: true }); fs.writeFileSync(path.join(dir, 'ci-plan-1', 'plan.json'), JSON.stringify(p));
  fs.mkdirSync(path.join(dir, 'ci-verify-1'), { recursive: true }); fs.writeFileSync(path.join(dir, 'ci-verify-1', 'tier1.json'), JSON.stringify(sm.tier1));
  fs.mkdirSync(path.join(dir, 'ci-browser-1-1'), { recursive: true }); fs.writeFileSync(path.join(dir, 'ci-browser-1-1', 'tier2-1.json'), JSON.stringify(sm['tier2-1']));
  const got = collect(dir);
  const out = buildVerdict({ sha: SHA, plan: got.plan, jobs: ok, summaries: got.summaries, budgets: got.budgets, artifacts: got.artifacts });
  assert.equal(out.acceptance, 'ACCEPTED'); assert.deepEqual(out.artifacts.sort(), ['ci-browser-1-1/tier2-1.json', 'ci-plan-1/plan.json', 'ci-verify-1/tier1.json']);
  assert.doesNotThrow(() => JSON.parse(JSON.stringify(out)));
  assert.match(markdown(out), /Acceptance: ACCEPTED/);
  // The CLI exits non-zero on REJECTED.
  const { spawnSync } = require('node:child_process');
  const run = jobs => spawnSync(process.execPath, [path.join(__dirname, '../tools/ci-verdict.cjs'), '--sha', SHA, '--collected', dir, '--jobs', jobs, '--out', path.join(dir, 'v.json')], { encoding: 'utf8' });
  assert.equal(run('plan=success,verify=success,browser=success').status, 0);
  assert.equal(run('plan=success,verify=success,browser=failure').status, 1, 'a failed browser job rejects even when every recorded test passed');
  fs.writeFileSync(path.join(dir, 'ci-browser-1-1', 'tier2-1.json'), JSON.stringify({ ...sm['tier2-1'], jobs: [job(sm['tier2-1'].jobs[0].name, 'fail'), ...sm['tier2-1'].jobs.slice(1)], exitCode: 1 }));
  const bad = run('plan=success,verify=success,browser=failure');
  assert.equal(bad.status, 1); assert.equal(JSON.parse(fs.readFileSync(path.join(dir, 'v.json'), 'utf8')).acceptance, 'REJECTED');
} finally { fs.rmSync(dir, { recursive: true, force: true }); }

console.log('CI selection routing, outcome classification, acceptance verdict (pass/fail/skip/timeout/cancel/idle) and artifact round trip passed');
