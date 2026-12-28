# CLAUDE.md — permanent project rules

Veyra Burning is an original browser space-opera RPG: Three.js r170 ES modules, vendored dependencies, no runtime bundler. Read [HANDOFF.md](HANDOFF.md) first for exact current status; [documentation index](docs/DOCUMENTATION_INDEX.md) routes you to only relevant specifications. Source and verified Git/host evidence override stale status descriptions; canon/owner decisions and acceptance requirements remain binding.

## Working rules

- Resume the existing branch/PR, or start a scoped branch from latest main. Check active work and ownership; no competing implementation, force-push, or deletion of unverified/recovery branches.
- Keep changes modular, use shared registries and existing APIs. Preserve Format-2 saves (optional scoped fields only), controls, mobile budgets, campaign progression, cancellation and asset lifecycle. No speculative engine, duplicate gameplay systems, new build system without measured owner-approved need, or unrelated changes.
- Maintain entirely original IP, Hush revelation boundaries and approved canon. Read [canon index](docs/lore/CANON.md) before new lore and [Art Bible](docs/ART_BIBLE.md) before visual work.
- Check [validated plugin capabilities](docs/PLUGIN_CAPABILITIES.md) before external asset generation; no unapproved spend or unverified engine output.
- Asset files only in `assets/`, [credits](assets/CREDITS.md), registry, original/licensed provenance and bounded leases. Each new production asset needs meaningful native use or a bounded Zenith exhibit or documented exception; [asset placement ledger](docs/ASSET_UTILIZATION.md).
- Every gameplay PR assesses [Zenith coverage](docs/ZENITH_EXCHANGE.md#permanent-gameplay-integration-hub): live shared API, isolated explicit-state fixture, or reasoned native/canon exception. No sandbox writes to normal saves, progression or economy.
- Read the [master sequence](ROADMAP.md#master-development-sequence) and relevant detailed requirements. Five planets are approved; milestones 10A–C may proceed in parallel, Convergence is design only until its dependencies and owner authorization.
- No unasked extras, console logging, unapproved purchases or franchise imitation. Commit/push small independently verified checkpoints; maintain compact task handoff, actual commands/results and next action.

## Delegation

Direct work by default; use [workflow](AGENT_WORKFLOW.md) for explicitly permitted agents, ownership, model selection, testing tiers and session continuity. No duplicated investigations. At most three agents per milestone/at once unless owner authorizes otherwise; no nested delegation. Lead alone owns shared integration, merge and deployment.

## Commands

Read the authoritative [risk-based testing and release policy](docs/BROWSER_VERIFICATION.md#authoritative-risk-based-testing-and-release-policy) and [engine guide commands](docs/ENGINE_GUIDE.md#commands). Routine checks follow changed systems/dependencies; reuse valid unchanged evidence instead of replaying campaigns or requiring redundant screenshots/agents. Comprehensive checkpoints and major release verification preserve all strict checks, software/physical distinction and explicit owner exceptions. Never weaken a check, accept a baseline from failure, report retry/flaky as clean, or claim unperformed verification. Use [QA](QA_REPORT.md) for evidence.

## Architecture

[Engine guide](docs/ENGINE_GUIDE.md#architecture) and [contract](CONTRACT.md) preserve module responsibilities, data shapes, collision/lifecycle, save, user interface and rendering details. Read relevant sections and actual implementation; mission content uses `G.api`; register new local content rather than duplicating engines.

## Publishing

Main is the **only production** branch. Owner-approved Pro policy permits bounded pre-production Git deployments only from exact `staging` and deliberate one-component `preview/*` branches after release-coordinator selection and applicable validation. Preserve default wildcard deny; ordinary feature/fix/diagnostic/review branches use GitHub Actions without Vercel builds. Never push a commit to a permitted preview branch just to run tests. See [deployment policy](docs/CI_CD.md#bounded-vercel-pro-preview-policy-owner-27-dec-2050-cst). Group verified compatible changes if near quota; never retry storm or trigger redundant manual deployments. Main merges automatically request Vercel production deployment; owner authorization and all mandatory gates still required. Vercel preview infrastructure refusal, authorization failure or quota alone is not a veto: one reasonable recovery, then exact candidate isolated/browser/automated tests, independent review and targeted regressions. Proceed only if applicable mandatory checks pass and no known critical/high-severity gameplay, performance, save or security defect remains. A specifically required activation/preview gate still applies. Do not bypass rate limits or pay for services without approval. Confirm READY alias and deployed SHA separately. Record unavailable browser/device evidence and actual release evidence in [QA](QA_REPORT.md), [handoff](HANDOFF.md) and [changelog](CHANGELOG.md).

For static serving, private artifact behavior and complete commands, see [engine guide](docs/ENGINE_GUIDE.md#publishing). Historic instructions are retained in [archive](docs/archive/CLAUDE_2026-12-27_pre-consolidation.md), not current directives.


Follow the [usage-aware checkpoint protocol](docs/USAGE_CHECKPOINT_PROTOCOL.md): progressively reconcile documentation and QA, commit/push, prepare handoff at 75/85/90/95% consumed; at 95% stop new work. Use the 15-minute meaningful checkpoint fallback when telemetry is unavailable.
