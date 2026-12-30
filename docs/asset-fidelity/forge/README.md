# Forge: procedural detail variants

The forge turns a short authored recipe into Medium and High versions of a model the game already places. The original stays canonical: phones keep loading it, and placement, collision, saves and draw count do not change. The variants use the existing registry (fourteen in the `forge-detail` catalogue, six in the base list), the resolver in `js/asset-quality.js` and the existing leases.

The canonical original is the Low model, so it must meet the [Low minimum fidelity](../../VISUAL_STANDARDS.md#low-minimum-fidelity-permanent) and its validation rules. Medium and High variants are judged against the same rules, with the extra detail allowed above.

## Results

Pictures from the running game at real placements, same eye and frame settings: [native.jpg](native.jpg). Original, Medium and High side by side through the game's own decoders: [tiers.jpg](tiers.jpg). All are software WebGL (SwiftShader). No physical device was used.

| Asset | Triangles: original / medium / high | File KiB: original / medium / high | Draws | Detail within | Build, medium / high |
|---|---:|---:|---:|---:|---:|
| `cargo-tug` | 470 / 4,036 / 10,084 | 11 / 97 / 217 | 3 | 90 m | 1.4 / 3.9 s |
| `elyndra-monitoring-skiff` | 128 / 2,342 / 5,420 | 5 / 60 / 119 | 3 | 45 m | 0.9 / 2.4 s |
| `docking-arm` | 564 / 3,372 / 9,222 | 13 / 84 / 195 | 3 | 110 m | 1.1 / 4.2 s |
| `station-hub` | 686 / 3,390 / 9,364 | 16 / 88 / 218 | 3 | 130 m | 1.0 / 3.3 s |
| `station-ring` | 472 / 3,324 / 8,010 | 12 / 88 / 182 | 3 | 110 m | 1.1 / 3.1 s |
| `hangar-bay` | 502 / 2,592 / 6,952 | 16 / 60 / 152 | 3 | 90 m | 0.8 / 3.0 s |
| `metro-corner-storefront` | 284 / 2,274 / 8,720 | 8 / 57 / 209 | 3 | 34 m | 1.1 / 5.0 s |
| `transit-stop` | 198 / 1,186 / 3,656 | 6 / 32 / 87 | 3 | 24 m | 0.4 / 1.8 s |
| `zenith-dining-booth` | 654 / 2,480 / 5,492 | 14 / 55 / 107 | 3 | 14 m | 1.0 / 2.7 s |
| `cargo-crate` | 156 / 820 / 1,514 | 8 / 24 / 39 | 3 | 9 m | 0.2 / 0.6 s |

All twenty files total 2,171 KiB and are fetched one at a time, only when a player at Medium or High comes within range. Each passes the tier budget in `js/asset-budget.js` and glTF validation with no errors or warnings.

Measured on 2026-12-30: about 9 minutes for the first version of the kit and the cargo tug, then about 14 minutes for seven more models, including picture review and the metro hook-up. The ring and hangar bay, made last with the finished kit, took about 4 minutes together.

Later on 2026-12-30 a second pass removed hidden and fighting faces from all twenty files (`tools/forge/inspect.mjs`, checked by the builder and the test) and strengthened ten recipes: rear walls and backs on the structures, silhouettes on the craft and stations. The pictures above predate it, and so does the draw and triangle total below. Matched base and High pictures at real placements were reviewed again for the tug, hub, ring, hangar and docking arm.

With every station piece in detail, a close view of the Veyra waystation draws about 1.31 million triangles instead of 1.25 million, and three more draw calls.

## What a recipe is made of

| File | Job |
|---|---|
| `tools/forge/mesh.mjs` | Bevelled boxes, lofted hulls, turned parts, pipes and inset panels, with smoothing groups |
| `tools/forge/parts.mjs` | Shared detail: plating, panes, louvres, hatches, drive bells, jets, trusses, containers, tanks, rails, dishes, round module walls, upholstery, shelf goods, invented glyphs |
| `tools/forge/profiles.mjs` | Regional looks: Veyra, Kharuun, Elyndra, Chandra, Habes and Zenith's upper city |
| `tools/forge/spacecraft.mjs`, `orbital.mjs`, `structures.mjs`, `furnishings.mjs` | The recipes, one function a model |
| `tools/forge/emit.mjs` | Bakes occlusion, edge wear and grime into vertex colour, then writes the GLB |

There are no textures. The three materials keep the library's names, so regional tints and the surface finish still apply. Randomness comes from a stream seeded by the model id, so the same source always gives the same bytes.

## Add a model

1. Write a recipe that fills the original's bounds exactly, and list it in `tools/forge/index.mjs`.
2. Add one `made(...)` line in `tools/registry/forge.mjs` and one row in `js/asset-quality.js`.
3. Build it, then regenerate the manifest:

```bash
npm install --prefix DIR meshoptimizer@0.23.0 gltf-validator@2.0.0-dev.3.10
VEYRA_ASSET_TOOLS=DIR node tools/build-forge-assets.mjs ID
node tools/update-asset-manifest.mjs
```

4. Look at it: `node tools/forge/capture.cjs ID` for the bench, `node tools/forge/capture-native.cjs [ID]` for the game.
5. Add its rows to `docs/ASSET_UTILIZATION.md` and run `node tools/update-asset-utilization.mjs`.

A new world needs one entry in `profiles.mjs`. A profile only sets the baked look, so a second look for the same model is a second file; where a tint is enough, use `js/regional-asset-variants.js` instead.

`node tests/asset-forge.mjs` checks repeatability, bounds, material slots and profiles without any packages. `node tools/build-forge-assets.mjs --check` compares every byte with the committed files.

## Limits

- Phones at the default quality see no change. That is deliberate: it keeps the phone budget where it was.
- The Dominion Quarter has a fixed triangle allowance, and its ordinary models nearly fill it. Detail takes only what they leave, so **the corner shop almost always shows the original there**: High fits at none of the three shops, and Medium at one, from some angles. Of the four transit shelters, High fits at three; at Medium graphics only one shows detail. Seeing the shops needs about 9,000 more triangles of allowance, which is the owner's decision.
- In the Dominion Quarter only the nearest copy of each model is drawn in detail. The shops in the Concord rows use their own loader and still show the original.
- The corner shop's shelves stand 33 cm in front of the existing wall collision, so a player pressed against the back wall overlaps them.
- The hangar bay original was see-through from outside, because its walls had one side. The variants have an outer skin, so it closes up as you approach.
- `exchange-storefront` was left alone. At its only gameplay placement, in Glassway, most of it is hidden inside an existing wall, so more detail would not show until the placement changes.
- Characters are out of scope.

## Licence and tools

All geometry is original project work under Apache-2.0. No outside models, textures or generated meshes were used. The Three.js plugin was checked first; it shows scenes and does not make game assets. Paid generators (fal, Magnific, Meshy) were not called: the recorded fal balance is exhausted, and these are hard-surface models that must match an existing envelope exactly.
