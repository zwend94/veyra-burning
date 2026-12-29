# REVIEW ONLY — PT049 / PT053 native Habes collision reproduction

Do not merge; this branch contains an isolated diagnostic script and its actual unedited output, not implementation. Baseline main d165b04196dc66253e703c23ddf770327ceaebee (Node v24.24.0).

Run `node tests/review-only-pt049-pt053-habes-collision.mjs` from this tree.

- PT049: actual Silverfall batched scene and authored AABBs; fixed ray at (335, 108.2173919678, -464), visible cliff 10.217m above the 98m upper collider. 111 sampled visible peak points yield no standard Kestrel-radius (3.85m) contact. With the same production `pushOut` solver, a 1.2m-per-step descent first contacts at centre y=101.85, 6.367m below the visible summit. This is native solver/mesh evidence, not an ordinary browser flight or hardware pass.
- PT053: native collision body approaches Aulren's 46×0.5×9 water-colored slab from (-385, 0, -276) and ends (-385, 0.5, -288) grounded on the pool surface. Quiet Isle's decorative pool similarly permits a walk across at y=.2 then level ground. Glassmere's forecourt pool has working perimeter collision, the comparator stops at z=27.546. No physical-device or browser gameplay is claimed.

Likely implementation ownership is Habes developer: `js/habes-kit.js` cliff collision should follow actual tapered layer envelope; `js/habes-scene.js` Aulren and Quiet Isle pool treatment should prevent standing atop decorative water without adding unsupported swimming mechanics or blocking surveyed paths. Preserve existing Silverfall sightlines, public observation/read locations and roads. Test actual Kestrel approach and player walkway edge on desktop/phone. The current worker does not edit Habes source pending the existing owner’s coordination.

Diagnostic uses actual registered scene model construction and existing native collision routines, with an isolated floor/provider; no scenery, collision logic, controls, tests or budgets in production modified.
