# Visual standards

What the game must look like, and how a visual change is judged. Gathered from `CONTRACT.md`, `CLAUDE.md`, `ROADMAP.md` (Phase 6) and section 6 of the archived modernization plan. It records the standards already in force; the look itself is in `ART_BIBLE.md`. Rendering work itself is planned in `ROADMAP.md`, Phase 6; urban reconstruction Phase I is master step 4. Capture matching street-level and aerial before/after scenes, confirm roadway support/collision and pedestrian access, and use the existing unchanged budgets.

## In force

**Universe and palette** (`CONTRACT.md`): the Dominion is charcoal with violet light; the Kindling are worn cream and rust with amber light. Stillblades are amber or pale teal on the Kindling side and violet for Silencers, drawn as a bright arc or ribbon, never a glowing rod. No franchise silhouettes, props or costume copies.

**Galactic Noir interface:** the updated role palette and contrast rules are in [ART_BIBLE.md §13](ART_BIBLE.md#13-interface-and-hud--galactic-noir). It applies to player-facing display surfaces and indicators; the world and faction liveries above remain separate. New neutral technology displays should use the same semantic vocabulary where appropriate. Do not trade readability, compact mobile layout or motion accessibility for glow.

**Code first, assets allowed.** Everything so far is generated in code. Licensed model, texture and image files may be used (`assets/CREDITS.md`) and must match the palette and scale here. Three.js r170 and the Saira fonts are vendored. No emoji.

**Scale and orientation:** metres, Y up. Ships face -Z; people face +Z, 1.8 m tall. Ships under 6k triangles for fighters.

**Glow** is for windows, strips, engines and screens, used sparingly (Kit option `glow` 1 to 4). One Kit yields one lit and one glow mesh; merge aggressively.

**Rendering pipeline:** scene, `post.js` (contact shading, wet reflections, haze, sun shafts, grade), bloom, output. Clock: `env.t` 0 noon, .25 dusk, .5 midnight, .75 dawn. Weather by `weather.js`; `env.force` fixes it for tests. Per-instance values used in shader hashes are `flat varying`.

**Detail must not move the city:** facade detail and street life use their own random streams.

## How a visual change is judged

1. It is checked at Low, Medium, High and Ultra using `node tests/quality.cjs`. Low, Medium and High retain their stored values. Ultra uses the High authored model family over a longer near-field range, higher orbital map and globe detail, greater skyline detail, a larger shadow map and more post-processing samples. WebGL remains the renderer. Kharuun retains the original 100 m minimum tile near the player at every tier; only distant subdivision, scrub coverage and dust density scale. Native ray checks cover 625 matched samples at each of two terrace and one road viewpoints, with no quality-dependent floor deviation. The authoritative collision/floor function is unchanged, including its pre-existing rendered approximation. Ultra uses the existing verified authored High models without relaxing Cinder or Listening Court resource caps.
2. It stays inside the phone and desktop budgets in `tests/budget.cjs` (draw calls, triangles, geometries, textures, heap; values in `QA_REPORT.md`).
3. Fixed scenes are captured and measured with `node tests/gfx.cjs <scene>`: screenshots plus brightness, contrast and draw calls, compared with `tests/baseline.json` (triangle growth over 25% fails).
4. Before and after screenshots at desktop and phone size, and frames during movement, are looked at, not just taken. A visual improvement is not claimed without them.
5. Proposed by the archived plan, not yet practised: an independent review of the five largest deficiencies after each pass, up to eight cycles. The reviewer is the `visual-critic` agent, under the limits in `CLAUDE.md`, "Delegation".

## The look

Palettes, lighting, materials, place identities, characters, effects, interface and graphics tiers are defined in `ART_BIBLE.md`. Its direction was **approved on 24 December 2026**; where it is silent, only the "In force" section above binds. The prototype plan and its acceptance criteria are in `ROADMAP.md`, Phase 6.

Approved visual references to compare against: none recorded. The approved before and after pairs of each prototype will be the first.
