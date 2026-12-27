# Visual standards

What the game must look like, and how a visual change is judged. Gathered from `CONTRACT.md`, `CLAUDE.md`, `ROADMAP.md` (Phase 6) and section 6 of the archived modernization plan. It records the standards already in force; the look itself is in `ART_BIBLE.md`. Rendering work itself is planned in `ROADMAP.md`, Phase 6; urban reconstruction Phase I is master step 4. Capture matching street-level and aerial before/after scenes, confirm roadway support/collision and pedestrian access, and use the existing unchanged budgets.

## First Watch • street exterior reference

Use Halden Terrace at dusk as the minimum reference for an occupied city block. Compare [original](qa/first-watch/586a4cf.png) and [layered](qa/first-watch/259bafb.png) at full size. In the right foreground, follow the lit street windows up to the slotted workshop vents, inset loft windows and twin rain caps. Across the intersection, read the tower pilasters and the deep blue ledges. The second capture is the owner's preferred direction. Numbers and acceptance gaps live in [QA](../QA_REPORT.md).

- **At the door**, give every public entrance a legible business, a sheltered threshold, warm or district-specific task lighting and a visible way in. Keep the sign and interaction clear from both street directions. Let a repair bay, a cantina and a registry tell different stories through fittings, wear and nearby activity.
- **Across the street**, break blank side and rear walls into real bays. Align mullions with glazing, cast a shadow from a projecting hood and return the sill around corners. Break the band above the windows with recessed grilles, contrasting frames and restrained signal lights. Use a change of depth before adding more glow. Inspect from the back and obliquely for floating parts, repeating stripes and flicker.
- **From the air**, continue the structural rhythm up the setbacks. Break skylines with a small number of useful, asymmetrical forms such as ducts, tanks and capped flues. Show where they connect. Preserve landing paths, navigation lights and landmark silhouettes. Respect each native material family, climate and building purpose.
- **In use**, tie a visible detail to something a player can do. Halden's amber fountain slips lead to an address, a correction at Zenith and a settlement on Cinder. A passerby can point it out. A reward should change a later decision or encounter and remain safe on reload.
- **Implementation** lives in `js/districts.js` (`workshopSide`, `loft`, `tower`, `hall`, repair garage) and the existing urban material and detail batches. Keep decorative variation independent of the seeded layout. Fit each local frame to actual bay sizes. Use no per-window lights, new per-building textures or recurring update loop. Verify unchanged boxes, pads, navigation, cast and mission spots. Retain every ceiling in `tests/budget.cjs`.
- **Review** with `node tests/gfx.cjs halden-dusk` at 960×540, matching fixed camera and time, followed by noon, rain, night, street and approach captures. Check the entrance on foot by keyboard and touch. Compare detail, clipping, silhouette and wayfinding alongside calls, triangles, objects and heap on both presets. NPCs and weather can vary. One good still does not pass the performance gate.

## In force

**Universe and palette** (`CONTRACT.md`): the Dominion is charcoal with violet light; the Kindling are worn cream and rust with amber light. Stillblades are amber or pale teal on the Kindling side and violet for Silencers, drawn as a bright arc or ribbon, never a glowing rod. No franchise silhouettes, props or costume copies.

**Galactic Noir interface:** the updated role palette and contrast rules are in [ART_BIBLE.md §13](ART_BIBLE.md#13-interface-and-hud--galactic-noir). It applies to player-facing display surfaces and indicators; the world and faction liveries above remain separate. New neutral technology displays should use the same semantic vocabulary where appropriate. Do not trade readability, compact mobile layout or motion accessibility for glow.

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

## The look

Palettes, lighting, materials, place identities, characters, effects, interface and graphics tiers are defined in `ART_BIBLE.md`. Its direction was **approved on 24 December 2026**; where it is silent, only the "In force" section above binds. The prototype plan and its acceptance criteria are in `ROADMAP.md`, Phase 6.

Approved visual references to compare against: none recorded. The approved before and after pairs of each prototype will be the first.
