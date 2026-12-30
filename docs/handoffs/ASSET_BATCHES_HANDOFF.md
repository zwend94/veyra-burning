# Asset batches: integration and continuation, 2026-12-30

For the integration coordinator and whoever makes the next batch. One branch,
`claude/festive-dirac-handoff`, carries everything ready from this pipeline, on
top of `main` with #502, #514 and #519. It supersedes #521 and #524.

## Ready to integrate

- Eight original Kharuun models ([detail](KHARUUN_CRAFT_INTEGRATION.md)).
- Twelve CC0 Poly Haven furnishings on four worlds
  ([detail](FREE_PROPS_INTEGRATION.md)).
- A fix for `main`: since #502 the Habes craft rows were never leased, so the
  four Habes craft from #513 did not appear in the game.
  `HABES_SURFACE_ASSET_IDS` passed two arrays to `new Set`, which reads only the
  first. Reproduced by capture (`drew null`), fixed, then all seven Habes rows
  drew base and High. `craft-models` now checks that every placed row is
  declared.

No save format, budget limit or frame-loop code changes.

## How to integrate

1. Run the browser checks. PR CI runs none; `node tools/ci-plan.cjs
   origin/main HEAD` calls this change broad, so start `Software browser` by
   hand on the branch. They have not been run on this combined tree.
2. If `main` has moved, merge it in (no rebase) and keep both sides of
   `CHANGELOG.md` and `QA_REPORT.md`; regenerate other generated files with
   `node tools/update-asset-manifest.mjs` and
   `node tools/update-asset-utilization.mjs`.
3. Squash-merge, run `Veyra production smoke` by hand, confirm the deployment.
4. Close #521 and #524.

## Still to be done

- No physical device. Medium tiers were checked on a contact sheet only.
- The pieces are scenery: no prompts, jobs, driving or flying.
- No independent art review. Several CC0 props are recognisably present-day
  objects (folding chairs, hand truck).
- `tools/intake/fetch.mjs` names the project in its User-Agent; use a generic
  client name. The character pipeline session said it expects to change it.

## Making the next batch

- Take free CC0 models first (owner, 2026-12-30):
  [intake recipe](../../tools/intake/README.md). Model from scratch in
  `tools/blender/` only when nothing fits.
- Original craft: model in `tools/blender/worlds.py` or `kharuun.py`, list in
  `tools/blender/sources.mjs` and `js/asset-quality.js`, then
  `node tools/build-craft-assets.mjs IDS`,
  `node tools/update-asset-manifest.mjs` and
  `node tools/forge/capture-bench.cjs IDS`.
- Place either kind: `node tools/forge/find-spots.cjs wishes.json`, where each
  wish is `{ "id", "spawn": [place, zone], "at": [x, z], "turn" }`; add the row
  to `js/craft-places.js`; `node tools/forge/capture-native.cjs IDS` (add a
  scene there for a new place); `node tools/update-asset-utilization.mjs`;
  `node tests/craft-models.mjs && node tests/asset-places.mjs`.
- The character pipeline session is converting a separate set of Poly Haven
  building fittings (air conditioners, fire escapes, ducts, pipes, gutters,
  shutters, utility boxes, wall lamps) for Veyra city, with its own source
  list. Do not convert those, and leave city buildings to it.

## Mistakes not to repeat

- A planet package draws only the IDs it declares. After merging package or
  catalogue work, capture one row per world.
- Placed assets stream from the player's camera: stand beside one before
  judging that it failed to load.
- The finder cannot see a neighbour that has not streamed in; keep the overlap
  check in `craft-models`.
- Check a source's triangle count before adding it (under about 2,300 gives
  identical tiers); give a seam-heavy High file a lower cap.
