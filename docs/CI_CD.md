# Validation and release automation

GitHub Actions is the repository-side gate; Vercel's existing Git connection still
publishes main. Nothing in the workflows creates a second deployment or reads/
writes player saves, Vercel credentials, or Sentry secrets. Do not merge simply
because a PR is mechanically mergeable.

## PR checks

`Veyra validation / Integration validation` runs on GitHub's synthetic merge
commit against current main (not untrusted code under `pull_request_target`).
The workflow records commit/tree, checks whitespace and changed local Markdown link references. The [authoritative risk-based policy](BROWSER_VERIFICATION.md#authoritative-risk-based-testing-and-release-policy) governs scope. Documentation-only changes avoid gameplay and browser runs; known policy-only changes run static and CI orchestration fixtures, including the mandatory standalone Sentry configuration. Only proven data/dialogue/catalogue/economy literal edits within existing reviewed records, with unchanged structure and every other source line identical, select affected deterministic checks alone. A mixed executable module change, new or ambiguous data shape, pricing function or registration/generator logic selects appropriate runtime groups; asset credits retain licence/registry fixtures. Runtime changes select dependency-aware Tier 1 and Tier 2 prefixes from `tools/ci-plan.cjs`; unknown, major shared or ambiguous paths conservatively select full Node and established broad browser areas. Affected shared inputs/UI/rendering cover mobile and desktop; rendering/asset work retains unchanged resource-budget jobs. The native Cinder crew desktop/phone and deterministic lifecycle jobs are included when the Cinder module or tests, game asset registry/loader, or broader shared runtime change; narrow unrelated UI changes do not schedule them. Shared input/rendering, broad and release selections retain functional live-loop checks on both profiles; sharply scoped visuals/UI/features use their affected browser fixtures instead of repeating both live-loop tests automatically. No baseline acceptance flag, timeout inflation or failure suppression. The required Integration validation job name is unchanged; as of the owner’s 23:33 CST instruction, it performs static/deterministic checks only. Optional explicitly dispatched software browser jobs retain affected assertions, resource tests, and honest failure artifacts; routine PR/push and nightly checks do not run the hosted matrix. Actual confirmed defects still block coordinator acceptance. Obsolete runs for the same PR are canceled; serial tests within each suite. Artifacts retain compact verdicts and attempt logs for seven days.

Each merge to main is validated against its own diff (same targeted plan as a PR), so no polling cadence is needed. One nightly run (05:17 UTC) performs the comprehensive deterministic release check only when runtime, asset, test or backend/build tree paths changed since the last usable scheduled or explicit release run; an idle night is reported `NOT_APPLICABLE` (never as a test pass). An open PR no longer defers the nightly run; releases serialize in their own concurrency group and are never cancelled by newer runs, while superseded PR runs are cancelled.

## Acceptance check (testing architecture)

Jobs, all on the same immutable commit (`github.sha`): `Plan and selection` (`tools/ci-plan.cjs`: exact diff, risk, rationale, deterministic jobs, browser shards, `ci-results/plan.json`), `Integration validation` (static, CI orchestration fixtures, Tier 1), `Software browser shard N` (optional manual hosted Tier 3 software evidence) and **`Acceptance`**. Routine required Acceptance runs without waiting for hosted browser shards; optional manual release or browser_jobs dispatch retains independent job results/artifacts. Each shard keeps `VB_JOBS=1` on its own runner, so software-rendered budget measurements are not distorted by in-runner contention. Pinned Chromium is cached (`~/.cache/ms-playwright`, key = Playwright 1.55.1).

Routing (ambiguity selects broader coverage; unknown paths escalate): documentation-only → link/whitespace validation; CI/policy-only → static and orchestration fixtures; targeted gameplay, rendering, planetary, UI and persistence-adjacent areas → mapped Node checks plus the affected desktop/phone browser jobs; shared foundational (`core`, `main`, `saves`, `world`, `player`, `missions`, `universe`, index, tests framework) or unknown → broad Tier 1 plus every browser smoke area; `release=true` → all Node jobs plus optional full software-browser Tier 3; nightly → all Node jobs only. `browser_jobs` explicitly requests targeted advisory browser evidence.

`Acceptance` always runs, downloads the per-test summaries and evaluates them with `tools/ci-verdict.cjs`. Every selected test reports `PASS`, `FAIL`, `SKIPPED`, `TIMEOUT`, `CANCELLED` or `NOT_APPLICABLE`; only required static/deterministic entries must be `PASS` (or `NOT_APPLICABLE`) for required `ACCEPTED`; advisory software browser omissions are explicitly `SKIPPED`, not test passes. A required selected deterministic test that fails, times out, is cancelled, never ran, is absent from its suite result, or passed only on retry (FLAKY) is `REJECTED`, even when GitHub job conclusions look green. `ci-results/verdict.json` (artifact `acceptance-verdict-N`, 30 days) records the commit SHA, selection and rationale, per-test outcome, duration, failure reasons, budget maxima (draws, triangles, geometries, textures, heap) and evidence artifact paths. Browser evidence, when separately run, is software-rendered (SwiftShader), never physical-device or hardware-GPU performance; native tests remain separately identified. Assertions, budgets and graphical criteria are unchanged. `node tests/ci-verdict.cjs` holds the deterministic fixtures.

Partial re-runs ("re-run failed jobs") do not re-emit the plan artifact, so `Acceptance` rejects; use "re-run all jobs". Release coverage relies on `tests/suite.cjs` selecting every eligible job and on its `uncompleted` count.

**Branch protection (repository admin, not changed by this PR):** Settings → Branches → rule for `main` → require status checks → add exactly `Acceptance` (workflow `Veyra validation`). Remove `Integration validation` and the former `Hosted software browser evidence (advisory)` from the required list once `Acceptance` has produced a green run; `Acceptance` fails on required static/deterministic validation; optional browser evidence remains separately visible. Because the verdict script runs from the PR's own commit, also require review for `.github/workflows/`, `tools/ci-*.cjs` and `tests/ci-*.cjs` (CODEOWNERS or a ruleset path rule).

Manually dispatch `Veyra validation` with `release=true` for full deterministic Tier 1 acceptance and optional full hosted-browser Tier 3 evidence (software-release and software-browser-only selectors; no redundant deterministic rerun). Set `software_diagnostics=true` only when original raw FPS diagnostics are needed; the separate check retains original failures and is not the mandatory Integration validation check. Default unqualified Tier 3 remains available for hardware acceptance. Do not infer human,
real phone, hardware GPU, or live-host acceptance from software rendering. Those
are separately recorded in QA_REPORT; unavailable environments are not passed.

## Repository administration and release

After this PR is integrated and a real GitHub Actions run produces the check:
enable a main ruleset requiring PRs, successful **Integration validation** from
GitHub Actions, and up-to-date branches (strict mode). Preserve all existing
protection rules; never enable force pushes or relax existing required checks.
The workflow cannot turn on rulesets itself; confirming the actual enforcement
requires repository administration access. Without these settings the workflow is
not a hard merge gate. Keep one release coordinator, recheck exact heads and
main, and never merge stale or failing evidence. A browser infrastructure failure
requires the owner's established release decision and recorded limitations;
actual test/gameplay/save/security failures block release. Keep the full release
suite separate from routine incremental work; no duplicate full runs for the
same tested tree.

After a verified merge Vercel's Git integration deploys main. Verify the actual
production alias resolves to the merged commit in Vercel; do not trigger a
redundant deployment. The `Veyra production smoke` workflow responds to successful
production GitHub deployment-status events for main, when emitted by the hosting
integration, and checks the actual bytes of index, runtime entry module, asset
manifest and service worker against the checked-out deployment commit. It fails
on stale bytes or HTTP errors. Dispatch manually for main if Vercel does not send
that event; verify Vercel metadata separately because four file comparisons
are not proof of the full deployment, and do not claim rendered gameplay.
Record deployment ID, READY state, commit and actual smoke verdict in QA_REPORT.
A newer main may supersede an older smoke; rerun on the new commit, never
reinterpret stale-byte failure as proof the previous SHA deployed.

Sentry is opt-in and is handled in its existing runtime integration workstream.
The owner authorized production Sentry activation and configuration was staged; it remains unverified until the exact eligible main deploys and a real controlled event is received;
do not infer an event from a local flush or upload secrets via GitHub Actions.
When configured, use exact release commit and environment, confirming receipt
and filtering through Sentry. No new release API credential or integration is
introduced here.

**Rollback:** on confirmed severe production regression, preserve the affected
SHA and deployment ID, identify the last compatible READY production deployment
(including save format), use the existing Vercel rollback mechanism and verify
the alias and bytes. Revert the offending GitHub commit via a reviewed PR rather
than force pushing main; ensure Git history and hosting alias converge and test
recovery. Do not blindly rollback merely because a browser is unavailable or a
new deployment is rate-limited; report the current alias and schedule a normal
retry if needed. Never overwrite player saves or baseline evidence.

## Local checks

```sh
node tests/ci-plan.cjs
node tests/production-smoke.cjs
node --experimental-vm-modules tools/check-modules.cjs
node tools/ci-plan.cjs HEAD^ HEAD
node tools/production-smoke.cjs # only when checkout equals deployed target
```

Initial hosted Actions run 52136087426 verified checkout, static checks, Tier 1,
Chromium installation and artifact upload. Its Tier 2 result was red (21/29);
see QA_REPORT for failures and the touch fixture correction. Do not treat the
recorded baseline run as acceptance of a newer tree. Required check enforcement,
the revised browser verdict and Vercel event delivery remain outstanding.

## Bounded Vercel Pro preview policy (owner, 27 Dec 20:50 CST)

This supersedes the earlier 18:03 CST all-preview-disabled rule (historical
main-only evidence remains valid for its recorded commits). Production remains
exactly `main`; Vercel Git integration owns production deployment and the existing
smoke/rollback procedure. [Provider branch rules](https://vercel.com/docs/project-configuration/git-configuration)
use minimatch, where any matching true rule enables deployment; unmatched
branches default to enabled. The repository uses `"*": false` plus `"**": false`
to deny root and nested branches, with only `main: true`, `staging: true`, and
`"preview/*": true`. The latter matches a deliberate one-component branch
such as `preview/reviewed-candidate`, not `preview/nested/name`.
Ordinary feature, fix, worker, audit, review and test branches remain CI-only.
Do not create or push staging/preview refs for every PR or to run browser tests.

The release coordinator alone selects an exact validated SHA, records the
target environment and reason, checks capacity/spend, and authorizes one
staging or deliberate preview update when useful. Staging and previews must
remain non-production, with applicable provider protection and no normal
production saves/credentials. A code allowance is not confirmation of a
provider custom environment or protection setting. Confirm the provider's
preview setting, branch-specific environment and actual READY deployment
separately. GitHub Actions still does not deploy. Keep current Sentry release
stamp, static output, production alias and rollback unchanged. On quota/spend
failure stop retries instead of bypassing limits. Pro subscription and the
owner's provisional $30 planning ceiling do not authorize add-ons, metered
analytics, extra environment/build-machine fees or additional charges.

`node tests/deployment-policy.cjs` checks the exact allowlist, blocked nested
refs and non-deploying Actions. The previous provider-wide preview-disable
setting was requested under the superseded all-preview-deny policy; only the
release coordinator may reconcile provider settings to the bounded allowlist.
No preview or production deployment was triggered by this source change.

## Optional free Basic Speed Insights

[Current Vercel pricing](https://vercel.com/docs/speed-insights/limits-and-pricing):
Basic has no project/event charges and shares 10,000 events over a rolling
30-day team window; collection pauses at the limit. Speed Insights Plus
charges a project fee and event usage; do not enable Plus. Web Analytics
Plus, drains and metered add-ons are also outside this authorization.
Basic is for browser page experience, not a substitute for gameplay FPS,
memory/resource budgets or physical hardware acceptance.

[Official HTML setup](https://vercel.com/docs/speed-insights/quickstart)
uses the project's generated same-origin script path and JS queue.
[Privacy hook docs](https://vercel.com/docs/speed-insights/package#beforesend)
and the [official package source](https://github.com/vercel/speed-insights/blob/9c25dc2ca95ca2bdece27c3fdb362b03948a0f22/packages/web/src/generic.ts)
define the pre-send hook. The repository is fail-closed: committed
`speed-insights-config.json` disabled; hosted production build writes the
exact SHA and same-origin dashboard-provided path only with explicit
`SPEED_INSIGHTS_ENABLE_BASIC=1` and `SPEED_INSIGHTS_SCRIPT_PATH`. Never
provide a DSN, token or offsite URL for that script. The static HTML wrapper
runs only on canonical HTTPS production root/index, after successful game boot;
no local, private Site, preview or staging traffic; 10% client sample and no
soft-navigation metrics; canonical URL/route only, drops any other path or
event type, no query/hash, save, gameplay context or user data. Config requests
are uncached and excluded from the service worker; no referrer on requests.
Metrics failure does not prevent gameplay.

Provider activation is deliberately **not performed** by this PR: the connected
Vercel interface does not expose Basic Speed Insights activation or its project
script path. Coordinator must separately verify the existing project dashboard
shows **Basic/free, not Plus**, enable only Basic, copy its actual generated
relative script path into the two **Production-only** public configuration
variables above, confirm no paid option/unsafe stale build, then allow one
ordinary approved main deployment. Verify public generated config exact SHA,
actual script loaded only on production, and one ordinary browser metric
received with canonical URL (no artificial usage flood); inspect Basic event
count and spend. If provider activation/path/tier/budget is uncertain, leave
disabled. No paid add-on, analytics event or provider setting changed here.
`node tests/speed-insights.cjs` exercises exact config, privacy and fail-open
behavior offline; it is not live telemetry receipt evidence.

# January 1 engineering consolidation note (#699)

Do not infer Basic/free activation from a valid production SHA or a known same-origin script path. The proposed automatic production enablement is retained only in the historical PR commit; current fail-closed configuration and its complete tests remain unchanged. Review and merge independently releasable documentation without changing provider settings, billing or deployment authorization.
