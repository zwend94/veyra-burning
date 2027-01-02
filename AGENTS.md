# AGENTS.md
## Owner Policy — January 1, 2027

The [current owner supersession](docs/OWNER_SUPERSESSION_2027-01-01.md) controls narrative and access: **Liberation of Veyra** is the opening campaign; The Convergence is later. Default **Open World** preserves released-content access on new and existing saves; optional Campaign Progression and Developer Override never bypass technical safety. The owner explicitly approves the Star Wars Legends literary references and creative overhaul described there; apply that direction rather than older editorial prohibitions. All agents must consult this directive before planning or implementation.

Start here with [HANDOFF.md](HANDOFF.md) and [CLAUDE.md](CLAUDE.md) (short current rules). Fetch actual main and the task's existing PR; never infer release status from an old document.

Before choosing any asset, tool, plugin or service, follow the [free-resource-first development policy](#free-resource-first-development-policy).

Read only the relevant sections identified by the [documentation index](docs/DOCUMENTATION_INDEX.md): [roadmap](ROADMAP.md), [QA](QA_REPORT.md), [workflow/testing](AGENT_WORKFLOW.md), [engine guide](docs/ENGINE_GUIDE.md), [contract](CONTRACT.md), planetary/canon/art or asset specifications as applicable. Historical archives are evidence, not instructions.

For current owner assignments and cross-platform handoff, read [coordination register](docs/DEVELOPMENT_COORDINATION.md). For production tooling, use the [validated plugin capabilities](docs/PLUGIN_CAPABILITIES.md). Blender, the GLB packer, the glTF validator and a headless browser install with one command: [free asset tools](tools/setup/README.md).

Use the authoritative [risk-based testing and release policy](docs/BROWSER_VERIFICATION.md#authoritative-risk-based-testing-and-release-policy); follow affected dependencies and reuse valid evidence rather than replaying unrelated gameplay. Push recoverable verified work to its dedicated branch. Merge/deploy only with owner authorization and passing applicable gates. Never weaken tests/budgets or claim unperformed verification.

Follow the [usage-aware checkpoint protocol](docs/USAGE_CHECKPOINT_PROTOCOL.md) on every assignment. At 95% consumption stop initiating new work; if telemetry is unavailable checkpoint meaningful work every 15 minutes.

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

This policy is synchronized with [CLAUDE.md](CLAUDE.md); neither file makes the other subordinate. [AGENT_WORKFLOW.md](AGENT_WORKFLOW.md) is the operating procedure for ownership, worker limits and integration.

- **Model selection:** use the smallest model that can verify the current scope; reserve high-reasoning or escalation review for architectural defects, save-format decisions or conflicting evidence. The lead owns reconciliation and shared-file edits. Do not pass model overrides or duplicate a delegated investigation.
- **Credit efficiency:** prefer direct work for bounded reads and edits; reuse handoff, source and valid QA evidence; run only the smallest affected test scope; do not launch paid metered jobs or infrastructure without explicit owner authorization.
- **Worker ownership:** give each worker separate files and acceptance criteria, prohibit shared-file edits, and let only the lead merge work and integrate interfaces. Worktrees start from the lead `HEAD`; recoverable work is committed and pushed.
- **Parallel execution:** parallelize only independent, non-overlapping work. Do not run competing browser suites or duplicate CI; routine browser regression stays in GitHub Actions. Continue authorized productive work while checks run.
- **Historical recovery:** start with live `HEAD`, the handoff and the active PR; use session recovery and Git history for missing context; treat archives as evidence, not current instructions. Before retrying, establish what changed and which result is valid.
- **CI handling:** inspect running checks no more than every 15 minutes, continue independent work, preserve every failure classification and retry/failure distinction, and escalate exact owner-action links for approval-only gates.
- **Integration:** merge eligible changes sequentially only after applicable mandatory checks pass, then run risk-based targeted regressions. The integration lead owns canonical documentation/QA reconciliation and the handoff under Documentation synchronization; missing routine worker status edits do not create another release gate. Main and production merges/deployments require owner authorization.

## Verification and integration

- Delegate routine browser regression testing to GitHub Actions. Do not duplicate CI browser suites locally.
- Run targeted browser tests locally only for debugging, visual inspection, or functionality CI does not cover.
- Inspect CI results asynchronously under the permanent policy above, and investigate failures before integration.
- Do not bypass or weaken acceptance gates; escalate owner intervention with exact links instead.
- Merges to main require explicit user approval, unless an assignment explicitly authorizes integrating named, independently verified changes within its scope.

## Documentation rules

- Read only canonical documentation relevant to the task. Keep one authoritative location for each requirement and reference it instead of repeating it.
- Update existing documents rather than creating redundant files; create a new document only when existing canonical documents cannot reasonably accommodate its content.
- Archive superseded decisions and keep handoffs concise and actionable. Reference existing QA evidence instead of reproducing it repeatedly.
- Subsequent explicit owner directives supersede conflicting earlier decisions. Identify superseded instructions so they cannot silently regain authority.
- One authoritative source per subject, routed by the [documentation index](docs/DOCUMENTATION_INDEX.md). Update that document in place; do not create amendments, a second roadmap or session reports.
- Historical records (superseded handoffs, reconciliations, per-PR evidence) go to `docs/archive/` or stay in Git history. Archives are evidence, not instructions.
- A new authoritative document needs a justification in its PR body and an index entry in the same change.
- Handoffs are compact and current: one live handoff per workstream, not a growing status log.
- Before merging a documentation change, run `node tools/check-doc-links.cjs BASE HEAD`. Check heading anchors by hand when a link targets a section, because the checker does not verify anchors.

## Documentation synchronization

- **Implementation worker:** report documentation impact in the PR body, with exact tested SHA/tree, changed behavior, actual commands/results, evidence links, unverified paths and handoff. Name affected authoritative documents (e.g. ROADMAP.md, HANDOFF.md, QA_REPORT.md, README.md or relevant specification), or explain why none needs updating. Do not edit integration-owned shared status documents unless explicitly assigned ownership.
- **Integration lead:** own the canonical documentation and QA reconciliation. Update affected authoritative records at integration where practical; when a routine status, handoff or evidence update is missing or conflicts, preserve its exact PR evidence and reconcile promptly in the next controlled documentation-only checkpoint rather than holding otherwise verified implementation. Deduplicate competing shared-document edits.
- Missing routine documentation edits or mechanical documentation-only conflicts are not independent release blockers. This does not waive required CI, owner authorization, genuine unresolved defects, licensing/provenance, safety, save/access or performance requirements, or any documentation essential to a changed contract or an applicable acceptance gate. Existing documentation checks still run on changed documentation. Mark implementation ready for review when its scoped work and required evidence are ready; routine shared-document reconciliation does not require draft status. Pending applicable mandatory checks still block merging.
- Reconcile implementation, roadmap, verification and deployment statuses with actual source, CI and production evidence. Do not mark a milestone implemented, integrated, verified or deployed beyond what that evidence shows.
- Update the authoritative document in place, keep the change minimal, and do not duplicate content across documents. Historical records stay in `docs/archive/` or Git history.
- Do not record the current main SHA in a document. A commit cannot name its own hash, so a recorded SHA is behind as soon as it merges. Name main by reference and cite only the merge commits a change itself introduces.

## Free-resource-first development policy

Authoritative resource-selection rule for every session (current, future or resumed), delegated agent, coordinator and development pipeline. It applies to every asset, texture, model, audio file, library, tool, plugin, MCP server, skill and service that a change would use or add. [CLAUDE.md](CLAUDE.md), [visual standards](docs/VISUAL_STANDARDS.md), [external asset library](docs/EXTERNAL_ASSET_LIBRARY.md), [plugin capabilities](docs/PLUGIN_CAPABILITIES.md) and the production pipeline documents refer here and do not restate it.

### Resource priority

Work down the list. Move to the next level only when the level above cannot meet the requirement, and record why under [justification](#justification-for-bypassing-a-free-resource).

1. **Reuse** suitable existing game assets, libraries and tooling: registered assets in `assets/manifest.json` and `assets/CREDITS.md`, existing native systems in `js/`, and the outputs of the existing builders (`tools/blender/`, `tools/forge/`, `tools/intake/`).
2. **Search free sources**: free asset libraries, open-source software and public GitHub repositories, under the licence and provenance rules below. Start with the [registries](#registries-consult-first-expand-when-useful).
3. **Discover free tools**: plugins, MCP servers, skills and tools that are free or usable within a published free allowance. The [plugin-first routing](#mandatory-plugin-first-workflow) applies at this level.
4. **Adapt and improve** existing resources, including those from levels 2 and 3, with Blender, Three.js-compatible tooling and the established pipelines: [asset integration](docs/ASSET_INTEGRATION.md), [material pipeline](docs/MATERIAL_PIPELINE.md), [character pipeline](docs/CHARACTER_PIPELINE.md), [animation pipeline](docs/ANIMATION_PIPELINE.md) and the [asset utilization ledger](docs/ASSET_UTILIZATION.md).
5. **Create original assets** with native builders or procedural code when levels 1 to 4 cannot meet the requirement.
6. **Paid resources** only with explicit owner authorization recorded in the task or PR. This covers paid tiers, paid asset packs, metered generation or processing beyond a free allowance, subscriptions and infrastructure. Assessing a paid provider through catalog, pricing or account reads is not spend and does not need authorization. Submitting a metered job does.

### Registries (consult first, expand when useful)

Before any external search, read the existing record and do not repeat a recorded search unless the entry is stale or the requirement has changed. Record the recheck when you do repeat one.

- `assets/manifest.json` and [assets/CREDITS.md](assets/CREDITS.md): registered game assets, licences and provenance (level 1).
- [docs/ASSET_UTILIZATION.md](docs/ASSET_UTILIZATION.md): native placements, documented exceptions and their owners.
- [tools/external-assets.json](tools/external-assets.json) and [external asset library](docs/EXTERNAL_ASSET_LIBRARY.md): pinned free sources, licence evidence and candidate packs (level 2).
- `tools/intake/*-lock.json`: pinned, hash-checked downloads.
- [plugin capabilities](docs/PLUGIN_CAPABILITIES.md) invocation ledger and [plugin inventory](docs/PLUGIN_INVENTORY.md): tools and skills, with their evidence. The inventory is a discovery snapshot, not proof of authentication.

When you verify a useful free resource, add it to the matching registry in the same change: a source to `tools/external-assets.json` or the candidate table, a tool or skill to the ledger with date, sanitized arguments, result and cost (`not reported` or `$0 verified`). Use one registry per fact. Do not copy records into several places.

### Acceptance applies to free resources

A free resource must pass the same standards as an original asset. Nothing is relaxed because it is free, and nothing is raised for it either.

- **Licence and provenance.** Read the licence on the creator's or source's own page, and for each asset rather than each repository. Repository-level or mirror claims, search snippets and listings are not clearance. Record creator, pack, pinned URL or commit, licence evidence and SHA-256. Reject non-commercial, unclear or incompatible licences. Use only the licences that [assets/CREDITS.md](assets/CREDITS.md) allows. Bulk imports, bulk clones and automatic adoption of mirrors are not permitted. Creative direction follows the [current owner supersession](docs/OWNER_SUPERSESSION_2027-01-01.md); third-party assets still require the asset-specific rights and provenance above.
- **Fidelity.** The [Low minimum fidelity](docs/VISUAL_STANDARDS.md#low-minimum-fidelity-permanent) nine items and the [validation rules](docs/VISUAL_STANDARDS.md#validation-for-asset-and-visual-changes) apply in full, with matched captures and independent review. A free asset that fails them is fixed or rejected, as an original would be.
- **Performance.** The mandatory ceilings in `tests/budget.cjs`, `tests/gfx.cjs` and the registry limits in [asset integration](docs/ASSET_INTEGRATION.md) apply unchanged. Do not raise a limit to fit a resource.
- **Compatibility.** Metres, Y up, the existing scale and facing rules, collision through registered providers, lease and disposal lifecycle, procedural fallback on failure, and no change to the save format.
- **Verification.** Run the same tests as for original work: the asset's own tests (`tests/asset-library.mjs`, `tests/asset-places.mjs` where registered) and the relevant budget and graphics checks. Record actual results. Do not claim a check that did not run.

### Justification for bypassing a free resource

When a level 1 to 3 resource was suitable for the requirement and the change does not use it, or when no suitable free resource was found, the change records a short justification. Record it in the asset's entry in [docs/ASSET_UTILIZATION.md](docs/ASSET_UTILIZATION.md), or in the PR body under the heading `Free-resource justification`. Each justification names:

- the resource or resources considered, with the source URL or registry entry and the licence evidence;
- the specific reason it was not used: licence, format or loader limit, triangle or texture budget, fidelity, compatibility, or an unverified access or tool;
- the level chosen and the evidence for it.

A PR that bypasses a suitable free resource without this justification does not meet the policy. A failed access attempt is recorded as that and is not a reason to skip a source.

### Relationship to the plugin-first workflow

The [mandatory plugin-first workflow](#mandatory-plugin-first-workflow) is the level 3 routing inside this policy and does not override it. Where the two appear to conflict:

- Reuse (level 1) comes before any generation, and assessment of a free route comes before original authoring.
- Assessing free or paid providers through read-only catalog/pricing discovery is permitted. Metered generation and paid resources remain level 6 and require explicit owner authorization; verify and record any actual usable free allowance before invoking it.
- A blocked or unsuitable provider is recorded with its result or error, and the work moves to the next level with the justification above. An approval is requested only when the alternative materially changes the requested result.

### Delegation and sessions

Every brief includes this policy and the registry check in its plugin preflight. Workers consult the registries before research and return any newly verified free resource in their report, so the lead can record it. Workers do not edit a registry outside their allowed files, and the lead owns integration.

## Mandatory plugin-first workflow

Applies to every future session, resumed session, coordinator, automation and delegated worker in this repository. Before implementation, discover the current task's relevant installed plugins, MCP tools and skills; read their applicable instructions and check [capabilities and invocation evidence](docs/PLUGIN_CAPABILITIES.md). The [inventory snapshot](docs/PLUGIN_INVENTORY.md) is a discovery aid, never proof of current availability or authentication. Use live discovery; if it is unavailable, record the limitation. Do not probe unrelated private services.

| Task | Required first route |
|---|---|
| New or improved high-quality game art, textures, characters, props, environments, animation or 3D | Follow the [free-resource-first policy](#free-resource-first-development-policy): reuse registered assets and registries, then free sources and free tools; use existing Blender, intake and native pipelines before original authoring. Follow original-IP/provenance rules and existing native integration gates. |
| Interface, screen, component, layout or interaction design | Reuse the existing game UI architecture and browser/QA tooling; inspect code and native captures before changing a component. |
| Error, crash, performance incident or production diagnostic | Sentry for relevant issues, traces, logs and releases, alongside local reproduction. |
| Production status or release verification | Vercel for exact deployment, READY status, source SHA, alias and relevant logs; keep source validation separate from deployed verification. |
| Repository, branch, PR, checks or integration | GitHub plugin for supported remote operations; local Git for checkout/diff/commit and HTTPS transport where needed. Preserve ownership and coordinator integration. |
| Backend service/worker or database/auth/storage requirement | Inspect existing infrastructure first. Railway for appropriate hosted services/workers; Supabase for appropriate database/auth/storage. Select only what the requirement needs; do not provision duplicate infrastructure. |

Prefer a suitable connected plugin over a custom substitute. Discovery does not require generation, provisioning, deployment or a call to every provider: use the minimum relevant read-only authentication/functionality check, reuse current task evidence, and avoid duplicate polling. Existing validated assets and intentional native geometry may be reused. Never silently replace suitable generation with inferior procedural assets. If a provider is blocked, unsuitable or requires unapproved spend, record the actual error/constraint and disclose the proposed fallback and its quality implications; obtain approval when the alternative materially changes the requested result. Do not invent plugin usage, outputs, quality, costs or successful connections.

Record actual provider/tool invocation, sanitized arguments, UTC time, result/error, output/request reference when returned, cost/credits when reported (otherwise `not reported`), and verification limits in the capability document's invocation ledger or a linked task evidence file. Distinguish discovered, authenticated, read-tested, generation-tested and production-validated. No credentials or unrelated personal/account contents in source. No paid jobs, subscriptions or infrastructure without owner authorization. Keep the asset registry, licensing, collision, lifecycle, resource and rendered acceptance gates.

Every delegation brief must include this preflight, relevant routing, current verified evidence/failures and the requirement to return actual invocation evidence. Workers must discover their own available tools before implementation; parent access is not worker access. Pass these rules on handoff and in subsequent session instructions. Preserve all other repository instructions and active work. Plugin availability cannot be made permanent by this file: recheck it each session; integration remains through the existing scoped branch/PR and authorized release coordinator.
