# Validation and release automation

GitHub Actions is the repository-side gate; Vercel's existing Git connection still
publishes main. Nothing in the workflows creates a second deployment or reads/
writes player saves, Vercel credentials, or Sentry secrets. Do not merge simply
because a PR is mechanically mergeable.

## PR checks

`Veyra validation / Integration validation` runs on GitHub's synthetic merge
commit against current main (not untrusted code under `pull_request_target`).
The workflow records commit/tree, checks whitespace and changed local Markdown link references. The [authoritative risk-based policy](BROWSER_VERIFICATION.md#authoritative-risk-based-testing-and-release-policy) governs scope. Documentation-only changes avoid gameplay and browser runs; known policy-only changes run static and CI orchestration fixtures, including the mandatory standalone Sentry configuration. Only proven data/dialogue/catalogue/economy literal edits within existing reviewed records, with unchanged structure and every other source line identical, select affected deterministic checks alone. A mixed executable module change, new or ambiguous data shape, pricing function or registration/generator logic selects appropriate runtime groups; asset credits retain licence/registry fixtures. Runtime changes select dependency-aware Tier 1 and Tier 2 prefixes from `tools/ci-plan.cjs`; unknown, major shared or ambiguous paths conservatively select full Node and established broad browser areas. Affected shared inputs/UI/rendering cover mobile and desktop; rendering/asset work retains unchanged resource-budget jobs. Shared input/rendering, broad and release selections retain functional live-loop checks on both profiles; sharply scoped visuals/UI/features use their affected browser fixtures instead of repeating both live-loop tests automatically. No baseline acceptance flag, timeout inflation or failure suppression. The required Integration validation job name is unchanged. Obsolete runs for the same PR are canceled; serial tests within each suite. Artifacts retain compact verdicts and attempt logs for seven days.

Every two hours a scheduled main workflow runs the comprehensive software-release suite only if runtime/test changes reached main in the preceding two hours. Idle schedules skip with an explicit notice, not a passed gameplay verdict. Scheduled and manual release runs serialize under one concurrency group; normal PR selection remains independent. GitHub schedules may be delayed, and the coordinator should dispatch a major release or active consolidated checkpoint when needed without duplicating exact-tree evidence.

Manually dispatch `Veyra validation` with `release=true` for the complete mandatory software suite (Tier 3 with the explicit software-release selector). Set `software_diagnostics=true` only when original raw FPS diagnostics are needed; the separate check retains original failures and is not the mandatory Integration validation check. Default unqualified Tier 3 remains available for hardware acceptance. Do not infer human,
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

## Main-only production deployment policy (owner, 27 Dec 18:03 CST)

[Official Vercel branch configuration](https://vercel.com/docs/project-configuration/git-configuration) uses minimatch; any matching true rule wins. Curated exact-branch exclusions are not sufficient. The committed contract uses `"**": false` + `"main": true` so future nested branch names are denied, main auto-deploys normally, and no second deploy workflow is created. Project-level preview disabling is requested as defense for older branches that do not yet inherit the config. The Sentry build command, output path, release gates and rollback are unchanged. GitHub Actions is the PR test environment. Record the exact current production SHA and deployment count before batching compatible reviewed changes; on quota denial stop retrying the same SHA until capacity returns, retain candidate, no paid upgrades or bypass. `node tests/deployment-policy.cjs` checks the repo contract on every validation. Provider-side response and actual deployment history are separate evidence.

Provider project update: previewDeploymentsDisabled=true request returned a successful response for the existing Veyra Burning project (no deployment initiated by the update; no pricing or secret fields changed). The connector's project response does not expose the saved preview boolean, so actual suppression must be checked against subsequent non-main commit deployment history. No claim of quota recovery or production update.
