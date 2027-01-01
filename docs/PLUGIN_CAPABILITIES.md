# Plugin and production capability registry

The mandatory policy is [AGENTS.md](../AGENTS.md#mandatory-plugin-first-workflow), which sits at level 3 of the [free-resource-first policy](../AGENTS.md#free-resource-first-development-policy). This file is the level 3 evidence ledger; resource priority, registries and paid-spend authorization are defined there. Discover relevant integrations before implementation in every session and worker. Prefer suitable fal/Magnific generation for new high-quality assets and Figma for interfaces, while reusing validated existing assets and preserving native integration. No unapproved spending or credentials in source. A listed tool is not demonstrated output.

## Current non-destructive audit — 2026-12-28

Observed 06:22–06:24 UTC on clean main `777e37792a31f179c7351351a09a1791da235224`; scoped documentation branch `docs/permanent-plugin-first-workflow`. No game code, assets, infrastructure or deployments changed. The checkout was absent initially; GitHub discovery located the repository and HTTPS clone succeeded. Existing open source/diagnostic PRs were inspected for ownership; none was replaced.

### Discovery scope

[Machine-readable inventory](PLUGIN_INVENTORY.md) records all 1,458 tool names exposed through the runtime catalog, 174 cloud skills (all pages), and additional directly exposed orchestration/computer tools. The shared `codex_apps` MCP gateway exposes the app integrations; separate server instances or undisclosed local integrations cannot be inferred from this catalog. No repository MCP configuration file was found by a scoped filename scan. Generic resource/template discovery returned `codex_apps` resources and no templates; use the tool and skill catalogs for app discovery in subsequent sessions, without repeating generic app resource enumeration. This is a session snapshot, not a globally complete plugin directory or assurance of future connections.

Exposed app families include fal, Magnific, Figma, Sentry, Vercel, GitHub, Railway, Supabase, Sound, Sites, Canva, Spotify, Google Drive, Gmail, ChatGPT Space, Cloud Environment, Codex Tasks/Goals/Document Control, Plugin Management, Automations, Video Understanding, Wallet, Writing Style, Health, Finances, Pets, Ticketmaster, Zillow, Peptide Critic, Hotline and Safety Settings. Native image generation, shell/filesystem, skills, clock and computer-use/orchestration tools are also exposed. Full exact tool/skill names are in the inventory. Unrelated private services were inventoried without account/content probes; their authentication and functionality remain untested. No installation, permission changes, health/mail/payment reads or notification delivery were needed.

### Actual invocation ledger

All rows below are actual calls made during this audit, 2026-12-28 06:22–06:24 UTC. Arguments are sanitized; unrelated account/project details are omitted. Cost for every audit call: **not reported**. No generation was submitted, so no generation credit use or usable generated output is claimed.

| Provider/tool | Arguments | Actual result | Verification limit |
|---|---|---|---|
| Cloud Environment `environment_status` | `{}` | Running, connected, unrestricted network; repository access `default` | Runtime readiness only |
| Skills `list` | `authority=cloud`, followed all cursors | 174 skills | Discovery only; relevant Cloud Runtime and Plugin Management skills read |
| Runtime tool catalog | `ALL_TOOLS` | 1,458 tools, names retained in inventory | Exposed contracts, not authentication |
| MCP `list_mcp_resources` / `list_mcp_resource_templates` | `{}` | `codex_apps` resources / empty templates | No claim of separate hidden servers |
| GitHub `search_installed_repositories_v2` | `query=veyra, limit=20` | `zwend94/veyra-burning`, main; push permission reported | Read-tested repository metadata; write path tested later by branch push/PR |
| GitHub `search_prs` | repository, `query=is:open, state=open, topn=30` | Active source and diagnostic PRs returned | Ownership scan; no changes to those PRs |
| fal `list_accounts` | `{}` | Selected account returned, `checks_failed=false` | Account/Assets access; generation/billing not guaranteed |
| fal `search_models` | `query=game asset image to 3d, limit=2` | Idol Max and Max Turbo catalog results; no prices ready | Read-tested catalog; no model output, balance or price validation |
| Magnific `magnific_start` | `{}` | Free/basic plan, 20 images and 2 videos remaining; catalog/rules returned | Plan/catalog read; no output or quality validation. Paid-only limits apply; availability can change |
| Figma `whoami` | `{}` | `UNAUTHORIZED`: connection requires reauthentication | Blocked; reconnect Figma before dependent work. No retry loop or design claim |
| Sentry `whoami` | `{}` | Identity and read/write scopes returned | Authentication only; identifying details omitted |
| Sentry `find_projects` | `query=veyra` | `veyra-burning`, `hasMore=false` | Project discovery; no new production event receipt tested |
| Vercel `list_teams` | `limit=10` | Team returned, Pro plan | Authentication/read only; not release verification |
| Vercel `list_projects` | `slug=zmw4, search=veyra, limit=10` | Existing `veyra-burning` project returned | No deployment/alias/log fetch; current production health unverified |
| Railway `list_projects` | `{}` | Two accessible projects; no Veyra-named project | Project-list read only; do not reuse unrelated projects or create services without a requirement |
| Supabase `list_projects` | `{}` | Successful response, `projects=[]` | Read endpoint works; no project, database or SQL validated |

### Repository integration evidence

- Local document-link check: 6 changed documents, 13 local references, no missing paths. CI planner classifies the final change as documentation; no gameplay/browser replay required. Whitespace check passed. The inventory is a fenced JSON payload in Markdown to follow the existing documentation-only CI selector, without changing any test or gate.
- Initial HTTPS branch push was rejected with GitHub `GH007` (private commit email). No branch was published by that attempt. Recovery uses the repository owner’s verified GitHub no-reply address for this branch’s own unpushed commits only; no account privacy setting or other worker history changed.

- 06:25 UTC: HTTPS feature-branch push succeeded; GitHub `create_pull_request` (repository, `base=main`, `head=docs/permanent-plugin-first-workflow`, title/body) created [integration PR #242](https://github.com/zwend94/veyra-burning/pull/242), open and unmerged. Cost not reported. Latest main `860969e` merged cleanly into this branch; no other worker edits changed.
- Codex Tasks `create_attachment` with the PR URL returned `INVALID_ARGUMENT` despite the advertised schema; retry with explicit `attachment_type=pull_request` succeeded and attached #242 to this chat. PR remains directly accessible by its link.

### Task routing, evidence and fallbacks

The routing table in root AGENTS.md is mandatory. Read the relevant provider skill and tool contract before use. Generation tasks assess fal and Magnific capabilities/constraints; fal model selection follows `recommend_model` and its returned next-call contract, while Magnific starts with `magnific_start`. No paid request without explicit authorization. Prior balance/quota reports below are historical, not refreshed facts. This audit does not prove fal has generation credit; Magnific free allowances do not prove a particular 3D engine is free. Do not spend or generate throwaway assets merely to turn a read test into a generation claim.

For each future task, append a dated bounded evidence entry here or link its task evidence: `UTC | task/branch/source SHA | provider/tool | sanitized arguments | result or exact error | request/output reference | reported cost/credits and units (or not reported) | validation performed/remaining | fallback and reason`. Preserve failures and original asset provenance. Record actual returned cost separately from estimates and account balances. Never log secrets, signed URLs or unrelated personal records. Reuse current-task evidence instead of duplicate probes; retry only after a relevant change or bounded recovery. If discovery/authentication is unavailable, state that explicitly and carry independent work forward without pretending the preferred tool ran.

Production verification uses existing Vercel project/deployment/alias and Sentry release evidence; backend decisions inspect existing Railway/Supabase resources and local architecture before choosing one. This policy creates no parallel service, database, monitor, automation or deployment pipeline. Repository integration remains a scoped branch/PR with the existing Integration validation gate and release coordinator. No independent merge/deploy or alteration of active gameplay workers.

## Asset intake run — 2026-12-30

Claude Code cloud session, branch `claude/festive-dirac-rqpms3`. The owner asked
for assets from free resources, Blender and other available plugins, and
authorized their use. No paid call was made.

| Tool | Actual result |
|---|---|
| Blender 4.2.23 LTS | Downloaded from download.blender.org (sha256 checked), run headless: 36 production GLBs through `tools/intake/blender.py`. |
| Poly Haven public API | 12 CC0 models at 1k, pinned by sha256 in `tools/intake/polyhaven-lock.json`; 7 building parts pinned in `tools/fittings/polyhaven-lock.json`. |
| Three.js 3D Viewer `learn_threejs` | Returns r181 basics; the game vendors r170. Nothing adopted from it. |
| Meshy skill | Needs a browser sign-in this session does not have; not used. |
| fal, Magnific | No tools exposed to this session; not used. |

kenney.nl and poly.pizza refused requests (HTTP 403) from this environment.

Resumed the same day for original production: Blender 4.2.23 LTS modelled four
craft (`tools/blender/craft.py`, 12 GLBs) and the Forge generators made six
more (`tools/forge/civic.mjs`). Both builders reproduce their committed bytes
with `--check`. No plugin generator or paid service was used.

### Veyra district facades — 2026-12-30

The registry's six street-front bays are Halden's own style and a fixed size, so
they do not fit these towers' window grids. The architecture is code in `js/district-facades.js` and `js/district-works.js`, because it must follow each
building's size and share the district's one material. fal and Magnific: no tools
exposed to this session; not used. No paid service was called.

## World craft run — 2026-12-30 (PR #513)

fal and Magnific were not among this session's tools, and no paid generation was approved (Meshy needs spend), so the twelve models were authored in the already approved Blender 4.2.23 LTS route (`tools/blender/worlds.py`). No provider output, credits or account access to report. The eight Kharuun models that followed the same day (`tools/blender/kharuun.py`) took the same route. Twelve furnishings then came from Poly Haven (CC0) through `tools/intake/`; its API and file downloads answered from this session, while kenney.nl, poly.pizza and itch.io refused (403).

## Capital fleet run — 2026-12-30 (PR #531)

fal, Magnific and Blender were not available to this session; no paid call was made. Ship interiors and fittings are native geometry ([justification](ASSET_UTILIZATION.md#free-resource-justification-capital-fittings)). Subagents: two Haiku scouts for history and free assets, one `visual-critic` review of Low-quality captures.

## Zenith deck interiors — 2026-12-31

No generator plugin was called: Meshy, fal and Magnific need paid spend that is not approved, and Blender is not installed in this cloud container. The geometry is native `Kit` code that reuses the licensed booth model already placed. GitHub work used `gh` and git.

## Fleet command run — 2026-12-31

No generator plugin was called: Meshy, fal and Magnific need paid spend that is not approved, and Blender is not installed in this cloud container. Escort shells are cut from hulls already in the game, so no new asset was needed. Superpowers brainstorming set the approach; browser checks used the preinstalled Chromium with software rendering. One Sonnet `code-reviewer` read the finished branch; its three main findings were real, are fixed and have tests.

## Free asset tools run — 2026-12-31

Installed on a cloud computer with [tools/setup](../tools/setup/README.md); cost $0, all four are free software. `download.blender.org` was blocked there, so Blender came from the Blender Foundation's own PyPI package.

| Tool | Actual result |
|---|---|
| Blender 4.2.23 LTS (`bpy`) | `build-craft-assets.mjs --check` rebuilt every registered craft to the same bytes. |
| meshoptimizer 0.23.0 | `build-forge-assets.mjs --check` rebuilt every Forge model to the same bytes. |
| glTF Validator 2.0.0-dev.3.10 | Ran on 87 expansion-kit files still on their own branch: no errors or warnings. |
| `@sparticuz/chromium` 158.0.1 with Playwright | `tools/forge/capture.cjs cargo-tug` drew three levels; software rendering only. |

## Historical audit — 2026-12-27

The following records preserve prior evidence. They are not current connection/balance/quota assertions. The former procedural-first policy is superseded by root AGENTS.md; validation requirements remain binding.

| Capability | Verified check / usable output | Limitation and integration |
|---|---|---|
| GitHub | Actual repository/branch/PR reads, Git objects/commits/refs, merges, Actions logs and artifact retrieval | Repo administrator settings/required branch protection not available in current connector. Engineering Director controls integration. |
| Local production pipeline | Node, Three.js ES modules, Kit procedural models, GLB registry/manifests, existing asset validators and tests; multiple original production placements | Native GLB or procedural geometry must pass scale, orientation, licensing, collision, budget, lifecycle and rendered acceptance. Do not replace workbench/loader. |
| Magnific | Connector authenticated; Free/basic account catalog returned 13 3D engines. Tripo P1/P2 and Meshy text/image-to-model, GLB/PBR, remesh/retexture, conversion, UV/rig/animation capabilities are discoverable | No model generation was performed or output validated. Cost simulation/zero-cost authorization must precede any job; do not spend. Meshy-t2 and low-poly Tripo are promising candidates where genuinely free; avoid high default polygon counts. |
| fal | Model catalog returned Seed3D GLB/PBR, Hunyuan3D v3.6 and Rodin options | Account balance exhausted; browse/price only, uploads/generation blocked. No output validated. No purchase or paid fallback. |
| Figma | Identity check attempted | Unauthorized; connector reauthorization requested. Design/prototyping/3D transforms are not proof of exportable playable GLB. |
| Claude 3D Builds | No directly callable connector found; prior work mentioned manual conversion of a prototype | Requires supported access/export and separately validated geometry; no claims of current output. |
| Image generation | Raster tool discoverable, not exercised for this audit | For concept art, decals/textures and references, not direct GLB. Preserve original IP and record provenance. |
| GitHub Actions / Playwright | Hosted browser executions, recorded desktop/phone screenshots, deterministic and strict 69-scene budgets | Software renderer timing is diagnostic; functional/exception/resource gates remain mandatory. Local Chromium absent in some environments. Physical hardware acceptance is separate. |
| ChatGPT Sites | Private development source push/deployment succeeded; served SHA and four critical endpoints verified | Verify fresh exact commit, using candidate branch only when supported. Never confuse main with PR candidate. |
| Vercel | Existing production deployment and exact alias status inspected | Production quota blocked (provider build-rate-limit); no paid upgrades or quota bypass. |
| Sentry | Dev event 6963f0a6d021420f8fb2ca434a74fc5a observed; monitoring code and configuration available | Production receipt not verified until exact deployed SHA. Preserve privacy, fail-open operation and rate bounds. |
| Railway / Discord | Existing Railway service metadata retrieved | Source repo authorization rejected, bot smoke delivery unverified. Do not expose token values; no paid services. |
| Supabase | Connector discoverable; no new data store needed for native game pipeline | No database schema or paid provisioning in this audit; existing project authorization required for changes. |

## Asset acceptance requirements (retained)

Read [Art Bible](ART_BIBLE.md), [asset integration](ASSET_INTEGRATION.md), [asset utilization](ASSET_UTILIZATION.md) and [visual standards](VISUAL_STANDARDS.md). First check existing registered assets; for new or improved artwork assess the suitable fal/Magnific route before procedural authoring, as required by AGENTS.md. Intentional native geometry and existing validated assets remain supported; disclose blocked tools and quality tradeoffs instead of silently substituting inferior assets. For each accepted asset, record original source/provenance, exact output format/triangle and texture budget, scale and material validation, bounded asset lease/disposal, native placement or Zenith exhibit/exception, and source SHA/test evidence. Never use protected franchise designs, dialogue, character names or music. Original effects/score only, through an authorized original music workflow or appropriately licensed source. No provider inventory alone proves generation or usable quality.
