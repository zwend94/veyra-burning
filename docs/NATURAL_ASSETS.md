# Natural-environment assets

Written 2026-12-30. Branch `feature/natural-asset-production`, draft PR (see the PR for its number). Not merged or deployed. **Start with [what is ready, and what is not](#ready-for-integration-and-not-ready).**

Reusable trees, shrubs, plants, rocks, formations and ground cover, grown from recipes. Three habitat kits (Kharuun, Chandra, Habes), each shown at one native place. No planetary geography, route, habitat footprint or terrain height changed.

## How it works

| File | Job |
|---|---|
| `js/natural-kit.js` | Generators. `makeNatural(family, recipe, seed, lod, quality)` gives a flat-shaded, vertex-coloured `BufferGeometry`. Same inputs, same bytes (integer-lattice noise, no `Math.sin`). Families: `tree shrub plant rock formation cover`. LOD 0 (near) to 3 (far); quality 0 to 3 scales counts and segments. No textures, materials or game state. |
| `js/natural-habitats.js` | Data only: the regional recipes (`kharuun`, `chandra`, `habes`), colour ramps and LOD distances per family. Two or more kinds in each family. |
| `js/natural-scatter.js` | `createNaturalSet(habitat, {quality, seed})` draws every placed instance, every kind and every LOD through **one `THREE.BatchedMesh`: one draw call per set**. `add(family, name, x, y, z, scale, yaw, tone)`, `update(cam)` (LOD by distance, cull past the last), `setQuality(q)`, `stats()`, `dispose()`. `fillPatch(set, {...})` scatters understory from its own seeded stream, off roads and collision. |
| `js/natural-scans.js` | Generated, 90 KiB: eight CC0 [Poly Haven](https://polyhaven.com/license) rock models reduced to four LODs (520, 190, 70 and 30 triangles) with their diffuse texture baked into vertex colours. Credits per model are in `assets/CREDITS.md` and in the file. |
| `tools/natural/polyhaven-scans.py` | Makes `natural-scans.js`: fetches each model from `api.polyhaven.com`, bakes colour, clusters vertices on a grid to each triangle target. Deterministic. Needs numpy and Pillow; `--cache` keeps downloads out of the repo. |
| `js/ground-cover.js` | Camera-following ground cover, one draw per world. See [below](#extended-2026-12-31-every-ground-plant-on-four-worlds). `tests/ground-cover.mjs` is its Node job. |
| `tools/capture/world-views.cjs` | Four headings of any playable place through the ordinary camera, with draws and triangles: `node tools/capture/world-views.cjs OUT [ids,comma\|all] [quality] [phone]`. |
| `tests/natural-assets.mjs` | Node job `node-natural-assets`: determinism, LOD order, triangle budgets, finite and plausible sizes, quality scaling, the batched set, disposal. |
| `tools/natural-verify.cjs` | Matched gameplay views, draw calls, triangles, GPU objects, live heap after a forced collection, traversal and leave-and-return counts. Run the same file on a worktree of main and on this branch. |
| `tools/natural-sheet.html` | Contact sheet of a habitat family at each LOD: serve the repo, open `/tools/natural-sheet.html?h=chandra&f=tree`. |

**Add a habitat:** a new key in `HABITATS` with every family (two kinds each) and `lod` distances; `node-natural-assets` covers it automatically. **Add a kind:** one recipe entry; recipes are plain data (`kind`, `size`, `trunk`, `crown`, `leaf` ramp...).

**Why one batched mesh.** The first version used one `InstancedMesh` per kind, variant and LOD: Kharuun's near view went from 105 to 158 draws. Batching brings it back to main plus one. Do not return to per-kind meshes.

## Where each kit is shown

| World | Place | What the natural kit replaces | Collision |
|---|---|---|---|
| Kharuun | The Redscar scree, centre (150, -270), radius 120, north-east of Ashwater (`js/khscene.js`, `SCREE`) | Old icosahedron boulders and fan-of-blades thorn inside the patch; adds trees, plants, cover, 5 formations | The boulder boxes still come from the whole old list. The 5 formations get a box each |
| Chandra | The west orchard, x -365 to -195 (`js/chandra-scene.js`) | The 7 west-side trees of the old orchard loop (cylinder and three-lobed crown); adds understory | No collision before or after for trees; 3 formations get a box each |
| Chandra | Votive avenue/public planters, Lakecrest and Orchard Rise courts, east orchard tree and five Listening Margin garden beds | 30 existing plants replaced using shared native shadecrown, layered green-violet lakepine, court foliage, rosette and blooming recipes (no new imported models) | Every original 685 collision box, planter footprint and root position retained |
| Habes | Glassmere's avenue gardens (`js/habes-palace.js`, `js/habes-scene.js`) | Cypress rows, bloom and broad trees, and the 10 avenue flower beds; adds lawn, shrubs, flowers, stones | `tree()` still records its original box (`H.nativeTree`); beds had none |

### Extended 2026-12-31: every ground plant on four worlds

The kit now grows the planting everywhere on foot-level Kharuun, Chandra, Habes, Corrowmere and Elyndra. No ball, cone or fan-of-blades plant is left at a playable place on those worlds except the exceptions below. Halden (Veyra's city) has street trees from its own district kits and was not changed here.

| World | Grown now | Collision |
|---|---|---|
| Kharuun | All boulders and thorn scrub (`khscene.js`), the Wells' palms (`khwells.js`), Kharuun Green's shade trees (`khgreen-geometry.js`) | The boulder boxes still come from the same list; palms and trees keep their recorded boxes and every `rng` draw |
| Chandra | Street trees, hillside trees, planters and wild planting of the seven cities, the towns, the north and the wilds (`growChandra` in `chandra-seven-scene.js`) | Unchanged |
| Habes | The palace, every region, the glasshouse, Quiet Isle, Aulren, Tessivar and Silverfall | Unchanged (`H.nativeTree` records the old boxes) |
| Corrowmere | Oaks, firs, heather, moor rocks, three vineyards, the parterre beds of Ashvale House | Tree and rock boxes as before |
| Elyndra | A new `elyndra` habitat: tidecrown, saltpalm, seagrape, coralbush, swordfern, tidereed, reef rocks; the upper woods and the land round each region | Plants are walk-through, as the old ones were |

**What changed in the kit.** Leaves: `leaves()` puts sprays of leaf blades on crowns, shrubs and hedges up close, `fronds` crowns are pinnate, and `head()` makes petalled flowers. New kinds: `vines` (one trellis bay) and the recipes listed in `natural-habitats.js`.

**Ground that grows round the visitor: `js/ground-cover.js`.** `createMeadow(habitat, {mix, ground, allow, quality, seed})` plants grass, moss and low flowers on a fixed lattice round the camera, in one `BatchedMesh` and one draw per world. Walking back finds the same plants in the same places. It keeps off solids (`boxLookup`) and off anything flat already built on the ground (`pavedMask`, read once from the built meshes, so no world lists its paving). Quality 0 draws less than half of quality 2. It has no collision. Solid-footprint clearance also includes the requested margin across spatial-cell boundaries, including late-added boxes.

**Elyndra pays for its planting.** The level sea floor was 50,000 triangles of flat grid under opaque water. Level blocks are now one quad each, so a region draws 59,000 to 100,000 triangles where it drew 105,000 to 143,000.

**Exceptions, on purpose:** clipped hedges and hedge mazes stay boxes, because their flat faces are what the player reads as walls; the street trees of Halden keep their district models; Chandra's GLB planters keep a simple stand-in until the model has loaded.

Everything outside those places was unchanged by the first delivery. The world's seeded layout is untouched: new placement draws only from its own streams, and the old loops keep calling their `rng` the same number of times.

## Evidence (2026-12-30, software Chromium, no physical device)

Same fixed standing view on a worktree of main (`0bf2958`) and this branch; `node tools/natural-verify.cjs OUT LABEL [world] [phone]`. Draw calls, thousands of triangles, live heap MB after a forced collection (desktop, quality 2):

| View | Main | Natural |
|---|---|---|
| Kharuun near / mid / far | 105 / 104 / 108 draws; 490 / 438 / 458 k; 48.7 / 49.2 / 50.1 MB | 106 / 105 / 109; 488 / 435 / 454 k; 49.2 / 49.7 / 50.6 MB |
| Chandra near / mid / far | 38 / 40 / 70; 76 / 101 / 133 k; 47.8 / 48.2 / 48.4 MB | 39 / 41 / 71; 78 / 102 / 135 k; 47.9 / 48.8 / 48.9 MB |
| Habes near / mid / far | 109 / 124 / 143; 238 / 245 / 231 k; 48.0 / 48.3 / 48.5 MB | 110 / 125 / 144; 216 / 235 / 228 k; 48.7 / 48.9 / 49.2 MB |

Phone (844x390, quality 0): the same, plus 1 draw in every view, triangles within 10% of main, lower where the old geometry was heavier (Chandra mid 105 to 97 k, Habes far 215 to 209 k). Traversal: the worst frame over six steps through each view is main plus 1 draw in every world. Leaving each world and returning (Halden and back) gives back the same GPU object counts as main, plus the one batched geometry that world owns. Matched pictures: [Kharuun](asset-fidelity/natural/kharuun-main-vs-natural.jpg), [Chandra](asset-fidelity/natural/chandra-main-vs-natural.jpg), [Habes](asset-fidelity/natural/habes-main-vs-natural.jpg) (main left, natural right).

`node tests/suite.cjs --tier=1 node-natural-assets node-habes node-chandra node-kharuun- node-world-lifecycle node-freed-buffers node-zone-session`: 15 of 15 passed.

## Ready for integration, and not ready

**Ready (review, then CI, then merge):**
- The pipeline (`natural-kit`, `natural-habitats`, `natural-scatter`) with its Node test, and the three native placements. Each placement is a small edit at its own site and can be taken or dropped on its own: Kharuun `js/khscene.js`; Chandra `js/chandra-scene.js`; Habes `js/habes-kit.js`, `js/habes-palace.js`, `js/habes-scene.js`, `js/habes-runtime.js` (one line).
- Routing: `tools/ci-plan.cjs` sends `js/natural-*`, `js/khscene.js` and the test to the `travel` checks; `tests/suite.cjs` lists `node-natural-assets`.

**Coordinator steps:** (1) main is already merged in; (2) let CI run the Plan, Integration and the travel browser checks (`chandra-travel`, `habes-browser`, `kharuun-*`, `chandra-seven-browser`); read them, do not accept a flaky pass; (3) look at the three comparison pictures; (4) merge with the owner's approval. No manifest, registry, save or material file changed. Nothing here needs a deployment step beyond the normal main merge.

**Not ready, or not done:**
1. **#502 has merged and main is merged into this branch** (conflicts in the docs, `tools/ci-plan.cjs` and `js/habes-runtime.js` reconciled). The matched views were repeated against the post-#502 main: still main plus 1 draw call in every view and traversal frame, heap +0.5 to +1.2 MB live, triangles within 5%. The recipes are not yet named by a `planet-package.js` world package; the habitat ids are plain data a package can reference later.
2. **Not verified:** the browser suites beyond the matched-view script (CI covers them), `tests/budget.cjs` (it measures city scenes, none of which changed), any physical phone, tablet or hardware GPU, and frame rate (software rendering only).
3. **Plugin route (AGENTS.md):** fal and Magnific have no tools in this session, so no generation was assessed or run, and Blender and Forge GLB generation were not used. The generated families are runtime code; the eight rocks are CC0 Poly Haven scans credited in `assets/CREDITS.md` (no registry or manifest entry, since no file sits under `assets/`). This is the disclosed fallback: it is original, deterministic and free, but it is stylised low-poly, not high-fidelity scanned or generated art. If the owner wants GLB-grade hero trees or rocks, they would still need a fal, Magnific or Blender pass, and these recipes would remain the LOD and far-field layer.
4. **Not done:** every other decorative tree, rock and shrub in the three worlds (Chandra's remaining unreviewed decorative vegetation beyond the 30 upgraded roots, the Kharuun scrub elsewhere, Habes's regions), Elyndra and Veyra kits, and wind or sway. The Kharuun patch and the Chandra and Habes places are the representative one each the brief asked for.
5. **Quality changes:** `setQuality` rebuilds a set's geometry on the next update. It is called every frame with the current quality and does nothing when unchanged; switching quality in a game was not exercised.
6. **Collision decisions to review:** formations got small boxes (Kharuun 5, Chandra 3) so large rock is not walk-through. Trees stay non-solid in Chandra and Kharuun as before. Say if you want different.

## Free assets in use (owner direction, 2026-12-30)

The owner asked for free, commercially usable assets first, and also allowed original ones. Rocks now come from eight CC0 Poly Haven scans (Kharuun `rock_07`, `rock_09`, `namaqualand_boulders_01`; Chandra `moon_rock_01/03/05`; Habes `stone_01`, `rock_moss_set_02`) in the `rock` family, as `scan` recipes (`scanRidge`, `moonA`, `mossStones`...). Each keeps its own shape and baked colour but is graded toward its world's `tone` ramp, so Kharuun stays rust, Chandra violet-grey, Habes pale green-grey. They are used at all three places (Kharuun's large scree stones, Chandra's and Habes's stones). No file was added under `assets/`: the geometry is a generated, code-embedded module, so the catalogue capacity is untouched.

Plants and trees were not taken from scans: Poly Haven's plants are 3 000 to 100 000 triangles of alpha-cut leaves that vertex clustering would ruin, so they stay generated. A Kenney or Quaternius nature pack (low-poly CC0 trees and plants) would be the next candidate; the Kenney mirror in `tools/external-assets.json` does not list a nature kit and the pack site refused automated download (403), so that was not attempted.

## Earlier plan, now partly done: free assets first

The owner has asked all graphics work to prefer finding, downloading, adapting and integrating free, commercially usable assets over making everything from scratch. For this pipeline that means the recipes stay as the LOD, far-field and fill layer, and hero trees, rocks and plants should come from licensed packs where one fits:

1. Rocks are done (above). Remaining: trees and plants. Start from the existing intake route ([external asset library](EXTERNAL_ASSET_LIBRARY.md), `tools/external-assets.json`): Kenney and Quaternius nature packs (CC0), checked against the creator's own licence text, never a mirror's claim. Check the Poly Haven plant and rock models too (`tools/registry/polyhaven.mjs` exists).
2. Approve each file in the registry with source, licence and hash before importing; follow `tools/fetch-external-assets.py`, `import-static-external.py` and `encode-external-asset.mjs`, and `assets/CREDITS.md`.
3. Retint to the three palettes with the vertex-colour ramps in `natural-habitats.js` or a Zenith-style regional variant, then place with `createNaturalSet` (add a GLB-backed family source beside `makeNatural`) so batching, LOD and disposal stay as measured.
4. Respect the catalogue limits (see the [intake handoff](handoffs/ASSET_INTAKE_HANDOFF.md)) and re-run the matched views: no scene may gain draw calls or heap over main.

Trees and plants from a pack are not started: a licence and quality review of a pack deserves its own PR.

## Mistakes already made, so they are not repeated

- **Per-kind instanced meshes cost 49 draws.** Use the batched set. Check `renderer.info.render.calls` against main on the same view.
- **The first verification pictures faced the wrong way.** `placePlayer(x, y, z, yaw)` faces `atan2(dx, dz)`, not `atan2(-dx, -dz)`. Look at the picture before trusting its numbers.
- **`performance.memory` is bucketed and read without a collection**: it reported +23 MB for a change that is +0.5 MB live. Use the forced-collection reading in `natural-verify.cjs`.
- **`BatchedMesh` does not fire `dispose` on itself.** Test its geometry.
- **Tests that import game modules in Node** need the `three` resolver hook (copy the first lines of `tests/natural-assets.mjs`).

The #541 Chandra addition was independently reviewed after correcting dark foliage and rock-like bed silhouettes. Matched Low [desktop](asset-fidelity/natural/chandra-gardens-low-desktop.jpg) and [phone](asset-fidelity/natural/chandra-gardens-low-phone.jpg) show living leaves/flowers, clustered civic crowns and the distinct east conifer.
