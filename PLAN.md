# Plan and status

Last updated 2026-12-23. `main` is what is live at https://veyra-burning.vercel.app, and every push to it redeploys.

**Read `HANDOFF.md` first: it has the latest state (2026-12-24).**

The long-term direction (open-world RPG, blade and powers, phases 0-9) is in `ROADMAP.md`.

## Roadmap progress (branch `feature/rpg-roadmap`, 2026-12-24)

Committed. "Smoke-tested" means a short scripted browser run with no page errors, not a playtest:

- `ROADMAP.md`; Three.js r170 and Saira fonts served from the repository; `CONTRACT.md` allows the original stillblade.
- Home-screen install and offline play (`manifest.webmanifest`, `sw.js`, `icon.svg`). Starts with the server off after one visit in desktop Chromium; not tried on a phone. iOS needs a PNG home-screen icon, which does not exist yet.
- Save format 2: three slots, migration of the old save, mid-chapter checkpoints, export/import. Smoke-tested (a save is written and carries the new data); slots, migration and import not exercised.
- Stillblade (key 4), light chain and heavy attack, block and deflect, focus, push (F), pull (R), leap. Locked behind `G.flags.blade` and `G.flags.hush`. Smoke-tested: draws, swings, push spends focus.
- HUD and touch controls for the blade and powers. Not looked at in a browser.
- The Hush quest line beside the main story: "What the Noise Hides" (find the blade in the Hollow) and "Three Quiet Rooms". Smoke-tested: jumps to a step and shows its marker. Not played.
- Experience, levels, four skill trees with real effects, character screen on I (Hero, Skills, Gear, Journal). Smoke-tested: opens, closes, level-up, saved.
- Two new places: the Anchorage (spaceport) and the Hollow (Listener hall). Screenshots viewed.
- Cloud decks between the towers and orbit. One street screenshot viewed; flying through them not watched in motion.

In progress on 2026-12-24: the eight remaining Hush powers; loot, alignment, standing, vendors and crafting; smoother character models; tests for the blade, quests, saves and character screen; hiding distant district detail.

Order set by the user: finish phases 1-2, then Veyra (phase 4), then orbit (phase 5). Anything finished goes to `main` once the full suite passes on this branch. Phase 10 waits.

Not done and important:

- The full suite ran to the end on 2026-12-24: 21 of 22 jobs passed, all eight chapters included. `gfx` failed: too many draw calls or triangles in skyline-dusk, skyline-noon, sunset and rain-flight.
- `tests/weapons.cjs` was unstable with Chrome 159 on an earlier machine; it passed in the run above.
- No tests exist yet for the blade, powers, quest line, save slots or character screen.
- The Vercel deploy with vendored files and the service worker has not been tried.
- Nothing has been heard: all new sounds and music are unlistened.

## Done

- City: tower facade detail, holographic adverts, leafy trees, street lanterns, steam, litter.
- Effects: wreckage, smoke, secondary blasts, impact sparks.
- Enemies: shield trooper (`bulwark`), marksman, gun drone (`wisp`).
- Weapons: sidearm, scattergun, longbolt on 1-3 or Q (gamepad LB, touch Swap button).

Triangle counts are held to within 25% of `tests/baseline.json` by the suite; keep new detail cheap.

## Not checked

- Sound, frame rate on a real graphics card, a physical gamepad or phone, side jobs.
- New trees and lantern strings have not been looked at close up.
- The big explosion fills much of the view from close range.

## Later ideas

- Cover to hide behind, ships that break apart when destroyed.
- Cloud layers on the climb to orbit, less blocky people.
