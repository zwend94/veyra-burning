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
| `/export [title]` | Downloads one content package (`veyra-forge-content` v1) |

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
reliability, validation failures, repairs). The MCP server lists only the tools
of the scopes asked for, and its tools write nothing to disk.

## Files

- `js/registry.js` typed command registry and parser
- `js/schema.js` character definition v1, its JSON schema, and checks
- `js/catalog.js` read-only view of existing looks, items and models
- `js/assemble.js` builds and measures a person with the game code
- `js/adapter.js` Ollama and OpenAI-compatible local model link
- `js/forge.js` session, scoped tools, core commands, skill loading
- `tests/forge-mini.mjs` (in the repository tests) Node checks, run as `node-forge-mini`

The character schema here is provisional until the shared character contract
is published by the modular architecture work.
