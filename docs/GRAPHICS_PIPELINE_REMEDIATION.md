# Native surface finish remediation

**Scope:** #223 is a bounded source implementation, not acceptance of #207 or a redesign of the engine. Native matched rendered evidence is required before integration. It is independent of the geography-first planet, metro, Zenith, fleet and wildlife owners.

## Why the previous pass was not enough

The #207 handoff reported changed mean RGB sums only approximately 1.1–1.3 out of 765 in five fixed views; its own reviewer could not distinguish the change. Its general materials/facade shader hooks do not cover bespoke planetary shaders, while low-quality mode disables portions of the effect and procedural window patterns can obscure fine noise. Enabling increasingly expensive generic filtering would not establish worthwhile player-visible detail.

This checkpoint uses intentionally visible, metre-scale material architecture instead: staggered masonry/ceramic seams for suitable architectural assets, taller rigid Dominion panelling, restrained royal joints, industrial technical equipment, and hull plating. It preserves existing vertex palettes, silhouette, materials, lights, fog, terrain and authored planetary effects. It does not manufacture additional geometry, textures, lights, render passes or asset placements. This is a material improvement on applicable real assets, not a substitute for bespoke native worlds and architecture.

## Integration seam

`js/surface-finish.js` selects named profiles from explicit approved asset families and IDs at the existing asset-library GLB decode seam. The authored shader uses local position, analytic face selection and anti-aliased broad joints that fade below pixel resolution. The existing loader owns shared decoded material lifetimes; no new registry, scene or cache. Cast, animated characters, foliage and unrelated authored shaders are excluded. Glass, unlit signals, screens, highly glossy or translucent materials remain as authored. The cinematic renderer suspends the finish uniform only within its existing renderer call, restoring it through a finally block; the owner-approved historical Valech appearance remains intact.

The same shader detail applies on quality 0 (phone) and quality 2 (desktop), with derivative-based subpixel fading instead of a quality-tier-dependent disappearance. No extra shadow or light is enabled. A/B uses the single shared uniform to hold the exact same mounted model, camera, scene, settings, geometry, time and exposure between views.

## Verification

- Local deterministic asset-library checks passed against all 124 registered assets. Ten actual named architectural/hull models have exact same material/geometry counts and explicit profiles; protected exclusions and last-lease disposal are asserted.
- Prologue deterministic checks passed; static module checks passed (281).
- Review-only A/B audit uses one browser per device: Veyra street, Veyra orbital Cinder Dock, Zenith, Kharuun, Elyndra, Chandra and Habes. Screenshots must be inspected, not simply counted. Exact runtime source is pinned before any rendering. The fixture uses actual production streamed placements but fixed cameras, not a complete ordinary-input playthrough or hardware GPU measurement.
- Existing draw/triangle/geometry/texture and JS heap thresholds are unchanged. Software render timings are diagnostic, never physical-device FPS.

Pending: matched actual screenshots and measured budgets; no whole-world identity, lighting overhaul, frame-rate or visual acceptance claim yet. If the visual benefit is imperceptible or the measured budget regresses, retain as draft and adjust the smallest relevant profile. Continue native planetary geography and architecture work separately.

### First source-pinned visual audit

[52233053534](https://github.com/zwend94/veyra-burning/actions/runs/52233053534) on exact runtime `952cfdcea13ac78a7321f20474be9b5d15f3552a` (tree `6d00b07037b7f1e4fdc1790a8eaecbfd1f99d08b`): desktop 7/7 native-mounted views, phone 6/7. All 14 measured scenes met the original ceilings; each pair had identical draws, triangles, geometry and texture counts. Both browsers saw zero uncaught page errors. Max desktop across these seven views: 181 draws, 1,328k triangles, 138 geometries, 36 textures, 242.2MB heap. Max phone: 111 draws, 1,216k triangles, 106 geometries, 17 textures, 242.2MB heap. Existing metro renderer intentionally swaps all high-detail slots out at quality 0, so the Dominion portal's mobile native-mount assertion correctly failed. Do not misrepresent that as a mobile pass. No runtime loader change to circumvent its policy.

Actual images were independently inspected. Chandra residence and Kharuun sandstone architecture gained clearly visible material structure (not merely recolor); Elyndra's existing platform gained technical panel/deck definition; Habes terrace has perceptible ceiling and ceramic detailing. Desktop Dominion portal has visibly defined structural joints; phone counterpart lacks the approved native model. Initial Zenith storefront framing and orbit-wide dock framing show less perceptible changes on the target objects, so only these three views will be recaptured at ordinary closer distances / an existing Halden courtyard with quality-0 native assets. All other A/B evidence remains exact runtime equivalent.

### Revised native view evidence and current-main reconciliation

[52233548004](https://github.com/zwend94/veyra-burning/actions/runs/52233548004) exact runtime equivalent `4774058fb0a3e325fda0b6ffa03611fceffd3788`: revised three ordinary-distance views on both viewport classes 6/6 passed native mesh/frustum checks, unchanged strict resource ceilings and no uncaught page errors. Halden's actual native Listening Court arch is present on phone and desktop; carved joints clearly visible in the matched PNGs. Crooked Lantern hull plating is perceptible at 9.6m in Cinder Dock. Zenith bar has a real native profiled lease but its large procedural counter surround obscures much of the detail; do not claim station-wide improvement. Revised maximums: desktop 187 draws, 1,320k triangles, 168 geometries, 38 textures, 242.2MB; phone 118 draws, 1,217k triangles, 137 geometries, 23 textures, 242.2MB. These are bounded views, not the full release resource sweep.

Reconciled against main `7d709ea94ff86d53344ae6e5831a6992b85b2b99` (including #215 shared HUD, #201 native Elyndra, #219 Veyra orbit, #225 CI policy). Exact shader implementation and existing capture evidence preserved. The HUD-only overlap in main.js auto-merges independently of the prelude render branch. Native Elyndra and orbit changed, so only those two views plus a more legible Zenith gallery-entry gate are recaptured on the integrated candidate. Larger station architecture, lighting, terrain and procedural detail remain independent environment-owner tasks; this material-only PR is not full graphics parity.
