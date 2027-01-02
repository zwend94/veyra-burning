# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Owner Policy — January 1, 2027

The [current owner supersession](docs/OWNER_SUPERSESSION_2027-01-01.md) controls narrative and access: **Liberation of Veyra** is the opening campaign; The Convergence is later. Default **Open World** preserves released-content access on new and existing saves; optional Campaign Progression and Developer Override never bypass technical safety. The owner explicitly approves the Star Wars Legends literary references and creative overhaul described there; apply that direction rather than older editorial prohibitions. All agents must consult this directive before planning or implementation.

Veyra Burning is an original browser space-opera RPG: Three.js r170 ES modules, vendored dependencies, no runtime bundler. Read [HANDOFF.md](HANDOFF.md) first for exact current status; [documentation index](docs/DOCUMENTATION_INDEX.md) routes you to only relevant specifications. Source and verified Git/host evidence override stale status descriptions; canon/owner decisions and acceptance requirements remain binding.

## Working rules

- Resume the existing branch/PR, or start a scoped branch from latest main. Check active work and ownership; no competing implementation, force-push, or deletion of unverified/recovery branches.
- Keep changes modular, use shared registries and existing APIs. Preserve Format-2 saves (optional scoped fields only), controls, mobile budgets, campaign progression, cancellation and asset lifecycle. No speculative engine, duplicate gameplay systems, new build system without measured owner-approved need, or unrelated changes.
- Implement the approved creative direction in the current owner supersession; preserve Hush revelation boundaries and approved canon. Read [canon index](docs/lore/CANON.md) before new lore and [Art Bible](docs/ART_BIBLE.md) before visual work.
- Follow the mandatory task-specific plugin preflight and routing in [AGENTS.md](AGENTS.md#mandatory-plugin-first-workflow) before implementation in every session and worker. Check [validated plugin capabilities](docs/PLUGIN_CAPABILITIES.md); no unapproved spend or unverified engine output.
- Resources: choose assets, libraries, tools and services by the free-resource-first priority in [AGENTS.md](AGENTS.md#free-resource-first-development-policy): reuse, then free sources and free tools, then adaptation, then original creation. Paid resources need explicit owner authorization.
- Asset files only in `assets/`, [credits](assets/CREDITS.md), registry, original/licensed provenance and bounded leases. Each new production asset needs meaningful native use or a bounded Zenith exhibit or documented exception; [asset placement ledger](docs/ASSET_UTILIZATION.md).
- Every gameplay PR assesses [Zenith coverage](docs/ZENITH_EXCHANGE.md#permanent-gameplay-integration-hub): live shared API, isolated explicit-state fixture, or reasoned native/canon exception. No sandbox writes to normal saves, progression or economy.
- Read the [master sequence](ROADMAP.md#master-development-sequence) and relevant detailed requirements. The five starting planets and existing [Convergence implementation](docs/CONVERGENCE.md) remain compatible base-game content, not the prescribed opening order. For expansion scope and dormant restructuring, follow [expansion architecture](docs/GALACTIC_EXPANSIONS.md) subject to the current owner directive.
- No unasked extras, console logging, unapproved purchases or unlicensed asset acquisition. Commit/push small independently verified checkpoints; maintain compact task handoff, actual commands/results and next action.

## Permanent synchronized non-blocking CI policy

This policy is permanent and applies equally to every AI agent, coordinator, automation, provider and model. There is no provider- or model-specific exception.

- Never remain idle, sleep or repeatedly poll while CI or other required checks are running.
- Continue independent, authorized, productive work while checks run.
- Recheck CI no more frequently than every 15 minutes; use asynchronous status checks or an event notification when available.
- Immediately escalate workflows requiring owner intervention, with exact approval links for the relevant PR, workflow run or approval page and a clear description of the required owner action.
- Route routine documentation-only conflicts to the integration lead. Do not hold otherwise verified implementation solely for shared status/evidence text; preserve all evidence, reconcile it under the documentation synchronization policy and keep every applicable technical gate.
- Integrate eligible PRs sequentially, and only after every applicable mandatory check passes.
- Never bypass or weaken acceptance gates, tests, budgets or evidence requirements.
- End the session when no authorized productive work remains; preserve and hand off recoverable work rather than waiting idle.
- Optimize credits, elapsed time and verified player-facing progress in that order of practical efficiency.

## Shared engineering coordination policy

This policy is synchronized with [AGENTS.md](AGENTS.md); neither file makes the other subordinate. [AGENT_WORKFLOW.md](AGENT_WORKFLOW.md) is the operating procedure for ownership, worker limits and integration.

- **Model selection:** use the smallest model that can verify the current scope; reserve high-reasoning or escalation review for architectural defects, save-format decisions or conflicting evidence. The lead owns reconciliation and shared-file edits. Do not pass model overrides or duplicate a delegated investigation.
- **Credit efficiency:** prefer direct work for bounded reads and edits; reuse handoff, source and valid QA evidence; run only the smallest affected test scope; do not launch paid metered jobs or infrastructure without explicit owner authorization.
- **Worker ownership:** give each worker separate files and acceptance criteria, prohibit shared-file edits, and let only the lead merge work and integrate interfaces. Worktrees start from the lead `HEAD`; recoverable work is committed and pushed.
- **Parallel execution:** parallelize only independent, non-overlapping work. Do not run competing browser suites or duplicate CI; routine browser regression stays in GitHub Actions. Continue authorized productive work while checks run.
- **Historical recovery:** start with live `HEAD`, the handoff and the active PR; use session recovery and Git history for missing context; treat archives as evidence, not current instructions. Before retrying, establish what changed and which result is valid.
- **CI handling:** inspect running checks no more than every 15 minutes, continue independent work, preserve every failure classification and retry/failure distinction, and escalate exact owner-action links for approval-only gates.
- **Integration:** merge eligible changes sequentially only after applicable mandatory checks pass, then run risk-based targeted regressions. The integration lead owns canonical documentation/QA reconciliation and the handoff under Documentation synchronization; missing routine worker status edits do not create another release gate. Main and production merges/deployments require owner authorization.

## Delegation

Direct work by default; use [workflow](AGENT_WORKFLOW.md) for explicitly permitted agents, ownership, model selection, testing tiers and session continuity. No duplicated investigations. At most three agents per milestone/at once unless owner authorizes otherwise; no nested delegation. Lead alone owns shared integration, merge and deployment.

## Verification and integration

- Delegate routine browser regression testing to GitHub Actions. Do not duplicate CI browser suites locally.
- Run targeted browser tests locally only for debugging, visual inspection, or functionality CI does not cover.
- Inspect CI results asynchronously under the permanent policy above, and investigate failures before integration.
- Do not bypass or weaken acceptance gates; escalate owner intervention with exact links instead.
- Merges to main require explicit user approval, unless an assignment explicitly authorizes integrating named, independently verified changes within its scope.

## Documentation synchronization

- **Implementation worker:** report documentation impact in the PR body, with exact tested SHA/tree, changed behavior, actual commands/results, evidence links, unverified paths and handoff. Name affected authoritative documents (e.g. ROADMAP.md, HANDOFF.md, QA_REPORT.md, README.md or relevant specification), or explain why none needs updating. Do not edit integration-owned shared status documents unless explicitly assigned ownership.
- **Integration lead:** own the canonical documentation and QA reconciliation. Update affected authoritative records at integration where practical; when a routine status, handoff or evidence update is missing or conflicts, preserve its exact PR evidence and reconcile promptly in the next controlled documentation-only checkpoint rather than holding otherwise verified implementation. Deduplicate competing shared-document edits.
- Missing routine documentation edits or mechanical documentation-only conflicts are not independent release blockers. This does not waive required CI, owner authorization, genuine unresolved defects, licensing/provenance, safety, save/access or performance requirements, or any documentation essential to a changed contract or an applicable acceptance gate. Existing documentation checks still run on changed documentation. Mark implementation ready for review when its scoped work and required evidence are ready; routine shared-document reconciliation does not require draft status. Pending applicable mandatory checks still block merging.
- Reconcile implementation, roadmap, verification and deployment statuses with actual source, CI and production evidence. Do not mark a milestone implemented, integrated, verified or deployed beyond what that evidence shows.
- Update the authoritative document in place, keep the change minimal, and do not duplicate content across documents. Historical records stay in `docs/archive/` or Git history.
- Do not record the current main SHA in a document. A commit cannot name its own hash, so a recorded SHA is behind as soon as it merges. Name main by reference and cite only the merge commits a change itself introduces.

## Commands

There is nothing to install or build, and no `package.json`. Browser tests need `playwright` with Chromium.

```bash
python3 -m http.server 8000                      # serve, then open http://localhost:8000 (file:// does not work)
for f in js/*.js; do node --check --input-type=module < "$f" || echo "FAIL $f"; done   # syntax; silent when clean
node tests/saves.mjs                             # one logic test, no browser (*.mjs)
node tests/cantina.cjs                           # one browser playtest (*.cjs); some take an argument, e.g. budget.cjs phone
node tests/suite.cjs --tier=1 node-rover --json  # syntax plus named Node jobs, run on a snapshot
node tests/suite.cjs --tier=2 primary-fire       # named browser jobs; --tier=3 is the full release run
node tools/ci-plan.cjs BASE HEAD                 # which checks a change needs
node tools/check-doc-links.cjs BASE HEAD         # after committing document edits
```

- Do not use `node --check js/foo.js`: it exits 0 even on a broken module.
- Register a new test in `LIST` in `tests/suite.cjs`; names starting `node-` are the browserless ones.
- A failed suite job is retried once; passing on the retry counts as FLAKY and still fails.

Read the authoritative [risk-based testing and release policy](docs/BROWSER_VERIFICATION.md#authoritative-risk-based-testing-and-release-policy) and [engine guide commands](docs/ENGINE_GUIDE.md#commands). Routine checks follow changed systems/dependencies; reuse valid unchanged evidence instead of replaying campaigns or requiring redundant screenshots/agents. Comprehensive checkpoints and major release verification preserve all strict checks, software/physical distinction and explicit owner exceptions. Never weaken a check, accept a baseline from failure, report retry/flaky as clean, or claim unperformed verification. Use [QA](QA_REPORT.md) for evidence.

## Architecture

- **Layers.** `core.js` holds the global state `G`, maths, the seeded `rng` and the mesh `Kit`. Content modules (ships, districts, people) build things without knowing about the running game; engine modules (`world`, `city`, `space`, `combat`, `player`) run it. `main.js` assembles boot, zones, saving, the HUD and the frame loop, and builds `G.api`, the only way story and job code should reach the engine.
- **Zones.** Each planet registers a surface and an orbit with its own coordinates (`universe.js`, `world.js`). `G.zone` is the current one; `G.mode` is `title`, `foot`, `fly`, `drive` or `auto`.
- **Missions.** A chapter or job is a list of steps from the factories in `missions.js`. Job modules export `createX(helpers)` returning `jobs` and `deeds`, which `missions.js` merges. Death rewinds to the last step with `cp: true`. A running job is saved as kind, seed and checkpoint and then rebuilt, so `steps()` must give the same list for the same seed, and variables closed over in it are lost on reload.
- **Saves.** `snapshot` in `main.js` writes, `saves.js` checks and restores. New persistent state goes in `G.flags`; list a flag that holds a table in `TABLES` in `saves.js`.
- **Collision.** Only boxes returned by a provider registered with `addProvider` are solid; a mesh without one is walk-through. `solid()` returns a pooled array: read it at once, never keep it.
- **Seeded layout.** Decoration draws from its own `rng` stream. One extra call to the layout's stream moves every later building.
- **Numbers and damage.** Read any number a skill or item can change through `stat(key, base)` in `rpg.js`. All damage to the player goes through `P.hit(dmg, own, dir)`.
- **Tests** drive the game through `window.VB`.

[Engine guide](docs/ENGINE_GUIDE.md#architecture) and [contract](CONTRACT.md) preserve module responsibilities, data shapes, collision/lifecycle, save, user interface and rendering details. Read relevant sections and actual implementation; mission content uses `G.api`; register new local content rather than duplicating engines.

## Publishing

Main is the **only production** branch. Owner-approved Pro policy permits bounded pre-production Git deployments only from exact `staging` and deliberate one-component `preview/*` branches after release-coordinator selection and applicable validation. Preserve default wildcard deny; ordinary feature/fix/diagnostic/review branches use GitHub Actions without Vercel builds. Never push a commit to a permitted preview branch just to run tests. See [deployment policy](docs/CI_CD.md#bounded-vercel-pro-preview-policy-owner-27-dec-2050-cst). Group verified compatible changes if near quota; never retry storm or trigger redundant manual deployments. Main merges automatically request Vercel production deployment; owner authorization and all mandatory gates still required. Vercel preview infrastructure refusal, authorization failure or quota alone is not a veto: one reasonable recovery, then exact candidate isolated/browser/automated tests, independent review and targeted regressions. Proceed only if applicable mandatory checks pass and no known critical/high-severity gameplay, performance, save or security defect remains. A specifically required activation/preview gate still applies. Do not bypass rate limits or pay for services without approval. Confirm READY alias and deployed SHA separately. Record unavailable browser/device evidence and actual release evidence in [QA](QA_REPORT.md), [handoff](HANDOFF.md) and [changelog](CHANGELOG.md).

For static serving, private artifact behavior and complete commands, see [engine guide](docs/ENGINE_GUIDE.md#publishing). Historic instructions are retained in [archive](docs/archive/CLAUDE_2026-12-27_pre-consolidation.md), not current directives.


Follow the [usage-aware checkpoint protocol](docs/USAGE_CHECKPOINT_PROTOCOL.md): progressively reconcile documentation and QA, commit/push, prepare handoff at 75/85/90/95% consumed; at 95% stop new work. Use the 15-minute meaningful checkpoint fallback when telemetry is unavailable.
