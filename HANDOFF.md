# Handoff, 2026-12-24

Where the project stands, what fails, what to do next. Rules for working are in `CLAUDE.md`, delegation in `AGENT_WORKFLOW.md`; test evidence is in `QA_REPORT.md`; the plan is `ROADMAP.md`. The earlier hand-off, with its release briefs, is in `docs/archive/HANDOFF_2026-12-24_release-era.md`.

## Work in progress: consolidated development

- Branch `codex/consolidated-development` starts at `origin/main` commit `1acd733`. Draft [PR #57](https://github.com/zwend94/veyra-burning/pull/57) carries both implementation checkpoints. The earlier takeover, Living RPG, map and adaptive HUD PRs are already integrated into the baseline.
- Living RPG. Active jobs now keep independent bonus eligibility in format 2 saves. Signing with a faction during a job clears that eligibility. Existing jobs without the field retain membership-based resume behavior. Kharuun trip and fight recovery have existing deterministic coverage. See the consolidated entry in `QA_REPORT.md` for remaining browser verification.
- Universe architecture. `js/universe.js` registers planetary flight boundaries, orbital map entries, transition and surface lifecycle callbacks. `js/veyra.js` and `js/kharuun.js` register the existing travel behavior. Kharuun supplies its settlements and local campaign update via its registration. The existing save keys and zone IDs remain in use.
- Resume with `node tests/suite.cjs --tier=2 factions kindling saves kharuun kharuun2 --json` in hardware-backed Chromium. Use `docs/BROWSER_VERIFICATION.md` for outstanding contracts, endings, merchant consequences and touch coverage. After the Living RPG browser gate, run `node tests/planet-travel.cjs` for the registration smoke check, then finish campaign dispatch in `js/missions.js` and `js/main.js` and add the orbital environment interface around `js/space.js`, `js/orbittraffic.js` and `js/world.js`. Preserve format 2 compatibility and use `tests/mapdata.mjs`, `tests/orbital.mjs` and the Kharuun browser fixtures.
- For connected ground transport, start with the Dustrunner factory and provider in `js/player.js` and `js/khrover.js`, then use the surveyed corridor in `docs/GROUND_TRANSPORT.md` once its alignment and budget baseline are settled. Fleet expansion follows the ground ownership contract. The existing primitives are in `js/fleet.js`, `js/hangar.js`, `js/space.js` and `js/orbittraffic.js`.

## Start here: Codex takeover

- Review branch `codex/veyra-takeover` starts at `877e819`, confirmed against `origin/main`. Draft PR [#52](https://github.com/zwend94/veyra-burning/pull/52) carries the verified checkpoints. The connector can write to GitHub when direct workspace credentials return 403. PRs 47 (Living RPG), 48 (map), 49 (Connected World roadmap), 50 (first-time player experience) and 51 (handoff update) are merged. The branch sections below preserve the earlier handoffs.
- The takeover branch includes `main` at `b9606ea` (PR #53). The Controls menu covers Left Ctrl and mouse fire, with C still assigned to descent. The suite registers the primary-fire test alongside the takeover regressions. Targeted integration checks passed. Full Living RPG, Footings and Kharuun play, a single clean desktop onboarding run, and hardware-backed live and budget verification remain open. See `QA_REPORT.md`.
- The owner authorized roadmap steps 1–4 in order with their verification and owner decision gates. Keep the lead's existing ownership and integration rules in `AGENT_WORKFLOW.md`. Keep `main` and production under the owner's control.
- Published checkpoint `fc05c5d` includes the fixes from local checkpoints `450a447` and `0a14a7c`. The first fixes duplicate capital subsystems after orbital respawn and Vantry chase/duel progression after leaving Veyra. The second keeps the loader visible through title preparation, introduces the Hush on the title screen, and corrects the touch tip hit area. It adds browser checks for the opening and both Court-form choices. Evidence is in `QA_REPORT.md`, "Codex takeover".
- Checkpoint `536b5da` fixes Dustrunner dismounts beside solid geometry. The parked-vehicle collision check, Node regression and Ashwater input fixture are in `QA_REPORT.md`.
- Finish browser verification of the integrated Living RPG, map and opening before moving on. Use `docs/BROWSER_VERIFICATION.md` against the integrated source. Resolve the live-loop and performance failures before accepting a baseline.
- Desktop onboarding Settings passed in an isolated input run. The revised Talk-tip assertion also passed. The combined desktop script still needs one clean end-to-end verdict.
- **Next session first.** Run `node tests/factions.cjs` in hardware-backed Chromium, beginning with the already verified Tamsin signup and Dead Drops acceptance fixture. Get three drops by input, verify the single payout and service increment, and continue through the save/reload assertions. The software run stalled at title actionability. Keep full Kindling endings and traversal verdicts open until exercised.
- Once the preceding gates pass, the first registration candidate is the orbit map's planetary destinations. The Veyra and Kharuun entries can supply their display point, skip radius and arrival heading to the same map and skip path. Keep Veyra's entry marker distinct from its planet centre and leave campaign dispatch and format 2 saves in place for this slice.
- [First Footings connection proposal](docs/GROUND_TRANSPORT.md) compares the Undercroft and Silt candidates against the current collision data. The Undercroft is the recommendation for owner review. Corridor approval and the budget baseline are still open.

## Work in progress: adaptive mobile HUD

- Branch `feature/adaptive-mobile-hud`, base `origin/main` at `9d48f07`; code checkpoint `e844435`. Draft PR [#56](https://github.com/zwend94/veyra-burning/pull/56). The handoff commit immediately following that checkpoint is the latest branch revision (`git log -1`); both are pushed. Stopped at the owner's usage limit, not acceptance completion.
- Implemented only `js/ui.js` objectiveTracker controls, `css/style.css` control styling, and `tests/objective-tracker.cjs`: mission and side-objective Hide/restore, 6.5-second display after changed title/instruction, stable dismissal during progress updates. No mission state changes. No uncommitted source work planned; ignored `node_modules/` contains Playwright installed with `npm i --no-save playwright`. Browser binaries were not installed or verified.
- Architecture findings: `ui.js` builds both objective panels and tutorial tips; toast/bundle, radio and banner currently have independent queues/timers. `main.js` HUD assembles mission/job/calling/Kharuun objectives and projected markers. Settings load at `main.js:61`, persist through `saveSet`; key `veyra-burning-set`. Input handlers live in `input.js`; touch look layer z-index 8. Existing `tests/lib.cjs` serves the game with a stopped frame loop and software Chromium. Reuse these; no second HUD implementation or new roadmap.
- Risks/incomplete: no swipe, universal tutorial collapse, notification coordinator, recoverable message history, HUD preferences, adaptive HUD or marker decluttering. Both objective cards may still expand together; existing notification overlap remains. New Hide button increases expanded card height. Touch z-order, desktop pointer lock and keyboard access require browser inspection. Timer behavior across pause/title/new-game needs review. Existing short-landscape CSS hides side-job panels; this initial change does not fix it. Not release-ready.
- Evidence is in `QA_REPORT.md`, "Adaptive mobile HUD partial checkpoint". No browser, screenshots, production-scenario reproduction or independent review. No acceptance claim.
- Exact next steps: inspect this diff first; run `node tests/objective-tracker.cjs` only if it changed. Verify click/touch collapse/restore and input isolation in real browser at 390×844, 430×932, 844×390, 1280×720 and 1920×1080. Add swipe and tutorial support, resolve landscape visibility, then coordinate existing toast/radio/banner paths and rewards with critical priorities and recoverable story messages. Add HUD preferences to existing settings persistence; adapt controls/markers without affecting mission state. Reproduce escort, Marsh/wanted landing, and chapter/reward/level-up transitions. Register new tests in the existing suite; targeted verification and independent QA before marking ready. Preserve current main/campaign/save contracts; no merge or deploy without owner approval.

## 4B local model start

Start from draft PR #52 and take **VB-01** in `LOCAL_TASK_QUEUE.md`. Read the row and its named test. No conversation history is required. Use `LOCAL_MODEL_HANDOFF.md` for the reusable prompts. Bring only one task into context at a time.

```sh
git clone https://github.com/zwend94/veyra-burning.git
cd veyra-burning
git fetch origin
git switch -c local/vb-01 origin/codex/veyra-takeover
git rev-parse HEAD
npm i --no-save playwright
npx playwright install chromium
node tests/onboarding.cjs
```

The static game has no build step. To play it locally, run `python3 -m http.server 3000` from the repository and open `http://127.0.0.1:3000/`. To record a validated VB-01 edit, run `git diff --check`, `git add tests/onboarding.cjs`, then `git commit -m 'VB-01 Verify desktop onboarding settings'`. Keep the checkout isolated and commit only the assigned files.

## Work in progress: first-time player experience (branch `feature/first-time-player-experience`, from `main` at `dd56443`)

Step 2 of the master sequence. This section records the state before PR 50 merged. Current evidence is under "Codex takeover" in `QA_REPORT.md`.

- **Built:** contextual tips (`js/coach.js`), the Court form choice at Marsh and its echoes (`js/missions.js`, `G.flags.ibbForm`), the open-city banner after chapter 1, Halden's loudspeakers (`js/lines.js ADDRESS`, `main.js address`), the title premise line, Dead Weight refinements, one card for chapter rewards and a toast queue (`ui.bundle`). Evidence: `QA_REPORT.md`, "First-time player experience".
- **Tested:** Node only (`tests/onboarding.mjs`, suite job `node-onboarding`; all Node jobs pass). **Untested in a browser:** everything visible or played. A browser test for the tips is still to write.
- **From the archived first-hour tips (pull request 35, head `8b4eb7e`; the tag `archive/first-hour-tips` named in earlier notes does not exist on GitHub):** its tips, `ui.bundle`, toast queue, Dead Weight lines and marker declutter are ported; its audit is in that commit (`PLAYER_EXPERIENCE_AUDIT.md` at `5f08ffa`), not copied here.
- **Left for later, not started:** more people and lighting on Halden Terrace (needs looking at in a browser), a browser test for the tips, judging by real unfamiliar players (owner).
- **Risks:** the tip plate shares the top-left column with the objective card and may crowd a phone in landscape; tips and flight lessons both speak during chapter 1; mission tests press E through dialogue and the Court form adds one page with two answers (the first, "Tear it up", is what bots pick); the Living RPG browser pass (above) has still not happened.

## Work in progress: Living RPG (branch `feature/living-rpg`, draft pull request 47)

Historical continuity record from before PR 47 merged. Current evidence is under "Codex takeover" in `QA_REPORT.md`.

**Roadmap amendment received (2026-12-26):** the owner's consolidated master roadmap amendment is kept as submitted in `docs/ROADMAP_AMENDMENT_2026-12-26.md` and reconciled into `ROADMAP.md` ("Master development sequence", "Universe scope", "Contradictions for the owner"), `CONTRACT.md` ("Universe modularity"), `CLAUDE.md`, `docs/LIVING_RPG.md` (order of work) and `docs/lore/CANON.md` ("Planets and campaigns"). It authorizes planning only. The five contradictions it raised were settled by the owner the same day (`ROADMAP.md`, "Decisions on the amendment's contradictions"). The order after this assignment: first-time player experience, then the extensible universe architecture milestone, then Milestone 8.

**Session of 2026-12-26 (from `8e0da8e`):** no browser in that cloud computer (no Chrome or Chromium, Playwright not installed, its browser downloads refused by the network), so no browser job, touch check, full suite or budget could run there. Syntax check, the 15 `.mjs` Node tests and `tests/infra.cjs` passed.

**Resume:** check out `feature/living-rpg` (cut from `main` at `e1f4b0d`), read `AGENTS.md`, `docs/LIVING_RPG.md` (assignment, order of work, Milestone 8, design), then this section.

**Implemented and wired in:**
- Factions (M2): `js/factions.js` (rules), `js/factionlife.js` (join, report in, leave, amends, two contracts each, ambushes, expulsion, crowd talk, codex; also `spots` and `visit`), merchant effects in `js/commerce.js`, eight gear pieces, `fac`/`rel`/`arc` save tables. No save format change.
- Progression (M3): specialisation and mastery (`js/rpg.js`), hazard work at level 6 and elite at 12 (`js/tierjobs.js`), Factions tab with a people list (`js/rpgui.js`).
- Kindling storyline "After the Lid" (M4): `js/kindling.js`, four jobs, three endings, lasting greetings, talk, prices and codex.
- Relationships (M5): `js/relations.js` (values and stages), `js/tamsin.js` ("Three Names", apology, resolving alone, radio remarks), both wired in `js/missions.js`.

**Test results** (run one at a time: `node tests/<name>`):
- Current source: syntax check clean; `node tests/suite.cjs syntax node` passes 19 of 19 (2026-12-26), including `factions` (75 checks), `jobflight` (43) and `jobplay` (53).
- `tests/factions.cjs` passes on the current source (13 checks: join, contract, promotion, amends, ambush, hazard board and one hazard job, Factions tab, reload, leave). Its shortcuts are in its header.
- `tests/kindling.cjs` passes on the current source (25 checks: the arc with two endings, flight from a fight, a forced death, save and reload, one-time reward, "Three Names", estrangement and apology). Its shortcuts are in its header.
- `tests/infra.cjs` passed after the `factions` job was added; not rerun since `kindling` and `relations` were added to `tests/suite.cjs`.
- **Not run:** the full suite on this branch, budgets, any phone or touch check of the new screens, any real device.
- Baseline, unchanged `main` (`e1f4b0d`): 86 of 95. Failing or regressed before any change: `m7` (796 s, 11 deaths), `gfx` (`gfx-2` draw limit; `halden-noon` 1074 ktris against 841), `weapons`, `encounters`, `liftmarks`, `interiors`, `budget-desktop` (heap), `live-desktop`, `live-phone`.

**Not tested in a browser:** seven of the eight faction contracts (only the first Kindling one is played), elite jobs and the space hazard job, crowd lines, rumours, faction codex pages, the `command` ending, the "Turn them", "Pay" and "Talk" approaches, arc and faction effects on prices, the arc after the Meridian has fallen (`G.flags.won`). Of these, the contracts, the tier jobs, every approach and all three endings now pass a Node logic run (`tests/jobplay.mjs`), which finds crashes, dead ends and missing pay but is not play.

**Defects found and fixed here:** (2026-12-26, second pass) the heist's strongroom guards beaten by leaving; the mining and salvage markers stuck on the first spot. (2026-12-26) fights won by leaving the zone; damaged `arc` records that crashed or repeated radio lines; the `fac_kin2` hauler burned by a Kharuun trip; rejoining the Dominion after an apology not estranging Tamsin (`QA_REPORT.md`, "Living RPG: fights won by leaving"). Earlier: drops hidden behind lift or hangar prompts and on cut-off walk nodes; faction and tier fights completing when the player left the zone; markers staying on a collected spot or a fallen guard; defenders scattered across a district; the hauler destroyed by stray fire; joining the Dominion not estranging a close Tamsin.

**Preexisting, reproduced and fixed (2026-12-26):** a `kill` step finished when the player left its zone, so ordinary board jobs were finishable by flight, and held faction fights too by way of Kharuun (`QA_REPORT.md`, "Living RPG: fights won by leaving"). The same pattern outside `kill()` was then reproduced and fixed for the `fac_kin2` hauler and the heist's strongroom guards, and the shared `interact` step's marker now moves past spots already taken (`QA_REPORT.md`, "the owner's review decisions and two old markers"). Escort and ward fights still fail, rather than finish, when the player leaves.

**Infrastructure limits:** headless software rendering runs under 2 frames a second (both `live` jobs fail here); the pilot's fights are random and it can die, so rerun a combat failure before trusting it; browser tests take minutes and serve the working tree, so do not edit `js/` while one runs.

**Exact remaining steps:**
1. Done: the owner's roadmap amendment is reconciled (above); these steps keep their order.
2. In a session with a browser: follow `docs/BROWSER_VERIFICATION.md` (setup, order, how to sort failures, the new checks to write, touch). It covers what "Not tested in a browser" lists, the Factions tab and choice dialogues on touch, and the 2026-12-26 fix.
3. Done 2026-12-26: one independent code review (no browser). Its confirmed findings are fixed, and the owner's decisions on the other four are built (`docs/LIVING_RPG.md`, "Owner's decisions on the first review"). A second review after the browser pass is still due.
4. Full suite against the baseline above, budgets (blocked here: no browser; `docs/BROWSER_VERIFICATION.md`); record in `QA_REPORT.md`; add the new tests to the commands in `CLAUDE.md`.
5. Replace the pull request's description with the full report and ask the owner whether to watch it.
6. Then the first-time player experience (`ROADMAP.md`), then the extensible universe architecture milestone (`ROADMAP.md`), then Connected World and ground transportation (`ROADMAP.md`, step 4, placed by the owner on 2026-12-26; planning only, no audit or `docs/GROUND_TRANSPORT.md` yet), then Milestone 8 (`docs/LIVING_RPG.md`; no audit or spec `docs/FLEET_ORBIT.md` yet).

## State

- **Kharuun is live on `main`** (2026-12-24, at the user's word, without a passing full suite run): a second planet, reached from Veyra's orbit by the skip drive. See "Kharuun" below and `docs/KHARUUN.md`.
- `main` also holds the `fix/release-readiness` branch (draw budget in the drain, stricter tests; `CHANGELOG.md`), released without a full suite run. `main` holds everything through pull request 28 and the escort and rivalry fix, and deploys to https://veyra-burning.vercel.app (live site not checked since 21, the Footings). Start new work from `main`. Open work not on `main`: draft pull request 22 (`fix/release-readiness`: test changes and the same crash fix), from another session. Older branches and pull requests 10 and 11 predate `main`.
- The two latest releases: the Living City release (Dead Weight opening, the Undercroft, trade, five side quests, and everything built before them), shipped with known failures at the user's request; then pull request 12 (`a326684`, 15:06 UTC), the deep levels and interiors. Details in `CHANGELOG.md`.
- The full suite last ran on 2026-12-25, 82 of 87 (`QA_REPORT.md`, "Full suite and three fixes"), counted by the old runner, which passed killed jobs and retry passes.
- **Test runner repaired, live on `main`** (pull request 45, 2026-12-25, at the user's word, without a full suite run): hung, killed, flaky, incomplete and invalid jobs now fail the suite, regressions in time, deaths and stuck stalls fail, and `--accept` saves only after a clean run (`QA_REPORT.md`, "QA infrastructure repair"). Its Node checks pass (`node tests/infra.cjs`). Its browser half (`tests/live.cjs`, the page-error hook in `tests/lib.cjs`) is **untested**: no browser in that session. First thing in a session with Chromium: run `live.cjs desktop` and `phone`, its four `VB_LIVE_FAULT` controls, then the full suite.
- **The private claude.ai copy runs `feature/living-rpg`, not `main`** (owner's word, 2026-12-26): the 16 game files that differ from `main` were sent, at the branch's `68ad516` (version `1798251993-2b57`); every served file was checked against the branch by its hash. Keep it in step with the branch while this work continues, and put it back to `main` if the branch is dropped (`CLAUDE.md`, "Publishing").

- **Not on `main`: the world map overhaul** (`fix/world-map-usability`, its pull request awaiting the user): `js/mapdata.js` and `js/mapui.js`, layers, real geography, routes, phone sheet. Passed in Node only; `tests/map.cjs` and every browser job not run, and not played (`QA_REPORT.md`, "World map and navigation").
- The agent framework (`.claude/`, `AGENT_WORKFLOW.md`) is configured but has not yet been used on a real task, so its turn limits and worktree integration are unproven. Its settings take effect in sessions started after they are committed.

## Where the graphics work stands (2026-12-24, wrap-up)

- **Ring Run** (`mini/`, live at `/mini/`): published untested. Next: play all three courses to the finish. `mini/js/` is a copy of `feature/art-flight` plus small hooks (no story, no title screen, 3 m ring radius on foot); it does not follow changes to `js/`.
- **Not on `main`:** art bible (`feature/art-bible`, PR #30, approved), Halden prototype (`feature/art-halden`, PR #31), flight and orbit (`feature/art-flight`, PR #33). `main` has since taken PR #34 (orbital market), so these need `main` merged in again and may conflict.
- **Open on the visuals:** flat high cloud deck, thin noon skyline; the full suite was started on the merged stack and stopped unfinished (`gfx-2` had failed).

## Known failures

- Flight and orbit prototype (branch `feature/art-flight`, not merged, based on `feature/art-halden`): `js/city.js` (far ground, sky, haze, trails) and `js/space.js` (planet); measurements and open defects in `QA_REPORT.md`, "Prototype B".
- Halden Terrace prototype (branch `feature/art-halden`, awaiting approval, not merged): urban kit in `js/urban.js` and `js/looks.js`; measurements in `QA_REPORT.md`, "Prototype A".
- `budget.cjs` fails on `main` at `21385ed`: Stillwater draw calls, and desktop heap over 245 MB in every scene (`QA_REPORT.md`, "Art bible baseline").

| What | State |
|---|---|
| Full suite, 2026-12-25: 82 of 87 | `budget-desktop` (heap over 245 MB), `gfx-2` (`rain-flight` at its draw limit), `encounters` dice (the pilot shoots bystanders), `interiors` and `blade` (intermittent). `QA_REPORT.md`, "Full suite and three fixes". |
| Mission 7 | The last run took 11 deaths (baseline none), mostly in the shield generator assault. The old runner passed it; under `fix/qa-integrity` that is a failure (limit: baseline + 1). Not looked into. |
| Retry-only passes | `bounty` (both full runs), `weapons`, `hushpowers`, `quest-escort` (first run) passed only on retry; under `fix/qa-integrity` that is FLAKY and fails. |
| Browser jobs with uncaught page errors | Under `fix/qa-integrity` every browser job fails if its page raised one; jobs that never checked may start failing. Unknown until run. |
| `live-desktop`, `live-phone` | New, never run. |
| `bounty`, `footings` | Flaky: `bounty` counts Dominion patrols as warrant troops. |
| Phone budget, `street:stillwater` | Passed at 205 draws of 210 when last measured by hand; little headroom. |

Fixed and merged (pull request 15): the other suite failures (`deeps`, `trade`, `quest-heist`, `quest-rescue`), `fleet.mjs`, and a crash when fighting the trade raiders.

Every suite job ran on 2026-12-25. Not in the suite and not run then: `tests/tour.cjs`, `visual.cjs`, `minirun.cjs`.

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
| Side quests (`js/quests.js`): heist, rescue, investigation, escort, rivalry | Integrated; all five passed on 2026-12-25 |
| The Undercroft (`js/deeps.js`, `js/deepslife.js`): stair from the Silt, no pad | Integrated; `deeps` passed |
| Deep levels (`js/deeplevels.js`, `js/deeplife.js`): three places, two syndicate dens, Listener hall, three lifts, two jobs | Integrated; `deeplevels` passed |
| Interiors (`js/interiors.js`, `js/interiorlife.js`): three cantinas, two shops, five apartments, Ward garrison | Integrated; `interiors` passes on some runs (garrison fight) |
| The Silt (`js/silt.js`, `js/siltlife.js`) | Integrated; `silt` passed |
| The Footings (`js/footings.js`, `js/footlife.js`): ground level under the Sump, five lifts, three named folk, a vendor, two jobs, a gang | Integrated; `footings` passed; not played on a real phone; death and job failure there untested |
| Lift waypoints on the HUD (`js/liftmarks.js`, pull request 43): lift doors in the current district, only below street level, so none at a new game in Halden | Integrated (pull request 46); `node-liftmarks` passed; browser job `liftmarks` never run |
| Crowd routines, witnesses, duels (`js/crowd.js`) | Integrated; `duel` passed on 2026-12-25 |
| Daily and weekly contracts (`js/contracts.js`), photo mode (`js/photo.js`) | Integrated; contracts Node check and `photo` passed; contracts untested in a browser |
| Undertow card game (`js/cards.js`), time trials with ghosts (`js/trials.js`) | Integrated; cards Node check and `trials` passed; cards untested in a browser |
| Sky platforms and their five jobs; orbital traffic, closer orbit, the Spindle | Integrated; `aloft` and `orbital` passed on 2026-12-25 |
| Items, fleet, hangar, paint, modules | Integrated; items and hangar Node checks passed; `fleet.mjs` passes |
| Save protection: damaged slots, backups, saving on leaving, full storage | Integrated; `saves` passed in the release run |
| Safehouses, garage, Silencer, touch flight, the connected journey | Integrated; `safehouse`, `garage`, `silencer`, `touchfly` and `journey` passed on 2026-12-25 |
| Bounty warrants, the breakers' pit, skyline tags, more street encounters (pull request 18) | Integrated; `encounters` passed; `arena`, `bounty` and `rooftops` have no result in `QA_REPORT.md` |
| Minimap with building footprints, new map screen (pull request 23) | Integrated; no result in `QA_REPORT.md` for this code |
| Side work kept across reload and death | Integrated; `jobsave` passed, `saves` passed before the last change (`QA_REPORT.md`) |
| Commerce and inventory: item registry, 38 merchants, one merchant screen, 11 stalls, ship locker (`js/{catalog,commerce,merchants,shop,storefronts,invui}.js`; shapes in `CONTRACT.md`) | Integrated (pull request 28); what passed is in `QA_REPORT.md`, "Commerce" |

## Structural gaps (2026-12-24, from reading the code, not from play)

1. **Side work did not survive a reload or a death.** Fixed in pull request 24: board jobs, quests and calling chapters are saved, and going down rewinds a job instead of voiding it. Street one-offs, the pit and bounty warrants still end on death by design; the pit is also not saved.
2. **The escort and rivalry quests crashed** (`step()` called `marker` without the step). Fixed; both have since been played to the end by their tests.
3. **Faction standing barely matters.** It moves prices, some dialogue checks, one encounter weight and customs; nothing gives access, ambushes or street reactions (`ROADMAP.md` Phase 2 promises all three).
4. **Character level barely matters.** It sets loot tier and a trade roll; no enemy, job or place reads it, so later play does not change.
5. **Much of what is on `main` has only been seen working by a test**, never played or looked at by a person.

## Implementation queue (for Sonnet sessions)

Each item: branch from `main`, run the named jobs, record results in `QA_REPORT.md`.

| Order | Work | Files | Done when | Needs |
|---|---|---|---|---|
| 2 | Settle the `interiors` and `blade` intermittent failures and the dice pilot | `tests/{interiors,blade,encounters}.cjs` | each passes on several runs without weakened checks | none |
| 3 | Full suite, at most three browsers, then `--accept` only if clean; record new failures | `tests/baseline.json` | every job passes or is listed with its cause | 2 |
| 4 | Standing has consequences: at `hostile`, that faction's sellers refuse or surcharge and its people attack or shun; at `sworn`, one perk each. Read through `standingName()` | new `js/factions.js`; hooks in `js/missions.js` `services`, `js/encounters.js` weights, `js/main.js` `ambient` | a new `tests/factions.cjs` shows each effect at both ends; `saves`, `npc`, `encounters` still pass | 3 |
| 5 | Level matters: job board tiers unlocked by level, with more enemies and pay (scale counts, not story chapters 1-8) | `js/missions.js` `JOBS`, `worth`, `fillBoard`; `js/rpg.js` `tierFor` | board at level 1 and level 12 differ; `campaign` 1 and 8 unchanged | 3 |
| 6 | Show contract progress in play: a toast when a contract completes | `js/contracts.js`, `js/main.js` `syncContracts` call | node `contracts.mjs` passes; toast seen once per contract | none |

Parallel: 2 and 6 are independent of each other. 4 and 5 both edit `js/missions.js`, so run them one after the other.

Risks: `jobState` saves only kind, seed, checkpoint and position, so a job whose steps depend on other state must rebuild it in `steps()`; a choice made before a `cp` step would be lost on reload (no quest step after a choice has `cp` today, keep it so or store the choice). `js/missions.js` is about 1000 lines and owned by the lead.

## The Underground campaign, chapter 1 (`js/underground.js`)

Design: `docs/UNDERGROUND_CAMPAIGN.md` (12 missions, four interests, three endings, a companion proposal; creative references only, IP original per `CONTRACT.md`). Built: chapter 1 only, job kind `ug1` ("Names on the Wall"), offered by Vessa Crome (`js/siltlife.js`), kept off the random board (`offBoard`), state in `G.flags.ug` (listed in `TABLES`), consequence flags `ug_kindling`, `ug_syndicate`, `ug_floor` (the last unlocks `choir_sheet` in Vessa's stock, `js/merchants.js`). Test: `node tests/underground.cjs` (in the suite).

**Not done:** chapters 2-12, the companion, the three endings, and Phase 4 atmosphere (no new sound, light or set dressing). No screenshots; no independent `qa-engineer` or `visual-critic` review; no touch or gamepad pass. The test takes the bribe at the yard and the Floor at the decision, so the "Go in loud" fight and the Kindling and Syndicate branches are untested.

## Underworld atmosphere and wildlife (`js/wildlife.js`; branch, not on `main`)

- **What:** an `underworld` ambient bed and creature effects in `audio.js`; lamp-moths, gutter-skitters and drain-hounds in the five underground places named in `WILD_PLACES` (`footings`, `deeps`, `sumpward`, `cross`, `stillwater`); a Creatures Codex page; a chapter 1 closing banner. Design and limits: `docs/UNDERGROUND_CAMPAIGN.md` section 12.
- **How it hooks in:** `updateWildlife(dt)` runs in the frame loop after `updateLoose`; it checks the place every 0.5 s through `G.api.placeAt` and builds or removes the animals on entry and exit. Hounds are `G.ents` entries (`kind: 'beast'`, `faction: 'wild'`, `angry: true`); `combat.js` calls their own `update`. Dens use the place's own `rng`, so no layout stream moves. Sealed interiors are `under` places too, so the whitelist is explicit rather than an `under` test.
- **State:** none saved. Hounds return at full health on every visit and kills are not persisted.
- **Not done:** no chapter uses the animals yet (the Reach that Lusk wants cleared is the obvious hook); no loot from a hound; no animals in the Silt or the Sump; no sound from the moths; gamepad and touch not tried.
- **Tested:** `node tests/wildlife.cjs` (see QA_REPORT). The phone draw budget with the wildlife in place has not been seen to pass: run `node tests/budget.cjs phone` before relying on it.

## Kharuun (`js/kharuun.js`, `khland.js`, `khscene.js`, `khwells.js`, `khrover.js`, `khstory.js`, `khact2.js`)

Two regions of the planned six. Ashwater spaceport and the desert around it is live on `main`: three named people, one merchant (Nim Tarry), the Dustrunner ground vehicle (`drive` mode) and one mission, "The Dry Line" (the cistern fills when it is done). **Verdant Wells and Act 2, "The Price of Water"** (built on `feature/kharuun-verdant-wells`, pushed to `main` at the user's word, see `CHANGELOG.md`): a green terraced valley 1.5 km east along a road, a limewashed settlement with a windpump, flume and palms, three more people (Ondrea Vael, Pike Hollin, Sera Quillon), a second merchant, a mission with a fight-or-bargain choice, a second landing pad (place `wells`) and map entries. The playable ground is now a stadium round the Ashwater to Wells line. State: `G.flags.kharuun.act2` (`step`, `choice`). Also fixed: the Ashwater people were never added to the scene (their talk prompts showed, nobody stood there); `khstory.js` now adds them. Kharuun has its own map. How to get there: in Veyra's orbit open the map, skip drive to Kharuun, fly on. Leaving: climb past 900 m, then skip to Veyra. State is in `G.flags.kharuun`; the scene and story are built on arrival and disposed on leaving (`setZone`).

**Checked:** `tests/kharuun.cjs` and `tests/kharuun2.cjs` (see `QA_REPORT.md` for their last results). Both are in `tests/suite.cjs`.

**Not checked:** gamepad; a real phone; independent QA or visual review.

**Unfinished:** Glass Expanse, Redscar Canyon, Forgotten Reach, Irongrave and acts 3 to 5 are design only (`docs/KHARUUN.md`); the terrace risers are too steep for the Dustrunner and the spring on the hill's crown is for looking at, not reaching.

**Shared files it touched:** `world.js` (per-zone height floors), `player.js`, `main.js`, `missions.js` (Veyra's story waits while away), `journal.js`, `audio.js`, `hangar.js`, `css/style.css`.

## The universe bible (`docs/lore/`, 2026-12-25)

Eleven documents on branch `feature/universe-bible`, cut from `main` at `fccc287`: `CANON.md` (index, labels, the canon ledger, the gameplay integration matrix), `HISTORY.md`, `FACTIONS.md`, `CHARACTERS.md`, `VEYRA.md`, `KHARUUN.md`, `THE_HUSH.md`, `TECHNOLOGY.md`, `ECONOMY.md`, `STORY.md`, `SECRETS.md`. Documentation only: no code, no save-format change, no gameplay.

**State: proposed, awaiting creative approval.** Nothing in it is canon until the user says so. It reconciles with `docs/UNDERGROUND_CAMPAIGN.md` and `docs/KHARUUN.md` rather than revising them, and every claim is labelled established, implied, proposed, disputed or an intentional open mystery.

**What it settles** (all previously undefined): the Burning, which no shipped line ever named; the Dominion's origin as a water-metering authority; why the deep city is off the census; what the Listeners' instrument is; the Choir; the identity of Vane as the surviving Listener teacher; and codex text for the three deep levels that `js/journal.js:81` lists without entries.

**Not done:** no codex rows were added to `js/journal.js` (the proposed text sits in `docs/lore/VEYRA.md` §7 for a later session); no dialogue was written; the `CANON.md` ledger lists eleven canon gaps and contradictions found in the discovery pass, one of which (Ngozi's market named Canopy Gardens in `economy.js`) is a code bug already recorded under "Problems and doubts".

## Also open

- Walk the Footings on a real phone; screenshots, budgets and independent QA for the stabilization work.
- Look at the things under "Problems and doubts", plus safehouse doors, Silt nodes and pads, time trial routes and medal times, the buoy at (1000, -600, 400) against the orbit lanes, how hard the Silencer is, the speed slider on real phone sizes.
- Then the roadmap: the rest of Phases 4b and 4c, then 5, then 3, then 6-9. Release to `main` only after asking the user.
