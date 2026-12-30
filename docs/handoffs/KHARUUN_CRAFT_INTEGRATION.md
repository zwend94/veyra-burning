# Integrating the Kharuun craft

For the integration coordinator. Eight original models with their placements in
Kharuun's outer districts. No save format, budget limit or shared runtime module
changes.

## Merge order

#513, which this is built on, is merged, and `main` is merged back into this
branch.

1. Confirm CI is green and there is no conflict; if `main` has moved, merge it
   in and regenerate any conflicting generated file with
   `node tools/update-asset-manifest.mjs` and
   `node tools/update-asset-utilization.mjs`.
2. Squash-merge, then run `Veyra production smoke` by hand.

This branch also regenerates `js/asset-utilization.json`, which #513 had left
without its craft rows.

## With #502

Tried against #502 at `ad73b078`: the only conflicts were the ones #513's note
already covers. #502 derives Kharuun's asset IDs from `KHARUUN_PLACES`, so these
rows need no extra declaration. With the conflicted files taken from #502,
`craft-models`, `asset-places`, `planet-package` and in-game captures of the
lighter, tent and skiff passed.

## Ready to integrate

All eight models, their three detail tiers, placements and collision. The rows
join `KHARUUN_PLACES` through `js/khdressing.js`.

## Still to be worked on

None of this blocks the merge.

- Nothing has been tried on a physical device.
- Medium tiers were checked on a contact sheet, not captured in the game.
- The pieces are scenery: none has a prompt, a job or a drivable or flyable form.
