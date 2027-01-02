# Third-party model intake

Turns a pinned CC0 model into a textureless, three-tier library asset. No runtime
code is involved: the output is ordinary `gltf2` GLBs in their own catalogue.

## Rebuild or check

```bash
node tools/intake/fetch.mjs /tmp/intake-cache
BLENDER=/path/to/blender VEYRA_ASSET_TOOLS=/path/to/tools \
  node tools/build-intake-assets.mjs /tmp/intake-cache --check
```

`VEYRA_ASSET_TOOLS` holds `meshoptimizer@0.23.0` and `gltf-validator@2.0.0-dev.3.10`,
the same directory the Forge build uses. Blender 4.2.23 LTS was used (official
download, `download.blender.org/release/Blender4.2/`); another version may not
reproduce the bytes. [tools/setup](../setup/README.md) installs all three at these
versions with one command, also where that download site is blocked.

## Add a model

1. Add a row to `sources.mjs` (Poly Haven slug, title, use, detail range in metres).
2. `node tools/intake/fetch.mjs CACHE` adds it to `polyhaven-lock.json`.
3. Build, without `--check`, then `node tools/update-asset-manifest.mjs`.
   Check the source's `polycount` in Poly Haven's `assets?type=models` list first:
   a model under about 2,300 triangles gives identical tiers and the manifest
   step reports `incompatible production variant`.
4. Add its range to `PROPS` in `js/asset-quality.js`, its credit to
   `assets/CREDITS.md`, its ledger rows to `docs/ASSET_UTILIZATION.md`
   (`node tools/update-asset-utilization.mjs`), its rows to `assetOrigins` in
   `docs/data/external-resources.json`, and a placement (`FOOTINGS_PROPS` in
   `js/footings.js`, or a row in `js/craft-places.js` solved with
   `tools/forge/find-spots.cjs`).
5. Look at it: `node tools/forge/capture.cjs ID`. Then `node tests/intake-props.mjs`.

## What the conversion keeps and loses

- Kept: silhouette, per-corner colour from the base texture, metal or not.
- Lost: normal and roughness maps, lettering and any detail smaller than the
  triangle allows. Choose models whose shape carries them; flat printed surfaces
  convert badly.
- Triangle targets: 900, 2,300 and 4,200. Small loose parts are dropped first.
  Many colour seams can push a High file past the 224 KiB interior budget
  (`update-asset-manifest.mjs` then reports `invalid file size budget`); give
  that source a lower `high`.
- Building parts have their own list, lock and builder: [tools/fittings](../fittings/README.md).
- Poly Haven (`SOURCES`) and Kenney (`KENNEY`) are wired in. Another source needs its own
  licence check and lock entries; `update-asset-manifest.mjs` accepts CC0 only.

## Kenney vehicles (the `KENNEY` table)

Same recipe, different rows. kenney.nl refuses automated requests (HTTP 403), so files come from
the `shorepine/kenney` GitHub mirror at the commit pinned in `sources.mjs` (`KENNEY_COMMIT`);
`kenney-lock.json` holds every file's SHA-256, size and URL. Kenney is CC0. Creator-published [Car Kit](https://kenney-assets.itch.io/car-kit) and [Space Kit](https://kenney-assets.itch.io/space-kit) pages independently confirm Creative Commons Zero 1.0 and commercial use (checked 2026-12-30). The direct kenney.nl pages remain robots-blocked; hashes and pinned download paths are unchanged.

1. Add a row to `KENNEY` (kit `car` or `space`, file name without `.glb`, title, use). Find file
   names by guessing from the kit page or trying `3d/<kit>/<name>.glb`; the mirror has no listing.
2. `node tools/intake/fetch.mjs CACHE`, then build with `BLENDER=... VEYRA_ASSET_TOOLS=... node tools/build-intake-assets.mjs CACHE ID`.
3. `node tools/update-asset-manifest.mjs` (rows come from `tools/registry/kenney.mjs`, catalogue `manifest-ground-vehicles.json`).
4. Add the id to `GROUND` in `js/asset-quality.js` if it has tiers; a model with no `tiers` stays one flat tier and needs no entry.
5. Solve a spot with `tools/forge/find-spots.cjs`, add a row to `js/craft-places.js`, then `node tools/intake/kenney-docs.mjs && node tools/update-asset-utilization.mjs` writes the ledger, credits and origin rows.
6. Look at it in the game: `node tools/forge/capture-native.cjs ID` (add a scene next to the others), then `node tests/intake-props.mjs`.

Lessons from the first batch (do not repeat):

- **Kits are toy-sized.** Car Kit wheels are 0.3 m; a van came out 1.5 m wide. `scale` (1.7 cars, 1.6 craft) is applied in Blender before tiers are cut. Check `sizeM` in the build output against a person (1.8 m).
- **Facing differs by kit.** Car Kit faces +Z; Space Kit craft face -Z. Put it in the row's `facing` and add two turns to the placement `turn` for -Z models so they point the same way as cars.
- **Space Kit marks every material metallic**, so the whole craft went into the metal bucket. `metal` names the material prefixes that really are metal (`metal*`); the rest are matte.
- **Models under about 400 triangles cannot be cut to meaningful tiers.** Leave `tiers` off unless authored geometry provides real visible detail. The runabout, dart and cargo skiff use `authored: true`: Blender surface-conforming panels and regional paint on the original pinned hull, three tiers packed through Forge with the exact original bounds and two draws. Build all three using `BLENDER=... VEYRA_ASSET_TOOLS=... node tools/build-speeder-fidelity.mjs CACHE`; the ordinary intake builder also routes these IDs to it. Inspect native promotion and quality switches with `node tests/speeder-fidelity.cjs [phone]`, not the legacy single-tier capture.
- **A spot can still be inside a building.** The finder only sees collision boxes; the first Irongrave miner skiff stood under a shelter. Always look at the capture.
- **A new catalogue shard** must be added to the file lists in `tests/asset-shard.mjs` and `tests/material-library.mjs`.
- **Blender:** download 4.2 LTS from download.blender.org (about 350 MB); a build of all 15 vehicles takes seconds.
