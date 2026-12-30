# Halden frontage kit

Six interchangeable street-front bays with recessed, stocked interiors, and three furnished room sets. Built by `tools/build-frontage-assets.mjs` and `tools/build-room-assets.mjs`; registry rows in `tools/registry/frontage.mjs`. Original geometry, Apache-2.0 project license, no textures, no generated or third-party source. Nothing in the game places them yet.

## Integration

| New id | Swaps for | Envelope (m, x / y / z) | Collision |
|---|---|---|---|
| `frontage-residence` | `facade-bay` | -1.7..1.7 / 0..6.68 / -0.5..0.62 | identical box |
| `frontage-grocer` | `facade-bay-shop` | -1.7..1.7 / 0..6.68 / -0.5..0.85 | identical box |
| `frontage-provisions` | `storefront-provisions` | -2.7..2.7 / 0..3.74 / -0.61..0.66 | identical box |
| `frontage-teahouse`, `frontage-repair`, `frontage-clothier` | any shop bay | as `frontage-grocer` | same box |

- Front faces +Z, origin on the ground at the middle, bays tile every 3.2 m along X.
- Acquire the base id. Near-field detail comes from `acquireAssetVariant` or `placeAssets` (ranges in `js/asset-quality.js`: 26 to 28 m); quality 0 never requests it.
- Backs and roofs are closed, plain and unlit; bays can end a row.
- The manifest collision box is the model's bounds. Recesses are visual, not walkable.
- Each instance costs three draws. For long streets, instance or merge per bay type.
- They take the existing `urban` surface finish.

## Cost

| Asset | Triangles: base / medium / high | Kilobytes: base / medium / high | Draws |
|---|---|---|---|
| `frontage-residence` | 684 / 1,340 / 1,966 | 20 / 34 / 49 | 3 |
| `frontage-grocer` | 950 / 1,902 / 3,178 | 26 / 47 / 73 | 3 |
| `frontage-provisions` | 892 / 1,948 / 3,635 | 24 / 47 / 79 | 3 |
| `frontage-teahouse` | 956 / 1,743 / 2,494 | 25 / 41 / 56 | 3 |
| `frontage-repair` | 762 / 1,314 / 2,054 | 21 / 33 / 48 | 3 |
| `frontage-clothier` | 1,258 / 1,932 / 2,514 | 31 / 45 / 55 | 3 |

For comparison, the models they can replace: `facade-bay` 344 triangles and 11 KB, `facade-bay-shop` 406 and 12 KB, `storefront-provisions` 174 and 7 KB.

**This matters for the Dominion Quarter.** `js/metro.js` caps library triangles per district view, and it is already close to that cap. Swapping these into the Legation shop row raises its cost: measure with `node tests/metro.mjs` and the phone budget before doing it. The existing ids are untouched, so merging this kit changes nothing on screen.

## Room sets

`room-teahouse`, `room-workshop` and `room-quarters` (`tools/build-room-assets.mjs`): a floor, three inward walls, beams and furniture, open toward +Z and overhead. 6 x 4.4 x 3.2 m, origin on the floor at the middle, floor boards at y=0.012. Walls are single-sided, so a camera outside sees in. No collision in the manifest: build boxes from the walls and furniture. Detail levels resolve within 14 m.

| Asset | Triangles: base / medium / high | Kilobytes: base / medium / high | Draws |
|---|---|---|---|
| `room-teahouse` | 1,143 / 1,855 / 2,899 | 26 / 40 / 60 | 3 |
| `room-workshop` | 853 / 1,727 / 2,792 | 20 / 37 / 56 | 3 |
| `room-quarters` | 1,029 / 1,920 / 2,675 | 25 / 42 / 57 | 3 |

| Tea house | Workshop | Quarters |
|---|---|---|
| ![tea house](room-teahouse.png) | ![workshop](room-workshop.png) | ![quarters](room-quarters.png) |

## Kharuun street fronts

`kharuun-front-dwelling`, `-water`, `-salvage` and `-spice` (`tools/build-kharuun-frontage.mjs`): the same method with its own shapes and palette. Envelope x -1.7..1.7, z -0.5..0.9, 3.4 m pitch; height 6.4 m (dwelling, spice), 5.95 m (water), 5.8 m (salvage). Family `kharuun`, so no masonry surface finish. Visual only; detail resolves within 24 m.

| Asset | Triangles: base / medium / high | Kilobytes: base / medium / high | Draws |
|---|---|---|---|
| `kharuun-front-dwelling` | 578 / 950 / 1,284 | 17 / 24 / 31 | 3 |
| `kharuun-front-water` | 1,104 / 2,132 / 2,798 | 26 / 46 / 59 | 3 |
| `kharuun-front-salvage` | 600 / 1,062 / 1,834 | 15 / 24 / 39 | 3 |
| `kharuun-front-spice` | 946 / 1,512 / 2,215 | 24 / 35 / 49 | 3 |

The existing `kharuun-hab` (192 triangles) is a freestanding round dwelling, so these add street fronts beside it and do not swap for it.

![existing kharuun-hab](kharuun-before.png)

![Kharuun street fronts, high detail](kharuun-after.png)

## In the game

The same five positions, camera and hour in a local copy of the game, software WebGL: the existing `facade-bay` and `facade-bay-shop` above, the kit at high detail below. The row was added by a capture script for these two pictures only; no placement is committed. Frame cost on a device has not been measured.

![existing bays in game](game-before.jpg)

![frontage kit in game](game-after.jpg)

These five take about 1,844 triangles before and 12,206 after at high detail (about 4,600 at base), at three draws each both times.

## Renders

Matched camera and light, software WebGL in a headless browser, not the game page and not a physical device.

| Existing three | Kit, base detail | Kit, high detail |
|---|---|---|
| ![before](before.png) | ![base](after-base.png) | ![high](after-high.png) |

![five bays in a row](family.png)

![close view](close.png)
