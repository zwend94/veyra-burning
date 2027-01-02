# Forge Mini

The smallest working slice of Veyra Forge: a local browser tool where a small
local model turns one plain instruction into game-ready background people,
built from the game's own looks (`js/people.js`) and wearable items
(`js/rpg.js` ITEMS, drawn by `js/equipment-appearance.js`). No engine file is
changed, nothing needs a paid key, and nothing touches saves.

## Open it

```bash
python3 -m http.server 8000          # from the repository root
# open http://localhost:8000/forge-mini/
```

For model commands, run a local model server on the same computer, for example
[Ollama](https://ollama.com): `ollama pull qwen2.5:1.5b`, then leave Ollama
running. Server, API and model are set in the page header. Any server with an
OpenAI-compatible `/v1/chat/completions` (llama.cpp, LM Studio) also works.
Serve the page from localhost: a hosted https copy can't reach a local server.

## Commands

| Command | What it does |
|---|---|
| `/help [command]` | Lists the loaded commands, from the registry |
| `/asset search <words> [--kind look\|item\|model] [--slot …]` | Finds cast looks, wearable items and registered models |
| `/character create <instruction> [--count N]` | The local model plans N people, then writes each one; every person is checked and built with the game code, and gets one repair try |
| `/character create <name> --from <look>` | Copies a cast look without a model |
| `/character wardrobe <id> slot=item …` | Changes worn items (`none` clears a slot) |
| `/validate [id]` | Schema, set (unique names, no look-alikes) and a real build with the game's builder |
| `/preview <id>` | Shows the person in the live 3D view |
| `/export [title]` | Downloads one package: a shared content module (`npc` and `dialogue` records) checked with `validateContent` against `content/base/`, plus worn items and the built look |

The two `/character` commands come from the Character Designer skill
(`skills/character-designer/`), loaded on its own at start. Without it the core
commands still work.

## Terminal and MCP

```bash
node forge-mini/cli.mjs "/help" "/asset search goggles"
node forge-mini/cli.mjs generate "ten dock workers for Halden Terrace" --count 10 --model qwen2.5:1.5b
node forge-mini/mcp-server.mjs --scope core,character-designer   # stdio MCP server
```

`generate` writes the package and a measurement report to `forge-mini/out/`
(time, model calls, prompt and output tokens, share of context, JSON and tool
reliability, validation failures, repairs).

The MCP server is registered for agents in the repository's `.mcp.json` as
`veyra-forge`. It lists only the tools of the scopes asked for, and its tools
write nothing to disk (a session lives as long as the server).

| Tool | Scope | Does |
|---|---|---|
| `list_skills`, `list_commands` | core | What is loaded, with usage |
| `asset_search` | core | Cast looks, wearable items and registered models |
| `character_list`, `character_get` | core | Session characters; draft, shared definition, game look and build size |
| `validate_character` | core | Schema, set and game-builder checks |
| `import_package`, `export_package` | core | Load a package back in; produce the content module and worn items |
| `character_create`, `character_wardrobe` | character-designer | Add or change one character |
| `character_from_look` | character-designer | Copy a cast look under a new name |
| `character_generate` | character-designer | One instruction to N checked characters with a local model; returns measurements |

A skill adds its own tools through `activate(ctx, register, addTool)`; they carry
the skill's scope.

## Files

- `js/registry.js` typed command registry and parser
- `js/schema.js` the draft a model writes, its JSON schema, checks, and conversion to the shared definition
- `js/catalog.js` read-only view of existing looks, items and models
- `js/assemble.js` builds and measures a person with the game code
- `js/adapter.js` Ollama and OpenAI-compatible local model link
- `js/forge.js` session, scoped tools, core commands, skill loading
- `tests/forge-mini.mjs` (in the repository tests) Node checks, run as `node-forge-mini`

The model writes a flat draft (`js/schema.js`), which is turned into the shared
character definition of `js/content-character.js` and drawn through its
`characterToLook`. Worn items have no field in the shared definition yet, so the
package carries them beside the module under `worn`.

## Measured run (Jan 2, 2027)

One instruction, ten people, on a 4-core cloud computer with no GPU:
Qwen2.5 1.5B Instruct (Apache 2.0, Q4_K_M GGUF, SHA-256
`6a1a2eb6…9407e`) served by llama.cpp's Python server with `--api openai`
and a 4,096-token context. Output is in `examples/` as the package, the report
and a picture of all ten built with the game code.

> Ten original starfighter squadron people for Veyra: a veteran wing
> commander, a cocky ex-security pilot, a quiet pilot under suspicion, a
> nonhuman marksman, a mechanic, an intelligence officer and four more pilots,
> each different in look and voice

| Measure | Result |
|---|---|
| Characters that passed every check | 10 of 10 |
| Time | 326 s (14 model calls, about 18 s per person) |
| Tokens | 12,756 prompt, 3,511 output; largest call used 57% of the context |
| Replies that were valid JSON | 14 of 14 (grammar-constrained) |
| Tool calls accepted on the first try | 9 of 10; 10 of 11 overall |
| Validation failures | 1 (a look-alike, fixed by one repair); the plan was sent back twice for repeated silhouettes |

What made the small model reliable, each found by a failed run: named
colours from the cast palette instead of hex codes; silhouettes (species, hat,
accent, coat) chosen in the plan, where the model sees all ten at once; height
and build as listed steps, because decoders do not enforce number ranges; at
most two worn items as a short list, because a slot map led every person into
the same full armour set; no `(?:` in schema patterns, which the llama.cpp
grammar converter rejects; and story-only Hush items left out of the choices.
Earlier runs on the same instruction, before these changes, made between 0 and 9 of 10.

The model's writing is plain: short single names, generic lines, and three
people called just "pilot". A larger local model should do better with the
same tool.

### Local-only safety and lifecycle

Serve the repository on a loopback bind (e.g. `python3 -m http.server 8000 --bind 127.0.0.1`). The page and model endpoint accept loopback HTTP(S) origins only, with no credentials, redirects, arbitrary paths, provider keys or automatic downloads. Chat and model discovery have explicit timeouts/cancellation and body limits; a generation is capped at twelve proposals, 39 calls and ten minutes. Export and restart after 64 in-memory characters or 128 distinct procedural looks. Existing IDs are never overwritten; wardrobe changes retain the original proposal ID. Package imports validate the full content module and all matching NPC/dialogue pairs before committing any proposal. The stdio tool server enforces bounded JSON framing, scopes, argument types and one active request, with cancellation.

Forge exports are local proposals, not live game actors or automatically installed content. Browser preview replacement releases only rig-owned cloth, equipment, blade and figure leases, retaining shared immutable templates. The historical ten-person local-model run and its package/image/report are preserved unchanged; automated tests use a scripted double or ordinary local UI, not a claim of a fresh model run or physical-device test.
