# Rendering bottleneck diagnosis (review-only, 2026-12-27)

Base exact combined candidate `f8c9d8118b5b73463849cf1879a1f0f04148d3f0`, tree `9ef2e948c1c78da8f08e21d2c95fb639bfb4c573`; main `586a4cfa3680c26de3afdaebe13371c846f849da`. Do not merge this stacked branch into main. Transfer only the tested city shader change separately after release reconciliation.

## Measured bottleneck

[Run 52169920479](https://github.com/zwend94/veyra-burning/actions/runs/52169920479) on `295ef5cc6b7c9a59f3f193dd169f90b1ce265d41` / `74306d8d8a1b020460cce5faaa74dad3f8dac0cc`: both isolated diagnostic jobs passed; ANGLE Vulkan SwiftShader Device Subzero, not hardware. Natural live evidence remains the unchanged failed [run 52169043154](https://github.com/zwend94/veyra-burning/actions/runs/52169043154). Fixed Halden camera, 60 manual simulation steps, then warmed render completion measured with a nonblocking WebGL fence. No forced GC, no modified mandatory test. Means below are warmed last three rows.

| Measurement | Phone | Desktop |
|---|---:|---:|
| Simulation-only median / max | 0.6 / 2.3 ms | 1.3 / 8.6 ms |
| Repeated default complete frame | 452 ms | 4,229 ms |
| Repeated default JS draw submission | 5.1 ms | 9.1 ms |
| Shadow-off default diagnostic | 398 ms | 4,114 ms |
| Quality 0 default-resolution restore | 454 ms | 2,742 ms |
| Quality 0 half-scale diagnostic | 207 ms | 1,042 ms |
| Half-scale shadow-off | 170 ms | 1,017 ms |
| Last warmed readback alone, default repeat | 26 ms | 44 ms |
| Default draw calls / triangles | 175 / 697,490 | 208 / 1,063,643 |

Desktop preset comparisons held scene/streamed geometry fixed (no simulation during variants); they isolate post/shadow/render resolution, not a natural low-quality scene. Shadow-off is a diagnostic only, not recommended visually. Program counts stable in warmed samples; initial shader variant creation caused occasional 100–476 ms CPU submission, but the steady GPU fence cost dwarfs that. No GLB requests in the fixed Halden scene, so not an asset-streaming stall. JS heap changes were bounded/no monotone growth in sampled variants, a natural ~29.9 MB reduction occurred desktop; no forced GC, no GC-pause trace, no claim that all GC/asset issues are absent elsewhere. Boot was 5.3 s phone, 11.0 s desktop. The uninstrumented natural profile also failed, excluding readback as the sole cause. This identifies software-GPU fragment/render execution/backpressure as dominant, with genuine expensive shader work and shadows as secondary optimization opportunities; it is not proof of physical-device FPS.

## Targeted implementation

`47105be8e0674cc69a0d32dde4204147de4b8e2b` / tree `c5aeb83b50832b1e33d3a4c293eaefabd21360b3`: skip city sky procedural nebula/cloud/moon/star calculations only when mathematically zero contribution. No geometry, lighting palette, quality thresholds, simulation, save, control or test threshold change. [Run 52170445463](https://github.com/zwend94/veyra-burning/actions/runs/52170445463) passed both exact comparison jobs, zero page errors. Fixed camera and time; old→new→old phone, new→old→new desktop. Warm last-three mean phone: original 1,387 ms, optimized 1,263 ms, original repeat 1,335 ms (5–9% improvement); desktop original 3,882 ms, optimized initial 3,704 ms and repeat 4,078 ms (no reliable speedup under variable software load). Identical draws/triangles. Five rendered quality-0 frame comparisons per viewport (ground, clear sky, rain night, atmosphere blend, orbital shader state including moon-facing view) matched every RGB channel, 20,520,000 total compared channels, zero changed pixels. These are fixed-scene shader comparisons, not five whole-world or natural-input acceptance tests.

## Stop / next verification

Owner instructed to move on and document. No more speculative changes, full suites, merge or deploy. Owner reported smooth manual play on private GPT development Site; its status endpoint at 20:55 UTC confirmed main `586a4cf`, four critical source files HTTP 200, ready/playable true. Positive owner-observed main evidence, not an exact combined candidate result. No cadence/FPS measurement or device model supplied. Remaining acceptance: run unchanged `VB_HARDWARE=1 node tests/live.cjs phone` and `VB_HARDWARE=1 node tests/live.cjs desktop` from reconciled exact candidate with Playwright Chromium on an actual GPU; also `VB_HARDWARE=1 node tests/budget.cjs phone` and desktop. Capture GPU identity, all original outcomes, complete natural travel/docking on real controls, and record actual physical iPhone/iPad results separately. No claim of final runtime or deployment acceptance. If unable, retain failed automated live result and report hardware dependency. Vercel quota remains independently blocked.
