# Development MCP (experimental)

A local, read-only stdio MCP server. It searches the existing asset manifests and produces reviewable NPC **proposals** referencing registered assets. It does not write files or create game placements. The seed is preserved as metadata; it does not yet drive appearance generation. The existing showroom previews the referenced asset, not a generated individual. No AI provider or network connection is used at runtime.

## Install and run

Requires Node 20 or later. From the repository root:

```sh
cd tools/development-mcp
npm ci
npm test
npm start
```

Configure a stdio MCP client with the absolute path to Node and `tools/development-mcp/dist/index.js` after `npm run build`. Do not run through a shell. Standard output is reserved for MCP messages. Set `VEYRA_MCP_MAX_RESULTS` to a positive integer (maximum 100; default 30) to bound search responses.

## Workflow

1. Call `inspect_project`, `list_assets`, `find_reusable_components` or `inspect_registry` to discover existing resources. Searches include the base manifest and its declared shards; returned asset records retain their original provenance fields.
2. Call `generate_npc` with, for example:

```json
{"id":"halden-guard","name":"Nera","kind":"military","seed":42,"occupation":"guard","location":"Halden","faction":"Veyra"}
```

For a civilian use `kind: "civilian"`; for a named character use `kind: "named"` and an existing character `assetId`, such as `mara`. The default crowd asset is `townsfolk`. Selecting an asset does not establish that it is appropriate for a given role. The result includes creator, license and manifest digest; consult the source credits before reuse.
3. Pass the returned `data.definition` to `validate_content` and `preview_changes`. The latter reports no changed files. Run a local web server from the repository root and open `asset-showroom.html` to inspect the registered asset. Review the [character pipeline](../../docs/CHARACTER_PIPELINE.md) before manually integrating through existing game systems and performing the applicable visual and performance checks.

Input and output envelopes use SDK/Zod schemas. Manifest paths are fixed, shard names are constrained and resolved paths must remain inside the checkout. All current operations are dry-run/read-only; there is no shell, filesystem write, model provider, batch execution, rollback, generated geometry, in-game integration, or visual/performance acceptance. The SDK's own invalid-argument errors are MCP errors; workflow failures return `isError` with a structured code and message. The resource `veyra://workflows/npc` describes the review workflow.

The server is an initial scaffold, not completion of Phase I acceptance: actual previewable generated content, runtime integration, bounded execution budgets beyond search result limits, provider contracts, batch/preset generation and end-to-end game validation remain future work. New tools should share validated contracts and keep deterministic execution separate from optional model calls. Never add unrestricted paths or commands.
