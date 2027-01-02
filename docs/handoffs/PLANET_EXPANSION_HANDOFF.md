# Planet expansion handoff (2026-12-29) for Dot and Codex

**Goal, set by the owner:** bring Habes, Chandra, Kharuun and Elyndra closer to Veyra's size, density and finish, weakest first, with real things to do in every new region. The owner asked this original workstream to wrap up after Chandra; Kharuun and Elyndra entries below describe its historical unstarted follow-ups, not the status of other workers or current main.

**Update, 2026-12-30:** #286, #287 and #289 are all on main (merged from the owner's account on 2026-12-29), and later pull requests have built on both planets since, so read main before relying on a detail here. The figures below were measured before those merges.

**Limits still in force:** Merge nothing, deploy nothing and spend nothing without the owner's word. No force pushes and no empty commits.

## State

| Work | Where | State |
|---|---|---|
| Chandra: Sevenbridge and Kite Harbour | [#289](https://github.com/zwend94/veyra-burning/pull/289) `feature/chandra-expansion` | Merged as `4b4aa73` |
| Habes: Corrowmere and Threadneedle Light | [#287](https://github.com/zwend94/veyra-burning/pull/287) `feature/habes-corrowmere` | Merged as `886461c` |
| Inventory tool, parity table, local tools | [#286](https://github.com/zwend94/veyra-burning/pull/286) `feature/planet-inventory` | Merged as `1d101a0`, without the local tools, which followed in `tools/planet-dev/` |
| Kharuun, Elyndra (original workstream only) | this historical file | Planned here; subsequent independent branches are tracked in current ROADMAP.md / HANDOFF.md / QA_REPORT.md |

## Measured so far

From `tools/planet-inventory.cjs` in #286, first visit, software browser.

| | Habes before | Habes after | Chandra before | Chandra after | Kharuun at inventory | Elyndra at inventory | Veyra |
|---|--:|--:|--:|--:|--:|--:|--:|
| Walkable ground, m² | 2,177,460 | 3,416,400 | 2,517,552 | 3,627,324 | 6,502,716 | 1,390,536 | 1,116,388 |
| Ground within 40 m of something to do, m² | 68,436 | 167,148 | 121,248 | 211,644 | 99,828 | 139,212 | 362,568 |
| Indoor floor, m² | 6,287 | 12,344 | 6,329 | 11,191 | 3,150 | 4,727 | 9,376 |
| Interactions | 28 | 60 | 37 | 68 | 43 | 67 | 241 |
| People to talk to | 6 | 17 | 15 | 24 | 14 | 20 | 55 |
| Merchants | 4 | 7 | 5 | 9 | 8 | 7 | 47 |
| Crowd | 73 | 141 | 51 | 155 | 55 | 53 | 3,092 |
| Orbit: docks / interactions / crowd | 2 / 1 / 11 | 3 / 11 / 17 | 2 / 2 / 18 | 3 / 13 / 30 | 4 / 3 / 22 | 2 / 2 / 0 | 5 / 124 / 104 |

**Gaps that remain against Veyra:** people in the streets, number of traders and named people, several storeys that can be entered (both new towns have one open floor per building), vehicles in traffic, and orbital activity. Chandra has no day and night, so its light never changes.

## The method that worked

1. A pure data module with no three.js: land, roads, water, limits, spots, story rules and a `clean…` function for the save record.
2. One material that draws windows, tile, slabs and lawns in its shader, keyed by a `surf` attribute on a fixed bay grid. A street then costs boxes, not modelled windows.
3. A staged scene: a coarse skyline from afar, one build stage per update on approach, everything at once when near, full release when far, and a 48 m grid for collision.
4. One story module using the existing dialogue, commerce, relationship, residence, journal and tram or ferry patterns. No new engines.
5. Small hooks in the planet's own registration and orbit files.
6. A Node test that floods the ground with the game's own collision, drives a road, plays every ending and checks saves and release. Then a browser test that lands, walks with real keys, trades, reloads, docks and flies.
7. Fixed cameras for before and after, then the inventory.

Traps already paid for:
- Stack ground layers at least 2.5 cm apart. After #285, `tests/surface-overlaps.mjs` measures this, but only what is mounted at the planet's first arrival point. Use `tools/planet-dev/overlaps.sh` to measure a streamed region. Sevenbridge went from 26,136 m² to 266 m², mostly hidden backs; 266 m² still exceeds the existing 60 m² acceptance limit. The corrected shell wrapper preserves this failing test status, not a geometry fix.
- `performance.memory` is cached in the headless browser. Use `Runtime.getHeapUsage` over CDP after a collection.
- The shared pilot's route search is slow over a large town. Steer corner to corner instead.
- Do not run more than two headless browsers at once in a small container; the third gets killed.
- A cornice drawn as one slab becomes a black ceiling indoors.

## Next: Kharuun

**Why it is next:** the largest ground of any world, 6.5 km², with the least indoor floor and only 1.5% of the ground near anything to do. It needs density, not more desert.

**Proposal (names are working titles, not canon): "the Long Stair", a canyon town.** Cut a gorge through the basin wall just outside today's limit, reached by a road from Ashwater or Redscar, so no existing dune, road or rock moves.
- *Shape:* a deep, winding gorge with ledges on both walls. Homes, workshops and a caravanserai are cut into the rock on three or four levels, joined by stairs, rope bridges and a counterweight lift. This is the vertical street that no offworld planet has yet.
- *Regions:* the town; a salvage hulk wedged across the gorge that can be walked through end to end; a shaded green floor with a thin stream and gardens; an old dry cistern at the far end as the ruin.
- *Story:* who may draw from a stream that surfaces for one hour a day. Let the player set the order of the queue and live with it. It must respect `G.flags.kharuun.act2.choice` and the Act V settlement, and must not reassign water rights or explain the Reach.
- *Side work:* a timed lift-and-rope run, salvage by weight with a cutter's risk, a lodge to buy, and hidden finds in side slots.
- *Existing towns:* Glass Expanse, Redscar and Irongrave each need two or three furnished rooms that open off the square. That alone would lift the indoor figure most per hour of work.
- *Orbit:* four places already, few things to do. Add people and work to Sundial Works before adding a fifth.

**Files:** `js/khland.js`, `khstory.js`, `khact2.js`, `khact3.js`, `khact45.js` and `docs/KHARUUN.md` are changed in open #274, so do not edit them until it lands. `height` and `fence` can be wrapped in `js/kharuun.js` (`terrain`, `fence`, `setFloor`) while the gorge lies wholly outside the old limit. `js/khscene.js` was last changed by #285.

## Then: Elyndra

**Why it is last:** the smallest dry land, but already the densest offworld planet. Its orbit has no crowd at all, and its roads total 1.4 km.

**Proposal (working titles): a harbour city and a pilgrimage island.**
- *Harbour city:* a working port on a new island, built along slips and dry docks, with timber and white-stone tenements on stilts, a sail-and-instrument market, a sea school, and an aquarium that can be walked through under the water line. The Sevenbridge canal, quay and bridge code is a good start for water edges.
- *Pilgrimage island:* a Dominion religious site on a causeway that the tide covers, stern and beautiful, with a public church, a closed library and a hostel. Its story should be about access: who is allowed in, and who quietly already goes. Check it against `docs/HUSH_BIBLE.md` first.
- *Orbit:* give Open Water Observatory and Chart Assembly crowds, a trader each and a reason to dock, then consider a third place.

**Files:** heights run through `js/elyndra-data.js` `groundHeight`, `elyndra-geography.js` and `elyndra-archipelago.js`; keep new land in its own module and join with one `Math.max`. #285 raised or lowered surfaces in `elyndra-scene`, `-architecture`, `-archipelago-scene` and `-reef-village-scene`.

## Local files

Nothing is left uncommitted. The scripts that lived only in the worker's container are under `tools/planet-dev/`, with a short README. Before and after pictures are in the owner's project folder, not in the repository: 97 baseline views, 24 of Habes and 25 of Chandra. The fixed cameras that made them are in `tests/habes-gfx.cjs` (#287) and `tests/chandra-gfx.cjs` (#289), so they can be made again.

## Not verified by anyone yet

- Real phones and real graphics hardware. Everything above ran in a software browser.
- The owner's private game page and the public site. Neither was touched by this work.
- The full hosted browser suite on the merged result.
- A person playing the new stories from start to finish at a human pace.
- Whether #274 and #281 still merge cleanly after #289. They were not found to share any Chandra file when this was written.
