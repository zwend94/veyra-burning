# Automation coordination — single release authority

Owner directive 2026-12-27 17:11 CST. Six permanent automations share GitHub as the authoritative state; no duplicate production pipeline or paid services. The temporary deadline checkpoint is distinct and expires at 19:01 CST. Earlier standalone Sentry follow-up is superseded by infrastructure monitoring.

| Automation | Cadence (America/Chicago) | Authority and evidence |
|---|---|---|
| PR release watch | every 3h, first 20:05 Dec 27 | **Only automation permitted to merge PRs.** Refresh actual PR head/base and status, required checks, exact tree and ownership. Reconcile and merge only independently eligible source changes with expected head; never diagnostic/evidence branch. |
| CI/CD validation | GitHub PR creation/update webhook | Check existing Actions for exact head + synthetic merge tree; trigger only missing appropriate checks. Submit isolated fixes, never merge. |
| Regression audit | every 4h, first 21:20 | Compare changed runtime since last verified SHA, targeted actual system regressions and dedicated fix PRs. Reuse CI results; never merge. |
| Infrastructure health | every 4h, first 21:35 | Vercel alias and quotas, Sentry release/errors, relevant Railway/Supabase health. Recover authorized existing service, preserve verified source on quota; fixes via PR. Never merge. |
| Documentation sync | every 4h, first 21:50 | Material source/QA/roadmap/worker reconciliation via docs-only PR; skip unchanged. Never merge. |
| Executive status | every 8h, first 01:10 Dec 28 | Consolidated evidence-based report. Read only; urgent critical blockers immediately. |

## Shared execution state (no quiet heartbeat writes)

- Primary source: current main SHA, PR head/base SHA, GitHub Actions workflow/run/check IDs and PR descriptions. Read [development coordination](DEVELOPMENT_COORDINATION.md), [handoff](../HANDOFF.md), [QA](../QA_REPORT.md), and [CI guidance](../AGENT_WORKFLOW.md) before work. Reuse exact existing results, record source-equivalent evidence-only diffs.
- PRs identify owner, scope/file ownership, starting and latest head/tree, tests, pending review, blockers and next task. Check active branch ownership and in-flight workflows before initiating any changes. Don't overwrite active branches. A changed tree invalidates evidence only where scope differs.
- One release coordinator; PR validation on GitHub Actions uses concurrency grouping per PR and no obsolete duplicate attempts; permanent #108 still requires integration. If a live root workstream or another relevant check is active, skip duplicate work and report only new material findings. Technical fixes go into dedicated source PRs; merge only by release watch or the directly authorized Engineering Director during the current manual release session.
- The staggered minute offsets keep write-capable scheduled tasks apart, with CI event-driven. If an execution is still active, leave it alone rather than treating schedule as a mandate to overlap.
- Original deterministic, crash/error, gameplay correctness, save, navigation and resource budgets are mandatory. Software-renderer absolute FPS/frame-time diagnostics remain preserved; functional state progression and responsiveness remain mandatory, and physical hardware evidence separate. No unverified merges, baseline manipulation, quota circumvention or paid service.
- Escalate critical confirmed issues immediately in ChatGPT; executive report every eight hours only when meaningful, include exact commits and links. No speculation about inaccessible worker usage.

## Latest shared baseline

Observed main `c21da2d2b09acd8ee8a38cdcac7b351d93a75ccd` after #111 exact scoped acceptance. #130 coordination and tooling included. #108 permanent CI in progress; #115 `63f1f0b` actual real-loop and strict budgets passed both profiles, Footings pump job failed and remains a blocker pending diagnosis. #128 source `1d46606` hosted Sentinel desktop/touch purchase/dock/walk/reload passed; resource and class expansion pending. #129 `b895863` 12 vehicles implemented, focused lifecycle tests passed, natural browser pending. #131 Act I `c0737b5` and #132 Living Civilizations `00f8a40` active draft source; do not duplicate. Production alias previously `57ea0f4`; quota not a reason to claim deployment. Refresh rather than relying on this dated snapshot.
