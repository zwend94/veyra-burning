# Visual standards

What the game must look like, and how a visual change is judged. Gathered from `CONTRACT.md`, `CLAUDE.md`, `ROADMAP.md` (Phase 6) and section 6 of the archived modernization plan. It records the standards already in force; the look itself is in `ART_BIBLE.md`. Rendering work itself is planned in `ROADMAP.md`, Phase 6; urban reconstruction Phase I is master step 4. Capture matching street-level and aerial before/after scenes, confirm roadway support/collision and pedestrian access, and use the existing unchanged budgets.

## In force

**Universe and palette** (`CONTRACT.md`): the Dominion is charcoal with violet light; the Kindling are worn cream and rust with amber light. Stillblades are amber or pale teal on the Kindling side and violet for Silencers, drawn as a bright arc or ribbon, never a glowing rod. No franchise silhouettes, props or costume copies.

**Galactic Noir interface:** the updated role palette and contrast rules are in [ART_BIBLE.md §13](ART_BIBLE.md#13-interface-and-hud--galactic-noir). It applies to player-facing display surfaces and indicators; the world and faction liveries above remain separate. New neutral technology displays should use the same semantic vocabulary where appropriate. Do not trade readability, compact mobile layout or motion accessibility for glow.

**Code first, assets allowed.** Everything so far is generated in code. Licensed model, texture and image files may be used (`assets/CREDITS.md`) and must match the palette and scale here. Source and selection of free external resources follow the [free-resource-first policy](../AGENTS.md#free-resource-first-development-policy); the Low minimum and validation rules below apply to them unchanged. Three.js r170 and the Saira fonts are vendored. No emoji.

**Scale and orientation:** metres, Y up. Ships face -Z; people face +Z, 1.8 m tall. Ships under 6k triangles for fighters.

**Glow** is for windows, strips, engines and screens, used sparingly (Kit option `glow` 1 to 4). One Kit yields one lit and one glow mesh; merge aggressively.

**Rendering pipeline:** scene, `post.js` (contact shading, wet reflections, haze, sun shafts, grade), bloom, output. Clock: `env.t` 0 noon, .25 dusk, .5 midnight, .75 dawn. Weather by `weather.js`; `env.force` fixes it for tests. Per-instance values used in shader hashes are `flat varying`.

**Detail must not move the city:** facade detail and street life use their own random streams.

## Low minimum fidelity (permanent)

**Status:** permanent owner-approved minimum, adopted 30 December 2026 by owner request in the pull request that introduces it. Low is graphics quality 0 (`GRAPHICS_LABELS` in `js/graphics-quality.js`) and the phone default. A mandatory item below changes only by a new recorded owner decision in this section.

**Purpose.** Low is a complete game at reduced cost, not a placeholder tier. A player who never raises the setting must see finished characters, equipment, vehicles, ships, buildings, interiors, terrain, vegetation and effects.

### Reference direction

*Star Wars: The Old Republic* (2011) sets the directional level of finish: characters and equipment with modelled, readable forms; vehicles and ships with hard-surface panelling and detail visible at play distance; buildings with architectural massing, openings and signage; terrain and vegetation that read as places rather than colour fields.

This is a direction, not a licence or a copy target. Do not reproduce any of its assets, characters, creatures, ships, vehicles, buildings, costumes, silhouettes, logos or interfaces, or any recognisable element of them. Veyra's designs stay original: [ART_BIBLE.md §1 and §15](ART_BIBLE.md) and `CONTRACT.md` apply in full. Captures of other games are not stored in the repository. Reviewers judge finish level against that generation of game, never by resemblance to it.

### Mandatory Low acceptance

A visual change, asset or procedural model is acceptable at Low only when a matched Low capture (see [validation](#validation-for-asset-and-visual-changes)) shows all nine items:

| # | Requirement | Pass test |
|---|---|---|
| 1 | Recognisable silhouette | With no label or HUD, a reviewer names what each subject is and its role at its normal play distance. |
| 2 | Essential geometry | Primary masses, openings and the parts that define function are present: limbs, wheels, engines, weapons, antennae, doors, windows, landing points and sockets. |
| 3 | No stand-ins | No untextured primitive or faceted substitute for a finished object (ART_BIBLE §15). |
| 4 | Coherent materials | Every surface uses a deliberate material family. No flat single-colour area over about 100 square metres at play distance, no uniform plastic shine, and nothing walkable at pure black. |
| 5 | Planetary identity | Palette, sky or horizon, ground and vegetation colour and light direction match ART_BIBLE §§2, 5 and 7 and the palette in "In force". A viewer can tell which place it is. |
| 6 | Finished, not unfinished | No missing or fallback material, visible seam, z-fighting, half-built structure, empty deck, or rig left in a bind pose where a pose is expected. |
| 7 | Readable form | Shapes read under the key and fill light. Crushed shadow and bloom do not erase forms (ART_BIBLE §15). |
| 8 | Animation | Characters and vehicles show their named clips correctly in matched captures; no frozen or wrongly bound rig. |
| 9 | Information-carrying effects | Engine glow, muzzle and impact flashes, damage sparks and smoke, and navigation lights remain visible at Low. Count and size may drop (ART_BIBLE §14: half particles, no distortion) but none is removed where the player relies on it. |

Parity still applies: Low keeps the same composition, palette and gameplay information as every higher tier (ART_BIBLE §14).

### Higher tiers

Medium, High and Ultra may add detail, close-range authored variants, rendering distance, shadow resolution, particle density and post-processing. They must not change silhouette, envelope, placement, collision, animation clip names or palette. Low never depends on a higher tier to be finished: the base model that Low loads is complete on its own (`ASSET_INTEGRATION.md`, "Authored graphics quality").

### Aspirational targets and mandatory thresholds

| Item | Status | Notes |
|---|---|---|
| Nine Low items above | **Mandatory** | Every visual change and every asset, existing or new. |
| Draw calls, triangles, geometries, textures and JS heap ceilings in `tests/budget.cjs` | **Mandatory** | Phone runs at Low (quality 0) with 260 MiB heap; desktop runs at quality 2 with 245 MiB. Current ceilings and worst measured values are in `QA_REPORT.md`. Not relaxed, and no baseline is adjusted from a failure. |
| Fixed-scene regression in `tests/gfx.cjs` against `tests/baseline.json` | **Mandatory** | Triangle growth over 25% fails. |
| Registry, placement and resident-model limits in `ASSET_INTEGRATION.md` | **Mandatory** | Limits are not raised without measurement. |
| 200 MiB unforced gameplay JS heap on Low | **Aspirational** owner optimization target | Recorded in MiB, as in `ROADMAP.md`. Not a release gate. Report the measured Low value, or "unavailable" when telemetry is missing, never zero or pass. A visual change must not push a measurement past a mandatory ceiling in order to meet this target. |
| Phone Low frame-time pilot (median ≤33.3 ms, P95 ≤50 ms, P99 ≤100 ms) and desktop 60 fps pilot | **Aspirational** proposal | For real-device calibration (`ROADMAP.md`). Not a gate, and not claimed from software-rendered runs. |

### Validation for asset and visual changes

These rules apply to every asset and visual system: existing, imported (listed in `assets/CREDITS.md`), procedural (`tools/forge`, native builders) and newly authored. Existing assets are not grandfathered. A change that touches one brings the touched asset up to this standard in the same PR, or the shortfall is recorded as a known gap in `QA_REPORT.md` with its owner.

1. **Matched reference capture.** Before and after captures at Low, with the same scene, fixed camera and route, at phone (844×390) and desktop (960×540) size where the asset is seen. Use the existing harness that covers the asset: `node tests/asset-quality-visual.cjs phone|desktop`, `node tests/asset-production-visual.cjs`, `node tests/asset-variant-visual.cjs` or `node tests/gfx.cjs <scene>`. Where no harness covers the asset, the PR records that gap. It does not add or change a threshold.
2. **Existing graphical validation.** `node tests/quality.cjs`, `node tests/budget.cjs phone` and `node tests/budget.cjs desktop`, `node tests/gfx.cjs` for any affected scene, and the asset's own tests (`node tests/asset-library.mjs`, `node tests/asset-places.mjs`) where it is registered. Routine browser regression runs in GitHub Actions, as `CLAUDE.md` requires.
3. **Independent visual review.** A reviewer other than the author, normally the `visual-critic` agent, examines the matched captures against items 1 to 9 and records pass or fail for each item with the screenshot paths. A bare pass from the author is not evidence.
4. **Recorded evidence.** `QA_REPORT.md` records the captures, measurements and review result. A skipped, unavailable or pending check is recorded as that, never as passed. Screenshots are looked at before any visual improvement is claimed.
5. **Exceptions.** An asset that cannot meet items 1 to 9 is fixed before merge, or recorded as a documented exception in `ASSET_UTILIZATION.md` with owner approval. An exception never lowers a threshold.

## Shared rendering contract for new art

What a world, building, ship or prop may rely on, and what it must supply. The renderer side is in the [engine guide](ENGINE_GUIDE.md), "Rendering".

| Area | Rule |
|---|---|
| Sky | A world with its own sky calls `createPlanetSky` with day, dusk and night colours, cloud, optional ring, optional `bounce` (warm light from sunlit ground; it fades at night) and optional `nightGain`, and calls `sky.set()` from its `relight()`. No vertex-coloured sky sphere, no sky texture. Fog is `sky.colors.hor`, so the far terrain meets the sky without an edge. |
| Hour | `relight()` always sets `env.sunDir`, `env.night` and `env.fogCol`, even for a world with one fixed hour. Otherwise haze and reflections keep the last world's. A world with a clock has a night that looks like night. |
| Ambient and reflections | Use `MeshStandardMaterial` and get them from the sky. Never set `material.envMap` or bake a light colour into a material to fake them. A world without `createPlanetSky` calls `setSkyLight()`. |
| Roughness and metalness | Physical values: masonry, soil and cloth .8 to 1 and metalness 0; painted plate .5 to .8; bare metal metalness .6 or more; water and glass .05 to .15. |
| Custom shaders that write `gl_FragColor` | End with `#include <tonemapping_fragment>` and `#include <colorspace_fragment>`. They do nothing inside the pass and keep the colour right when it is off. |
| Joints, tiles and panels in a shader | Take `fwidth` from the coordinate **before** staggering rows, then stagger. The other order breaks joints into dashes. `node tests/sky-light.mjs` scans every module for it. |
| Changed shader text | Give the material a new `customProgramCacheKey`. |
| Shadows | Solid architecture near the player casts and receives. Foliage cards, distant silhouettes, glazing and interiors' small dressing do not cast. |
| Distance switches | Hide farther out than you show (6% in `farTick`), so standing on the line cannot blink. Swap a detail for a silhouette, never for nothing. |
| Overlapping surfaces | Keep at least 6 cm between large flat layers, or cut the lower one away. Do not rely on `polygonOffset` alone. |
| Textures | Mipmaps on, anisotropy 4, colour maps sRGB, data maps linear, power-of-two and no larger than the surface needs at 1:1. |
| Roofed rooms | A new walk-in room on a world with its own sky adds itself to that world's `ROOFED` list, so it is lit as a room and not by the sky. |
| Streamed art | A hull or other art released to save memory and rebuilt later must be back before the first visible frame. |
| Release | Whatever a world creates it disposes, materials included. `node tests/render-lifecycle.cjs` compares GPU objects lap by lap. |
| Low | Same colours and brightness as High. `node tests/render-fidelity.cjs` fails a view whose mean brightness differs by more than .03. |

Capture any view set before and after with `node tests/render-fidelity.cjs [name] tiers=0,2,3 out=dir`, or add `phone`. Free tools already proven here (Blender, the Kenney and Quaternius intake, `tools/forge`) come before anything new; see the [free-resource-first policy](../AGENTS.md#free-resource-first-development-policy).

## How a visual change is judged

1. It is checked at Low, Medium, High and Ultra using `node tests/quality.cjs`. Low, Medium and High retain their stored values. Ultra uses the High authored model family over a longer near-field range, higher orbital map and globe detail, greater skyline detail, a larger shadow map and more post-processing samples. WebGL remains the renderer. Kharuun retains the original 100 m minimum tile near the player at every tier; only distant subdivision, scrub coverage and dust density scale. Native ray checks cover 625 matched samples at each of two terrace and one road viewpoints, with no quality-dependent floor deviation. The authoritative collision/floor function is unchanged, including its pre-existing rendered approximation. Ultra uses the existing verified authored High models without relaxing Cinder or Listening Court resource caps.
2. It stays inside the phone and desktop budgets in `tests/budget.cjs` (draw calls, triangles, geometries, textures, heap; values in `QA_REPORT.md`).
3. Fixed scenes are captured and measured with `node tests/gfx.cjs <scene>`: screenshots plus brightness, contrast and draw calls, compared with `tests/baseline.json` (triangle growth over 25% fails).
4. Before and after screenshots at desktop and phone size, and frames during movement, are looked at, not just taken. A visual improvement is not claimed without them.
5. Proposed by the archived plan, not yet practised: an independent review of the five largest deficiencies after each pass, up to eight cycles. The reviewer is the `visual-critic` agent, under the limits in `CLAUDE.md`, "Delegation".
6. At Low it meets every mandatory item in [Low minimum fidelity](#low-minimum-fidelity-permanent), and any asset it touches follows that section's validation rules.

## The look

Palettes, lighting, materials, place identities, characters, effects, interface and graphics tiers are defined in `ART_BIBLE.md`. Its direction was **approved on 24 December 2026**; where it is silent, only the "In force" section above binds. The prototype plan and its acceptance criteria are in `ROADMAP.md`, Phase 6.

Approved visual references to compare against: none recorded. The approved before and after pairs of each prototype will be the first.
