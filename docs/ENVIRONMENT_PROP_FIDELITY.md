# Environment prop fidelity queue

Working record for the shared environmental prop pass. It holds the ranked queue, what each batch changed, and its verification. Native placement and the [asset utilization ledger](ASSET_UTILIZATION.md) remain the authoritative records of where props are used. The ledger rows for both batches are in the ledger.

## Rule for this pass

- Native gameplay placement satisfies the utilization requirement. Zenith exhibit copies are not added unless a task explicitly requires one.
- Manifest `boundsM` and `collision` drive placement fits and footprints (`js/asset-places.js`, `js/metro.js`). A change to them is a gameplay-visible change and is recorded here.
- Generators stay deterministic. `node tools/build-city-assets.mjs` and `node tools/build-kharuun-assets.mjs` reproduced the committed GLBs byte for byte before this batch.

## Provenance

All four assets are original works of the project, licence `Apache-2.0`, creator "Veyra Burning contributors", built by the two generators above. No external source, download or new licence was added. The free-resource leads recorded in `tools/external-assets.json` for tree and landscape models are not approved and were not used; this batch improves existing registered builders (policy level 4) rather than adding external geometry.

## Batch 1 (applied)

| Asset | Triangles before → after | Draws | Bounds and collision | Native consumers |
| --- | --- | --- | --- | --- |
| `street-tree` | 156 → 156 | 1 → 1 | Unchanged (original envelope and collision restored). | `js/concord-rows.js:117`, `js/khdressing.js:106`, `js/metro-plan.js:671-685`, `js/metropolitan-fabric.js` (Market Rise trees), `js/chandra-data.js:44`, `js/compact-frontage.js:78` |
| `road-pylon` | 138 → 138 | 2 → 2 | Unchanged. Adds under-deck collar, flared footing, a third band and a service ladder on +z with simpler cap, plinth, bands and planar ladder strips. | `js/metro-landmarks.js:5` (Dominion colonnade fit), `js/regional-asset-variants.js:188` |
| `ruin-column` | 252 → 436 | 3 → 3 | Unchanged. Fourteen-sided drums, plinth ring, joint collars. | `js/khdressing.js:43-45` |
| `ruin-stela` | 204 → 252 | 2 → 2 | Unchanged. Two carved bands on each face of the shaft. | `js/khdressing.js:46` |

Design notes. Initial geometry exceeded the unchanged metropolitan triangle allowances: Market Rise 71,072 versus <70,000, and the metro detail test failed. The revised street tree keeps the original crown topology, envelope and collision, with differentiated crown/underside colour. The revised pylon funds the collar, footing and ladder by simplifying its cap, bands and plinth; its count matches the original. The two Kharuun props keep their expanded geometry. Only four manifest rows differ from main; generator-derived metadata is regenerated.


## Verification (batch 1)

- Byte-identical regeneration of the two generators before editing: confirmed.
- `node tests/asset-library.mjs`: exit 0. It checks manifest bounds, collision and dimensions against geometry, and all four entries pass.
- `node tests/asset-catalogue-capacity.mjs`, `node tests/asset-shard.mjs`, `node tests/material-library.mjs`: exit 0.
- Earlier superseded geometry: `node tests/budget.cjs phone`: exit 0, no page errors. Worst case is 1416 kTris and 185 draws, against a baseline on `origin/main` of 1416 kTris and 184 draws, with the ceilings at 1460 kTris and 210 draws.
- Earlier superseded geometry: matched standalone Low-view renders, before and after, at 844×390 and 960×540, through the scratch harness. These are isolated asset captures, not in-scene captures, and they are not stored in the repo. Layouts and silhouettes are unchanged apart from the detail added.

Current revised geometry requires desktop and phone budgets and in-scene Low captures; prior evidence does not establish visual acceptance for the revision.

- Local reconciled-current-main diagnostic tests (same assertions, only additional logging): metropolitan fabric passed, with Market Rise at 69,056 triangles on High and 52,388 on Medium; asset library passed before the final nine two-sided ladder rungs restored the pylon count from 120 to 138. The final metro diagnostic cleared both the Legation Medium fallback and the originally failing transit-stop High/corner-storefront Medium assertions. Full exit and exact-head hosted acceptance must still be checked.

## Batch 2 (applied)

Three Kharuun props keep their footprint, height, collision and placement and gain detail. Each generator now collects its faces and fits their x/z extents onto the committed bounds (`fitted` in `tools/asset-shapes.mjs`), so the declared `boundsM` and the box collision are identical to main. The recorded `dimensionsM` X value moves by 1 mm for two assets because of the rounded refit: spire 8.571 → 8.570 m and scrub 2.204 → 2.203 m (outcrop unchanged at 5.222 m). Heights and depths are unchanged. The manifest diff confirms this.

| Asset | Triangles before → after | Draws | Bounds and collision | Native consumers |
| --- | --- | --- | --- | --- |
| `kharuun-scrub` | 356 → 632 | 1 → 1 | Unchanged (no collision). Two-segment bent blades that narrow to a point, dry and green tufts. | `js/khdressing.js` (7 placements, Ashwater, Reach and the frontier) |
| `redscar-spire` | 232 → 706 | 1 → 1 | Unchanged box [-3.944,0,-3.535]–[4.626,11.4,3.589]. Stepped ledges, banded and fluted strata, sloped caps, fallen blocks. | `js/khdressing.js` (3 placements, range 650) |
| `glass-outcrop` | 150 → 504 | 2 → 2 | Unchanged box [-3.088,0,-2.965]–[2.134,3.6,2.509]. Stepped salt crust with salt mounds, crystals with body, shoulder and faceted tip, small shards. | `js/khdressing.js` (3 placements, ranges 350 and 180) |

Design notes. The first spire pass looked like stacked lumps with loose scree. Fluting, band contrast and ledges were increased, and the scree was moved against the base because a block outside the footprint makes the fit shrink the whole stack. Hex salt nodules read as bolts, so they became low tapered mounds. Files grow because flat-shaded faces store their own vertices: spire 11,304 → 29,556 bytes, outcrop 8,036 → 23,196, scrub 9,672 → 14,088. All three load lazily.

## Verification (batch 2)

- Generators reproduced the committed GLBs byte for byte on main before editing; `tools/build-kit-assets.mjs` then changed only `kharuun-scrub`, and `tools/build-kharuun-assets.mjs` only the spire and outcrop.
- Node: `asset-library`, `asset-shard`, `asset-catalogue-capacity`, `material-library`, `asset-places`, `kharuun-reach`, `kharuun-frontier`, `kharuun-state` exit 0, plus twelve tier-1 suite jobs (asset cache, catalog, catalogues, forge, index, natural assets, library, places, shard, capacity, Irongrave exteriors).
- Browser: tier-2 jobs `kharuun`, `kharuun2` and `kharuun-copper-interior` desktop and phone pass (4 of 4, no retries). `tests/budget.cjs desktop` has no Kharuun surface view; on this container it shows 41 heap-only failures on main and 52 on the branch (none for draws, triangles, geometry or textures; no page errors), on different views each run, so the captures below carry the draw and triangle comparison.
- Matched captures, same cameras and settle time: isolated sheets and in-scene Low views at 24 m (spire), 15 m (outcrop) and 5 m (scrub) in `docs/evidence/asset-variants/kharuun-*before-after*.png`. In-scene draws are identical before and after (88, 93, 86 and 131 in the four capture views); triangles rise by 0.9 to 2.4 thousand.
- Phone (844×390, touch, Low): matched views give 89, 101, 89 and 135 draws before and after, with triangles rising 0.9 to 2.4 thousand (479.0 → 479.9 and 439.8 → 442.2 kilotriangles in the spire-near and scrub-near views); pairs in `kharuun-spire-near-phone-before-after.png` and `kharuun-scrub-near-phone-before-after.png`. The branch before-and-after runs used main at different revisions (before on current main, after on the rebased branch), so only draw counts and triangle deltas are compared.
- Phone outcrop crop: `kharuun-glass-outcrop-phone-before-after.png` (844×390 touch viewport, Low, angle 6 of `kharuun-prop-angles.cjs ... phone`, same crop box on both, left is main). The faceted crystals and shards are visible; the dune still hides the salt crust.
- The outcrop gain is small at this distance, because dunes hide most of it. The spire gain is clear. These are software-rendered captures reviewed by the author only; the independent Low review is not done.

## Quality-level mapping

None of the three assets has a Medium or High variant (no `-medium` or `-high` rows in the manifest or the regional variant tables), so the same GLB serves Low, Medium and High. Native placements are unchanged: `js/khdressing.js` carries `kharuun-scrub` ×7 (range 130), `redscar-spire` ×3 (range 650) and `glass-outcrop` ×3 (ranges 350 and 180); no placement row, id, collision or navigation entry was edited.

## Shared documents

The maintainer asked that the shared canonical documents not be edited while another pull request owned them. That pull request (#558) has merged, so the `HANDOFF.md`, `QA_REPORT.md` and `CHANGELOG.md` entries for this batch are in this change, reconciled against current main.

## Capture scripts

Committed so the next batch reuses them (run from a checkout of the revision being captured, with `VB_CHROMIUM_EXECUTABLE=/opt/pw-browsers/chromium` and `SHOTDIR` set; run once on a main worktree and once on the branch with different tags):

- `tools/capture/asset-sheet.cjs REPO TAG id1,id2`: isolated renders with a fixed camera and lights; prints triangles, calls and size. Refresh the manifest first (`node tools/update-asset-manifest.mjs`), because the asset library checks sha and bytes.
- `tools/capture/kharuun-prop-views.cjs REPO TAG [phone]`: four fixed in-scene Kharuun views with draws, kilotriangles and heap.
- `tools/capture/kharuun-prop-angles.cjs REPO TAG`: eight approach angles around the outcrop and spire, because a single camera can sit behind a dune and show nothing (the first outcrop capture did).

## Batch 3 (applied in draft #576): Forgotten Reach broken wall

The existing wall's deterministic broken masonry courses and rubble are retained, with cut face bands, fractured stone facets, a structured terminal pier footing and rustless vertical joinery. No additional resource or license; original Apache-2.0 project builder and material palette. Both existing native instances at (754,-719) and (822,-702) keep their exact transform, original collision, unchanged `boundsM`/`dimensionsM` and single-level Low/Medium/High/Ultra mapping. Only this manifest row changes: 1,012→1,828 runtime triangles, 32,188→58,544 bytes, two draws unchanged; single outward-facing relief on each face avoids duplicate backfaces. The original deterministic generator regenerated all other GLBs byte-identically. Blender 4.3.2 imported both models (1 mesh, 2 material slots, identical raw bounds in Blender coordinates); Blender handles duplicate backfaces on import, so its 1,008→1,824 triangles differ from raw runtime counts.

Native `asset-library`, `asset-places`, `kharuun-reach`, `asset-index` and `asset-catalogue-capacity` passed, including existing 391 road samples and unchanged 49 colliders. Checked actual native placement loads in software Chromium Low at identical two approach cameras and lighting, [phone](evidence/asset-variants/ruin-wall-low-phone.jpg) and [desktop](evidence/asset-variants/ruin-wall-low-desktop.jpg): phone max 185 draws unchanged, 487→489k tris, 177 geometries/15 textures max unchanged, unforced heap 214.6→189.8 MiB; desktop 182 draws unchanged, 480→482k tris, 167 geometries/14 textures unchanged, heap 168.8→227.9 MiB. All four sessions exited 0 with zero uncaught errors and existing ceilings unchanged. Actual eastern approach shows full model, western approach partly occluded by original static court wall; no new obstruction. Existing court geometry and broken silhouette are not redesigned. Physical hardware not checked; scoped Low visual evidence only, not universal graphics acceptance. Capture commands in `tools/capture/ruin-wall-views.cjs`.

The utilization projection is regenerated; only the ruin-wall row and the already-merged #547 station-helm stale derived row are updated. No new registry IDs.

## Remaining batch 3 queue

3. `monorail-span` (322 tris, repeated along X): generator in `tools/build-city-assets.mjs` or the metro builder; keep the 16 m span and 7.12 m deck top. It feeds the unchanged metropolitan triangle allowances, so check the metro detail test first.
4. `road-deck` (262 tris).

Skipped for now: `skyport-pad`, `civic-monument`, `road-junction` and the Kharuun wildlife, which already sit above 700 tris or have medium and high variants.

## Deferred record updates

The four batch-1 ledger rows were updated with batch 2. Batch-1 budget evidence on current main and in-scene Low captures of the four batch-1 props are still outstanding.
