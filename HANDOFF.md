# Handoff, 2026-12-24

Where the project stands, what fails, what to do next. Rules for working are in `CLAUDE.md`, delegation in `AGENT_WORKFLOW.md`; test evidence is in `QA_REPORT.md`; the plan is `ROADMAP.md`. The earlier hand-off, with its release briefs, is in `docs/archive/HANDOFF_2026-12-24_release-era.md`.

## State

- `main` (pull request 15) is live at https://veyra-burning.vercel.app and holds everything built so far. No other remote branch holds a commit that `main` lacks (checked 2026-12-24), so old branches are obsolete; start new work from `main`.
- The two latest releases: the Living City release (Dead Weight opening, the Undercroft, trade, five side quests, and everything built before them), shipped with known failures at the user's request; then pull request 12 (`a326684`, 15:06 UTC), the deep levels and interiors. Details in `CHANGELOG.md`.
- **Almost nothing built since the last full suite run has run in a browser.** The session that built the deep levels and interiors had no Chromium; the partial run before the release stopped by the user's choice.
- The private claude.ai copy is behind `main`: still at pull request 6 (version `1798080170-fec0`), 46 served files differ, nothing needs removing. Not re-checked in this reconciliation. Update it only if wanted; a push does not (`CLAUDE.md`, "Publishing").

- The agent framework (`.claude/`, `AGENT_WORKFLOW.md`) is configured but has not yet been used on a real task, so its turn limits and worktree integration are unproven. Its settings take effect in sessions started after they are committed.

## Known failures

| What | State |
|---|---|
| Suite job `silt`, name-tag job | Still FAILS (`no prompt` for Tallant). A probe showed the pilot stopping behind the tally house's back wall; walking it through the door spots did not fix the test. Whether a player can reach Tallant has not been checked by play |

Fixed and merged (pull request 15): the other suite failures (`deeps`, `trade`, `quest-heist`, `quest-rescue`), `fleet.mjs`, and a crash when fighting the trade raiders.

Not run since they were written or changed: `quest-investigation`, `quest-escort`, `quest-rivalry` (no result), `touch-*`, missions 2-8, `gfx`, `budget`, and every other suite job; see `QA_REPORT.md`.

## Problems and doubts (from reading, not from play)

- The culvert still reads as the Undercroft for the HUD place name.
- Interior doors are placed on real facades by code and have never been looked at; a district with no good wall gets no door. Also unknown: draw calls with the deep places in view, whether the pilot makes the Listener hall leap, garrison difficulty.
- Undercroft: lamps may look dim by day; a ship can land on its flat roof.
- Reloading the page clears the wanted level, because heat is not saved.
- Economy: price drift per unit was lowered from 0.06 to 0.025 and a sales squeeze added; whether it feels right in play is unchecked.

## Status of features

Implemented: code exists. Integrated: wired into the game. Tested: its test passed (the code named in `QA_REPORT.md`). Everything below is on `main`.

| Feature | Status |
|---|---|
| Stillblade, Hush powers, throwing | Integrated, tested |
| Baton guard, flanking troopers | Integrated, tested |
| Dialogue checks, talking to Oriel, Brisk and Ames | Integrated, tested |
| Finds, map filters | Integrated, tested |
| Liberation: three posts in each of eleven districts | Integrated, tested alone; effect on missions and draw calls untested |
| Phone and desktop budgets | Integrated, tested before liberation |
| Missions 1-8, flight, quality settings | Integrated, tested before the merge of `main` only (mission 1, quality and the opening passed again in the release run) |
| Saves, character screen, economy, encounters, hijacking, townsfolk damage | Integrated, tested before the merge only |
| Hush quests 1 and 2 | Integrated, tested before the merge only |
| Dead Weight opening (`js/deadweight.js`, `js/hints.js`) | Integrated; `opening` and `deadweight` passed in the release run; touch opening not run |
| Trade: six markets, price events, customs, raiders (`js/economy.js`, `js/trade.js`) | Integrated; `economy`, `econ.mjs` and `trade` passed |
| Side quests (`js/quests.js`): heist, rescue, investigation, escort, rivalry | Integrated; heist and rescue passed; the other three not run |
| The Undercroft (`js/deeps.js`, `js/deepslife.js`): stair from the Silt, no pad | Integrated; `deeps` passed |
| Deep levels (`js/deeplevels.js`, `js/deeplife.js`): three places, two syndicate dens, Listener hall, three lifts, two jobs | Integrated; Node check passed, browser test never run |
| Interiors (`js/interiors.js`, `js/interiorlife.js`): three cantinas, two shops, five apartments, Ward garrison | Integrated; Node check passed, browser test never run |
| The Silt (`js/silt.js`, `js/siltlife.js`) | Integrated; `silt`: name-tag job FAILS |
| The Footings (`js/footings.js`, `js/footlife.js`): ground level under the Sump, five lifts, three named folk, a vendor, two jobs, a gang | Integrated; `footings` passed; not played on a real phone; death and job failure there untested |
| Crowd routines, witnesses, duels (`js/crowd.js`) | Integrated, untested (`tests/duel.cjs` never run) |
| Daily and weekly contracts (`js/contracts.js`), photo mode (`js/photo.js`) | Integrated; contracts Node check passed; browser untested |
| Undertow card game (`js/cards.js`), time trials with ghosts (`js/trials.js`) | Integrated; cards Node check passed; browser untested |
| Sky platforms and their five jobs; orbital traffic, closer orbit, the Spindle | Integrated, untested in a browser |
| Items, fleet, hangar, paint, modules | Integrated; items and hangar Node checks passed; `fleet.mjs` passes |
| Save protection: damaged slots, backups, saving on leaving, full storage | Integrated; `saves` passed in the release run |
| Safehouses, garage, Silencer, touch flight, the connected journey | Integrated, untested |

## Next, in order

1. Settle the `silt` name-tag job: first check by hand that Tallant can be reached through the door.
2. Independent QA, screenshots and budgets for the stabilization work: not done.
3. Run the jobs never run, then the full suite (at most three browsers) and compare with `tests/baseline.json`. Do not weaken a check. Accept the baseline only from a passing run.
4. Play all five quests and the touch opening at phone and tablet sizes; take screenshots and look at them.
5. Look at the things listed under "Problems and doubts", plus: safehouse doors against facades and signs; Silt nodes, pads and headroom under traffic; time trial routes against towers and platforms and their medal times; the buoy at (1000, -600, 400) against the orbit lanes; how hard the Silencer is; the speed slider beside the stick on real phone sizes.
6. Then the roadmap, in this order: what remains of Phases 4b and 4c (more encounters; the unchecked activities listed in `ROADMAP.md`), then 5, then 3, then 6-9. Phase 10 waits.
7. Release to `main` only after asking the user.
