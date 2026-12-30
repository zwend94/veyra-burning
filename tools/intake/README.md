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
reproduce the bytes.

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
- Only Poly Haven is wired in. Another source needs its own licence check and
  lock entries; `update-asset-manifest.mjs` accepts CC0 only.
