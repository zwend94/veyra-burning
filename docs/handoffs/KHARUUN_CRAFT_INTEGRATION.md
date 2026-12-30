# Integrating the Kharuun craft

For the integration coordinator. Eight original models with their placements in
Kharuun's outer districts. No save format, budget limit or shared runtime module
changes.

## Merge order

This branch is stacked on #513 and uses its tools and `js/craft-places.js`.

1. Integrate #513 first ([its note](WORLD_CRAFT_INTEGRATION.md)).
2. Merge `origin/main` into this branch. After a squash merge of #513, resolve
   any conflict in a file #513 added by keeping this branch's version unless
   `main` changed it since.
3. Regenerate the manifests with `node tools/update-asset-manifest.mjs` if
   `assets/manifest*.json` or `assets/catalogue-index.json` conflict.
4. Confirm CI, squash-merge, then run `Veyra production smoke` by hand.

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
