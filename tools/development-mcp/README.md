# Development MCP (experimental)

A local stdio MCP server with read-only operations by default. It searches existing registries, validates mission drafts and produces NPC definitions referencing registered assets. Civilian and military proposals carry a seeded `addStation` specification for the local crowd-renderer preview. An optional Forge Mini bridge creates a bounded, temporary in-memory character session. The server does not write files or place people in the game. No AI provider or network connection is used at runtime.

## Install and run

Requires Node 20.19 or later (Node 24 used for verification). From the repository root:

```sh
cd tools/development-mcp
npm ci
npm test
npm start
```

Configure a stdio MCP client with the absolute path to Node and `tools/development-mcp/dist/index.js` after `npm run build`. Do not run through a shell. Standard output is reserved for MCP messages. Set `VEYRA_MCP_MAX_RESULTS` to a positive integer (maximum 100; default 30) to bound search responses.

## Available catalogue

| Capability | MCP exposure | Evidence and limit |
| --- | --- | --- |
| Asset discovery and NPC station proposal | `inspect_project`, `list_assets`, `find_reusable_components`, `inspect_registry`, `generate_npc`, `validate_content`, `preview_changes` | SDK stdio test; the station is transient and needs reviewed placement. |
| Content registry | `veyra_registry_list`, `veyra_registry_inspect`, `veyra_registry_validate` | Uses `content/index.json` and `js/content-contracts.js`; validates candidate modules against the indexed dependency graph. It does not check source binding existence, licenses or runtime integration. |
| Capability and permissions | `veyra_platform_capabilities` | L0 by default; explicit L1 opt-in permits the Forge Mini in-memory session. L2–L4 remain unavailable. |
| Forge Mini character factory | `veyra_forge_search`, `veyra_forge_create_from_look`, `veyra_forge_character_create`, `veyra_forge_character_wardrobe`, `veyra_forge_character_list`, `veyra_forge_character_get`, `veyra_forge_character_validate`, `veyra_forge_export` | Available only when Forge Mini is present and L1 is enabled. Invokes the existing factory and checks exports against the current content registry; no disk writes or model calls. |
| NPC station workflow | `veyra_workflow_npc_station`, prompt `veyra_npc_station_workflow` | Executes asset selection and proposal validation, then returns preview instructions with `review_required`; rendering, placement and acceptance are separate. |
| Mission draft workflow | `veyra_workflow_mission_draft` | Returns a disabled Format-1 content module and objective notes after checking the parent, dependencies, and ID against the current registry. |
| Forge geometry preview | `forge_geometry_preview` | L0 local build of one existing Forge recipe and regional profile. Reports the generated bounds, material bucket count, coplanar overlaps and pre-encoding triangle count alongside the registered tier metadata. |

Other requested namespaces and skills are planned, not implemented or exposed. No capability here is production-ready. Indexed content is currently a dormant development registry, not proof that any record is active in the game. Candidate validation is bounded to 100 records, 256 KiB, 20,000 JSON nodes and 24 nested levels; it performs no write. Registry reads constrain paths to `content/` and to declared asset manifest shards; each file is capped at 4 MiB, each read set at 24 MiB, content reads are serialized with at most four pending requests, and result and candidate limits remain enforced. These limits are not a general execution timeout or resource sandbox.

## Connect Forge Mini

Forge Mini's `forge-mini/` directory must be present in the **same checkout**. Set `VEYRA_MCP_ENABLE_FORGE=1` in the MCP client's server environment and restart the server. `veyra_platform_capabilities` reports whether it is present and enabled; Forge tools appear only when both conditions hold. The server loads that checkout's fixed `forge-mini/node-host.mjs` and does not accept client-supplied code paths or commands.

For example, call `veyra_forge_search` with `{"query":"mara","kind":"look"}`, then `veyra_forge_create_from_look` with `{"look":"mara","name":"Aven Korr"}`. Inspect and validate the returned ID, and call `veyra_forge_export` to obtain a package. A session is limited to ten characters; IDs cannot be overwritten; operations are serialized; the session disappears when the server exits. Export returns data and validates its module against the current indexed content, but does not stage, save, preview or integrate it. The browser factory is a separate preview interface, not the MCP session.

Forge Mini's model generation is **not exposed** through this bridge: its current interface accepts a caller-selected model server URL and has per-request timeouts without a total call or token budget. A loopback-only provider and end-to-end limits need verification before enabling that path. No model server is called by these tools.

## Workflow

For a mission draft, find an exact campaign, act or chapter reference using `veyra_registry_list` and inspect it with `veyra_registry_inspect`. Pass that parent, a new slug, a title, any existing dependency references and up to eight objective notes to `veyra_workflow_mission_draft`.

```json
{"id":"halden-relief-receipt","name":"A Relief Receipt","parent":"chapter:act-one-4-first-blood","requires":["npc:odessa","district:halden"],"objectives":["Meet Odessa at the workshop","Return with the signed relief receipt"]}
```

`review_required` returns a module that also passes `veyra_registry_validate` and a separate set of objective notes. `invalid_draft` returns the registry errors for duplicate IDs, missing references or other contract failures. Review the notes and author the steps and runtime binding using the existing mission system before proposing activation. The tool does not write the module, award rewards or change player access.

### Forge geometry workflow

Call `forge_geometry_preview` without arguments to list recipe and profile IDs. Pass an exact canonical asset ID, optional `medium` or `high` tier, and optional regional profile to run the existing Forge generator and geometry finish in memory. For example, `{"assetId":"cargo-tug","tier":"medium","profile":"kharuun"}` compares that recipe and regional profile to the registered cargo tug. Only one geometry request is admitted at a time. The preview checks the original envelope and number of material buckets and reports unresolved coplanar overlaps. Finish the work through the [existing Forge workflow](../../docs/asset-fidelity/forge/README.md) for GLB generation, budget validation and visual review.

### NPC workflow

1. Call `inspect_project`, `list_assets`, `find_reusable_components` or `inspect_registry` to discover existing resources. Searches include the base manifest and its declared shards; returned asset records retain their original provenance fields.
2. Call `generate_npc` with, for example:

```json
{"id":"halden-guard","name":"Nera","kind":"military","seed":42,"occupation":"guard","location":"halden","faction":"Veyra","placement":{"x":1,"y":0,"z":2,"yaw":0}}
```

For a civilian use `kind: "civilian"`; for a named character use `kind: "named"` and an existing character `assetId`, such as `mara`. The station workflow uses the existing `townsfolk` asset and the same seed, species, clothing and outfit selection as the game. It does not make special military armor or weapons. Selecting an asset does not establish that it is appropriate for a role. The result includes creator, license and manifest digest; consult the source credits before reuse.
3. Pass the returned `data.definition` to `validate_content` and `preview_changes`. Run a local web server bound to the loopback interface from the repository root, open `tools/development-mcp/preview.html` on localhost, 127.0.0.1 or [::1], and paste the definition to see the seeded station figure. This is a separate Veyra-clothing stage, not a view of the chosen location; other worlds can apply their own clothing packs in game. Named figures can be inspected in `asset-showroom.html`; their individual integration is not automated.
4. After reviewing coordinates, collision, access, behavior and the appropriate place lifecycle, existing development code can explicitly call `placeDevelopmentNpc(place, definition)` from `js/development-npc.js`. It requires the real current active place, a local living on-foot player, clear level floor and safe footprint, and a unique development-only ID (not a registered NPC). The returned lease has `id`, `person`, `active` and idempotent `remove()`; it is also removed on scene/crowd departure or save/session replacement. Up to ten local stations may coexist. These visual-only actors cannot participate in ordinary combat, witnesses or dialogue, and neither they nor the preview are persisted. The preview constructs private data, never a fake live district. Both the local preview and adapter are excluded from production deployment. Follow the [character pipeline](../../docs/CHARACTER_PIPELINE.md) and applicable visual and performance checks before shipping.

Input and output envelopes use SDK/Zod schemas. Manifest paths are fixed, shard names are constrained and resolved paths must remain inside the checkout. The default server is read-only; opt-in L1 changes only its temporary in-memory Forge session; there is no shell, filesystem write, model provider, batch execution, rollback, generated geometry, automatic persistent integration, or visual/performance acceptance. The SDK's invalid-argument errors are MCP errors; workflow failures return `isError` with a structured code and message. The resource `veyra://workflows/npc` describes the review workflow. The executable `veyra_workflow_npc_station` composes existing proposal and validation operations; it does not render or place content.

This is an initial scaffold. Rich appearance controls, animation/dialogue integration, model providers and batch generation, execution budgets beyond result limits, and automated acceptance of playable content remain future work. New tools should share validated contracts and keep deterministic execution separate from optional model calls. Never add unrestricted paths or commands.

The focused browser checks use the repository's Playwright/Chromium setup described in [browser verification](../../docs/BROWSER_VERIFICATION.md): after building, run `node tests/development-mcp-preview.cjs` and `node tests/development-mcp-game.cjs` from the repository root (append `phone` for landscape-touch). They use software rendering unless configured otherwise; the latter uses a test-local recovery save to prove exact transient placement/removal, visible instance counts, non-persistence and scene departure/reentry. The preview verifies a true zero-instance batch after invalid input and fails closed on nonloopback hosts.
