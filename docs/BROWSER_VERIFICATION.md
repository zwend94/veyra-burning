# Browser verification handoff (Living RPG, for Codex or any session with a browser)

Written 2026-12-26 by a session that had no browser: no Chrome or Chromium in its cloud computer, Playwright not installed, and Playwright's browser downloads refused by that network. Everything here is still to do. Results go in `QA_REPORT.md` (the only authority for results), state in `HANDOFF.md`, "Work in progress: Living RPG". Delete this file once every item is done or moved there.

## 0. Start

- Branch `feature/living-rpg`, draft pull request 47. Last revised for the commit after `c6d0e7a` (the owner's review decisions); `git log origin/feature/living-rpg` wins over anything here.
- **Never merge into `main` or deploy:** `main` is the live site and needs the owner's explicit approval. Push checkpoints to the branch only.
- Read `AGENTS.md`, `CLAUDE.md` ("Commands" and "Testing"), `HANDOFF.md` ("Work in progress: Living RPG").
- The repository is public: no credentials, tokens or private data in commits, logs or screenshots.

## 1. Setup

- Node 22. Install Playwright into the repository without adding a package file: `npm i --no-save playwright` at the repository root (`node_modules/` is ignored; `tests/suite.cjs` puts `node_modules` on `NODE_PATH`), then `npx playwright install chromium`. `tests/lib.cjs` launches Chromium with SwiftShader and falls back to an installed Chrome.
- Check the setup with one short job: `node tests/cantina.cjs`.
- Rules while testing: at most three browsers at once (four ran out of memory); a test run on its own serves the working tree, so **do not edit `js/` while any browser test is running**; never weaken a check, never `--accept` a baseline from a run that was not clean.

## 2. How to read a failure

Sort every failure into one of these before calling anything a defect:

| Kind | Sign | What to do |
|---|---|---|
| Real defect | Fails the same way on rerun; the log shows wrong game state | Reproduce, then fix on the branch, with a test |
| Timeout | The runner reports `timeout` or the job's own limit | Rerun alone; compare its time with `tests/baseline.json` |
| Software rendering | `live-desktop`, `live-phone`, frame-rate or picture checks; SwiftShader runs under 2 frames a second here | Record as an environment limit, not a pass |
| Random fight | Combat job failed once (the pilot can die, dice) | Rerun once; only a repeat failure counts |
| Known before this branch | In the baseline list below | Compare, do not attribute to the branch |

Baseline, unchanged `main` at `e1f4b0d`: 86 of 95 jobs. Failing there before any Living RPG change: `m7` (796 s, 11 deaths), `gfx-2` (draw limit; `halden-noon` 1074 ktris against 841), `weapons`, `encounters`, `liftmarks`, `interiors`, `budget-desktop` (heap), `live-desktop`, `live-phone`. The branch's suite now has 97 jobs: `node-jobflight` and `node-jobplay` were added on 2026-12-26.

## 3. In this order

1. **The suite's own browser half, never run anywhere yet:** `node tests/live.cjs desktop` and `node tests/live.cjs phone`; then each of `VB_LIVE_FAULT=noloop`, `noinput`, `norender`, `pageerror` with `node tests/live.cjs desktop` must exit 1. Record which fail for software rendering only.
2. **The branch's own browser tests** (passed at the handover, before the 2026-12-26 change to `kill()` in `js/missions.js` and `removeEnts()` in `js/combat.js`): `node tests/factions.cjs`, `node tests/kindling.cjs`. Their shortcuts are named in their headers.
3. **What the `kill()` change can reach** (any fight step; leaving mid-fight now respawns the fight instead of counting it as won): `node tests/campaign.cjs 1` to `8` (three at a time), `cantina`, `jobsave`, `saves`, `quests heist`, `rescue`, `investigation`, `escort`, `rivalry`, `encounters`, `bounty`, `aloft`, `orbital`, `underground`, `footings`, `deeplevels`, `silt`, `journey`, `trade`, `liberation`.
4. **Full suite:** `node tests/suite.cjs`, compared with the baseline in section 2. `--accept` only if every job passed cleanly (it will not, while the known failures stand).
5. **Budgets:** `node tests/budget.cjs phone` and `node tests/budget.cjs desktop`. Desktop heap over 245 MB already fails on `main`; phone `street:stillwater` has little headroom (205 of 210 draws).

## 4. New browser checks to write and run (by input; name every shortcut in the test's header, as `tests/factions.cjs` does)

The Node logic run (`node tests/jobplay.mjs`) already finishes each of these jobs with the page stubbed. What is missing is play by input in a real page.

| What | How to reach it | What to check |
|---|---|---|
| The seven contracts not yet played | Join a faction at its representative (Tamsin, Inspector Hale, Moth, Ngozi; joining needs the standings in `docs/LIVING_RPG.md` §1), then "Faction work"; rank 2 offers the second contract | Each finishes by input and pays once; service rises; the guard contracts (`fac_dominion2`, `fac_traders2`) fail if the ward ship dies; promotion at the right service and standing |
| Hazard and elite work | Level 6 and 12 (set in the test as a named shortcut); the board lists locked tiers with their level | `hz_strike` (space) and both elite jobs play to the end; locked tiers show the level they need |
| Kindling approaches | `fac_kin1` clerk: Talk (needs Sway, Traders 10 or a Hush specialist), Pay, force; `fac_kin3` runner: Varro, Tamsin, Turn (needs Sway, a Gunhand specialist or Tamsin's trust) | Each option appears only when its need is met, plays through and changes Tamsin's view as `js/kindling.js` says |
| The command and accord endings | `fac_kin4` finale at Tamsin; the accord needs Tamsin as a friend and rank 3 or Traders 15 | Ending recorded in `flags.arc.kin.end`; greetings, crowd lines and prices change; reload keeps it |
| Prices | A Kindling and a Dominion merchant before and after joining, after each ending, at hostile standing | Refusal, surcharge and restricted stock as `docs/LIVING_RPG.md` §1 says; no buy-and-sell profit loop |
| Crowd lines, rumours, codex | "Heard anything?" at representatives; the journal's faction pages | Lines match membership and ending; codex pages open on meeting and on signing, and reveal only public knowledge (`docs/lore/STORY.md`, revelation matrix) |
| After the Meridian has fallen | Finish the campaign (or set `G.flags.won` as a named shortcut), then play the arc | Lines that change with `G.flags.won` read correctly |
| Defection (owner's decision) | Take a Kindling storyline job or a contract, then leave the faction at its representative | The job ends unpaid with the "no longer with" line; after rejoining (standing 30) the same storyline step is offered and plays |
| Ambush sponsor (owner's decision) | Be hostile to the Traders or the Kindling, wait on foot in a street district | The crew's warning names the faction; killing the crew lowers that faction's standing, not the Syndicate's |
| Gear after leaving (owner's decision) | Wear a faction-issued piece, leave | The piece stays worn with its numbers; the rank perk and member stock are gone |
| The rivalry duel (read in the code, not reproduced) | The rivalry quest's duel with Vantry: leave the city mid-duel, come back | Today's reading says she counts as having yielded; confirm, and fix like the heist guards if so |
| The heist guards and the multi-spot marker (fixed 2026-12-26) | The heist's loud way, leave the city at the guards and come back; a mining or salvage job | The guards are there again; the marker moves to the next rock or box each time |
| Leaving mid-fight (the 2026-12-26 fix) | Take a "Foot bounty" (`thugs`), start the fight, fly to orbit, come back; then a "Space bounty" (`scrappers`) with a skip-drive trip to Kharuun and back | The job does not finish or pay on leaving; the targets are there again on return; beating them finishes and pays once |

## 5. Touch

Use `open({ w, h, touch: true, tap: true })` from `tests/lib.cjs` and `tests/touchbot.js` (see `tests/opentouch.cjs` for sizes): phone 390 x 844 and 844 x 390, tablet 820 x 1180.

- The character screen's Factions tab (`.char [data-k="tab-factions"]`): opens by tap, scrolls, every rank requirement and the specialisation and level unlocks are readable and not clipped.
- Choice dialogues with four options (the `fac_kin4` finale with the accord open; the `fac_kin1` clerk with all three approaches): every button reachable by tap, none covered by the touch controls, the "Not yet" and "Give me a moment" exits work.
- Joining, reporting in, leaving and amends dialogues at each representative.

## 6. Not for an automated session

- A real phone and a real gamepad: the owner's devices.
- The first-time player experience is judged by real unfamiliar players (`ROADMAP.md`), which the owner arranges.

## 7. When done

Record every result in `QA_REPORT.md` with the commit tested, what passed, what failed and of which kind, and what was not run. Update `HANDOFF.md` ("Test results", "Not tested in a browser", "Exact remaining steps"), add new tests to the commands in `CLAUDE.md`, commit and push to `feature/living-rpg`, and leave the merge to the owner.
