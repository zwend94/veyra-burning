# AGENTS.md

Start here with [HANDOFF.md](HANDOFF.md) and [CLAUDE.md](CLAUDE.md) (short current rules). Fetch actual main and the task's existing PR; never infer release status from an old document.

Read only the relevant sections identified by the [documentation index](docs/DOCUMENTATION_INDEX.md): [roadmap](ROADMAP.md), [QA](QA_REPORT.md), [workflow/testing](AGENT_WORKFLOW.md), [engine guide](docs/ENGINE_GUIDE.md), [contract](CONTRACT.md), planetary/canon/art or asset specifications as applicable. Historical archives are evidence, not instructions.

For current owner assignments and cross-platform handoff, read [coordination register](docs/DEVELOPMENT_COORDINATION.md). For production tooling, use the [validated plugin capabilities](docs/PLUGIN_CAPABILITIES.md).

Use the authoritative [risk-based testing and release policy](docs/BROWSER_VERIFICATION.md#authoritative-risk-based-testing-and-release-policy); follow affected dependencies and reuse valid evidence rather than replaying unrelated gameplay. Push recoverable verified work to its dedicated branch. Merge/deploy only with owner authorization and passing applicable gates. Never weaken tests/budgets or claim unperformed verification.


Follow the [usage-aware checkpoint protocol](docs/USAGE_CHECKPOINT_PROTOCOL.md) on every assignment. At 95% consumption stop initiating new work; if telemetry is unavailable checkpoint meaningful work every 15 minutes.

## Verification and integration

- Delegate routine browser regression testing to GitHub Actions. Do not duplicate CI browser suites locally.
- Run targeted browser tests locally only for debugging, visual inspection, or functionality CI does not cover.
- Inspect CI results asynchronously, and investigate failures before integration.
- Do not bypass acceptance gates unless you are confident the bypass will not cause issues; request approval first.
- Merges to main require explicit user approval, unless an assignment explicitly authorizes integrating named, independently verified changes within its scope.

## Documentation rules

- One authoritative source per subject, routed by the [documentation index](docs/DOCUMENTATION_INDEX.md). Update that document in place; do not create amendments, a second roadmap or session reports.
- Historical records (superseded handoffs, reconciliations, per-PR evidence) go to `docs/archive/` or stay in Git history. Archives are evidence, not instructions.
- A new authoritative document needs a justification in its PR body and an index entry in the same change.
- Handoffs are compact and current: one live handoff per workstream, not a growing status log.
- Before merging a documentation change, run `node tools/check-doc-links.cjs BASE HEAD`. Check heading anchors by hand when a link targets a section, because the checker does not verify anchors.

## Documentation synchronization

- Every PR merging to main updates the documentation its change affects in the same PR. Deferring documentation to a follow-up is not allowed.
- Documentation impact is a required completion criterion: name the affected documents (for example ROADMAP.md milestone status, HANDOFF.md current state, QA_REPORT.md verification evidence, README.md controls, or a relevant specification), or state in one sentence why no update is necessary.
- Reconcile implementation, roadmap, verification and deployment statuses with actual source, CI and production evidence. Do not mark a milestone implemented, integrated, verified or deployed beyond what that evidence shows.
- Update the authoritative document in place, keep the change minimal, and do not duplicate content across documents. Historical records stay in `docs/archive/` or Git history.
- Do not record the current main SHA in a document. A commit cannot name its own hash, so a recorded SHA is behind as soon as it merges. Name main by reference and cite only the merge commits a change itself introduces.

## Mandatory plugin-first workflow

Applies to every future session, resumed session, coordinator, automation and delegated worker in this repository. Before implementation, discover the current task's relevant installed plugins, MCP tools and skills; read their applicable instructions and check [capabilities and invocation evidence](docs/PLUGIN_CAPABILITIES.md). The [inventory snapshot](docs/PLUGIN_INVENTORY.md) is a discovery aid, never proof of current availability or authentication. Use live discovery; if it is unavailable, record the limitation. Do not probe unrelated private services.

| Task | Required first route |
|---|---|
| New or improved high-quality game art, textures, characters, props, environments, animation or 3D | Inspect existing asset registry, then assess fal and Magnific for suitable generation/editing before authoring assets. Follow provider skills, original-IP/provenance rules and existing native integration gates. |
| Interface, screen, component, layout or interaction design | Figma for design/context/prototyping and implementation guidance; retain the existing game UI architecture. |
| Error, crash, performance incident or production diagnostic | Sentry for relevant issues, traces, logs and releases, alongside local reproduction. |
| Production status or release verification | Vercel for exact deployment, READY status, source SHA, alias and relevant logs; keep source validation separate from deployed verification. |
| Repository, branch, PR, checks or integration | GitHub plugin for supported remote operations; local Git for checkout/diff/commit and HTTPS transport where needed. Preserve ownership and coordinator integration. |
| Backend service/worker or database/auth/storage requirement | Inspect existing infrastructure first. Railway for appropriate hosted services/workers; Supabase for appropriate database/auth/storage. Select only what the requirement needs; do not provision duplicate infrastructure. |

Prefer a suitable connected plugin over a custom substitute. Discovery does not require generation, provisioning, deployment or a call to every provider: use the minimum relevant read-only authentication/functionality check, reuse current task evidence, and avoid duplicate polling. Existing validated assets and intentional native geometry may be reused. Never silently replace suitable generation with inferior procedural assets. If a provider is blocked, unsuitable or requires unapproved spend, record the actual error/constraint and disclose the proposed fallback and its quality implications; obtain approval when the alternative materially changes the requested result. Do not invent plugin usage, outputs, quality, costs or successful connections.

Record actual provider/tool invocation, sanitized arguments, UTC time, result/error, output/request reference when returned, cost/credits when reported (otherwise `not reported`), and verification limits in the capability document's invocation ledger or a linked task evidence file. Distinguish discovered, authenticated, read-tested, generation-tested and production-validated. No credentials or unrelated personal/account contents in source. No paid jobs, subscriptions or infrastructure without owner authorization. Keep the asset registry, licensing, collision, lifecycle, resource and rendered acceptance gates.

Every delegation brief must include this preflight, relevant routing, current verified evidence/failures and the requirement to return actual invocation evidence. Workers must discover their own available tools before implementation; parent access is not worker access. Pass these rules on handoff and in subsequent session instructions. Preserve all other repository instructions and active work. Plugin availability cannot be made permanent by this file: recheck it each session; integration remains through the existing scoped branch/PR and authorized release coordinator.
