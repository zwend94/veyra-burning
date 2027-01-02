# Material production pipeline

Original surface materials for decoded native models. Render only: no geometry, collision, placement, save or gameplay change, no extra draw call or pass, no paid or generated asset. Four layers are CC0 scans; the rest are recipes.

Every material must keep the model at Low within the [Low minimum fidelity](VISUAL_STANDARDS.md#low-minimum-fidelity-permanent) and its validation rules.

## Sourcing: free first

Owner direction, 2026-12-30: before authoring a surface, look for a free, commercially usable one and adapt it. CC0 libraries (ambientCG, Poly Haven) come first; a recipe is the fallback where none fits or no placement justifies a file.

To add a scan: add it to `SOURCES` in `tools/materials/pack-cc0.py`, run it, add the path to `SCANS`, then add the manifest row (`tools/update-asset-manifest.mjs`), the [credits](../assets/CREDITS.md) row, the [utilisation](ASSET_UTILIZATION.md) row and the origin review in `docs/data/external-resources.json` with pinned source hashes.

## Parts

| File | Job |
|---|---|
| `js/material-recipes.js` | Seven seeded recipes (masonry, metal, glass, fabric, leather, pavement, industrial): tileable albedo, roughness and height bytes, baked in the browser |
| `tools/materials/pack-cc0.py` | Downloads the CC0 scans and packs colour, roughness and height into one greyscale 256 x 768 WebP each, within 24 KiB (95 KiB for the four) |
| `js/material-library.js` | One shared texture array, the family looks, regional variation, approved assignments, tiers and disposal |
| `js/surface-finish.js` | Unchanged: the rigid seams these materials sit on. Its `amount` also suspends these materials, so cinematics keep their approved look |

`js/asset-library.js` applies the assignments once per decoded model, so leases and quality variants share them.

## Adding a placement

1. Add the canonical asset id to `MATERIAL_SETS`: a region, and a family for each material name. Quality variants inherit it.
2. Where one material covers both dark and pale parts (a booth's upholstery and table top), list the family in `dark`.
3. Add a scene to `tests/material-production.cjs` and look at the before and after pictures.
4. Run `node tests/material-library.mjs` and `node tests/material-production.cjs` (`phone` for the phone tier).

Scans are fetched when a family is first worn and replace its recipe layer in place; if a fetch fails, the recipe stays. A new family goes at the end of `RECIPES` with a `FAMILY_LOOK` entry. Regions are uniforms only and add no texture.

## Tiers and cost

| Quality | Layer size | Applied | Full array with mipmaps |
|---|---|---|---:|
| 0 | 128 | colour and roughness | 0.6 MB |
| 1 to 3 | 256 | colour, roughness and near relief (fades from 10 to 32 m) | 2.3 MB |

One fetch per pixel, projected on the dominant face. Layers bake on first use, about 40 ms each at 256 and 13 ms at 128 on the build container (not a device). A model keeps the size it was decoded at until it is released and leased again; relief follows the setting at once. [Art Bible](ART_BIBLE.md#4-materials-and-textures) gives phones families by vertex data only; this adds a 128 px layer there.

## Current assignments

| Placement | Asset | Families |
|---|---|---|
| Ashwater dwelling | `kharuun-hab` | masonry |
| Footings and other dining booths | `zenith-dining-booth` | leather (dark parts), metal |
| Cinder Dock freighter | `crooked-lantern` | industrial, metal |

An assignment follows the asset, so every placement of these three wears it, as do their Zenith exhibits. Glass, fabric and pavement have recipes but no placement yet. The shared urban kit (`js/urban.js`) keeps its own material; terrain and characters are out of scope. Zenith coverage: native exception, the existing exhibits show the same leased models, and there is no new gameplay.

## Evidence

On phone all three read at play distance. The booth is the subtlest on desktop (2.7% of pixels) and reads as worn patches on phone (3.3%).

Software WebGL, one fixed view each, `materialDetail.amount` 0 against 1: [pictures](evidence/material-production/desktop-before-after.jpg), [desktop](evidence/material-production/desktop.json), [phone](evidence/material-production/phone.json). Draws, triangles, geometry and texture counts are equal within each pair and under the existing ceilings. Because both sides of a pair run this branch, the pairs do not show the atlas itself: it is one added GPU texture. No physical device, frame-rate or full-route claim.

## Four-world native surface extension (2026-12-30)

The existing Blender-authored buildings in `js/craft-places.js` keep their original model geometry, collision, palette, material slots, placement, animation, and existing Low/Medium/High asset IDs. No newly generated GLB or texture is introduced. The already registered CC0 masonry/metal/industrial scans and existing seven-layer atlas are reused.

| Native location | Asset family (all three tiers) | Application |
|---|---|---|
| Crownwater | `elyndra-tide-lab` | Pale stone surfaces, salt-air bronze and hardware |
| Votive Forum | `chandra-reading-kiosk` | Public bronze/brass rails and columns; ceramic dome unchanged |
| Silverfall | `habes-tea-pavilion` | Maintained brass/gilded columns and trim; wood/cushions unchanged |
| Redscar | `kharuun-wash-shelter` | Pale rammed earth and weathered copper/iron fittings |

For mixed matte primitives, the pale-surface mask attenuates scan colour, roughness and height **and** regional tint on dark roof, door and sign backing. All emissive slots remain excluded. The existing Low texture tier stays 128 px and High stays 256 px. A zone that did not previously wear the material atlas may now lease its one shared atlas, but there are no extra layers, draw passes, per-model textures or resident model registrations; last release still frees it. Native tests check each of the 12 already registered Blender model variants and both atlas sizes; the capture fixture compares enabled/disabled material detail at fixed native placements.

**Provenance and tool choice:** reuse-first, existing original [Blender world builders](../tools/blender/worlds.py), [Kharuun builder](../tools/blender/kharuun.py), checked material names in the existing GLBs and existing licensed CC0 scan paths listed above in `SCANS` and [credits](../assets/CREDITS.md). The Forge native camera approach uses the existing `tools/forge/capture-native.cjs` settings and surveyed rows. No external acquisition, additional charge, engine change, or new material texture generated. Three.js r170 is retained; a compatible Three.js/Blender MCP modeling endpoint was not exposed to this worker. No claim of running Blender or generating new GLBs.

**Verification checkpoint:** source-level GLB inspection confirms the expected named matte/metal/emissive slots in all 12 variants. Hosted native tests, matched browser captures and independent Low review are pending; do not infer visual or release acceptance. Run:
- `node tests/material-library.mjs`
- `node tests/material-production.cjs desktop world-fittings`
- `node tests/material-production.cjs phone world-fittings`
- `node tests/material-production.cjs desktop world-fittings quality=2`

The final screenshots are labeled by quality. The fixture reports the actual live atlas sizes and calculates full RGBA8 mip residency: exactly 611,660 bytes at Low or 2,446,668 bytes at higher tiers for one seven-layer array. It separately reports the existing renderer resource estimates, texture counts and unforced JS heap; the atlas is a custom uniform and must not be omitted from the cost accounting. This is an estimated allocation, not GPU hardware telemetry. The existing tests retain the unchanged draw, triangle, geometry, texture and heap caps. A/B captures toggle the shader on the same native scene, not a separate synthetic exhibit. Actual hardware measurement is outstanding.

## Status for integration

**Ready to integrate, after hosted CI passes and the owner approves the look:** the recipes, the shared atlas with tiers and disposal, the three assignments above, and the tests `node-material-library` and `tests/material-production.cjs`. They ship together in one PR (#515); merge steps are in its description.

**Still to work on, none of it blocking this PR:**

1. Hosted browser jobs (`budget-desktop`, `budget-phone`) run only on a manual dispatch and were not run. Both passed locally under software WebGL on `589725a` (`node tests/budget.cjs desktop` and `phone`, 84 checks each, exit 0).
2. Physical phone and desktop check: look, frame rate, the one-time layer bake and the moment a scan replaces its recipe. Only software WebGL was used.
3. Booth end panels look slightly speckled close up on desktop. Lower the leather relief grain in `tools/materials/pack-cc0.py` if the owner dislikes it.
4. Glass, fabric and pavement have recipes and no placement.
5. `material-production-desktop` and `material-production-phone` are registered in the suite and CI plan. Like other browser jobs they run only on a manual dispatch.
6. The shared urban kit does not use this atlas.

## Mistakes, so they are not repeated

- **A scan with only fine grain does not read at play distance.** The booth leather changed 0% of phone pixels although the shader was applied: a few-millimetre grain averages to its mean in the mip chain. Stronger `albedo` did not help. Catch it with the changed-pixel share that `tools/materials/compare-sheet.py` prints; fix it with broad patches (`WEAR` in the packer).
- **A suite time limit arrives as a test argument.** `tests/suite.cjs` passes the trailing `'300'` to the script; a script that reads it as a filter checks nothing and passes.

- One model material can cover very different parts. The booth's `Workshop matte` is upholstery and table top, and leather grain turned the table into speckled stone.
- A second joint grid over the finish reads as a fault. Make the tile a whole multiple of the finish cell.
- Modules that Node tests import must use the vendored three path, not the bare `three` the import map provides.
- Footings and other districts place in local coordinates: add the place's `x`, `y`, `z` before aiming a camera.
- A scan's height map normalised to full strength turned painted hull into stucco. Set each family's `relief` from the pictures, not from the recipe.
- The registry limits WebP textures to 24 KiB, and lossy colour WebP mixes packed channels. Stack them as greyscale.
- Blender is not installed on the cloud build container, so recipes are baked in plain JavaScript.

The four-world fitting cohort's player-distance material signal is model-specific; the three original sets retain their exact shader behavior and cache keys. Broader scan variation and patina reuse the single existing atlas and preserve masks, original palette and base PBR. See [Low desktop](asset-fidelity/material-world-fittings/low-desktop.jpg), [Low phone](asset-fidelity/material-world-fittings/low-phone.jpg) and [High desktop](asset-fidelity/material-world-fittings/high-desktop.jpg).
