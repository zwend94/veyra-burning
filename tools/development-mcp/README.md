# Development MCP (experimental)

A local, read-only stdio MCP server. It searches the existing asset manifests and produces NPC definitions referencing registered assets. Civilian and military proposals carry a seeded `addStation` specification; the included preview renders that person with the existing crowd renderer. The server does not write files or place people in the game. No AI provider or network connection is used at runtime.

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
{"id":"halden-guard","name":"Nera","kind":"military","seed":42,"occupation":"guard","location":"halden","faction":"Veyra","placement":{"x":1,"y":0,"z":2,"yaw":0}}
```

For a civilian use `kind: "civilian"`; for a named character use `kind: "named"` and an existing character `assetId`, such as `mara`. The station workflow uses the existing `townsfolk` asset and the same seed, species, clothing and outfit selection as the game. It does not make special military armor or weapons. Selecting an asset does not establish that it is appropriate for a role. The result includes creator, license and manifest digest; consult the source credits before reuse.
3. Pass the returned `data.definition` to `validate_content` and `preview_changes`. Run a local web server from the repository root, open `tools/development-mcp/preview.html`, and paste the definition to see the seeded station figure. This is a separate Veyra-clothing stage, not a view of the chosen location; other worlds can apply their own clothing packs in game. Named figures can be inspected in `asset-showroom.html`; their individual integration is not automated.
4. After reviewing coordinates, collision, access, behavior and the appropriate place lifecycle, existing development code can explicitly call `placeDevelopmentNpc(place, definition)` from `js/development-npc.js`. It checks the definition, requires the place ID to match, and delegates to `addStation`. It does not write or save anything; the caller owns cleanup and persistence. Follow the [character pipeline](../../docs/CHARACTER_PIPELINE.md) and applicable visual and performance checks before shipping.

Input and output envelopes use SDK/Zod schemas. Manifest paths are fixed, shard names are constrained and resolved paths must remain inside the checkout. All server operations are dry-run/read-only; there is no shell, filesystem write, model provider, batch execution, rollback, generated geometry, automatic persistent integration, or visual/performance acceptance. The SDK's invalid-argument errors are MCP errors; workflow failures return `isError` with a structured code and message. The resource `veyra://workflows/npc` describes the review workflow.

This is an initial scaffold. Rich appearance controls, animation/dialogue integration, providers, presets and batch generation, execution budgets beyond result limits, and automated acceptance of playable content remain future work. New tools should share validated contracts and keep deterministic execution separate from optional model calls. Never add unrestricted paths or commands.

The focused browser checks use the repository's Playwright/Chromium setup described in [browser verification](../../docs/BROWSER_VERIFICATION.md): after building, run `node tests/development-mcp-preview.cjs` and `node tests/development-mcp-game.cjs` from the repository root. They use software rendering unless configured otherwise; the latter adds and removes a transient station in Halden and does not save it.
