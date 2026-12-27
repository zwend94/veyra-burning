# Handoff: visual fidelity

Written 24 December 2026. Branch `feature/visual-fidelity`, draft pull request #17 into `main`. Not merged, not deployed.

- **Latest commit on `main`:** `b89b655` ("The Slack Hawser gets its street door", #19). It is merged into this branch, so the branch is up to date with it.
- **Work started from:** `fdc7fdb`.
- **Code state the results describe:** `338b769`. `main` at `b89b655` was merged afterwards; its Slack Hawser door fix replaced this branch's own. Only the syntax check and `interiors.mjs` were run after that merge.

## What changed

| Area | Files | Change |
|---|---|---|
| City | `city.js` | Piers, slab lines, recessed glass, a tint per tower, roof stains, more windows lit at night, more fill light at quality 0 |
| Surfaces | `core.js` (shared) | Grime, scuffs and paving in the hull material |
| Reflections | `post.js` | Blurred and weaker wet reflections, softer bright sources |
| Characters | `people.js`, `crowd.js` (one line) | Joints, face and hem detail, coloured accents, rim light |
| Blade and Hush | `people.js`, `melee.js`, `fx.js` | Broad blade ribbon, halo and swing trail in place of dots; softer push ring |
| Ships, pads | `ships.js`, `districts.js` | Less blown-out glow |
| Interiors | `interiors.js` | Richer rooms; boxes, nodes and spots unchanged |
| GPU memory | `gpu.js` (new), `weather.js` | Frees buffers and textures of meshes that are hidden, or off screen and over 1 km away |
| Tests | `visual.cjs` (new), `blade.cjs` | Screenshot set; `blade.cjs` no longer sticks in a chat |

No asset files or dependencies were added, so there are no credits to record. Save formats and `main.js` are untouched by this work.

## Test results

Headless software rendering only. None of this is evidence of frame rate on a real device.

| Check | Result | Run on |
|---|---|---|
| Syntax, all modules | pass | `338b769` |
| `quality.cjs` | pass, all three settings | `338b769` |
| `budget.cjs phone` | one failure: Stillwater, 291 draw calls against 210 | same code, scratch copy |
| `budget.cjs desktop` | **not finished** when this was written | |
| `interiors.cjs` | **fails** two checks: the back shed counter (`scrap: false`) and clearing the garrison | `338b769` |
| `interiors.mjs` | pass | `aef1588` |
| `blade.cjs` | pass | `81a055c`, before the merge |
| `npc.cjs` | pass | `338b769` |
| `gfx.cjs` | pass, draw calls and triangles about the same | `ad1671c`, before the merge and `gpu.js` |

Budget, phone: at the start commit, geometries reached 901 (limit 550) and textures 94 (limit 85). Now the highest are 202 and 36. Stillwater's draw calls were already 291 at the start commit (302 on desktop, limit 225).

**Not run:** the full suite, the story and mission jobs, an independent QA pass, a second `visual-critic` review of the finished images, and a complete `visual.cjs` set (the last attempt timed out).

## Next steps, in order

1. Run `node tests/budget.cjs desktop`, `node tests/gfx.cjs` and `node tests/blade.cjs` on the branch head.
2. Fix the back shed step in `tests/interiors.cjs`. Likely cause: the dialog types its text on animation frames, which the harness stops, so "Sell scrap" is not shown until Next is pressed. Pressing it made this step pass in an earlier version. After that, the garrison fight has never been seen to pass: the player died or time ran out before all five rooms were cleared.
3. Reduce Stillwater's draw calls (`deeplevels.js`) by merging meshes. Do not raise the limit.
4. Play on a real phone and turn round quickly high above the city. `gpu.js` uploads distant meshes again when they come back into view, which could cause a hitch. To remove it, revert `338b769`.
5. Make the before and after screenshots for the pull request: `node tests/visual.cjs desktop`, then `phone`, one at a time. For "before", run the same file in a checkout of `fdc7fdb`.
6. Run `node tests/suite.cjs --tier=3`, then get the `visual-critic` and `qa-engineer` reviews.
7. Merge only on the owner's word: a push to `main` deploys the live site.

## For the integration lead

Proposed edits to the central documents, not made here:

- `HANDOFF.md`: add this branch's state and the Stillwater failure.
- `QA_REPORT.md`: add the results above once rerun on the merge candidate.
- `CLAUDE.md`: name `gpu.js` under Rendering and `visual.cjs` under Commands.
- `CHANGELOG.md`: add an entry at release.
