# Plan and status

Last updated 2026-12-23. Current work: branch `claude/city-and-combat`. `main` is what is live at https://veyra-burning.vercel.app, and every push to it redeploys.

Order asked for: **the city looks better first, then the combat round.**

## Done on the branch

City
- Facade detail on towers: ledges, parapets, corner piers, balconies, pipes, blade signs, AC units, masts (`city.js`, its own random stream, no collision).
- Three kinds of holographic advert.
- Leafy trees in place of the faceted gems (`districts.js`).
- Street lantern strings, steam grates, litter (`districts.js`, its own random stream, nothing solid).

Effects
- Tumbling wreckage, dark smoke, secondary blasts, better impact sparks, steam from the grates (`fx.js`).

Enemies
- Shield trooper (`bulwark`): front shield, so flank it, use a charge, or break it.
- Marksman: a red sight line, then one heavy shot.
- Gun drone (`wisp`): hovers and flies.
- Used in mission 7, one thug side job, and foot reinforcements at higher heat.

## Checked

- Syntax check of all `js/` files.
- `tests/enemies.cjs` (new): passes.
- `tests/quality.cjs`: passes at quality 0, 1 and 2.
- Screenshots of towers, holograms, street, explosion and enemies: no page errors.

## Not checked yet

- **Missions 1-8 and the full suite have not been run on this branch.** Run `node tests/suite.cjs` before merging. Mission 7 is the one most affected (new enemy mix) and was already the hardest.
- `tests/gfx.cjs` not re-run since the trees, street life and effects.
- New trees and lantern strings were not looked at close up.
- The big explosion fills much of the view from close range; may need toning down.
- Sound, frame rate on a real graphics card, a physical gamepad or phone, side jobs.

## Left to do

1. Run the suite, fix what fails, view trees and lanterns close up.
2. Extra weapons on keys 1-3, with HUD, controls list and README entries. Gamepad buttons 0-15 are all taken, so the gamepad needs a shared or held button.
3. Test for the new weapons.
4. Update `CLAUDE.md` (detail random streams, new enemy types, weapons).
5. Merge to `main`, check the live files, update the private Claude artifact (changed files only).

## Later ideas

- Cover to hide behind, ships that break apart when destroyed.
- Cloud layers on the climb to orbit, less blocky people.
