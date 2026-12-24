# Handoff, 2026-12-24

Where the project stands, what fails, what to do next. Rules for working are in `CLAUDE.md`, delegation in `AGENT_WORKFLOW.md`; test evidence is in `QA_REPORT.md`; the plan is `ROADMAP.md`. The earlier hand-off, with its release briefs, is in `docs/archive/HANDOFF_2026-12-24_release-era.md`.

## State

- **Kharuun prototype, not on `main`.** Branch `feature/kharuun-prototype`, cut from `main` at `f8e15fc`. A second planet — Ashwater, a frontier spaceport, and the desert around it — reachable from Veyra through the existing skip-drive/orbit mechanic. See "Kharuun prototype" below and `docs/KHARUUN.md`. **Not merged or deployed**; `main` is unchanged by this work.
- `main` also holds the `fix/release-readiness` branch (draw budget in the drain, stricter tests; `CHANGELOG.md`), released without a full suite run. `main` holds everything through pull request 28 and the escort and rivalry fix, and deploys to https://veyra-burning.vercel.app (live site not checked since 21, the Footings). Start new work from `main`. Open work not on `main`: draft pull request 22 (`fix/release-readiness`: test changes and the same crash fix), from another session. Older branches and pull requests 10 and 11 predate `main`.
- The two latest releases: the Living City release (Dead Weight opening, the Undercroft, trade, five side quests, and everything built before them), shipped with known failures at the user's request; then pull request 12 (`a326684`, 15:06 UTC), the deep levels and interiors. Details in `CHANGELOG.md`.
- **Almost nothing built since the last full suite run has run in a browser.** The session that built the deep levels and interiors had no Chromium; the partial run before the release stopped by the user's choice.
- The private claude.ai copy is behind `main`: still at pull request 6 (version `1798080170-fec0`), 46 served files differ, nothing needs removing. Not re-checked in this reconciliation. Update it only if wanted; a push does not (`CLAUDE.md`, "Publishing").

- The agent framework (`.claude/`, `AGENT_WORKFLOW.md`) is configured but has not yet been used on a real task, so its turn limits and worktree integration are unproven. Its settings take effect in sessions started after they are committed.

## Where the graphics work stands (2026-12-24, wrap-up)

- **Ring Run** (`mini/`, live at `/mini/`): published untested. Next: play all three courses to the finish. `mini/js/` is a copy of `feature/art-flight` plus small hooks (no story, no title screen, 3 m ring radius on foot); it does not follow changes to `js/`.
- **Not on `main`:** art bible (`feature/art-bible`, PR #30, approved), Halden prototype (`feature/art-halden`, PR #31), flight and orbit (`feature/art-flight`, PR #33). `main` has since taken PR #34 (orbital market), so these need `main` merged in again and may conflict.
- **Open on the visuals:** flat high cloud deck, thin noon skyline; the full suite was started on the merged stack and stopped unfinished (`gfx-2` had failed).

## Known failures

| What | State |
|---|---|
| Suite job `silt`, name-tag job | Passed on 2026-12-24 before the Footings release; it failed earlier. |
| `deeplevels`: "a leap crosses the last gap..." | Fixed: two faults in the test itself (an empty pack to sell from; a return walk that used the generic pathfinder, which does not know the hall's raised bridge deck). All 15 checks now pass. `QA_REPORT.md`, "Deep-levels test fix". |
| `interiors`: the garrison fight and "lived through the garrison" | Still fails on `main`. Passed before pull request 28 was merged in. Cause not settled: the game or the pilot. `QA_REPORT.md`, "Release readiness". |
| `quest-escort`, `quest-rivalry`, `journey` | Not seen to pass. `quest-heist`, `-rescue`, `-investigation` passed. |
| `deeps`, `encounters` | Failed at the old time limit in one run; not rerun with the longer one. |
| Phone budget, `street:stillwater` | Passes at 205 draws of 210; little headroom. Desktop heap (256.5 MB, limit 245) not touched. |
| Full run of `main` at `6938a47` (before 23 to 27): 18 of 83 jobs | Also `encounters`, `bounty`, `story-a`, `-c`, `-d`, `touch-phone-wide`, desktop budget heap, and three Node jobs listed with no test file (`QA_REPORT.md`, "Commerce"). |

Fixed and merged (pull request 15): the other suite failures (`deeps`, `trade`, `quest-heist`, `quest-rescue`), `fleet.mjs`, and a crash when fighting the trade raiders.

Not run since they were written or changed: `touch-*`, missions 2-8, `gfx`, `budget`, and every other suite job; see `QA_REPORT.md`.

## Problems and doubts (from reading, not from play)

- The culvert still reads as the Undercroft for the HUD place name.
- Interior doors are placed on real facades by code and have never been looked at; a district with no good wall gets no door. Also unknown: draw calls with the deep places in view, whether the pilot makes the Listener hall leap, garrison difficulty.
- Undercroft: lamps may look dim by day; a ship can land on its flat roof.
- Commerce: two bench recipes (`gun_roll`, `key_roll`) still sell on average for more than they cost, as on `main`; a merchant's purse bounds it. `economy.js` and the missions table still call Ngozi's market Canopy Gardens although Ngozi stands in the Glass Market, so freeing the Canopy cheapens prices at Ngozi's stall.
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
| The Silt (`js/silt.js`, `js/siltlife.js`) | Integrated; `silt` passed |
| The Footings (`js/footings.js`, `js/footlife.js`): ground level under the Sump, five lifts, three named folk, a vendor, two jobs, a gang | Integrated; `footings` passed; not played on a real phone; death and job failure there untested |
| Crowd routines, witnesses, duels (`js/crowd.js`) | Integrated, untested (`tests/duel.cjs` never run) |
| Daily and weekly contracts (`js/contracts.js`), photo mode (`js/photo.js`) | Integrated; contracts Node check passed; browser untested |
| Undertow card game (`js/cards.js`), time trials with ghosts (`js/trials.js`) | Integrated; cards Node check passed; browser untested |
| Sky platforms and their five jobs; orbital traffic, closer orbit, the Spindle | Integrated, untested in a browser |
| Items, fleet, hangar, paint, modules | Integrated; items and hangar Node checks passed; `fleet.mjs` passes |
| Save protection: damaged slots, backups, saving on leaving, full storage | Integrated; `saves` passed in the release run |
| Safehouses, garage, Silencer, touch flight, the connected journey | Integrated, untested |
| Bounty warrants, the breakers' pit, skyline tags, more street encounters (pull request 18) | Integrated; `encounters` passed; `arena`, `bounty` and `rooftops` have no result in `QA_REPORT.md` |
| Minimap with building footprints, new map screen (pull request 23) | Integrated; no result in `QA_REPORT.md` for this code |
| Side work kept across reload and death | Integrated; `jobsave` passed, `saves` passed before the last change (`QA_REPORT.md`) |
| Commerce and inventory: item registry, 38 merchants, one merchant screen, 11 stalls, ship locker (`js/{catalog,commerce,merchants,shop,storefronts,invui}.js`; shapes in `CONTRACT.md`) | Integrated (pull request 28); what passed is in `QA_REPORT.md`, "Commerce" |

## Structural gaps (2026-12-24, from reading the code, not from play)

1. **Side work did not survive a reload or a death.** Fixed in pull request 24: board jobs, quests and calling chapters are saved, and going down rewinds a job instead of voiding it. Street one-offs, the pit and bounty warrants still end on death by design; the pit is also not saved.
2. **The escort and rivalry quests crashed** (`step()` called `marker` without the step). Fixed; neither has been played to the end.
3. **Faction standing barely matters.** It moves prices, some dialogue checks, one encounter weight and customs; nothing gives access, ambushes or street reactions (`ROADMAP.md` Phase 2 promises all three).
4. **Character level barely matters.** It sets loot tier and a trade roll; no enemy, job or place reads it, so later play does not change.
5. **Much of what is on `main` has never been seen working** (see "Known failures"): `deeplevels`, `interiors`, three quests, the journey, `touch-*`, `budget-*`.

## Implementation queue (for Sonnet sessions)

Each item: branch from `main`, run the named jobs, record results in `QA_REPORT.md`.

| Order | Work | Files | Done when | Needs |
|---|---|---|---|---|
| 1 | Finish the three unproven quests; pull request 22 holds test changes for them (ask the user before merging) | `tests/quests.cjs`, `tests/pilot.js`, `js/quests.js` | `quest-investigation`, `-escort`, `-rivalry` and `jobsave` pass | user's word to merge |
| 2 | Settle the `deeplevels` and `interiors` failures: test or game | `tests/{deeplevels,interiors}.cjs`, `js/deeplevels.js`, `js/interiors.js` | both pass on two runs without weakened checks | 1 |
| 3 | Full suite, at most three browsers, then `--accept` only if clean; record new failures | `tests/baseline.json` | every job passes or is listed with its cause | 1, 2 |
| 4 | Standing has consequences: at `hostile`, that faction's sellers refuse or surcharge and its people attack or shun; at `sworn`, one perk each. Read through `standingName()` | new `js/factions.js`; hooks in `js/missions.js` `services`, `js/encounters.js` weights, `js/main.js` `ambient` | a new `tests/factions.cjs` shows each effect at both ends; `saves`, `npc`, `encounters` still pass | 3 |
| 5 | Level matters: job board tiers unlocked by level, with more enemies and pay (scale counts, not story chapters 1-8) | `js/missions.js` `JOBS`, `worth`, `fillBoard`; `js/rpg.js` `tierFor` | board at level 1 and level 12 differ; `campaign` 1 and 8 unchanged | 3 |
| 6 | Show contract progress in play: a toast when a contract completes | `js/contracts.js`, `js/main.js` `syncContracts` call | node `contracts.mjs` passes; toast seen once per contract | none |

Parallel: 2 and 6 are independent of each other and of 1. 4 and 5 both edit `js/missions.js`, so run them one after the other.

Risks: `jobState` saves only kind, seed, checkpoint and position, so a job whose steps depend on other state must rebuild it in `steps()`; a choice made before a `cp` step would be lost on reload (no quest step after a choice has `cp` today, keep it so or store the choice). `js/missions.js` is about 1000 lines and owned by the lead.

## Kharuun prototype (`feature/kharuun-prototype`, not on `main`)

A second playable planet, built directly to the user's "Project Kharuun" brief: a desert frontier world reached from Veyra through the existing skip-drive/orbit mechanic (the same shared `space` zone, with Kharuun as a point `KPOS`/radius `KR` in `js/khland.js`, exactly like Veyra's capitals). Scope is the single authorized prototype slice, not the full six-region planet.

**Built:** one settlement (Ashwater), a chunked-LOD procedural desert terrain (dunes, 12 named rock formations, a basin rim) out to a 1050 m playable radius, a custom sky dome, three named NPCs (Warden Hadda Roun, Juno Karsh, Nim Tarry) with standalone dialogue (`js/khstory.js`, deliberately not routed through `missions.js`'s NPC table), one merchant (Nim Tarry, `js/merchants.js` registry), one six-wheeled ground vehicle (the "Dustrunner", `js/khrover.js`/new `drive` mode in `js/player.js`), and one introductory mission ("The Dry Line": talk to Juno, clear the Broken Back wreck, deal with the Condenser Mast, report back). Travel, saves (`G.flags.kharuun`), inventory and credits are shared with Veyra via the existing systems; the whole Kharuun scene/story is built on arrival and disposed on departure (`js/kharuun.js` `ensureBuilt`/`teardown`, called from `setZone`).

**New files:** `js/khland.js` (pure terrain/collision maths, Node-testable), `js/khscene.js` (terrain mesh, buildings, sky, dust — visual content, no engine imports), `js/khrover.js` (vehicle mesh/spec), `js/khstory.js` (NPCs, mission state, merchant registration), `js/kharuun.js` (the facade `main.js` calls).

**Shared files touched:** `js/world.js` (a `floors` height-function registry alongside the box providers, for `raycast`/`groundAt`/`moveBody`/`pushOut`), `js/player.js` (a `drive` mode, `makeRover`/`enterRover`/`exitRover`, zone-aware ascend/descend), `js/main.js` (zone plumbing: `setZone`, `crossing`, `G.api`, `openMap`, `hud`, `step`, `relight`), `js/missions.js` (`update()` returns early in the `kharuun` zone — Veyra's story/jobs/events pause while away), `js/journal.js` (codex entry for `ashwater`), `js/audio.js` (a `kharuun` wind ambience bed), `js/hangar.js` (its per-place box list needed a `kharuun` entry — this was crashing on boot until the smoke test caught it), `css/style.css` (touch buttons for `data-mode="drive"`).

**Actually run, and the result:**
- `node --check --input-type=module` on every file in `js/` — clean.
- `node tests/saves.mjs` — passes unchanged (no Kharuun-specific save test exists yet).
- One hand-written smoke test (Playwright, headless, not part of `tests/`): boot, `spawnAt('ashwater')`, confirm `G.zone === 'kharuun'` and `placeAt` resolves it, give the rover and board it via its interact handle, drive forward 2s by dispatching a real `KeyW` keydown (reached ~30 units/s, matching `ROVER.max`), exit the rover back to `foot` by dispatching `KeyE`. No page errors at any point. This is the only check that ever opened a browser against Kharuun.
- This caught two boot-crashing bugs before any of it ran: `khland.js` was missing the `KPOS`/`KR`/`KTOP` exports that `main.js` and `player.js` already imported (an earlier claim that these were added was wrong), and `js/hangar.js`'s per-zone box list for its terminal kiosks had no `kharuun` entry, so it threw the moment a place in that zone was registered. Both are fixed now, but their existence means **nothing else in this list has been independently verified beyond what the smoke test above touched.**

**Not run, at all:** `tests/suite.cjs` (the full regression suite, so no comparison against `tests/baseline.json`); any existing browser job (`flight.cjs`, `budget.cjs`, `quality.cjs`, `map.cjs`, `shop.cjs`, `saves` through an actual UI save/reload cycle on Kharuun, etc.) — none were re-run after this branch's changes to shared files, so **regressions to Veyra itself from the `world.js`/`player.js`/`main.js`/`missions.js`/`hangar.js` edits are not ruled out**; gamepad and touch input for `drive` mode (the CSS rules and `inp.x`/`inp.y`/`inp.thr` wiring are written to match the existing foot-control pattern, but never pressed); mission completion to the end, reward payout, or the merchant screen opening and a purchase going through; draw calls, triangle count, GPU object count or heap against the phone/desktop budgets in `CLAUDE.md`; any screenshot, desktop or mobile; any independent `visual-critic` or `qa-engineer` review. The water-pool mesh `js/khscene.js` builds for the mission's reward is never told to become visible — that wiring was never finished.

**Known gaps:** the Dominion-meter choice at the Condenser Mast spawns hostile troops for one branch but neither branch has been fought or chosen in play; dying specifically while on Kharuun relies on a same-session fix for a stale rover reference that has not been exercised; the five other regions (Glass Expanse, Redscar Canyon, Verdant Wells, Forgotten Reach, Irongrave) and the five-act "Thirsting World" campaign are design-documented in `docs/KHARUUN.md` but have no code.

**Estimated remaining scope** to call Kharuun release-ready, roughly in order: run and fix against the full suite; write and run a dedicated browser job for Kharuun's own loop (travel both ways, rover, mission, merchant, save/reload) the way `tests/map.cjs` etc. do for Veyra's features; measure and screenshot against the budgets; independent review; then, if the prototype is judged worth keeping, each further region is comparable in size to this one slice. None of this has happened yet — this branch stops at the authorized "one polished region" prototype, exactly as scoped, and is not merged or deployed.

## Also open

- Walk the Footings on a real phone; screenshots, budgets and independent QA for the stabilization work.
- Look at the things under "Problems and doubts", plus safehouse doors, Silt nodes and pads, time trial routes and medal times, the buoy at (1000, -600, 400) against the orbit lanes, how hard the Silencer is, the speed slider on real phone sizes.
- Then the roadmap: the rest of Phases 4b and 4c, then 5, then 3, then 6-9. Release to `main` only after asking the user.
