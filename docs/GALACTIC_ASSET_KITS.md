# Galactic asset kits

Models and dormant settings for the planned worlds and campaigns, kept apart from
the running game until a world needs them. This document owns how the kits are
built, checked and taken into use. Worlds and their activation stay with
[galactic expansions](GALACTIC_EXPANSIONS.md).

**Nothing here is active.** The game does not load this folder, its deployment
leaves it out, and a test fails if either changes. Using a kit does not authorise
a world: only the owner does that, and Dot integrates.

## What is where

| Path | Holds |
|---|---|
| `expansions/assets/<family>/` | Models, three detail levels each |
| `expansions/assets/manifest*.json` | The kits' own manifests, one list per family |
| `expansions/contracts.js` | For each model: bounds, collision boxes, clear openings, tile spacing, sockets, detail range (generated) |
| `expansions/place.js` | Turns placement rows into instanced draws, collision and detail switching, and gives it all back |
| `expansions/environments/` | Whole settings as dormant world-package modules |
| `expansions/roadmap.js` | The fifty planned worlds and the campaigns, each with its kits and the existing models that fit |
| `tools/expansion/` | Recipes, builder helpers, picture and panel checks |

## Families

| Family | Use | State |
|---|---|---|
| `watch` | Pilot schools, bases, command posts | Built, 7 models |
| `refuge` | Emptied ports, camps and their ships | Built, 7 models |
| `lesson` | Old schools, archives, practice grounds | Built, 7 models |
| `seat` | Quarry tombs and the schools that fear them | Built, 8 models |
| `stair` | Vertical capitals, towers that stack, a council chamber | Built, 10 models |
| `drybed` | Walled towns on a dry sea floor | Built, 8 models |
| `lagoon` | Canal palaces, gardens, an envoy's yacht | Built, 7 models |
| `rootfold` | Forest ruins, stilt huts, fibre trees | Built, 7 models |
| `gallery` | Great houses, a receiving dais, a house yacht | Built, 7 models |
| `yard` | Slipways, foundries, worker rows, an orbital dock arm | Built, 8 models |
| `loom` | Woven cities, border towers, a command ring | Built, 7 models |
| `lull` | Grown places, and our things sorted by something else | Built, 8 models |
| `berth` | Orbital docks: concourse, crossing, gate, hangar, station ring | Built, 9 models |
| `convoy` | Nine large ships, one look for each people | Built, 9 models |
| `roost` | Towers people live in: stacking floors with stairs and a lift, four outside walls, eight furnished rooms, bridges, a hanging square | Built, 19 models |

Settings, with what they cost the renderer at each quality from their arrival
point (software Chromium, shadows not counted):

| Setting | Serves | Low draws / triangles | High draws / triangles | Model files at Low |
|---|---|---:|---:|---:|
| `night-watch-base` | Lantern Section; Shift of Borrowed Names | 21 / 9,644 | 27 / 17,212 | 188 KiB |
| `tidy-camp` | The Kindest Fleet books; what help costs | 20 / 11,861 | 20 / 16,089 | 180 KiB |
| `open-school` | An Unlicensed Lesson; The Last Lamps; The Terms of Listening | 14 / 12,649 | 19 / 21,082 | 207 KiB |
| `last-seat` | The Last Named Seat | 20 / 9,690 | 21 / 14,994 | 145 KiB |
| `vertical-capital` | Verrin Stair, Commonlock; The Family on Paper | 27 / 13,746 | 27 / 13,746 | 270 KiB |
| `salt-town` | Ravenn Reach; The Salt Before Names | 17 / 5,222 | 20 / 7,140 | 116 KiB |
| `canal-court` | Ilmere, Farren Sound, Pale Orchard | 20 / 12,102 | 22 / 18,461 | 185 KiB |
| `longwick-hollow` | Longwick, Briarhame | 15 / 11,863 | 18 / 27,939 | 169 KiB |
| `great-house` | Lack's Table; A Guest for Winter | 22 / 9,749 | 29 / 18,398 | 234 KiB |
| `ship-yard` | Tamsel Yards, Anvil Deep | 20 / 6,934 | 25 / 14,569 | 158 KiB |
| `loom-command` | High Loom, Fourth Gate; Houses of the High Loom | 20 / 8,430 | 28 / 11,318 | 155 KiB |
| `sorted-shore` | Sedge Current, The Tidied Place; A Different Medium | 16 / 14,504 | 21 / 27,228 | 163 KiB |
| `long-berth` | Commonlock, Aldritch; A Treaty of Borrowed Boats | 43 / 14,692 | 52 / 31,314 | 383 KiB |
| `moored-city` | Dovetail, Wrack; The Passengers of Dovetail | 35 / 13,919 | 48 / 32,193 | 382 KiB |
| `lived-in-towers` | Verrin Stair, Gild, Cadence, Commonlock; The Partition of Commons, Use of an Ordinary Key | 47 / 72,962 | 47 / 72,962 | 658 KiB |

Pictures, Low beside High for each model, then two views of each setting:
[watch](asset-fidelity/expansion/watch-kit.jpg), [base](asset-fidelity/expansion/night-watch-base.jpg),
[refuge](asset-fidelity/expansion/refuge-kit.jpg), [camp](asset-fidelity/expansion/tidy-camp.jpg),
[lesson](asset-fidelity/expansion/lesson-kit.jpg), [school](asset-fidelity/expansion/open-school.jpg),
[seat](asset-fidelity/expansion/seat-kit.jpg), [tomb](asset-fidelity/expansion/last-seat.jpg),
[stair](asset-fidelity/expansion/stair-kit.jpg), [capital](asset-fidelity/expansion/vertical-capital.jpg),
[drybed](asset-fidelity/expansion/drybed-kit.jpg), [salt town](asset-fidelity/expansion/salt-town.jpg),
[lagoon](asset-fidelity/expansion/lagoon-kit.jpg), [canal court](asset-fidelity/expansion/canal-court.jpg),
[rootfold](asset-fidelity/expansion/rootfold-kit.jpg), [hollow](asset-fidelity/expansion/longwick-hollow.jpg),
[gallery](asset-fidelity/expansion/gallery-kit.jpg), [house](asset-fidelity/expansion/great-house.jpg),
[yard](asset-fidelity/expansion/yard-kit.jpg), [ship yard](asset-fidelity/expansion/ship-yard.jpg),
[loom](asset-fidelity/expansion/loom-kit.jpg), [command hall](asset-fidelity/expansion/loom-command.jpg),
[lull](asset-fidelity/expansion/lull-kit.jpg), [sorted shore](asset-fidelity/expansion/sorted-shore.jpg),
[berth](asset-fidelity/expansion/berth-kit.jpg), [long berth](asset-fidelity/expansion/long-berth.jpg),
[convoy](asset-fidelity/expansion/convoy-kit.jpg), [moored city](asset-fidelity/expansion/moored-city.jpg),
[roost](asset-fidelity/expansion/roost-kit.jpg), [lived-in towers](asset-fidelity/expansion/lived-in-towers.jpg).

## Use one

```js
import { createExpansionLibrary } from './expansions/library.js';
import { placeKit } from './expansions/place.js';
const library = createExpansionLibrary();
const kit = await placeKit({ acquire: library.get, signal, rows: [['seat-gate', 0, 20], ['seat-brazier', -5, 24, 1]] });
scene.add(kit.group); // kit.boxes is the collision
kit.update(playerPosition, quality); // after every few metres
kit.dispose(); // gives back every lease and buffer
```

A row is `[id, x, z, quarter turns, y]`. A world package imports an environment's
`loadWorld` instead, through `createExpansionWorldPackages`. `long-berth` and
`moored-city` say `ground: false`: they hang in space, only their decks can be stood
on, and the world that uses them brings its own sky and decides what a fall does.

Towers stack: `roost-base`, then a `roost-level` every 4 m with a `roost-skin-*` and up
to four rooms 0.3 m above it (one in each corner, by quarter turn), then `roost-roof`.
`lived-in-towers.js` has a `tower()` that does it. Each room says where its people
stand: a loaded world's `people` is a list of `{ job, at, x, y, z, yaw }`, ready for
`addStation` in `js/crowd.js`, so the game's own townspeople fill it with no extra
draw. The towers are the heaviest setting, up to 2.76 MB of model buffers at full
detail and 0.67 MB at Low.

To move one model to a
live world, register it in the main manifest with its own id and placement, as
[asset integration](ASSET_INTEGRATION.md) says. Do not import this folder from `js/`.

## Build and check

```bash
node tools/build-expansion-kits.mjs [family|id ...]   # or --check: same bytes, no writes
node tests/expansion-kits.mjs
node tools/expansion/capture.cjs family watch OUT.jpg
node tools/expansion/capture.cjs place night-watch-base OUT.jpg
```

The builder needs no packages. Pictures need Playwright and a Chromium
(`VB_CHROMIUM_EXECUTABLE`). A recipe draws one model at three levels; the builder
bakes occlusion, fits every level to one envelope and refuses one over the
[asset budgets](../js/asset-budget.js). The test loads every file through the
game's loader, keeps collision inside the model and openings clear, walks each
setting from its arrival point, refuses a model that shows its wrong side, and
checks that closing a setting leaves nothing behind.

Each setting declares `assetBytes`, the most it can hold with full detail: every
Low model plus both detail levels of whatever can be near at once, 0.71 to
1.95 MB. `node tools/expansion/budget.mjs` works it out; the test refuses a
declared number that is too small or padded, then switches detail up and down
through the package's own scope at every spot and meters it. A pack that uses a
setting copies the number into `budgets.assetBytes`. It is a measurement, not an
approval to activate anything.

## Rules

- Original names, shapes and marks only. A family takes a world's climate, work and
  customs from the [reference matrix](GALACTIC_REFERENCE_MATRIX.md), never a film's look.
- Colours follow the [art bible](ART_BIBLE.md): violet stays with the Dominion, warm amber means home or safe.
- Models carry no flight, mission or save data. The ships are scenery.
- Everything here is made in this repository under Apache-2.0. A third-party source
  goes through [intake](../tools/intake/README.md) with its licence first.
