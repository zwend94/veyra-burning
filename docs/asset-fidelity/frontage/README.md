# Halden frontage kit

Six interchangeable street-front bays with recessed, stocked interiors. Built by `tools/build-frontage-assets.mjs`; registry rows in `tools/registry/frontage.mjs`. Original geometry, Apache-2.0 project license, no textures, no generated or third-party source. Nothing in the game places them yet.

## Integration

| New id | Swaps for | Envelope (m, x / y / z) | Collision |
|---|---|---|---|
| `frontage-residence` | `facade-bay` | -1.7..1.7 / 0..6.68 / -0.5..0.62 | identical box |
| `frontage-grocer` | `facade-bay-shop` | -1.7..1.7 / 0..6.68 / -0.5..0.85 | identical box |
| `frontage-provisions` | `storefront-provisions` | -2.7..2.7 / 0..3.74 / -0.61..0.66 | identical box |
| `frontage-teahouse`, `frontage-repair`, `frontage-clothier` | any shop bay | as `frontage-grocer` | same box |

- Front faces +Z, origin on the ground at the middle, bays tile every 3.2 m along X.
- Acquire the base id. Near-field detail comes from `acquireAssetVariant` or `placeAssets` (ranges in `js/asset-quality.js`: 26 to 28 m); quality 0 never requests it.
- The backs are open: place them against a wall or in a closed row.
- The manifest collision box is the model's bounds. Recesses are visual, not walkable.
- Each instance costs three draws. For long streets, instance or merge per bay type.
- They take the existing `urban` surface finish.

## Cost

| Asset | Triangles: base / medium / high | Kilobytes: base / medium / high | Draws |
|---|---|---|---|
| `frontage-residence` | 680 / 1,336 / 1,962 | 19 / 34 / 48 | 3 |
| `frontage-grocer` | 946 / 1,898 / 3,174 | 25 / 47 / 72 | 3 |
| `frontage-provisions` | 888 / 1,944 / 3,631 | 24 / 47 / 79 | 3 |
| `frontage-teahouse` | 952 / 1,739 / 2,490 | 25 / 41 / 56 | 3 |
| `frontage-repair` | 758 / 1,310 / 2,050 | 20 / 33 / 48 | 3 |
| `frontage-clothier` | 1,254 / 1,928 / 2,510 | 30 / 45 / 55 | 3 |

For comparison, the models they can replace: `facade-bay` 344 triangles and 11 KB, `facade-bay-shop` 406 and 12 KB, `storefront-provisions` 174 and 7 KB.

**This matters for the Dominion Quarter.** `js/metro.js` caps library triangles per district view, and it is already close to that cap. Swapping these into the Legation shop row raises its cost: measure with `node tests/metro.mjs` and the phone budget before doing it. The existing ids are untouched, so merging this kit changes nothing on screen.

## Renders

Matched camera and light, software WebGL in a headless browser, not the game page and not a physical device.

| Existing three | Kit, base detail | Kit, high detail |
|---|---|---|
| ![before](before.png) | ![base](after-base.png) | ![high](after-high.png) |

![five bays in a row](family.png)

![close view](close.png)
