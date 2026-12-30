# Material production pipeline

Original surface materials for decoded native models. Render only: no geometry, collision, placement, save or gameplay change, no extra draw call or pass, no downloaded or generated asset.

## Parts

| File | Job |
|---|---|
| `js/material-recipes.js` | Seven seeded recipes (masonry, metal, glass, fabric, leather, pavement, industrial): tileable albedo, roughness and height bytes, baked in the browser |
| `js/material-library.js` | One shared texture array, the family looks, regional variation, approved assignments, tiers and disposal |
| `js/surface-finish.js` | Unchanged: the rigid seams these materials sit on. Its `amount` also suspends these materials, so cinematics keep their approved look |

`js/asset-library.js` applies the assignments once per decoded model, so leases and quality variants share them.

## Adding a placement

1. Add the canonical asset id to `MATERIAL_SETS`: a region, and a family for each material name. Quality variants inherit it.
2. Where one material covers both dark and pale parts (a booth's upholstery and table top), list the family in `dark`.
3. Add a scene to `tests/material-production.cjs` and look at the before and after pictures.
4. Run `node tests/material-library.mjs` and `node tests/material-production.cjs` (`phone` for the phone tier).

A new family goes at the end of `RECIPES` with a `FAMILY_LOOK` entry. Regions are uniforms only and add no texture.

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

On phone the masonry and plate changes read at play distance; the booth leather barely does (under 0.1% of its pixels change visibly).

Software WebGL, one fixed view each, `materialDetail.amount` 0 against 1: [pictures](evidence/material-production/desktop-before-after.jpg), [desktop](evidence/material-production/desktop.json), [phone](evidence/material-production/phone.json). Draws, triangles, geometry and texture counts are equal within each pair and under the existing ceilings. Because both sides of a pair run this branch, the pairs do not show the atlas itself: it is one added GPU texture. No physical device, frame-rate or full-route claim.

## Status for integration

**Ready to integrate, after hosted CI passes and the owner approves the look:** the recipes, the shared atlas with tiers and disposal, the three assignments above, and the tests `node-material-library` and `tests/material-production.cjs`. They ship together in one PR (#515); merge steps are in its description.

**Still to work on, none of it blocking this PR:**

1. Hosted CI result, including `budget-desktop` and `budget-phone`. Not confirmed when this was written.
2. Physical phone and desktop check: look, frame rate and the one-time layer bake. Only software WebGL was used.
3. Booth leather barely reads on phone. Raising `FAMILY_LOOK.leather.albedo` or a smaller region `scale` are the first things to try, with new before and after pictures.
4. Glass, fabric and pavement have recipes and no placement.
5. `tests/material-production.cjs` is not registered in `tests/suite.cjs` or the CI path plan, so hosted CI does not run it. Run it by hand after changes.
6. The shared urban kit does not use this atlas.

## Mistakes, so they are not repeated

- One model material can cover very different parts. The booth's `Workshop matte` is upholstery and table top, and leather grain turned the table into speckled stone.
- A second joint grid over the finish reads as a fault. Make the tile a whole multiple of the finish cell.
- Modules that Node tests import must use the vendored three path, not the bare `three` the import map provides.
- Footings and other districts place in local coordinates: add the place's `x`, `y`, `z` before aiming a camera.
- Blender is not installed on the cloud build container, so recipes are baked in plain JavaScript.
