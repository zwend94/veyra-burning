# Integrating the world craft (PR #513)

For the integration coordinator. #513 adds twelve original models for Elyndra,
Chandra and Habes with their placements. It changes no save format, budget limit
or shared runtime module.

## Merge

1. Confirm CI Acceptance and Integration validation are green on the PR head.
2. Squash-merge. A merge to `main` deploys production.
3. Run `Veyra production smoke` by hand (`workflow_dispatch` on `main`): it has
   not been triggered by a deployment event so far.
4. Record the deployment in [QA](../../QA_REPORT.md).

## If `main` has moved

- `CHANGELOG.md`, `HANDOFF.md`, `QA_REPORT.md`: keep both sides. #512 (the #499
  deployment record) edits the last two.
- `assets/manifest.json`, `assets/catalogue-index.json`: take `main`'s, then run
  `node tools/update-asset-manifest.mjs`.

## With #502 (planet packages)

Merge #513 first if #502 is not ready. If #502 lands first, merging `main` here
conflicts in `js/chandra.js`, `js/elyndra.js`, `js/habes-runtime.js` and
`tests/chandra.mjs`. **Keeping #502's side alone drops the craft without an
error**, because a surface catalogue only leases the IDs it declares.

Take #502's version of the three `js` files, then:

| File | Change |
|---|---|
| `js/chandra-runtime.js` | append `...CHANDRA_CRAFT` to the `placeAssets` rows |
| `js/elyndra-runtime.js` | append `...ELYNDRA_CRAFT` to the `placeAssets` rows |
| `js/elyndra-asset-catalog.js` | include `...ELYNDRA_CRAFT` in `ELYNDRA_SURFACE_ASSET_IDS` |
| `js/habes-asset-catalog.js` | include `...HABES_CRAFT` in `HABES_SURFACE_ASSET_IDS` |
| `js/habes-runtime.js` | after `dressing`: `const craft=scope.own(placeAssets({parent:root,zone:HZONE,rows:HABES_CRAFT,ground:height,acquire}));` and call `craft.update(dt,G.player.pos)` beside `dressing.update` |

Import the row lists from `./craft-places.js` (and `placeAssets` from
`./asset-places.js` in Habes). In `tests/chandra.mjs`, take #502's import line
and keep the `CHANDRA_CRAFT` import above it.

Tried against #502 at `988460fe`: `chandra`, `elyndra`, the three `habes` tests,
`craft-models`, `planet-package` and `asset-places` passed, and the models drew
in all three worlds. Its browser suites were not run on that combination. Its
later commits up to `ad73b078` touch none of the conflicted code.

## Ready to integrate

All twelve models, their three detail tiers, placements and collision.

## Still to be worked on

None of this blocks the merge.

- Nothing has been tried on a physical device.
- Medium tiers were checked on a contact sheet, not captured in the game.
- The craft are scenery: none has a prompt, a job or a flyable or drivable
  form.
- A further Kharuun batch is being modelled for its own pull request.
