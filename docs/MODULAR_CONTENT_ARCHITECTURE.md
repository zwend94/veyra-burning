# Modular content architecture

Status: contracts, base inventory, checks and the owner panel exist on branch `claude/modular-content-contracts`. They are **dormant**: no game module imports them, so boot, saves, missions and budgets are unchanged. Wiring them into the running game is a later, separate step.

This follows the owner directive [OWNER_SUPERSESSION_2027-01-01.md](OWNER_SUPERSESSION_2027-01-01.md) (progression and access may be owner-controlled) and the January 1, 2027 architecture brief (sections 2 to 4 and the specified part of 9). Per the later Liberation brief, the game stays **open world by default** and mandatory restrictions are not switched on until the owner authorizes them.

## What already existed (audit, January 2, 2027)

| System | File | What it covers | Limit |
|---|---|---|---|
| Zones | `js/universe.js`, `js/world-lifecycle.js`, `js/planet-package.js` | Planet and orbit registration, runtime slots, charts, transit | Code registration only; no content description |
| Expansion packs | `js/galactic-expansions.js` | Pack manifests, dependency graph, release flags, asset leases, per-pack save store | Refuses the five base worlds |
| Narrative | `js/galactic-narrative.js` | Eras, characters with ties, campaigns as quest graphs | Expansion content only |
| Geography | `js/galactic-geography.js`, `js/galactic-travel.js` | Regions, skip routes | Expansion content only |
| Campaign steps | `js/campaign-kit.js`, `js/missions.js` | Step factories, Act I `STORY`, job modules | Chapters are code; order and access are code |
| Access | `js/access.js` | Facility access by story, rank, standing | Facilities only |
| Factions | `js/factions.js` | Four factions, ranks, perks | Code table |
| People | `js/people.js` `LOOKS`, `js/character-models.js`, `assets/manifest-characters.json` | Looks, streamed figures, wardrobe tints | Looks are code; no identity or relationship record |

Gap: the base game's content (eras, campaigns, chapters, places, people, factions) was not described anywhere as data, so it could not be listed, reordered, disabled or checked without editing engine code.

## The contract

### Modules and refs (`js/content-contracts.js`)

A content module is JSON:

```json
{ "format": 1, "id": "my-module", "version": "1.0.0", "title": "…", "pack": "optional-expansion-id",
  "records": [ { "kind": "chapter", "id": "grease-and-gravity", "name": "Grease and Gravity",
                 "parent": "campaign:act-one", "requires": [], "order": 1, "status": "integrated",
                 "gate": { "story": 1 }, "binding": { "source": "js/missions.js", "key": "STORY[0]" }, "data": {} } ] }
```

- A record is named by its ref, `kind:id`. Ids use the galactic id rule (lower-case words joined by hyphens) and never change once saved or referenced.
- Kinds and allowed parents are in `CONTENT_KINDS`: era, campaign, act, chapter, mission; planet, orbit, station, site, district, building, floor, room; npc, wardrobe; faction, rank; ship, vehicle, weapon, item, merchant; encounter, dialogue, cinematic, event.
- `requires` is the dependency graph (cycles and missing refs are errors). `parent` is placement. `order` is development or display order. Era `data.start/end` is chronology. `gate` is player progression. The three stay independent, so an era can be developed out of order and played without its predecessors.
- `status` uses the expansion states (`concept` … `released`, `disabled`). Authors disable content with `status: "disabled"`; everything under it and everything that requires it is off too.
- `binding` records source evidence for stable content identity as code migrates to data. Base modules use their generator-defined source registrations; recovered literal-reference or generated-inventory-member evidence is historical source-observed membership, not proof of a current live declaration or activation. Pending entries are not registrations.

`validateContent(modules)` returns `{ ok, errors }` with every problem as a readable string. `createContentRegistry(modules, ownerConfig)` throws on errors and otherwise answers `get`, `list(kind)`, `children(ref)` (owner order, then `order`, then declaration), `ancestors`, `dependents`, `enabled(ref)`, `access(ref, progress)` and `bindings()`.

### Gates

`{ complete: ref }`, `{ story: n }`, `{ flag, equals? }`, `{ faction, minRank?, minStanding? }`, `{ all: [...] }`, `{ any: [...] }`. Story and faction conditions reuse `facilityAccess` in `js/access.js`. The caller supplies progress: `{ mode, state: { story, flags, rpg }, complete(ref) }`. Gates are read only when `mode` is `campaign-progression`, the player's World Access mode from Settings (`js/access.js`, PR #703). Open World, the default, and Developer Override ignore content gates here; Developer Override's per-target locks stay in `js/access.js`.

### Owner config

```json
{ "format": 1, "eras": { "base-game": "unlocked" }, "campaigns": { "act-one": "active" },
  "order": { "campaign:act-one": ["chapter:…", "…"] } }
```

The owner config is content policy only; the player's access mode is not part of it. `validateOwnerConfig` rejects unknown fields (including `access`), unknown eras and campaigns, and an order list that does not name each act or chapter of its parent exactly once. Only campaigns and acts can be reordered. The architecture brief was cut off in section 9 after "Reordering acts, chapters"; nothing beyond era locks, campaign switches and act and chapter order is implemented until the owner sends the rest.

### Character definition (`js/content-character.js`)

An `npc` record's `data` is a character definition: `identity` (name, role, occupation, faction, rank, home, detail), `look` (an existing `LOOKS` key to start from), `model` (streamed figure id), `body` (species, height, build, jaw, age), `face` (skin, hair and other colours, hair style, beard, stern), `wardrobe` (outfit ref, colour slots, parts, hat, armor, worn `items` by apparel slot, equipment `palette`), `equipment`, `animation`, `incarnations` (alternate outfits, optionally by era), `relationships`, `missions`, `preset` and up to three `lines`.

`validateCharacter(def)` lists problems. `characterToLook(def, { looks, outfits, incarnation })` returns the look object `makePerson` in `js/people.js` already draws, so a new person needs no engine change. Worn items are dressed by the existing equipment appearance code, as for the player.

Forge Mini's provisional definition maps onto this one field by field: `name`/`role` → `identity.name`/`identity.role`; `detail` → `identity.detail`; `look.species/height/build` → `body`; `look.skin/hair/hairStyle/beard/stern` → `face`; `look.coat/coat2/trousers/hatColor` and the accent colour → `wardrobe.colors` (the accent name is the colour slot); `look.hat` → `wardrobe.hat`; `look.robe/tails/pouches` → `wardrobe.parts`; `wardrobe` slots → `wardrobe.items`; `faction` (equipment palette) → `wardrobe.palette`; `lines` → `lines`.

## Base inventory (`content/base/`)

`node tools/content/inventory.mjs` writes the base modules from the live source (reading code as text, and importing only the pure data tables named in `DATA_IMPORTS`); `--check` exits 1 when they no longer match it. Do not edit them by hand; add authored content in your own module and list it in `content/index.json`.

| Module | Records |
|---|---|
| base-chronology | 1 era, 8 campaigns, Act I's 8 chapters |
| base-quests | The Hush calling and its 2 chapters, 5 side quests tied to their givers |
| base-worlds | 5 planets, 5 orbits, 8 Veyra districts, 1 station, 2 sites, 2 capital ships |
| base-worlds-2 | Habes' 5 districts and 4 Corrowmere places with 3 landmarks, Chandra's 4 Sevenbridge places, Elyndra's 4 sites, Kharuun's 4 work towns |
| base-factions | 4 factions, 16 ranks |
| base-people | 36 named NPCs from `missions.js` (each with its look), 7 unworn looks as wardrobe presets |
| base-people-2 | 40 more: side quest givers, lower Veyra (Footings, Deeps, Silt, Tether Spire) and Chandra's archive and hearing people |
| base-items | 77 items (consumables, parts, valuables, trade goods, gear), 11 weapons, 12 outfits |

Not yet inventoried: people of Kharuun, Elyndra and Habes (they are placed in scene code, not in a table), Chandra's other towns (their tables hold coordinates without names), buildings and rooms, the Convergence's and the Long Lane's chapters, blade frames (generated from `BLADE_FORMS`), vehicles, ships beyond the two capitals, and merchants. Each is a new module with its own bindings, added one system at a time.

## Recovered modules (`content/recovered/`)

`node tools/content/import-recovered.mjs docs/data/liberation-recovery-distributed-2027-01-01.json` reads the distributed recovery inventory (from #705, source baseline `029cfc6`) and writes three modules. The inventory is an input, not a second registry: a row becomes a record only when its ref is new to `content/`, and only when its id is found in a source file (the listed file first, because inventory line numbers drift, then any `js/` file). The inventory's dispositions and destinations are kept as `data.proposed` and gate nothing.

| Module | Records |
|---|---|
| recovered-people | 91 NPCs from the merged mission tables and relationship contacts not already in base-people |
| recovered-jobs | all 157 registered job kinds as `mission:job-*`; 90 are built at run time from a prefix (`'vc_' + id`, `'ug' + n`) and are bound to that prefix with `data.generated`; the five side quests carry `data.sameAs` pointing at their base-quests record |
| recovered-merchants | 99 shops, each a shop identity with its keeper label as text |

79 inventory rows were already in `content/` and were skipped. 17 could not be bound to any source file, because their ids are built at run time from templates. They are recorded as explicit pending coverage in each module's `pending` list, never as records: `npc:chandra-berit`, `npc:chandra-nela`, `npc:chandra-hestia`, `npc:chandra-mirabel` and `npc:chandra-teodor` (Sevenbridge residents); the six `s_zenith_market_*` counters; and `aureate-terrace-supply`, `highwater-court-supply`, `open-water-station-supply`, `chart-assembly-supply`, `silent-basin-stores` and `drowned-archive-stores`. Ids keep the source id's words, with `_` turned into `-` to fit the ref rule, and the original id stays in `binding.key`. Where a new NPC has the same name as an existing one, both ids are kept and linked with `data.sameAs`; nothing is renamed to force uniqueness. The importer is rerun by hand when the inventory changes; the content test checks every recovered record's binding, `sameAs`, prefix and that no two NPCs share a name.

## Owner panel

`tools/content/owner-panel.html`, opened from a local server (`python3 -m http.server`, then `/tools/content/owner-panel.html`). It refuses to run from any other host. It lists each era with a lock switch, each campaign with an on/off switch, and each campaign's acts and chapters with Up and Down. It checks the config as you go, saves it in the browser and exports `owner-content-config.json`. The game does not read that file yet.

## Adding content without engine changes

1. Write a module under `content/<area>/` and list it in `content/index.json`.
2. Give each record a kind, id, name and parent; add `requires`, `order`, `gate` and `data` as needed.
3. Run `node tests/content-contracts.mjs`.

## Verification

- `node tests/content-contracts.mjs` (suite job `node-content-contracts`): base modules validate; index lists every module; bindings resolve; inventory matches the source; every reported problem class; owner config; open versus gated access; character conversion.
- `tests/galactic-expansions.mjs` keeps these modules out of the production module graph.
- The owner panel was driven in headless Chromium: era lock, campaign switch, chapter reorder and save produced a valid config with no page errors.

## Open

- Runtime wiring: an adapter from registry refs to the World Access targets in `js/access.js` (after #703 lands), then reading the owner config in `missions.js`, travel and the chart.
- The rest of the owner control panel (section 9 of the architecture brief).
- Binding the 17 template-built people and counters once their templates have stable ids.
- Character adaptation register: the Liberation campaign records each existing NPC's story role and inspiration in development documents, starting from `content/base/base-people.json`.
