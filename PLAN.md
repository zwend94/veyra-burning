# Plan and status

Last updated 2026-12-23. `main` is what is live at https://veyra-burning.vercel.app, and every push to it redeploys.

The long-term direction (open-world RPG, blade and powers, phases 0-9) is in `ROADMAP.md`.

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
