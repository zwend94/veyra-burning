# Cinematic prologue handoff

**Branch:** `feature/cinematic-prologue`, independently based on verified main `df426cfebf7a052853bc0861356a6e475211ffd6` (#57 and #58 merged). The owner authorized parallel development of master milestone 5; [revised roadmap record in PR #59](https://github.com/zwend94/veyra-burning/blob/feature/urban-densification/docs/ROADMAP_AMENDMENT_2026-12-27_MASTER.md). Do not merge or deploy, touch Urban Densification, or infer earlier milestone acceptance from this work.

## What plays

**The Uncounted Run** is an earlier scene about a relief receipt, not the current campaign's first trip to orbit or Kharuun. Choose **Begin story** on the title screen. Pilot Ivo Serrat flies a Finch through two guide rings above Veyra, then defends Mara Tesk's shuttle from two salvage raiders using the standard flight controls, targeting and combat. One raider goes after the shuttle; its loss restarts the interception. Open the chart, choose Kharuun and skip; fly into the registered descent. Under the arrival fade, the cutter has landed outside Ashwater's wall. Cross the sand, clear a pair of gun drones, and use the relay with Mara. The unexplained note is the first hint of the Hush; it grants nothing, explains nothing, and does not spend a later revelation. The cut to Halden begins Grease and Gravity as Carnivorous, years later.

**New game** retains the direct Halden opening and its original controls. **Continue** resumes the active slot. During the prologue, Pause offers **Restart prologue checkpoint** and **Skip to Halden Terrace**; defeat offers a free retry. Ship, ground, Kharuun scene and campaign cycle use existing engine routines. The prologue does not add a score, asset pack or permanent map location.

## Safety boundaries and integration

- `js/prologue.js` owns disposable scene state, cast, dialogue, local collision and tutorial beats; `js/prologue-state.js` owns the finite checkpoint sequence. `js/main.js` bridges normal title, UI, travel and save entry points. No district geometry, campaign scripts, shared hit physics, asset, baseline or test cap was replaced.
- Format 2 gains an optional `flags.prologue` checkpoint on a fresh, untouched Halden save. It records neither the transient actor's objects nor Kharuun coordinates. An older build reads the same save as the original opening. Malformed or stale values are dropped without losing other fields. Combat, standing, ownership and arrival from the memory cannot alter the campaign snapshot; the flag is removed on completion or skip.
- The flight chart action remains the standard Kharuun destination. The prologue validates descent against `surfaceFor('kharuun').orbit`, so a separately registered Kharuun orbit can use the same cut when its chart exposes `kharuun` and its registered arrival is reached. Re-test after integrating any separately changed travel or main entry-point code.
- Ordinary note/XP/reward effects are isolated from the save. Kharuun's terrain/atmosphere still updates while its local campaign dispatch waits. Existing campaign capital subs neither arm nor take damage inside the memory; combat and targeting are restricted to the authored encounter. The chart leash opens on Kharuun’s ordinary skip and only inside its descent envelope. Navigation outside that journey, world progression and unrelated interactions stay inactive inside the memory. A delayed defeat dialogue is invalidated by restarting or skipping the scene. The archived handoff requirements for #57/#58 still apply.

## Next verification

See [QA_REPORT.md](../QA_REPORT.md#cinematic-prologue-the-uncounted-run-2026-12-27) for observed results. Run on actual hardware Chromium with Playwright, already available before starting:

```sh
VB_HARDWARE=1 VB_JOBS=2 node tests/suite.cjs --tier=2 prologue- opening opening-choice onboarding primary-fire saves planet-travel kharuun --json
VB_HARDWARE=1 node tests/suite.cjs --tier=3 --json
```

The first command includes desktop, phone portrait/landscape and tablet prologue jobs. Keep all existing thresholds and baselines. Each prologue test starts via the title, uses input to fly/fight/walk/send, exercises an explicit defeat and recovery fixture, known save anchors, Continue and the original campaign objective. It captures orbit, fight, chart, Ashwater, relay and Halden. Also inspect live frame pacing, picture and tutorial readability at quality 0/1/2, touch controls not obscured, physical keyboard/mouse/gamepad, recovery and skip from both planets, title focus, old-save migration/slot import/restore, and no duplicate foes or relic prologue data. Confirm reaching the ordinary Kharuun campaign later independently. No browser play or screenshots were possible in the current environment; do not treat Node passes or a build check as browser acceptance.
