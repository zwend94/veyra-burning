# Urban kit

Reusable ground-level art systems, built for the Halden Terrace prototype (`ROADMAP.md`, Phase 6, prototype A). The look they serve is in `ART_BIBLE.md`; measurements are in `QA_REPORT.md`.

Halden Terrace has the whole kit. The other ten Veyra districts have a look that carries surface, air, light and palette, with the kit's permanent geometry off (`kit: {}`, a few `blade` signs in Glass and Sump) to stay within triangle budgets. They get [near facades](#near-facades) instead. The Hollow has no look. Geometry rollout begins with the representative Phase I neighborhood (step 4); see [Urban Densification](URBAN_DENSIFICATION.md). This kit is visual-only; new walkable blocks have explicit collision/support geometry and are not a visual retrofit.

## Where things live

| File | Holds | Change it when |
|---|---|---|
| `js/looks.js` | One entry of numbers, colours and words per district | Tuning or adding a district |
| `js/urban.js` | Material, building parts, sign atlas, light pools | Improving every district that uses the kit |
| `js/district-facades.js` | Near-only architecture for towers and halls, and the streaming | Changing a tower district's style |
| `js/district-works.js` | The same for districts made of other pieces | Changing a prison, port, foundry, wreck or pier building |
| `js/facade-parts.js` | The geometry helpers both use | A shape neither can make yet |

A district without a `looks.js` entry is drawn as before.

## Look fields beyond the basics

All optional; absent means Halden's behaviour.

| Field | Effect |
|---|---|
| `kit` | Which parts to build: `facade`, `shop`, `roof`, `repair`, and `blade` (chance per tower face). Absent builds all |
| `surface.damp`, `gloss` | Floor wet without rain; polished paving |
| `surface.plate`, `glaze`, `panel` | Metal plate floor; glazed masonry; `[width, height, joint]` panels on untagged walls |
| `surface.moss` | `[colour, amount]` blotches: growth, soot or patched paint |
| `air.sun`, `air.fill` | Colour of sunlight and sky fill inside the district |
| `pool.under` | Radius of a light pool on the ground below each district lamp |
| `signs: []` | No signs built |

## Rules the kit keeps

- Visual only: no colliders, walk nodes, spawn points or lamps are added.
- Its random numbers come from `look.seed`, never from a layout stream, so no prop or building moves.
- Parts below 3 m stay within 0.3 m of a wall, so nothing solid-looking can be walked through.

## Parts

| Part | What it does | Draw calls added |
|---|---|---|
| `urbanMaterial(look)` | One material for the district hull. Surface families (`SURF`): masonry, paint, metal, glass, cloth, paving, foliage, wood, asphalt; dirt at wall bases, streaks, wet ground | None: replaces the plated hull material |
| `facade` | Piers, window sills and hoods, air units, balconies, washing, drainpipes, cables | None |
| `shopfront` | Shutter ribs, display windows with stock, awnings, meters, posters, shop signs | None |
| `blade` | Projecting sign on a bracket | None |
| `rooftop` | Parapet, duct, vents, solar racks, antennae | None |
| `glazing()` | Lit windows with mullions and a room behind, quieter by day | None |
| `repair` | Scaffold and tarpaulin over a damaged patch | None |
| `LEAVES` | Leaf-card crown in place of a faceted ball | None |
| `signMesh` | All of a district's signs in one mesh and one texture | 1 |
| `poolMesh` | Light lying on the ground under lamps and windows, brighter at night | 1 |

## Near facades

`js/district-facades.js` and `js/district-works.js` dress a district's buildings while the camera is near, and frees the geometry when it leaves. The permanent district mesh, its layout, collision and distant views do not change. `buildDistrict` returns `masses`: the kind, place and size of each building.

| District | Kind of building |
|---|---|
| Glass Market | Prow fins, stacked bay windows, coved cornice, rooftop glasshouse |
| Sovereign Court | Stepped buttresses, a central prow with light down both sides, pointed doorways, pinnacles |
| Canopy Gardens | Arcade, arched windows, tiled eaves on brackets, railed terraces with trailing plants |
| The Sump | Pipe bundles, sheds on struts, fire stairs, sheet patches |
| The Collegium | Giant pilasters, pediments, dentils, balustrade, tiled roof skirt |
| The Quiet Ward | Leaning buttresses, wire, flared watch towers, a crowned central tower, a stepped gate |
| The Anchorage | Arched hangar trusses with glazed fans, a folded concourse canopy, a flared control tower, tank stairs |
| Ember Foundry | Raking brackets, saw-tooth roof lights, a stepped gable, galleries and pipes on the crucibles |
| Keelside | Hull strakes, a flared bulwark, lifeboats on davits, funnel stays, patched and tented shanties |
| Lantern Pier | Sunburst crowns and scallops on the booths, onion finials, a paper moon over the stage |

| Limit | Value |
|---|---|
| Triangles a district | 20,000 on Low, 40,000 above (`CAP`) |
| Free parts a district | 9,000 on Low, 20,000 above, on top of `CAP` (`FIT`) |
| Draw calls a district | 2, plus shadow passes from High up |
| Built | One wall a frame, inside `REACH` metres of the district's centre |
| Below 3 m | Nothing more than 0.3 m from its wall |

**Add a style for towers:** write one function in `STYLES`, using the wall helpers (`box`, `run`, `post`, `arch`). It is called once per wall, with `u` along the wall, `y` up and `o` out. Take window places from `g.x(i)` and `g.rows`; they match the ones `districts.js` draws. Then run `node tests/district-facades.mjs --print` and look with `node tools/buildings/capture.cjs OUT 2 <district>` (add `plain` as the fifth argument for the same views without facades).

**Add another kind of building:** call `mass(kind, F, x, z, w, d, foot, top)` where `districts.js` builds it, without drawing a random number. Then add a generator of that name under the district in `WORKS`. `K.wall(f)` gives a wall to build on, `K.bar` a beam between two points and `K.ring` a turned shape. Set `foot` if it stands on a wider solid base, and `floor` if people walk at its height.

**Free building parts:** `js/wall-fittings.js` copies seven CC0 models (air conditioner, duct, pipe, two shutters, cabinet, lamp) into the same two meshes in the Sump, Glass Market, Keelside, the Foundry, the Anchorage and the Ward. They load when such a district comes near. If they arrive late the plain buildings stay up until they are rebuilt; if they fail to load the buildings stay plain and the next approach tries again. A higher tier only adds parts; none moves with the graphics setting. To place more, see [fittings](../tools/fittings/README.md#placing-them).

**Mistakes already made here:**

- Repeated small parts (hoods, pipe collars, arches, railings) cost far more than large ones. The Sump first came to 51,000 triangles. Print the count before looking at pictures.
- A round column 0.6 m deep looks right and walks wrong. Keep the thin version below 3 m and start the full one above it.
- Building a whole tower in one step took up to 40 ms. One wall a step, with typed arrays joined at the end, takes 11 ms at worst.
- New parts hid old ones twice: a balcony covered the control tower's lit cab, and a booth's crown covered the board behind it. Compare `plain` and dressed pictures from the street, not only from above.
- A shape made from its own list of corners can come out inside out and look like flat cloth. Reverse the corners.
- An arch over a door that already has an awning floats. Use a hood on brackets.

## Elsewhere in the code

| Where | What | Set by |
|---|---|---|
| `city.js` `localAir` | Fog, sun, fill, exposure and dry-street reflection while the camera is in a district | `look.air` |
| `city.js` `updateTrails` | Running lights behind lane traffic near a district with a look; off at quality 0 | Automatic |
| `core.js` `Kit` | `{ surf }` tags a surface family; `compact` halves colour and normal memory | `buildDistrict` |

## Reuse

| Improvement | Cost to reuse |
|---|---|
| Surface material, glazing, compact vertex data, district air, traffic lights, leaf crowns | A `looks.js` entry |
| Facades, shopfronts, rooftops, signs, light pools | A `looks.js` entry, for districts built from the same towers, halls and stalls |
| Districts built from other pieces (Anchorage, Foundry, Pier and others) | New call sites |

## Giving another district the kit (after Halden is approved)

1. Add a `looks.js` entry: its own surface numbers, air, pool colours, palettes and shop names. Names are original (`CONTRACT.md`).
2. Capture before and after: `node tests/capture.cjs <district> <outdir>`, and compare `layout.json`: the district's fingerprint must not change.
3. Run `quality.cjs` and `budget.cjs`.

Parts tied to Halden's layout (towers, halls, market stalls) may need their own call sites in districts built from other pieces.
