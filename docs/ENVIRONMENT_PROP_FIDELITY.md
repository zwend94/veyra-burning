# Environment prop fidelity queue

Working record for the shared environmental prop pass. It holds the ranked queue, what each batch changed, and its verification. Native placement and the [asset utilization ledger](ASSET_UTILIZATION.md) remain the authoritative records of where props are used. The ledger rows for this batch are pending because that file is owned by open pull requests; they follow when those land.

## Rule for this pass

- Native gameplay placement satisfies the utilization requirement. Zenith exhibit copies are not added unless a task explicitly requires one.
- Manifest `boundsM` and `collision` drive placement fits and footprints (`js/asset-places.js`, `js/metro.js`). A change to them is a gameplay-visible change and is recorded here.
- Generators stay deterministic. `node tools/build-city-assets.mjs` and `node tools/build-kharuun-assets.mjs` reproduced the committed GLBs byte for byte before this batch.

## Provenance

All four assets are original works of the project, licence `Apache-2.0`, creator "Veyra Burning contributors", built by the two generators above. No external source, download or new licence was added. The free-resource leads recorded in `tools/external-assets.json` for tree and landscape models are not approved and were not used; this batch improves existing registered builders (policy level 4) rather than adding external geometry.

## Batch 1 (applied)

| Asset | Triangles before → after | Draws | Bounds and collision | Native consumers |
| --- | --- | --- | --- | --- |
| `street-tree` | 156 → 252 | 1 → 1 | Changed: min x −1.149 → −1.141 (x max +0.002), z −1.063 → −1.000, z max 1.166 → 1.061; collision box follows. | `js/concord-rows.js:117`, `js/khdressing.js:106`, `js/metro-plan.js:671-685`, `js/metropolitan-fabric.js` (Market Rise trees), `js/chandra-data.js:44`, `js/compact-frontage.js:78` |
| `road-pylon` | 138 → 410 | 2 → 2 | Unchanged. Adds an under-deck collar, flared footing, a third band and a service ladder on +z. | `js/metro-landmarks.js:5` (Dominion colonnade fit), `js/regional-asset-variants.js:188` |
| `ruin-column` | 252 → 436 | 3 → 3 | Unchanged. Fourteen-sided drums, plinth ring, joint collars. | `js/khdressing.js:43-45` |
| `ruin-stela` | 204 → 252 | 2 → 2 | Unchanged. Two carved bands on each face of the shaft. | `js/khdressing.js:46` |

Design notes. The street tree's canopy is now three lobed rings per crown (eight sides) with a darker underside, and a bark collar where the trunk leaves the planter. The first version overhung its old envelope, so the jitter range and one crown centre were adjusted to stay within the previous extents. Only the street tree's bounds changed, by under 0.01 m, which is recorded above.

Manifest. Only the four entries changed: `bytes`, `sha256`, `triangles`, `draws`, and for `street-tree` also `dimensionsM`, `boundsM` and `collision`. Nothing else in `assets/manifest.json` moved.

## Verification (batch 1)

- Byte-identical regeneration of the two generators before editing: confirmed.
- `node tests/asset-library.mjs`: exit 0. It checks manifest bounds, collision and dimensions against geometry, and all four entries pass.
- `node tests/asset-catalogue-capacity.mjs`, `node tests/asset-shard.mjs`, `node tests/material-library.mjs`: exit 0.
- `node tests/budget.cjs phone`: exit 0, no page errors. Worst case is 1416 kTris and 185 draws, against a baseline on `origin/main` of 1416 kTris and 184 draws, with the ceilings at 1460 kTris and 210 draws.
- Matched standalone Low-view renders, before and after, at 844×390 and 960×540, through the scratch harness. These are isolated asset captures, not in-scene captures, and they are not stored in the repo. Layouts and silhouettes are unchanged apart from the detail added.

Not run: `node tests/budget.cjs desktop` and in-scene Low captures of the native sites. The native Forgotten Reach and Market Rise placements were verified only through the phone budget scenes. A desktop budget run and a native Low capture of `ruin-column` and `street-tree` are the remaining checks for this batch.

## Queue for batch 2 (not started)

Ranked by shared reuse and fidelity gap. Items 1 to 3 need an existing generator location check before editing.

1. `kharuun-scrub` (356 tris, 1 draw, no collision, "instance freely"); generator at `tools/build-kit-assets.mjs:312`.
2. `glass-outcrop` (150 tris, 3 materials), `redscar-spire` (232 tris): generators in `tools/build-kharuun-assets.mjs`.
3. `monorail-span` (322 tris, repeated along X): generator in `tools/build-city-assets.mjs` or the metro builder; keep the 16 m span and 7.12 m deck top.
4. `road-deck` (262 tris), `ruin-wall` (1,012 tris, chained for courts).

Skipped for now: `skyport-pad`, `civic-monument`, `road-junction` and the Kharuun wildlife, which already sit above 700 tris or have medium and high variants.

## Deferred record updates

These files are owned by open pull requests and were left unchanged in this batch: `docs/ASSET_UTILIZATION.md` (ledger rows for the four assets, with the native sites above), `HANDOFF.md`, `QA_REPORT.md` (budget evidence) and `CHANGELOG.md`. They follow when those pull requests merge.
