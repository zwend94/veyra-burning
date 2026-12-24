# Plan and status

Last updated 2026-12-23. `main` is what is live at https://veyra-burning.vercel.app, and every push to it redeploys.

The long-term direction (open-world RPG, blade and powers, phases 0-9) is in `ROADMAP.md`.

## Roadmap progress (branch `feature/rpg-roadmap`, 2026-12-24)

Done and committed:

- `ROADMAP.md` added.
- Three.js r170 and the Saira fonts are served from the repository (`js/vendor/`, `css/fonts/`). The game boots to its title screen with no network.
- `CONTRACT.md` allows the original stillblade and names the Hush, Listeners, Silencers, Calm and Fury.
- Tests run here: `npm i --no-save playwright` with `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1`; `tests/lib.cjs` falls back to an installed Chrome; `tests/suite.cjs` skips `js/vendor` in the syntax job and finds the local Playwright from its snapshot.

In progress, not committed:

- Full suite run on this machine (2 cores, software rendering, so far slower than 5 minutes). Mission 5 passed; the rest had not reported when this was written. No new baseline accepted.
- Save format 2 (slots, migration, mid-chapter checkpoints, export/import) in `js/main.js`, `js/missions.js`, `js/ui.js`: an agent is writing it. Untested.
- Stillblade mesh, melee poses and blade sounds in `js/people.js`, `js/audio.js`: an agent is writing them. Untested.

Known problems:

- `tests/weapons.cjs` gave different failures on two runs with the installed Chrome 159 (first no weapon switch and no shots, then correct switching but zero bolts counted for sidearm and longbolt). Switching works when tested alone. Not yet known whether the test or the game is at fault.
- The Vercel deploy with vendored files has not been tried.

Next:

1. Read the suite result; settle `weapons.cjs`; accept a baseline only if the failures are understood.
2. Test and commit the two agents' work.
3. Phone and desktop budgets in the suite.
4. Phase 1: blade combat (`js/melee.js`), focus and powers (`js/powers.js`), controls, enemies, the awakening quest, `tests/blade.cjs` and `tests/powers.cjs`.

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
