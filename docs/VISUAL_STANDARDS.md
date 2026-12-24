# Visual standards

What the game must look like, and how a visual change is judged. Gathered from `CONTRACT.md`, `CLAUDE.md`, `ROADMAP.md` (Phase 6) and section 6 of the archived modernization plan. It records standards already in force and lists what is still undefined; it sets no new look. Rendering work itself is planned in `ROADMAP.md`, Phase 6.

## In force

**Universe and palette** (`CONTRACT.md`): the Dominion is charcoal with violet light; the Kindling are worn cream and rust with amber light. Stillblades are amber or pale teal on the Kindling side and violet for Silencers, drawn as a bright arc or ribbon, never a glowing rod. No franchise silhouettes, props or costume copies.

**Code first, assets allowed.** Everything so far is generated in code. Licensed model, texture and image files may be used (`assets/CREDITS.md`) and must match the palette and scale here. Three.js r170 and the Saira fonts are vendored. No emoji.

**Scale and orientation:** metres, Y up. Ships face -Z; people face +Z, 1.8 m tall. Ships under 6k triangles for fighters.

**Glow** is for windows, strips, engines and screens, used sparingly (Kit option `glow` 1 to 4). One Kit yields one lit and one glow mesh; merge aggressively.

**Rendering pipeline:** scene, `post.js` (contact shading, wet reflections, haze, sun shafts, grade), bloom, output. Clock: `env.t` 0 noon, .25 dusk, .5 midnight, .75 dawn. Weather by `weather.js`; `env.force` fixes it for tests. Per-instance values used in shader hashes are `flat varying`.

**Detail must not move the city:** facade detail and street life use their own random streams.

## How a visual change is judged

1. It is checked at all three graphics settings: `node tests/quality.cjs`. A change that looks right at quality 2 can be broken at 1.
2. It stays inside the phone and desktop budgets in `tests/budget.cjs` (draw calls, triangles, geometries, textures, heap; values in `QA_REPORT.md`).
3. Fixed scenes are captured and measured with `node tests/gfx.cjs <scene>`: screenshots plus brightness, contrast and draw calls, compared with `tests/baseline.json` (triangle growth over 25% fails).
4. Before and after screenshots at desktop and phone size, and frames during movement, are looked at, not just taken. A visual improvement is not claimed without them.
5. Proposed by the archived plan, not yet practised: an independent review of the five largest deficiencies after each pass, up to eight cycles. The reviewer is the `visual-critic` agent, under the limits in `CLAUDE.md`, "Delegation".

## Not yet defined

The archived plan called for an art bible before further visual production. These parts do not exist beyond the palette above and what the code does; define them with the user before large visual work, rather than inferring them:

- lighting direction and colour palettes beyond the two factions;
- material standards, architectural styles per district and the identity of each district;
- character silhouettes and animation standards;
- environmental storytelling, atmospheric and visual effects standards;
- interface typography and layout rules (the font is Saira).

Approved visual references to compare against: none recorded.
