# Handoff: asset catalogues, Forge second pass and CC0 prop intake (PR #499)

Branch `claude/festive-dirac-rqpms3`. **Not merged, not deployed.** Written
2026-12-30 when the session was running out of usage. The owner had handed this
session integration of the task; what remains is verification and the merge.

## What is on the branch

| Part | State |
|---|---|
| Partitioned asset catalogues (the 256-row limit) | Done. Contract in [ASSET_INTEGRATION](../ASSET_INTEGRATION.md#partitioned-catalogues-the-registration-contract) |
| Forge detail variants, second pass | Done. [Record](../asset-fidelity/forge/README.md) |
| 12 CC0 props (36 GLBs) placed in the Footings | Done and playable on this branch. [Intake record](../../tools/intake/README.md) |
| Ledger approval for the new Poly Haven items | Recorded in `docs/data/external-resources.json` |

## Evidence

- `node tests/suite.cjs --tier=1 node-`: 153 of 153 jobs passed with the ledger change.
- Browser (software WebGL, `--tier=2`): `footings`, `budget-phone`,
  `budget-desktop`, `mini-golf-desktop`, `asset-showroom` passed.
- `interiors` was FLAKY (failed, passed on retry) on the Ward garrison check
  "the player lived through the garrison without a health refill". Unmodified
  `main` gave one clean pass and then the same flake, so it predates this branch.
  Do not report it as a clean pass.
- Props: loaded in the running game at High and Low with no page or GL error;
  none overlaps a solid or cuts a walking link (`tests/intake-props.mjs`).
- Forge and intake builders both reproduce the committed bytes (`--check`).
- Nothing was tried on a phone or other physical device.

## To finish integration, in order

1. `git fetch origin main && git merge origin/main`. If `assets/manifest*.json`
   or `catalogue-index.json` conflict, take either side and run
   `node tools/update-asset-manifest.mjs` and
   `node tools/update-asset-utilization.mjs`. Never edit them by hand.
2. `node tests/suite.cjs --tier=1 node-`.
3. Browser jobs still owed. The catalogue change touches all asset loading, so
   the [release policy](../BROWSER_VERIFICATION.md#authoritative-risk-based-testing-and-release-policy)
   asks for both device profiles:
   `node tests/suite.cjs --tier=2 live-functional-desktop live-functional-phone metro asset-cache-desktop asset-cache-phone mini-golf-phone prologue-desktop prologue-phone`
4. Wait for CI "Acceptance" on the final head. CI runs no browser tests on PRs.
5. Look at the props on a real phone if you have one; if not, say so.
6. Mark #499 ready and merge. **A merge to `main` deploys production.** Then
   confirm the Vercel alias is READY at the merged SHA and record it in
   [QA](../../QA_REPORT.md), [HANDOFF](../../HANDOFF.md) and the changelog.

After the merge, check in the game: in the Footings (`VB.spawnAt('footings')`),
the Ratchet shack front at district-relative (-118, 105), the stalls near
(-20, 6) and the golf table near (21, 42).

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

- More props: the [intake record](../../tools/intake/README.md) has the steps.
  Candidates looked at and not taken: `steel_frame_shelves_01`, `barrel_03`,
  `wooden_crate_01`, `plastic_crate_02`, `bar_chair_round_01`, `Sofa_01`,
  `metal_office_desk`, `industrial_wall_lamp`, `tool_cart`,
  `korean_fire_extinguisher_01`.
- Other places that could use them: the Sevenbridge and Kharuun service points,
  orbital service rooms. None has been surveyed.
- Catalogues: rows of a visited catalogue are never released; `js/metro.js`,
  `js/concord-rows.js` and `js/chandra.js` still read only the base list.
- Open neighbour: #502 also edits `tests/suite.cjs` and `tools/ci-plan.cjs`.
