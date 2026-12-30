# Handoff: asset catalogues, Forge second pass and CC0 prop intake (PR #499)

Branch `claude/festive-dirac-rqpms3`, PR #499. **Not merged, not deployed.** Dot
integrates. Updated 2026-12-30.

## What is on the branch

| Part | State |
|---|---|
| Partitioned asset catalogues (the 256-row limit) | Done. Contract in [ASSET_INTEGRATION](../ASSET_INTEGRATION.md#partitioned-catalogues-the-registration-contract) |
| Main through #505 and #506 | Merged in; #505's character catalogue changes kept |
| #504's 2,562-entry capacity regression | Added unchanged as `node-asset-catalogue-capacity`. #504 can be closed |
| Forge detail variants, second pass | Done. [Record](../asset-fidelity/forge/README.md) |
| 12 CC0 props (36 GLBs) in the Footings | Done. [Intake record](../../tools/intake/README.md) |
| 4 original Blender craft (12 GLBs): skiff, sand hauler, cabin, repair station | Placed in Ashwater and the Footings. `tools/blender/`, catalogue `settlement-craft` |
| Forge detail for tavern bar, retail counter, envoy residence (6 GLBs) | Live where those models already stand. `tools/forge/civic.mjs` |

Pictures: [craft at three tiers](../asset-fidelity/craft/tiers-bench.jpg),
[craft in game](../asset-fidelity/craft/native-ashwater-footings.jpg),
[fixtures at three tiers](../asset-fidelity/craft/forge-fixtures-bench.jpg).
The three fixtures have bench pictures only; no in-game matched view was taken.

## To finish integration, in order

1. `git fetch origin main && git merge origin/main`. If `assets/manifest*.json`
   or `catalogue-index.json` conflict, take either side and run
   `node tools/update-asset-manifest.mjs` and
   `node tools/update-asset-utilization.mjs`. Never edit them by hand.
2. `node tests/suite.cjs --tier=1 node-`, then the browser jobs listed in
   [QA](../../QA_REPORT.md) for any system the merge touched.
3. Wait for CI "Acceptance" on the final head. CI runs no browser tests on PRs.
4. Look at it on a real phone if you have one; if not, say so.
5. Mark #499 ready and merge. **A merge to `main` deploys production.** Then
   confirm the Vercel alias is READY at the merged SHA and record it in
   [QA](../../QA_REPORT.md), [HANDOFF](../../HANDOFF.md) and the changelog.

Where to look in the game: `VB.spawnAt('ashwater')`, the courier at (-70, 6),
the truck at (-24, 31), the cabin at (-30, -34). In the Footings
(`VB.spawnAt('footings')`), district-relative: the repair station (-130, 105),
the shack front (-118, 105), stalls (-20, 6), golf table (21, 42).

## Mistakes made here, and what catches them

- **Parts that existed only at High moved the model's box** (hauler aerial, cabin
  step). `tools/blender/tiers.mjs` refuses a tier more than 4% off.
- **Four craft in Ashwater broke the town's draw budget** (82 of 80).
  `tests/asset-places.mjs` catches it; the repair station moved to the Footings.
- **New placed models were invisible to that test**, which read only the base
  catalogue. It now loads every catalogue, as the game does.
- **A first Forge pass guessed two palette colours and opened a solid parapet.**
  Only the matched bench picture showed it. Read the base recipe's `P` table and
  compare original, Medium and High side by side before committing.
- **Medium tiers first broke the interior triangle budget** (3,344 of 2,600).
  The builder refuses it; raise the generator's `minCut` or drop fine parts at
  `d < 2`, never the budget.

## Judgement calls a reviewer should know about

- `tools/galactic-resource-check.mjs`: quality tiers of one model may now share a
  source payload. Two different assets still may not; a test covers both.
- `tests/asset-library.mjs`: "all models fit in 256 rows" became "each catalogue
  fits in 256 rows". The cap itself is unchanged.
- `approvedBy` in the ledger cites the owner's instruction of 2026-12-30 to add
  assets from free resources. If that reading is too wide, narrow it before merging.
- Art direction: these are real-world objects (red fuel cans, a military-style
  radio and crate). They read well as Footings salvage, but no independent visual
  review was run.

## Where to go next

- More original craft: add a function to `tools/blender/craft.py` and a row in
  `tools/blender/sources.mjs`, then `tools/build-craft-assets.mjs`. Ashwater has
  one spare draw of its 80, so place new ones elsewhere. In the Footings,
  `tools/footings-spot.mjs` finds a clear position.
- Existing models still without detail tiers: `listener-tower`,
  `dominion-admin-block`, `zenith-berth-suite`, `terrace-runabout`, the fleet parts.
- More props: the [intake record](../../tools/intake/README.md) has the steps.
- Catalogues: rows of a visited catalogue are never released; `js/metro.js`,
  `js/concord-rows.js` and `js/chandra.js` still read only the base list
  (244 of 256 rows used).
- Open neighbour: #502 also edits `tests/suite.cjs` and `tools/ci-plan.cjs`.
