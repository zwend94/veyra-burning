# Mobile notification priority checkpoint

Isolated branch `fix/mobile-notification-priority` from `488d555`. The ambient Second Helping impound is explicitly routine at its radio call; routine radio, location arrivals, rewards and generic toasts share the compact mobile feed. Major mission events use explicit priorities; desktop routing remains unchanged. Mobile cards ≤3 visible, bounded queue and 3.2–4.6s fade start/≤5s expiry; no gameplay/save changes. Layout CSS reserves a right lane and major announcements are pointer-transparent.

**Executed**: `node tests/notification-priority.mjs`, `node tests/jobplay.mjs`, `node tests/veyra-campaign.mjs`, `node tests/prologue.mjs` passed, plus syntax and diff checks. The browser fixture now exercises 320×568, 390×844, 430×932 and rotated forms; **not executed** because Chromium wrapper target is missing; hosted main cannot test an unmerged PR. Actual overlap, all orientations, long-text readability and hardware acceptance remain pending. Do not treat CSS inspection as rendered evidence.

# QA report

## Next consolidated release QA (2026-12-27)

Exact combined #102, incremental stacked #106, #105 incremental after #100, #109 incremental after #105, #103, #104, #107 from main `5f74ea3`; local tested commit `c87adbca97f3f9702befece2e3103ba32a577c56` tree `91667f55e3546d9491ea47fac5fa2d570d89d344`. **59/59** clean `VB_JOBS=1 node tests/suite.cjs --tier=1 node- --json`, 270.666s, exit 0, no failures, retries, timeouts, incomplete jobs or baseline changes. Ten focused direct checks passed (asset-library, asset-places, zenith, kharuun-frontier, orbital-expansion, onboarding, prologue, saves, five-worlds, notification-priority); actual 107 manifest records and both batch checks, Zenith 91 leases acquired/released, physical fixture routes, Kharuun Acts IV–V and six settlement landings, new player prompts and preserved first-choice rewards, five planets and 20 directed travel routes, Format-2/scoped consistency. Stage main SHA verification performed after each squash. Post-suite #107 updates are doc-only; no runtime, test, asset or production config changes. Browser site previous verified HTTP 503 / upstream GitHub lookup 403, no actual hosted gameplay or hardware evidence; owner explicitly deferred environment-only gates. CI #108 separate, not counted green while browser stage pending. Sentry stays disabled. Vercel production before this docs release READY `57ea0f4`, not evidence of gameplay.

## Downstream combined release QA (2026-12-27)

Exact #98 `1dc6b61`, #99 `48b9714`, #100 `3eabe9b`, #101 `cfa160e` combined after #78 main `8529389` (tree `7413949`). Preserved additive QA/HANDOFF, all source runtime, union of branch-specific Vercel preview rules, and both Chandra GLB asset and telemetry browser config snapshot requirements. Initial `VB_JOBS=2 node tests/suite.cjs --tier=1 node- --json` **56/58 failed**, exit 1, economy first-attempt timeout 170s under contention (unchanged source, retry 160.745s) and Chandra failed-capital fallback count 20 vs 16 (retry passed). Neither counted clean. Reordered mocked GLB refusal before separately isolated late-cancel scenario; added explicit fresh 404 assertion while retaining all fallback/model-count and late-release checks. Runtime and all baseline/thresholds unchanged. Three repeated direct Chandra tests passed. On corrected exact tree `225746745fd8281c4c7f4414cfcca83b5980a692`, **58/58 clean** `VB_JOBS=1 node tests/suite.cjs --tier=1 node- --json` in 476.054s; zero failures, retries, timeouts, incomplete jobs or baseline updates; economy 153.522s, Chandra 6.930s. Nine targeted checks passed before suite (telemetry, notification-priority, zenith, five-worlds, asset-library, chandra, chandra-orbit-immersion, metro, saves). Zenith 36 acquired/released GLB leases, existing connected shops and actual geometry; five distinct map palettes and bounded disposal; telemetry opt-in/development receipt/privacy/disabled production; HUD semantic routing/bounded expiry. No rendered or physical-device claims. Browser handoff timed out twice despite owner sign-in; required environment-only gates deferred by explicit owner authorization. All auto deployment records verified separately, no manual deploy. Earlier failed run remains evidence of actual initial issue, not hidden.
## Current reconciliation pointer (2026-12-27)

No new gameplay tests were run for the documentation-only reconciliation. The core reference tree #97 passed 55/55, with ten focused checks; the sequential core release's runtime and tests were compared byte-for-byte. #78's corrected combined candidate passed 56/56 with no baseline or threshold changes; the initial Chandra fixture readiness race and correction remain recorded in its checkpoint below. These are candidate-specific results, not visual/device acceptance. Production READY is recorded independently in [release checkpoints](docs/RELEASE_CHECKPOINTS.md). Historic draft headings and prior quota observations below describe their original test sessions, not current branch or deployment state.


## Core sequential release acceptance (2026-12-27)

Owner accepted the verified deterministic tree and explicitly deferred browser/hardware gates for these four PRs only. Exact review-only #97 tree `59b0589609ceb41ab065f9976fc66040e8024dbc` passed `VB_JOBS=2 node tests/suite.cjs --tier=1 node- --json` **55/55** in 217.372s, zero retries/failures/incomplete/timeouts/baseline changes; targeted saves/concurrent-slot, five-worlds (20 directed routes), Zenith (18 actual leases acquired/released, six shops), asset-places, commerce, Chandra narrative/orbit, mission cinematic integration, flight-hud and relations all passed. Actual source release sequence #95 c55c71d, #96 97d6d06, #94 947326d; each fetched tree matched the rehearsal. #91 sequential reconciliation preserves both QA/HANDOFF sections and has runtime, test sources, CSS, index and assets byte-identical to #97; only docs and preview config differ, no new untested runtime. Hosted main browser inspection after owner authentication and one recovery timed out (32.88s and 32.92s, both kernel resets), no alternate connected computer or installed Playwright binary. No new browser/device test claimed. Required hosted gameplay/actual rendered and physical hardware evidence deferred, not discarded. Sentry and Dominion/other later PRs excluded. Vercel production last verified READY 939ac7d, no manual deploy.

## Chandra immersion reconstruction (independent feature)

- Base main `0d1215b`; integrated exact narrative worker `9bfa7a4` and orbital worker `17cb5f7`. Final `node tests/suite.cjs --tier=1 node- --json` **55/55 passed**, 74.666 s, zero failed, incomplete or timed-out checks, unchanged baseline. The three Chandra jobs passed (3.558 s surface, 2.517 s narrative, 1.233 s orbit). Final additional browser-only hardware-budget rows were syntax-checked; no acceptance claim. Reconciled with main `488d555` (#93), preserving mobile flight CSS and both QA/hand-off sections. Repeated complete Tier1 on reconciled tree: **55/55 passed**, 82.844 s, zero failures/incomplete/timeouts or baseline changes.
- Independent source/geometry critique of first pass found lake disc terminated within depression, full transit shelter collider prevented access, and all-nine model fallback would suppress unrelated districts. Final tests cover dry 100m shoreline edge, wet landing denial, actual walk-under and original/regional/academy/culture `moveBody` routes, district-scoped near-only actual GLB mounts/failure and release (190m/240m), late cleanup, preserved saves/campaign branches, optional quest rewards and cue gating, two registered orbital docks and persistent survey. Static procedural mesh count surface 51,300 triangles/9 draws, Parallax 35,756/12; excludes loaded GLBs/crowds/full-frame. Separate manifest cost and limits in [Chandra immersion](docs/CHANDRA.md#physical-surface).
- Browser smoke attempted on current source; local Playwright Chrome absent, /usr/bin/chromium wrapper underlying binary absent. Public cloud browser booted older live production predating Chandra. No baseline or after screenshots or physical device/GPU/heap claims; do not call rendered acceptance complete. Added Chandra rows to existing hardware budget fixture with ceilings unchanged.
- No merge/deploy authorized. See [remaining acceptance](docs/CHANDRA.md#outstanding-acceptance-and-scope).
## Overnight Hour 12 — combined stabilization (2026-12-27)

Exact local candidate tree `943e34a8b18cd264861ff3fabd16185129b9c4af` combines #91 b0ca201, #95 c3ad797, #96 0b1f832 and #94 77a26e6, based on main 488d555. Additive documentation conflicts only; no production changes. `VB_JOBS=2 node tests/suite.cjs --tier=1 node- --json` **55/55**, exit 0, 123.066 s, 0 failures/incomplete/timeouts/baseline updates. On #91-only tree 63a3cd0, targeted saves, five-worlds, commerce, mission-cinematic-integration and flight-hud all passed. #78 8d4d3b8 excluded (combined main.js/suite/vercel.json conflicts, missing landmark IDs and proposed canon). No code defects reproduced on the candidate. The GPT development site required ChatGPT password or one-time code; hosted commit/WebGL/GLB/console/gameplay not verified. Earlier #95 software-browser evidence is exact-branch only; hardware, actual hosted five-world/Zenith traversal and full Tier 3 pending. Production alias remains READY 939ac7d; main has no verified client Sentry SDK. Full [ledger and remaining release gates](docs/OVERNIGHT_IMMERSION_LEDGER.md#cycle-12--dec-27-0909-cst-final-stabilization).

## Overnight Hour 11 — shared merchant quantity limits (draft #91)

Five focused Node jobs passed: `commerce` (133 checks), `econ` (29), `items` (39), `saves` (50), `five-worlds` (all 20 directed travel routes). New tests include two remaining hold units, full pack, rising commodity buy price with read-only quote, actual feasible buy, and quantity bounded by local merchant purse. Existing trade ceilings and atomicity pass unchanged. Module syntax and diff clean. Browser acceptance: open a regular vendor, cargo merchant and commodity trader through ordinary interaction, use Max with limited credits/hold/purse and verify correct successful quantity; inspect market labels, portrait and landscape touch layout, save/reload; run `node tests/shop.cjs` and `node tests/shop.cjs touch`. Browser and hardware unavailable; no full-suite/device/visual pass claimed.


## Overnight Hour 10 — earned Habes cinematic reflections (draft #91)

Five focused Node jobs passed: `tests/habes.mjs`, `tests/mission-cues.mjs` (71 cues), `tests/mission-cinematic-integration.mjs`, `tests/campaign-cinematics.mjs`, `tests/saves.mjs`. Actual Quiet Isle dialogue exposes the matching scene after the reception choice, rejects stale out-of-range callbacks, and leaves reward/state unchanged. Director rejects incomplete evidence; both branches, skip/completion, reduced motion and Format-2 seen history pass; existing rail and cancellation/recovery coverage unchanged. No browser or physical-device result: on exact-head preview complete Crown, mediation, liaison and both reception choices through natural inputs; revisit Dara, view each matching scene, inspect portrait/landscape framing and subtitles, skip/recover and confirm no repeat invitation after reload; run existing campaign cinematic browser tests and current hardware budgets. No geometry/assets/physics changes; no rendered measurement or full-suite claim.

## Overnight Hour 9 — two-world charter continuity (draft #91)

Four focused Node jobs (`elyndra`, `saves`, `five-worlds`, `mission-cues`) passed. Actual Sere interaction tests incomplete/invalid Kharuun records, three earned custody precedents, off-range stale click, unchanged local recommendation options/flags/credits/save count, then actual Format-2 reload with shared custody and a completed charter. No reward, new mission stage or new cinematic. Existing 69 cues, 20 travel directions, and static Elyndra fixture retained (89,762 triangles, not GPU acceptance). Module syntax and diff checks clean. Natural browser acceptance: finish Reach Act III, travel to Crownwater, open comparison during final charter discussion, return to choose, save/reload and revisit Sere; verify no additional reward or altered outcomes. Browser/device/full suite not run.

## Overnight Hour 8 — persistent people across worlds (draft #91)

Four focused Node jobs (`relations`, `habes`, `saves`, `five-worlds`) passed. Earned contacts are read from the existing relationship records, with registered names/worlds, repaired-neutral history, no unearned names, duplicate registration or malformed/unknown record exposure. Actual Habes dialogue events and Veyra fixture relationship survive Format-2 round trip and region unload/orbit switch with unchanged roster. JS and character browser fixture syntax, diff clean. Browser fixture checks the Factions panel shows both worlds but not unearned contacts, and portrait/landscape fit. Natural acceptance: develop relationships through Veyra and Habes quests, return/travel/save/load, open Character > Factions on desktop and mobile; run `node tests/character.cjs`. Browser unavailable, no browser/device/full-suite or hardware budget pass claimed. No thresholds, rewards or save layout changed.

## Overnight Hour 7 — scenic flight presentation (draft #91)

Four focused Node jobs (`flight-hud`, `five-worlds`, `universe`, `input-aim`) individually passed. Bounded nearest two public region labels on local campaign surfaces exclude mission/waypoint duplicates, other zones and current/underground regions; five-world datum telemetry hides in orbit or nonflight modes. Module syntax, `node --check tests/mobile-flight-layout.cjs` and diff clean. Browser fixture now asserts Veyra surface vs orbit altitude visibility, not executed. Natural desktop/mobile acceptance: fly normally through each world, approach two public regions, set a waypoint, confirm no duplicate and objective retained, then ascend/descend and confirm datum readout and existing controls at four mobile viewports; run `node tests/mobile-flight-layout.cjs` and existing hardware budgets. No rendered, device or full suite claim.

## Overnight Hour 6 — Habes, The Open Invitation (draft #91)

Four focused Node jobs (`habes`, `saves`, `five-worlds`, `relations`) passed, including two liaison paths/outcomes, actual envoy/Dara dialogue callbacks, objective progression, deferred/off-range/stale callback rejection, once-only relationship effects, Format-2 round trip and malformed optional state. All three Crown endings, service trust and reward paths preserved. Existing static geometry fixture 22 draws, 52,648 triangles, 348 colliders; no hardware claim. Syntax and diff checks clean. No browser, physical device or full-suite acceptance. Natural-input route in [Habes](docs/HABES.md); no performance ceiling modified.

## Overnight Hour 5 — shared civic passage (draft #91)

`node tests/five-worlds.mjs`, `node tests/mapdata.mjs`, `node tests/universe.mjs` and `node tests/saves.mjs` passed individually. Five actual world registrations, all 20 directed remote routes, symbolic-distance-independent skip eligibility, preserved prologue restrictions and local distance gates, remote chart rows/cards, no local remote-waypoint action, callback and blocked-travel behavior covered. Module syntax and diff clean. Browser route to verify later: from each registered orbit open the chart, select a remote world, confirm visitor notes and no false local waypoint/distance, use Skip drive, then chart and dock at its actual public station or descend. Repeat docked, mobile portrait and landscape; no browser or physical device acceptance measured. No thresholds or save format changed.


## Overnight Hour 4 — Elyndra, The Unpublished Interval (draft #91)

Four focused Node jobs (`elyndra`, `saves`, `five-worlds`, `mission-cues`) passed, including actual dialogue handles, both outcomes, required field study/marker progression, stale/out-of-range callback, malformed state and Format-2 reload; no extra choice payout or altered charter. Existing static scene peak 89,762 triangles; no rendered, browser, device or full-suite claim. Remaining: natural desktop/mobile play through accept, both studies, two witness conversations, ferry/ship round trip, conclusion and save/reload, with existing hardware thresholds. Browser runtime unavailable; no retry.


## Overnight Hour 3 — Kharuun, The Spare Strips (draft #91)

- Focused Node runs passed: `tests/kharuun-reach.mjs`, `kharuun-state.mjs`, `saves.mjs`, `five-worlds.mjs`, `mission-cues.mjs`; module syntax and diff whitespace clean. All three Reach custody variants, both weir histories, both proposed strip allocations, defer, objective/marker, stale/off-foot callbacks, save/reload, trader standing and ordinary shop availability checked; no incremental credits. Existing one-time survey payout, three clues, Dustrunner bidirectional road fixture (391 clearance samples; 7.51% measured max grade), 20 chart directions and 69 optional cues preserved. Invalid optional state removed without changing unrelated flags.
- Actual browser route still required: after Act III field survey, return to Maera, accept optional work, follow market marker to Perr, defer/reopen, make each decision on copied slots; continue, leave/return and check Hadda and market. Existing hardware budgets unchanged; no new geometry, assets or flight code. No rendered/browser/physical acceptance or full-suite claim this cycle.

## Taller mobile flight throttle, Roll and Flip on the right (branch fix/mobile-flight-throttle-right-maneuvers, 2026-12-27)

- Owner request: taller flying throttle on phones, and the two buttons above the left side (Roll and Flip, shown under More or when a lesson names Roll) moved back to the right. CSS only (`css/style.css`, flight rules). Portrait: Speed slider 70px to 128px; Roll and Flip in a row above Land; the marker lane's bottom reserve is 272px in all portrait states (was 208px closed, 266px expanded). Landscape: Speed slider 104px to 150px; Roll and Flip above Land, inside the existing right reserve, so the left reserve no longer widens when More opens.
- Run: JS syntax check of every module (clean); `node tests/flight-hud.mjs` passed. Before merge, on this branch's tree: `VB_JOBS=2 node tests/suite.cjs --tier=1 node- --json` **53/53 passed** (60.1s), no failures, timeouts or baseline update. Control rectangles for 390x844, 320x568, 844x390 and 568x320 were computed from the CSS values (no overlaps, all inside the viewport and outside the marker lane), not measured in a browser.
- Not run: `tests/mobile-flight-layout.cjs` (extended with right-side Roll/Flip and slider height checks) and every other browser job: Playwright cannot download a browser in this environment. Not tried on a physical phone.

## External asset work integration (#89, #88, 2026-12-27 UTC)

- Owner conditional approval: combined exact implementation tree `ff894b54e291034bf636f3a5a733c088ea8c1675` based on `bdd80d0` includes original #89 landmark kit `a5d7b73` and #88 in-world dressing `e09c54c`. `VB_JOBS=2 node tests/suite.cjs --tier=1 node- --json` **53/53 passed**, 87.969s, no failed/incomplete/timeouts or baseline updates. `node tests/asset-library.mjs`: 93 entries, real model decode, existing per-file/scene/residency caps passed; registry regeneration exactly unchanged. `node tests/asset-places.mjs`: actual placed-model collision/clearance, near-only mount, lifecycle, failure fallback, space hull/mission clearance and disposal passed. Five-world and narrative tests retained.
- External #89 recorded software-WebGL rendering of six new workbench sets; no physical device or actual city placement claimed. #88 adds actual placements in Kharuun and Veyra/Kharuun orbit; actual phone frame time/full browser/device acceptance remain open. No budget thresholds changed. #78 explicitly remains WIP and unmerged; landmark IDs are not interchangeable with its placeholder slots. Production Vercel rate limit remains.

## Independent corrective integration audit (2026-12-27)

Base `488d5555259f9df4114398c762fb804e06e270d0`. GitHub lists 35 merged PRs in #57–94, with #78, #91 and #94 still drafts. The production alias resolved to READY deployment `dpl_B9uw2sY6rPcjFJAV1cguzeEXWbrh` at `939ac7d` and returned HTTP 200. Vercel reported daily deployment-quota failures in the outstanding PR history. GitHub Actions returned no runs. The scoped Sentry project returned no issues matching `level:error` in 30 days. The game source has no Sentry SDK, so this result gives no crash-free coverage.

| Severity | Reproduction and repair |
| --- | --- |
| P0 | A stale tab could overwrite another tab's campaign save. Timestamp comparison also missed different writes in the same millisecond and restored older backups. The slot writer now checks the revision it observed, keeps the newer bytes and offers export from the older session. Explicit imports and backup recovery still work with Format 2. |
| P1 | The stock browser round trip failed twice with “Missing skip offer for Veyra”. On the first map frame in Kharuun orbit, the player position still contained surface coordinates. The atmospheric transition now publishes the ship pose before returning control. |
| P1 | A second fade could clear the atmospheric fade timer without resolving its promise, leaving `G.crossing` set. Superseded fades now settle as canceled. Atmospheric travel, taxis, lifts and doors honor cancellation. The round-trip browser test interrupts the first climb, confirms the lock clears and retries on the same craft. |
| P2 | Graphics changes disposed the compositor and cinematic pass but left bloom render targets and the output pass allocated. Quality rebuild now disposes each old pass. A Chromium fixture observed two calls each to bloom and output disposal across Medium, High and Low. |
| P2 | Entering Kharuun and the Veyra/Kharuun orbits acquired every placed model even when most were outside draw range. Proximity loading now preloads nearby GLBs, drops distant leases and collision, and releases late completions. Existing placement coordinates and shared budgets are retained. |
| P2 | Repeated approaches to Long Patience grew the friendly ambient escort count from four to eight to twelve. They had been exempted from the ordinary distance cull. Leaving the patrol range now removes that patrol's persistent ships. The browser regression verifies counts of 4, 0, 4, 0 and 4. |
| P3 | Browser fixtures now distinguish Elyndra's interaction label from its key hint and Chandra's temporary campaign handles from its three persistent hangar terminals. The Habes fixture advances the actual dialogue before choosing the witness role. The galactic design snapshot now records the three merged local campaigns and save fields. The historical document inventory counts were corrected. |

`VB_JOBS=2 node tests/suite.cjs --tier=1 node- --json` passed **53/53 in 143.568 s** after the runtime repairs, with zero failures, timeouts, incomplete jobs or baseline changes. It covered all five registrations, 20 directed interplanetary transfer routes, campaign and ending fixtures, prologue checkpoints, orbital dispatch and fleet state, pedestrian/road/collision fixtures, Format-2 recovery, commerce, RPG progression, residences, companion conditions and shared asset integration. An independent data matrix reached all 69 shipped cue IDs through eligible saved outcomes, checked populated dialogue and confirmed no historical prologue invitations. That matrix used representative save states. Full browser playback of each authored cue remains open.

Software Chromium passed the desktop prologue through the briefing, battle and escort retry, chart and descent, relay defense, debrief, Continue and return to Halden. The command bridge and Valech close-up were inspected in the rendered scene. Other passing browser checks included campaign cinematic skip and Continue, #93 touch HUD layout at four viewports including simultaneous controls, primary fire across inputs with a simulated gamepad, the interrupted and successful Veyra–Kharuun atmospheric/skip round trip, and Chandra chart skip, descent and surface/orbit recovery. An Ashwater browser scene mounted 27 nearby placements from the real GLBs and released the group on return to Veyra.

A separate low-detail Chromium session used fixture placement at real interaction points and keyboard input with the live dialogue UI. It completed Chandra's sunset reform, Habes's public audit and Elyndra's sealed-archive charter. All three final decisions were written to the real localStorage slot. The repaired Habes touch-profile browser job passed chart travel, descent, keyboard-piloted walking through the royal avenue, and touch input to open and accept the public audience. The desktop Habes job stopped on screenshot and runner timeouts. The selected desktop Elyndra job failed first on its fixture's key-hint assertion and then on a screenshot timeout. Its campaign passed in the separate low-detail session. Physical GPU and phone budgets, controller hardware and full Tier 3 release evidence remain open.

Compatibility was tested with Git merge simulations. #91 `b0ca201` and #94 `77a26e6` combined cleanly. #78 `9031cc7` retained the same `tests/suite.cjs` conflict it has against main. Its transport and Duet landmark placement remain its own integration. The Hour 11 shop quantity issue has a dedicated implementation in #91. Broader planetary content and The Convergence follow the approved roadmap. Release acceptance remains open.

## Final five-world narrative integration (2026-12-27)

- Owner-approved #90 content-only delta beyond its #87 stack applied to current main `6f0f2ca`; 69 optional cues, Chandra/Elyndra/Habes registrations, #87 input recovery, repaired async Zenith test and peaceful Elyndra dispatch all preserved. Combined runtime tree `cf3b67fec50deda049654e1b4ff2aa1185ca2e26` passed `VB_JOBS=2 node tests/suite.cjs --tier=1 node- --json`: **52/52 passed** (82.629s), zero failed/incomplete/timeouts, no baseline update. Focused 69 cue gates, actual director skip/state preservation, five-world routes, and peaceful Elyndra dispatcher/field study regression passed.
- Original narrative and Hush revelation boundaries remain intact; no Convergence implementation. This is actual optional presentation and dialogue behavior, not verified rendered cinematic footage. Full natural browser/player routes, captions, screenshots and physical mobile/device GPU/heap performance remain unverified. Vercel production separately rate-limited.

## Five-world and campaign cinematic integration (2026-12-27)

- Owner-approved #85 reconciled with #83/#84/#86; #87 reconciled to all actual five planet registrations. Combined implementation tree `58e14707c0110e1d18f8938cfec7f05f69231ce8`, `VB_JOBS=2 node tests/suite.cjs --tier=1 node- --json` **50/50 passed** (86.369s), zero failures/incomplete/timeouts/baseline changes. New `tests/five-worlds.mjs` checks all five real planet registrations, twenty directed chart jump routes, four remote worlds per orbit, local-only arrival and simultaneous Format-2 local flags across scopes. Individual worlds' actual callback/collision/asset tests and cinematic input/skip/seen history checks also pass.
- Habes worker independently observed inherited `tests/zenith.mjs` fixed 40ms async decode timing failure. Integrated fixture now awaits actual computed model attachment to a bounded deadline and requires every expected lease, preserving all model IDs, draw/child caps and release assertions; focused test passed 18/18 acquired/released. No runtime Zenith changes, no baseline edits.
- Browser and device acceptance including all five worlds' ordinary control routes, visual quality and physical GPU/heap remain outstanding. Vercel build quota prevents live deployment.

## Elyndra and Chandra integration (2026-12-27)

- Owner-approved #84 exact `d73f9e1` combined with main `07cf3e0` (Chandra and galactic canon), preserved both planetary imports, test lists and five-world roadmap. `VB_JOBS=2 node tests/suite.cjs --tier=1 node- --json` **47/47 passed** in 123.809s, no failures/incomplete/timeouts or baseline updates. Focused actual Elyndra and Chandra tests passed. Browser and hardware remain unverified.

## Galactic narrative and earned campaign scene implementation

- Tested content branch tree `6ab3942d11daf6a89e4e060a8a70710868c48f76` (`99d6a46`), based on exact #87 core `748b8f6` / Chandra `07cf3e0`, before this documentation-only checkpoint. `node tests/suite.cjs --tier=1 node- --json`: **49/49** passed (64.840 s), zero failed, incomplete, timeout, retry or baseline update. Later concurrently integrated planet branches are not included in this exact tree; re-run combined suite on release integration. Prior 56-cue local director composition also passed 49/49; independent pre-foundation cue branch passed 47/47 against #86. No gameplay baseline or existing tests weakened.
- `node tests/mission-cues.mjs` checks 69 unique stable IDs, local chapter/calling/quest/custody/ending guards, two explicit earned crossworld comparisons, invalid and old records, no early Hush reveal, actual returned source flags unchanged, no API fallback, zone/danger/context and post-dialog deferral. `node tests/mission-cinematic-integration.mjs` uses the actual director and save parser (renderless engine/modal fixture): branch-specific playback, normal camera preserved, mobile portrait/reduced-motion render fallback, skip and return, persisted bounded seen array only, stale zone cancellation and unchanged source credits/gameplay. Existing `node tests/veyra-campaign.mjs` and `node tests/kharuun-state.mjs` now exercise actual Hale/Hadda dialogue paths, selecting the new optional cues after committed endings while proving source saved state/credits unchanged. All prior case/recovery checks retained and passed.
- Browser/physical device **not run**. On device-backed machine run `VB_HARDWARE=1 node tests/campaign-cinematics.cjs`, `VB_HARDWARE=1 node tests/campaign-cinematics.cjs phone`, existing `VB_HARDWARE=1 node tests/suite.cjs --tier=2 prologue-desktop prologue-phone story-a story-b story-c story-d underground kharuun kharuun2 planet-travel kindling --json`, and desktop/phone budgets unchanged. With ordinary inputs, select one optional cue after each local completion as listed in [master narrative matrix](docs/GALACTIC_NARRATIVE_CINEMATICS.md), choose skip/finish/reduced motion and return, compare player location, objective, credits, choices and save slots. Check long NPC menus and touch focus; no cue during actual hot Veyra tasks, no offworld block from a suspended Veyra job, no scene before the protected reveals. Verify actual camera line framing and captions at each venue, and record screenshots/observed limitations. No claim of new rendered cinematic footage or original music asset. No merge/deploy performed here.

## Campaign cinematic infrastructure (Phase B)

- Frozen branch reconciled to main `07cf3e0` (five-world canon #83, Chandra #86). Final `node tests/suite.cjs --tier=1 node- --json` **47/47 passed** (78.886s) on code checkpoint `98128a0`, zero failed, incomplete or timed-out jobs, no baseline changes. Prior Chandra-integrated run also passed 47/47 (74.820s). Direct controller/input checks passed after reproducing and fixing delayed pointer capture arriving while a cinematic already owns input: capture immediately releases without synthetic Pause or improper reacquisition. Targeted tests verify copied/namespaced bounded cues, actual Three camera, static fallback, busy/wrong-zone rejection, cancellation/dismissal/skip/duplicate completion, bounded Format 2 history, independent slots, stale modal and async pointer recovery. The actual main/UI path is covered by a written browser fixture, not simulated as a browser pass.
- Existing prologue remains independent; new controller has no content/mission advancement or rewards. No geometry, actors, audio or GPU target. Existing local Chromium executable unavailable; no install retry. Actual desktop/mobile/browser input, screenshots, hardware budgets and authored cue acceptance remain open. See [API and browser commands](docs/CAMPAIGN_CINEMATICS.md). No merge/deploy.

## Chandra and five-world canon integration (2026-12-27)

- Owner-approved #83 doc-only and #86 Chandra, combined current main `0f4a8ed` plus exact #86 `8c133aa`. All prior canon retained; only handoff insertion conflict. `node tests/suite.cjs --tier=1 node- --json` **46/46 passed**, 75.042s, zero failed/incomplete/timeouts, baseline unchanged. Browser and hardware remain unverified.

## Chandra playable fourth-planet checkpoint

- Reconciled `feature/chandra-development` to owner-approved main `f9e8b50` (#79–82). `node tests/suite.cjs --tier=1 node- --json`: **46/46 passed**, 65.350 s, zero failed/uncompleted/timed-out attempts, no baseline change. Prior 46-check run also passed before the final regional/asset additions.
- New `node tests/chandra.mjs` (2.723 s in final suite): real planetary/orbit registration and recovery IDs, formatted save round trip with legacy flags intact, physical `moveBody` paths through both capital interiors and each authored regional road/hall, distinct scoped political branches and reward-once checks, local property and shared commerce, repeatable service and two-copy diplomacy delivery, physical station floors and clear receipt desk, actual four GLB leases mounted and late release on unload. Static authored geometry: surface 43,168 triangles / 5 draws, station 33,916 triangles / 6 draws (not full-frame/GPU/heap measurements). Existing mobile budgets unchanged.
- Attempted `node tests/chandra.cjs`: Playwright could not find its Chromium or fallback Chrome executable at `/opt/google/chrome/chrome`; no installation attempts or fake screenshots. New browser smoke and phone variant recorded but unverified; full natural-input planetary play, screenshots and hardware ceilings remain open. See [Chandra acceptance and remaining scope](docs/CHANDRA.md#validation-and-continuation). No merge/deploy authorization.

## Elyndra playable planetary checkpoint — 2026-12-27

Branch `feature/elyndra-development` reconciled with main `f9e8b50` (#79–82). `node tests/suite.cjs --tier=1 node- --json`: **46/46 passed**, 71.998 s, no unavailable/uncompleted/failed/retried jobs; no baseline updates. New `node tests/elyndra.mjs` assembles actual geometry and registrations, verifies six dry pads, spawn/merchant/NPC/research points, the dry collision body walk on the overwater floating observatory and through submerged pressure passage, scoped orbital docks, travel registration, all four acts by actual registered callbacks, final choice, reward, repeatable survey guard, residence/companion and format-2 round trip and unload/reload cleanup. Isolated maximum visible static terrain/region triangles 91,026, six minimum static draw calls and 279 collision boxes; not total GPU/frame/heap acceptance. Existing budgets and thresholds unchanged.

**Final expansion checkpoint:** repeated the same complete 46-job deterministic suite after adding six distinct physical evidence/report studies, leaf canopy and moving tidewings, Skyroot aqueduct/cascade, windowed underwater gallery, optional nearby catalog models and peaceful orbital recovery: **46/46 passed in 79.461 s**, no failures, incomplete jobs, timeouts, retries or baseline updates. Actual peaceful orbital operation progressed accept → approach → slow recovery → docked turn-in with no interceptor actors, correct station floor and exactly one reward. Wrong study answers never grant rewards; all six complete and persist. Each of the four unique catalog IDs used by six regional placements decoded/released under shared bounds (zero resident bytes after each). Final isolated static peak visible triangles 89,762 and 312 collision boxes, minimum six draws; these are scene counts, not total browser or hardware acceptance.

**Outstanding**: `node tests/elyndra.cjs` and `node tests/elyndra.cjs phone`, full through-input interplanetary round trips, orbit operations and dock/ship recall, mobile touch and portrait/landscape, screenshots and physical device budgets. Browser executable is missing (`/usr/bin/chromium` wrapper points to absent `/usr/lib/chromium/chromium`; Playwright cache absent); no repeated failed installation attempts. Fixture syntax checked only. Full Tier 3 and both hardware-backed `node tests/budget.cjs phone`/`desktop` (existing thresholds) plus Elyndra-specific surface/orbit scenes remain acceptance gates. No merge/deploy authorized. Compact six-region implementation is not commercial-scale art or full environmental depth. See [Elyndra checkpoint](docs/ELYNDRA.md).

## Four-PR release integration (2026-12-27)

- Owner approved ordered squash merges #79, #80, #81, #82. Tested exact combined implementation tree `c2d4cb8b5caf7de31977b2ddedc73416aeafdb46` on original main `efb7078`, with conflicts limited to additive documentation. `node tests/suite.cjs --tier=1 node- --json`: **45/45 passed** in 66.279s; zero failed, incomplete, timed-out attempts or baseline updates. Final release metadata is documentation-only. This corroborates the independent branch regression results below.
- Verified sequential main trees for #79, #80 and #81 match tested intermediate integration trees; #82 incorporates the full combined tree plus release documentation. Existing save format, loader budgets, gameplay and thresholds unchanged by integration.
- Browser, visual comparison, hardware and physical GPU/heap acceptance remain outstanding; no claim made. Previous public deployment was `939ac7d` (READY) and automatic production builds were rejected by Vercel build-rate-limit. Do not attempt repeated intermediate deployments; verify latest authorized main and deployment after cooldown.

## Cinematic Phase II integrated staging (2026-12-27 UTC)

- Branch reconciled with main efb7078; the sole subsequent main change after 329573b5 was CHANGELOG.md, with no gameplay/test change. Preserves #71 tutorial encounter and save behavior, #73 shared celestial registration, #70 assets, #72/76 theme/layout, and #77 pointer-lock retry and asset-loader budget/queue. No models, campaign, gameplay rules or accepted thresholds changed.
- Direct `node tests/prologue.mjs` tested every procedural shot across 4 aspect ratios, actual orbital camera-rail motion, reduced-motion stability, projected subjects, clinical reveal boundaries, original gameplay and registered descent trigger, checkpoints and isolation. Actual premium catalog asset tests exercise all six model leases, animation pose movement/freeze, all named cuts, atomic failure plus partial/late release. Maximum visible model mesh draws/triangles: fallback **34 / 46,280**, catalog **29 / 49,962**; existing limits remain <49 draws and <58,000 triangles. This is counted geometry, not GPU telemetry.
- Initial combined run 44/45 found the inherited asset library's camera-ray test assumed the old array schema; updated to inspect every new rail from start to end, not just an opening still. That test then passed on real catalog geometry. Final combined `node tests/suite.cjs --tier=1 node- --json` on reconciled 329573b5: **45/45 passed**, 60.633s, zero failures, retries, timeouts or incomplete jobs, baseline untouched. Actual per-viewport sight lines and receipt framing exposed portrait clipping; corrected camera widening and the room's envelope before the final direct prologue pass, no relaxed assertions.
- Browser executable absent in this environment (existing Chromium wrapper points at missing binary, no retry). No new browser screenshots or actual mobile/GPU verification. Existing earlier workbench offline images remain historical, not Phase II evidence. Exact proposed browser run in docs/PROLOGUE_HANDOFF.md; no merge/deploy.

## Kharuun orbit completion: Sundial Works

- Branch from `d2f7a7c`, reconciled with merged loader #77 `329573b`. Full Tier 1 `node tests/suite.cjs --tier=1 node- --json` **45/45 passed** (65.894s), no failures/retries/incomplete jobs; unchanged baseline. After adding local ring collision coverage, the targeted `node tests/orbital-expansion.mjs` passed again.
- Fixture checks four registered docks and saved-place scope, Sundial three pads, floor and clear corridor/contact positions, station ring collision, actual commerce purchase, two chart approach paths, ordered reads and speed rejection, no duplicate rewards, optional closed Act III witness, preservation of surface campaign state, and orbit handle cleanup. Existing tests cover the shared asset manifest, Format-2 parser/roster, both registered planet transitions and scoped orbit ledger.
- Browser/hardware acceptance outstanding. On a device-backed browser run `VB_HARDWARE=1 node tests/suite.cjs --tier=2 planet-travel --json`, `VB_HARDWARE=1 node tests/budget.cjs phone` and `VB_HARDWARE=1 node tests/budget.cjs desktop` (new Sundial hangar/orbital samples; thresholds unchanged). From a copied save, fly to Sundial, dock with ordinary input, walk to all three desks, trade and depart. Read Dustward Beacon and Pale Derrick in order, reload after the first read, return and confirm exactly 480 credits once; check the optional Reach receipt before and after a valid local Act III close and confirm 45 XP once. Leave and return to Kharuun orbit, check shared Veyra sky, native fallbacks, loaded library props and controls. Capture cockpit, approach and interior screenshots and desktop/iPhone/iPad usability; no browser or hardware pass is claimed.

## Asset load budget #77 integration (2026-12-27)

- Original PR parent was `201d4fd` (before #76). Direct pointer-lock regression was independently exercised against base `d2f7a7c` as well. Pre-reconciliation full deterministic `node tests/suite.cjs --tier=1 node- --json` **44/44 passed**, 60.432s; zero failed/retried/incomplete. Direct asset and prologue jobs passed. No baseline changes. Existing asset registry/GLB/scene budgets preserved; four concurrent loads, touch/low-memory distinct-model limits (8 MiB/150k triangles), desktop (24 MiB/400k) and existing reference-count/fallback tests passed.
- Reconciled actual Git ancestry with released #76 main `d2f7a7c56fc3686190d6d630d75036fe057e78b8`; inherited mobile layout and test job preserved, only handoff/QA conflicts. Final combined `node tests/suite.cjs --tier=1 node- --json` **45/45 passed** (59.434s), no failure/retry/incomplete; baseline unchanged.
- Independent renderless reproduction of the prologue browser fixture's line-108 failure mechanism on both the base main and #77, using the actual pointer-lock event handler: a delayed exit after real checkpoint retry emits the ordinary menu edge; while the modal-safe guard is active, killing the escort leaves stage at battle but zero living escorts. A normal unpaused step produces one new escort and one fighter, preserving credits and progression. Strengthened the browser fixture to resume an actual pause via UI if necessary, advance a bounded number of steps and require one *different* living replacement, one fighter and no frozen/open state. No gameplay or asset-loader changes to hide the assertion. This demonstrates the timing failure path, not proof that every previous intermittent browser failure had this cause.
- Browser rerun unavailable here: Chromium wrapper points at absent executable; no installation retry. The previous worker's browser results apply only to their own runs. Actual browser repeats and physical phone/GPU budgets remain outstanding. Keep `node tests/prologue.cjs desktop` as a required browser repetition when available. #77 pending owner approval.
- Station/metropolis asset supply is separate from #77 integration; use unique `tools/registry/<area>.mjs` modules per kit and preserve shared fallback/lifecycle contracts.
## Mobile flight HUD positioning

Flight-only touch layout: Up over Down and Boost adjacent to the steering/throttle cluster; largest Fire beside Missile/Target, Land separated by 22 CSS px, optional Roll/Flip behind More or a lesson. Safe-area edge offsets and viewport-adaptive marker lane; clamped waypoint arrows retain the direction toward their true projection, labels cannot paint outside the lane. Unsupported Missile and ground-only Hero/powers remain unavailable in flight. No input, vehicle, game state, save or desktop bindings changed.

Deterministic: `node tests/flight-hud.mjs`, `node tests/input-aim.mjs`, `node tests/galactic-noir.mjs`, syntax checks and diff check passed; targeted Tier 1 suite 4/4 passed. Browser/hardware outstanding: existing Chromium wrapper points to missing binary, no installed Playwright browser; no download retries. Run `node tests/suite.cjs --tier=2 mobile-flight-layout mobile-ux-phone --json` on an available browser; new job checks 390×844, 320×568, 844×390 and 568×320, both More states, in-viewport non-overlapping visible controls and marker lane, atmospheric/orbital screenshot checkpoints and independent simultaneous Up/Fire touch holds/releases. Verify physical safe areas on notched devices, touch reach/steering, throttle, landing/docking, and long waypoint labels by ordinary gameplay on iPhone/iPad. No browser or hardware pass claimed.


## Asset roadmap #70 release integration and registry capacity (2026-12-27)

- Reconciled the existing asset PR against owner-approved main `ec8454830d7ea2dbce6425356d46fd1832817294` (#75 Zenith, #72 Galactic Noir and #74 Kharuun orbit). Merge was clean; all prior files/tests retained. Browser/device verification waived as a gate for this release, not claimed as passed.
- Complete deterministic `node tests/suite.cjs --tier=1 node- --json`: **44/44 passed** (47.103s), zero failures, retries or incomplete jobs. Baseline unchanged, `git diff --check` passes. 980 static local imports checked, none missing.
- `node tests/asset-library.mjs`: all 63 real shipped entries (1,800,088 bytes total), hashes/geometry/credits and each existing workbench budget passed. New fixture exercised 80 unique synthetic registrations using the actual loader and a valid in-repo GLB payload, including index 79: no eager model fetch, 80 model requests and 80 disposals. Tested resident ceiling 64, lease ceiling 256, registry ceiling 256, 1 MiB manifest stream cap, rejection of duplicate IDs/oversized manifests, and successful reacquisition after releases. No per-GLB/scene budget changed. These are deterministic bounds, not mobile/GPU performance measurements.
- Vercel accepted #72/#74 combined production `939ac7d` (deployment `dpl_B9uw2sY6rPcjFJAV1cguzeEXWbrh`, READY and HTTP 200), but automatic deployment of #75's merged revision was build-rate-limited. Target only the latest separately owner-approved main after #70; no redundant intermediate deployment. #70 has not been merged at the time of this checkpoint; separate owner authorization required.

## Zenith Exchange release integration (2026-12-27)

Reconciled #75 against owner-approved/production READY main `939ac7d48ddb0b27a71af0090379130b437684a1` (#72 Galactic Noir and #74 Kharuun orbit; deployment `dpl_B9uw2sY6rPcjFJAV1cguzeEXWbrh`). Resolved handoff and suite registration conflicts, retaining celestial, theme, Kharuun orbital, and Zenith tests. Fresh complete deterministic `node tests/suite.cjs --tier=1 node- --json` **44/44 passed** (45.841s), no failures/retries/incomplete jobs, unchanged baseline. No browser or hardware acceptance claimed; owner waived these as release gates for the requested sequence. #75 remains pending owner squash approval.

## Kharuun orbit release integration with Galactic Noir (2026-12-27)

Reconciled #74 with owner-approved #72 squash commit `fd550897af19872397d94f1ea625bc86c07415b2`. Preserved both handoff and QA histories; no implementation conflict or baseline change. Fresh complete `node tests/suite.cjs --tier=1 node- --json` **43/43 passed** (46.115 s), no failures/retries/incomplete jobs. Browser and hardware remain outstanding, not mandatory for this requested release sequence. #74 is pending owner approval. Vercel rejected #72's automatic production build with a build-rate-limit status; the preceding public release remained on `8db5359` at time of validation. Do not imply that source merge equals deployment.

## Kharuun orbit: Copper Ledger regional checkpoint (2026-12-27)

- Base `fc660f0`, isolated feature/kharuun-orbital-expansion. `node tests/suite.cjs --tier=1 node- --json`: **41/41 passed**, 45.665 s; no failures, retries or incomplete jobs. `node tests/orbital-expansion.mjs` passed direct and in suite. Earlier scoped run: 10/10, 9.201 s. Baseline unchanged.
- Real Copper Ledger station geometry with three pads, continuous hangar route and all three reachable counter anchors; approved ordinary dock decision and scoped save recovery. New merchant's real purchase decremented stock/credits once. Optional water-witness contact is inaccessible until Ashwater's account is closed; saves exactly once. Independent commercial receipt dispatch reuses existing recovery, rejects excessive speed and survives encounter reset; reward once. Three prospect discoveries persist with prior water manifest and Red Lintel records. New chart approach corridors verified clear of instanced rock collisions; the pre-reconciliation low-resolution Veyra proxy was verified as visual-only; this branch now removes it in favour of merged #73's shared sky. Existing fleet, prologue, Kharuun regional and saved-state regressions passed. Up to five passive ambient ships; validated type variety/cap/unload. Field resources and handles clear on repeated load/unload. This is not a rendered playthrough.
- Hardware/browser unavailable: installed Chromium wrapper points to missing executable and no cached Playwright binary; did not retry installations. Existing planet-travel smoke now checks Copper Ledger chart/pads, discovery, and shared sky change through both orbits; added Copper Ledger flight and hangar samples to budget.cjs (unchanged thresholds). On hardware run `VB_HARDWARE=1 node tests/suite.cjs --tier=2 planet-travel orbitrespawn orbital hangar saves kharuun kharuun2 budget-phone budget-desktop --json`. Actual input: skip from Veyra to Kharuun; turn toward distant Veyra and confirm celestial framing; chart/skip to Copper Ledger, dock, walk each counter, browse/buy/repair, exit and undock; complete new receipt, all three discovery points and closed-account witness, leave/return/reload each reward once; verify both directions of atmospheric/orbital transfer, old tender and lighter; capture exterior/interior/asteroids on desktop and physical phone, check traffic and resource ceilings. No claims of measured browser/GPU/heap acceptance.
- Reconciled against merged shared-sky PR #73 at `8db5359`. Removed the duplicate Kharuun-specific distant planet proxy entirely and preserved #73's registered celestial bodies, Kharuun local globe unload, shared visual and travel/marker behavior. Direct `node tests/orbital-expansion.mjs` and `node tests/celestial.mjs` passed. Final combined Tier 1: **42/42 passed**, 45.607 s, zero failures/incomplete; tests/baseline.json untouched. The updated browser round-trip fixture checks the actual shared sky switching distant planets.
- No campaign, UI skin, shared main/space/merchant, models, or baseline changes. Do not merge or deploy this separate draft without owner approval. Wider orbital parity and further unique hulls/locations are open.
## Galactic Noir UI theme

Theme-only branch `feature/galactic-noir-theme` from main `fc660f0` (#71). Changes are CSS tokens, embedded UI styles, Canvas map/radar paint colours, icon/manifest/browser chrome and docs. No world assets, geometry, game difficulty, input handling, campaign, save-format or rendering pipeline changes. No baseline updates.

- `node tests/suite.cjs --tier=1 node- --json`: **PASS, 42/42**, no failures or uncompleted jobs, 43.567 s. Includes `node-galactic-noir`, actual prologue deterministic regression, objective dismissal, aim key, save/asset/surface/orbit regressions and syntax. The test checks eight exact approved values, Canvas/CSS token equality, marker roles, action/hostile states, theme link/metadata and WCAG luminance for twelve role pairs.
- Reconciled #72 with main `8db5359` (#73 celestial rendering): resolved adjacent QA sections and test registration without discarding either. Combined `node tests/suite.cjs --tier=1 node- --json`: **PASS 43/43**, 46.048 s, zero failed or uncompleted jobs, including both `node-celestial` (794 ms) and `node-galactic-noir` (101 ms). Celestial implementation and tests match main byte-for-byte; baseline unchanged.
- `node tests/galactic-noir.mjs`: passed again after reconciliation and the final title text-shadow readability refinement. Ratios on authored surfaces: primary action 5.31:1, hover 6.25:1, navigation chip 11.71:1, secondary text over a 92% plate on pure white 5.98:1, primary 12.63:1, story purple 4.69:1, friendly 8.79:1, danger label 5.97:1, mobile control on worst white behind its 84% plate 9.66:1, warning 12.95:1, hostile glyph on opaque map surface 3.75:1 (non-text threshold 3:1), focus ring 8.57:1. These are deterministic authored colour-pair calculations, not WCAG certification of the moving game scene.
- Browser comparison **not run**: the attached computer has Playwright but its Chromium executable and actual system Chromium/Chrome binaries are absent. Prior installation was blocked; not retried. No protected preview bypass or fabricated screenshot. No physical hardware claim.
- For remaining acceptance on an available browser, capture identical before/after states in separate `8db5359` and theme worktrees with `node tests/mobile-ux.cjs desktop`, `phone` and `phone-wide`; these capture title, briefing, ground, court subtitle, flight and orbit. Keep dated copies of `tests/shots/ux-*.png` before rerunning. Run `node tests/suite.cjs --tier=2 map shop prologue- mobile-ux- quality --json` and inspect map/route/hostile/ally labels, keyboard focus, menus/settings, character/inventory/commerce, loading, dialogue and warning states. Verify both mobile orientations and three quality levels without changing input/layout. Existing hardware-dependent checks and full release suite remain pending. No merge/deploy authorization.

## Shared celestial rendering (feature/celestial-rendering)

- From main `fc660f0`. `node tests/suite.cjs --tier=1 node- --json` **42/42 passed**, no retries or incomplete jobs, baseline unchanged. The new `node tests/celestial.mjs` covers the two real registrations, opposite sighting directions, markers on the drawn planet, a stand-in third world and moon, 200 rounds of zone changes with no new objects, geometry or textures, the skip-drive swell and both surface maps. One intended assertion change in `tests/orbital-expansion.mjs`: Kharuun's local globe now leaves with its orbit instead of returning to Veyra orbit.
- **Offline pictures, not gameplay:** [desktop size](docs/celestial/offline-desktop.jpg) and [phone size](docs/celestial/offline-phone.jpg) run the game's own sky, planet and celestial shaders and surface maps in a software OpenGL 4.5 renderer (Mesa llvmpipe), with its tone curve but no ships, stations, HUD or post-processing. They show the shaders compile and each planet is identifiable from the other's orbit. They are not WebGL, browser or device evidence.
- **Not run:** every browser test, including `planet-travel`, `orbital`, `orbitrespawn`, the prologue jobs, `quality` and both `budget` passes; play by input on desktop or phone; flight into the jump, docking and atmospheric transitions in the running game. No browser is installed here. Expected cost in orbit: one draw and two triangles per distant planet and one texture per planet seen (at most 256×128); Veyra orbit no longer holds Kharuun's 12,500-triangle globe. Budgets are unchanged but unmeasured. The first sight of Veyra paints its map once (about 140 ms in Node here at 256 wide, less on quality 0), at the moment of the jump.

```sh
VB_HARDWARE=1 node tests/suite.cjs --tier=2 planet-travel orbital orbitrespawn hangar saves kharuun prologue- primary-fire quality --json
VB_HARDWARE=1 node tests/budget.cjs phone
VB_HARDWARE=1 node tests/budget.cjs desktop
```

## Easier Uncounted Run onboarding (2026-12-27)

- Base main `be7a144d3bebba7900b672357b82e81e6304cc4a`, preceding production `dpl_G8LRfqVhrztnqoivPKud8qUaP9pe` READY. Owner authorized scoped release after deterministic validation.
- `node tests/prologue.mjs`: passed. One fighter, no duplicate/reinforced actor during retry or learning window, initial six-second grace; ground encounter exactly one raider and one drone with an initial grace and slow airborne movement. Idle checks at 9 seconds in flight and 12 seconds on ground leave the pilot alive. Both ground targets must be cleared; actual input completes flight and ground lessons, shuttle-loss and defeat recover, chart/arrival/checkpoints, receipt, close/skip and independent Format 2 slots preserved. Normal fighter and ground archetype stats and flags checked unchanged. The new grounded actor initially left its death animation in the cinematic root; cleanup now retains its handle until scene disposal, verified by the original zero-actor assertion.
- `node tests/suite.cjs --tier=1 node- --json`: **41/41 passed**, 43.247 s, zero failures, retries or incomplete jobs. Browser fixture roster/target selection updated; no baseline changed. Real browser/mobile and physical hardware acceptance not run (existing local Chromium binary unavailable); no installation retried. No broad campaign balancing or cinematic Phase II changes.
- Phase II integration must retain the scoped actor flags, updated roster, cleanup and regression assertions described in [prologue handoff](docs/PROLOGUE_HANDOFF.md#owner-approved-introductory-difficulty-adjustment).

## Five-PR release integration (2026-12-27)

- Owner explicitly authorized deterministic-only release of #65, #68, #67, #66, #69, in that order. Baseline main `fd85fee2dec93e8414877a4c386df13686932418`; prior READY Vercel production `dpl_GKuDDjgvvBH6SQbGeM9suiJXJACg` retained for rollback.
- Temporary combined branch `integration/release-65-68-67-66-69`, tested implementation tree `066d585fa83cb5a022fce0b26bf2a2faf6f7cc7e` (subsequent release notes only): `node tests/suite.cjs --tier=1 node- --json` **41/41 passed**, 58.055 s, zero retries, failures or incomplete jobs.
- Reconciled documentation and test registrations, preserving both Kharuun Reach and Glassway browser fixture registrations and both new UX Node checks. Glassway capture uses the sole Begin story plus explicit skip, retaining a backward-compatible before-shot path. Main wiring retains both urban map areas and saved keyboard binding. 906 static relative import references checked, zero missing. `git diff --check` passes; tests/baseline.json unchanged.
- Separate direct runs: `node tests/saves.mjs`, `node tests/asset-library.mjs`, `node tests/kharuun-reach.mjs`, `node tests/input-aim.mjs`, `node tests/objective-tracker.cjs` all passed. Combined format-2 migration and actual backup restoration preserve independent slots, campaign, planetary, parking and orbital data. Asset registry verified 31 GLBs, 785,912 bytes, manifest hashes, loader and each set's budgets (bridge 9,272 triangles/20 draws). Dustrunner roundtrip 658/657 frames, Act III options and rewards, shared surface/chart and distinct orbit passed.
- Browser gameplay and physical hardware acceptance explicitly waived as release gates by owner for this deployment. No new combined browser or physical-device tests claimed. The asset worker's own software browser checks apply only to its tested tree. The full Tier 3 browser suite, production gameplay, device budgets, visual HUD and comparative screenshots remain outstanding. Retain all exact commands and original limits below and in component handoffs. The reported underground object visual remains unidentified/unreproduced. Cinematic Phase II workstream excluded.

## Integrated milestone 1–7 release verification (2026-12-27 UTC)

- Verified main fd85fee2dec93e8414877a4c386df13686932418 (#57–#64 developing releases merged; #62 narrative only); Vercel production deployment dpl_GKuDDjgvvBH6SQbGeM9suiJXJACg READY at the exact same commit. No production merge/deploy by this verification branch.
- `node tests/suite.cjs --tier=1 node- --json`: **38/38 passed**, 41.725s, no failures, incomplete jobs or retries. Covers all merged deterministic jobs including Veyra campaign, geometry, prologue, registry, fleet, orbital operations, asset library, surface and saves.
- Added a combined post-merge format-2 slot/backup fixture in tests/saves.mjs: advanced Veyra campaign and underground outcomes, Valech custody/relationship state, Kharuun local campaign and rover, both planetary parking records, orbital salvage/earnings, scope/selected fleet and separate historical checkpoint. Targeted `node tests/suite.cjs --tier=1 node-saves node-veyra-campaign node-prologue node-orbital-expansion node-surface-play node-kharuun-state --json` passed **7/7**, 15.414s; no failure or retry.
- `node --expose-gc tests/city-cache.mjs --profile`: 81,967 identical seeded base rows, zero retained detail rows from base traversal, 11.04 MB forced-GC heap delta, bounded base/detail caches; descriptor hash checks passed. Not an actual mobile heap/GPU verdict.
- Current production cloud browser reached rendered title. Input dispatch timed out on Controls; focused Enter recovery also timed out before input. The local Chromium wrapper has no installed binary. No new browser play or hardware/mobile budget acceptance; no install retry. Existing prior software-rendered evidence remains valid only for its own named build and scope. The grenade report remains unidentified and unreproduced; the Controls source calls the existing virtual item Pulse charge. No combat or ground code change. See [integrated acceptance and exact remaining requirements](docs/INTEGRATED_RELEASE_VERIFICATION.md).
## Phase I Glassway Terrace checkpoint

- Base main `fd85fee`, branch `feature/urban-neighborhood-phase1-next`. Surveyed 173 actual seeded city boxes; padded 96×200m site is clear of tower volumes for y15–96 and preserves established overhead/under-deck traffic elevations. Existing tests confirm exact approved ten rail cuts and identical district pads, spots, nodes and NPC definitions.
- `node --expose-gc tests/surface-play.mjs` passed: all five drivable surface links both directions and six pedestrian connections including Pier, existing Exchange full climb/return; actual runabout drove to west plaza in 279 frames with valid parking; elevated Glassway pedestrian round trip reached [1954,51.569,-30.717] and returned [1920.238,47.996,0.237]; unsafe terrace parking rejected, support grid checked, district/Exchange routes and map footprint correct, geometry and collider cleanup passed. Model-only near geometry: 23 boxes, 2 compact meshes, 2,460 triangles, plus optional licensed shared storefront 480 triangles/two draws. Road-only peak 9,334 low and 13,850 high triangles in sampled fixture (prior low 9,334/high 13,250); deck collider allocation roughly 6.90 MB forced-GC delta, not Chromium heap or GPU budget. Initial commerce fixture caught duplicate shelf assortment; corrected the new stall's stock without weakening the test.
- `VB_JOBS=2 node tests/suite.cjs --tier=1 node-surface- node-road node-mapdata node-saves node-commerce node-catalog node-asset-library --json`: **10/10 passed**, 20.051s, no timeouts, failures or baseline updates. These are deterministic Node tests, not device gameplay.
- Browser availability check: the Playwright executable path and system Chrome/Chromium binaries are absent in this attached runtime; did not retry installations. New desktop/touch, walk/commerce, matching comparative capture, and unchanged hardware/regression acceptance commands in [Glassway acceptance](docs/URBAN_DENSIFICATION.md#glassway-acceptance). No screenshots, software-browser results, real-device frame rates or hardware budgets claimed on this branch. Existing owner-authorized merge of earlier work does not waive this branch's remaining evidence.

## Kharuun regional expansion — Forgotten Reach (parallel master step 8)

- Baseline main `fd85fee` (owner merged #63). New third region and Act III, Wind Ledger merchants, three observations and three custody branches, plus optional three-point field survey. Integrates with existing Hadda after completed Act II, runs without Hush or Veyra prerequisites, and writes only optional Format-2 `kharuun.act3`.
- Targeted `node tests/suite.cjs --tier=1 node-kharuun-reach node-kharuun-state node-orbital-expansion node-universe node-vehicle-state node-rover node-saves node-commerce node-mapdata --json`: **10/10 passed** in 14.773 s; no failure, incomplete job or baseline change. Act III fixture covers all three choices and wrong inference recovery, all observations/survey, old-save opt-in, actual serialized checkpoint reopen, existing Veyra/Valech/Kharuun orbital ops and earned fitting, one-time 620 + 180 credits, and preserved vehicle ownership. Player positions and UI selection are fixture inputs.
- Built region mesh has **1,912 triangles / two render meshes / 49 collision boxes**, visible only within 850 m and disposed with the world. Actual terrain/road-collider sweep: 391 samples, max grade 7.513%, existing basin bound preserved, all mission anchors and landing pad clear. Shared Dustrunner controller completed the mounted-collision route both ways (658/657 simulated steps). Independent final fixture confirmed the actual registered surface/chart, distinct orbit and Reach landing site.
- Hardware-backed desktop/mobile, ordinary-control play, screenshots, full travel/recovery and performance-budget acceptance remain outstanding: prior environment browser/GPU restriction persists; no installation retry or threshold change. See [required commands and manual route](docs/KHARUUN.md#acceptance-regional-branch).

## Fleet and orbital expansion checkpoint

- Base `df426cf` on `feature/fleet-orbital-expansion`. Targeted Tier 1 (syntax plus fleet, hangar, saves, orbital, Kharuun state, universe, orbit facilities, orbital expansion, city lighting/cache and map data): **11/11 passed** in 9.8 s, no failure, timeout, incomplete job or baseline change. `node tests/orbital-expansion.mjs` independently passed actual tender pad, spawn and corridor geometry; derelict floor and clear locker anchors; guard reset and no duplicate reward after clearing and unloading; scoped chart/skip/descent, reward and cargo constraints, offer/ownership/fittings and format 2 tests. Orbital sky now uses the registered orbit rather than assuming Veyra, and orbital job markers now populate the typed objective tracker.
- Integration against latest main `f148f45` retained the canon index and Valech design intact. The first complete deterministic run exposed a release defect: the earned Survey cradle was tagged as ordinary merchant stock. It now stays in the shared item catalogue and cannot be stocked by merchants. The complete rerun (`node tests/suite.cjs --tier=1 node- --json`) passed **34/34**, 52.2 s, with no failures, timeouts or baseline change. The subsequent release-targeted run passed **12/12** in 13.0 s and covers recovery of that earned licence if an older build strips the unknown ID, plus the retained ore, paint, fitting, lockbox item and scoped save location through the existing format-2 write/read path.
- Added distinction between local atmospheric routes and existing chart destination labels, and extended the normal travel fixture and hardware budget scenes. Not run here: Playwright’s browser executable is absent, the existing system wrapper has no Chromium binary, and no hardware GPU device is exposed. Browser flight combat, boarding, touch/mobile, screenshots, all hardware ceilings and full release-suite gates are **outstanding**; no install retry or ceiling changes. See [acceptance](docs/FLEET_ORBIT.md#acceptance-and-remaining-scope).



This file records observed test results and measurements. Results apply to the revisions and environments named in each entry. Earlier branch snapshots are retained as evidence. Software-rendered runs do not establish hardware performance.

## Phase I live preview and second production reconciliation (2026-12-27 UTC)

- Authenticated immutable #59 preview `dpl_G443DBosfHzBWadPNetmKLPiGJAs`, exact source `b7f48e5`, READY. Actual cloud browser reached rendered title, keyboard Settings selected and confirmed Low (High off), started a fresh Halden game (250 cr/health 100), opened M map. Exchange crossroads/plaza/overlook displayed; from Halden plaza route drew through Collegium then cross street. Ordinary taxi to Anchorage reached correct district and 210 cr, exact 40 cr fare. Anchorage-to-plaza map showed 499m and the two-step route; screenshot showed actual neighborhood footprint/buildings and route line. Bay showed 173m and walk route ~210m; Set waypoint reached HUD. Actual ten-second walking key input advanced bay distance 173→171m; renderer and input protocol repeatedly timed out, including screen capture after start. Parked on live map. This proves UI/navigation and initial gameplay on that exact preview only, not neighborhood street-level visual, full vehicle/foot collision traversal, mobile touch or GPU/heap acceptance. No share-link value recorded or protection changed. No reproduction/location for the reported grenade visual.
- While preview testing, owner merged #64 asset library at `105053e` and #61 fleet at `47215c4`; production deployment `dpl_BJwPGsuc2HXT4r3BHwPzpYk3gS6m` READY. #61 worker's production cloud browser only reached animated boot (Raising Lantern Pier), then navigation/AX/screenshot timeouts. Its scratch #60/#61 merge resolution passed prologue, orbital-expansion, saves, mapdata, kharuun-state checks; this is not gameplay or release acceptance. No protected #61 share link was created after denial or owner merge.
- #59 reconciled onto new main `47215c49fb203c485930f9938ed028a736401171` without force. Conflicts HANDOFF/ROADMAP/FLEET_ORBIT/suite were resolved preserving both branches’ requirements and union jobs; main.js and merchants auto-merged, verified both urban map and orbital chart/transfer hooks. The new integrated Node run initially passed 34/35; asset manifest check failed because the Tier 1 snapshot omitted assets/. Corrected snapshot input selection to include actual manifest/assets, and asset-showroom.html for browser jobs; no test weakened.
- Independent review then identified the real overlook route would cross a solid side rail. Corrected ground-level routing to enter/exit through the open west end, preserving rails and excluded vehicle footprint; modified the input fixture to follow the generated route both ways. Actual deterministic moveBody walked from crossroads up to [1941.801,81.9531,1028.0000], then returned to [1919.795,75.0288,960.206]; all road and earlier collision checks passed. This defect was distinct from the grenade report.
- Final `VB_JOBS=2 node tests/suite.cjs --tier=1 node- --json` after the snapshot and ramp-route fixes: **35/35 passed**, 104.873 s, zero failures/timeouts/uncompleted. Includes all eleven manifest assets integrity, Kharuun orbital expansion and the real full overlook round-trip. No baseline update or production merge by Dot.

## Phase I software-rendered browser acceptance (2026-12-27 UTC)

- Playwright Chromium Headless Shell with SwiftShader, game tree `a2b1f17`: `node tests/urban-walk.cjs` passed through actual keyboard input from the named checkpoint. The shop opened, the player followed the plotted route up the elevated promenade, and the return followed the open west end to the crossroads. Both screenshots were captured and no uncaught page errors occurred.
- `node tests/surface.cjs urban-exchange` and its `touch` variant passed on desktop and an emulated landscape phone. The desktop fixture now looks up the touch stick only on the touch path and waits for game boot after navigation commits. Both input paths boarded the runabout and drove all four waypoints into the Exchange side street. Dismount saved the parking coordinates, the map showed the parked vehicle and the overlook, and Continue restored one runabout at the same position. No uncaught page errors occurred.
- `node tests/asset-showroom.cjs` passed desktop keyboard and emulated phone touch input, local scene budgets and before/after captures once the scene wait used the actual loop variable (`06f0acc`). The same test with `VB_HARDWARE=1` rejected the renderer. The mandatory physical-device, GPU/heap and full release-suite gates remain open.

## Phase I production-integration reconciliation (2026-12-27 UTC)

- Updated from PR #59 checkpoint `99f8eba` against current main `f148f45e54dda8f2bae8f1a1bb445163ea1e28d3`. Main changed only ROADMAP.md, CANON.md and the authoritative VALECH.md after `df426cf`; normal merge preserved all code/test changes and the merged canon. Existing gameplay code outside the urban/transport/market integration is unchanged. Re-run `node tests/suite.cjs --tier=1 node-surface-play node-surface-network node-road node-mapdata node-saves node-commerce --json`: **7/7 passed**, 12.469 s, no failures, timeouts or incomplete jobs. The previous integrated 33/33 remains applicable because the game/test tree is byte-identical.
- The owner reports a grenade appearing beneath ground. At both current main and PR #59 there is no tracked grenade-named game feature, and the Phase I diff does not edit world.js, player.js or combat.js. Current live main excludes the unmerged neighborhood. No location, mode, screenshot or named item was supplied, so the visual cannot be reproduced or attributed to Phase I. The new deck support/solid geometry was independently exercised; general ground/camera/item visual bug remains a separate QA triage item for the relevant worker if reproduced on a preview or production, with exact district, object, action and screenshot needed. Do not claim a fix.
- Required live and hardware gates remain open: same missing local Chromium executable and absent GPU device, no repeated installation; exact screenshot and input acceptance in [Urban Densification](docs/URBAN_DENSIFICATION.md#acceptance-on-hardware-ready-checkout). Production integration only, no merge or deploy without owner authorization.

## Phase I Exchange neighborhood checkpoint (PR #59)

- Survey: existing Collegium–Anchorage straight x1600..2240 and y120..30 at z960. The 80×180 m bounding footprint is clear of real seeded tower boxes; no relocation, no tower removal. New width tapers at x1880..1896 and 1944..1960. Six street blocks, actual market counter, cross street, ramp and guarded overlook. Existing six logical links, surveyed cuts, district mission/NPC/pad/spawn data preserved.
- Node: complete Tier 1 ran **33/33** in 43.619 s, no failures/timeouts/incomplete. An earlier targeted run identified a new merchant violating the keeper/id requirement; corrected registration and reused existing authored spot handling, no test edits to weaken that invariant. Independent review then identified pavement winding, under-ramp drive/parking, map detours and parked marker routing plus browser fixture proximity and shop input issues. Fixed and reran targeted Tier 1 **6/6** in 10.227 s; final standalone `node --expose-gc tests/surface-play.mjs` passed after adding exact map footprints. All ten prior bidirectional through-route drives and Pier walk, 4,670-frame combined route and parking, new 201-frame turn from bridge to side street, ramp walk to [1942,81.953125,1028], collision/tower/air-lane checks, ramp parking rejection, local route around building and parked marker, merchant registration, unloading/provider cleanup passed.
- Forced-GC Node observation: 23 streamed road colliders, 41 batches, 6.77 MB retained deck-collider allocation. Peak active road mesh 9,334 triangles phone radius and 13,250 desktop radius. Neighborhood 26 solid boxes, 1,548 triangles in two compact mesh draws, removed out of range. Actual browser draw calls, GPU/heap, performance, camera appearances, shop transaction and input play are **not established**.
- No GPU device and no usable local Chromium binary. No retry of failed installs. Required hardware commands, matching screenshot views, mobile/desktop tests and real-device/manual routes in [Phase I acceptance](docs/URBAN_DENSIFICATION.md#acceptance-on-hardware-ready-checkout). No thresholds weakened or baseline updates; no release, no further neighborhood expansion.

## Phase I base and owner release status (2026-12-27 UTC)

- GitHub reports both #57 and #58 merged. Main `df426cfebf7a052853bc0861356a6e475211ffd6` and Vercel production `dpl_5wsALZ79Eh7RhgD9nkKLVF49rx5A` agree; READY production alias. This supersedes prior unmerged status, not earlier test limitations. No new browser or hardware acceptance evidenced.
- Phase I branches from this main. Inherited release-critical browser, save migration, hardware and comprehensive suite gates remain before dependent release.
## Veyra campaign browser save acceptance

- Chromium with software rendering imported a copied Format 2 Act III and underground ending save through Settings. Continue restored Charter, Low Treaty, Valech’s public custody choice, the parked runabout and the earned Survey cradle at Dry Measure. The second save slot stayed independent. The separate browser travel fixture passed the registered Veyra–Kharuun round trip. Mainline hardware measurements remain outstanding.

## Parallel milestone 7: Veyra campaign (2026-12-27 UTC)

- **Main reconciliation at `47215c4` following owner merges #64 and #61:** conflicts restricted to HANDOFF, save parser and suite runner, resolved additively. The asset manifest, assets, orbital registry/chart and fleet sources are byte-identical to merged main. Combined targeted Tier 1 syntax + campaign, assembled geometry, interiors, saves, orbital expansion, Kharuun state, universe, fleet, hangar, orbit facilities, map, infrastructure and asset library: **14/14 passed** in 31.562 s, zero failures or baseline updates. All 12 campaign mandate × custody runs retain completed Kharuun orbital operations and earned survey licence through Format-2 stow/load. Asset hash/budget manifest verifies all 11 assets (544,004 bytes); no new runtime asset dependency. Added the asset test and showroom to the combined suite without changing performance ceilings. This is code/fixture acceptance only; hardware-backed gameplay and independent physical mobile acceptance still required before any campaign release.
- **Latest reconciliation against merged narrative main `f148f45`:** full `node tests/suite.cjs --tier=1 node- --json` passed **35/35** in 44.144 s, all first attempts, zero failures/timeouts/incomplete jobs, no baseline changes. An earlier full run exposed an overstrict test expectation (random ordinary chapter loot can legitimately include a Tether Keystone); corrected the assertion to measure the exact one-time workstone grant separately, plus inventory/locker preservation and replay prevention across Format 2. Three additional direct campaign runs passed. No game budgets or release gates were changed.
- Targeted Tier 1 ran syntax, campaign/assembled geometry, interiors, job play/flight, saves, maps, commerce, factions and universe: **11/11 passed**, 13.149 s. No baseline changes.
- `node tests/veyra-campaign.mjs`: existing Act I opt-in boundary, 27 distinct continuation objectives and all three Veyra mandates; three complete independent City Beneath runs with three routes and outcomes; five personal quests; actual mission-runner state, save checkpoints, grant and payout; malformed optional state isolated. Covers Valech’s optional Act I receipt without progress changes, live Act II relay and all 12 combinations of three underlying mandates and four independently persisted Act III custody outcomes. Act II introduction is checked with/without Act I receipt, and real stow/unstow and RPG loading preserve former gear, the Workstone grant, credits, XP, alignment and standing. Inputs, world positions and encounter kills are fixtures, not browser gameplay.
- `node tests/interiors.mjs --assembled`: twelve real city districts and deep tiles, all 18 mandatory posts, reachable door/support in Foundry and Sumpward, named mission anchors in the actual builders, and map markers on each room’s real exterior layer. Campaign fixture additionally exercises Continue outside both sealed rooms, enters through the destination door, and resumes the pending step.
- `node tests/interiors.mjs`: original room regression, Annex gate and Counterweight geometry, door opening and collision transitions. For the exact implementation checklist and remaining keyboard/touch, save and hardware runs see [Veyra campaign](docs/VEYRA_CAMPAIGN.md). No threshold changes; no browser acceptance asserted.

## PR #58 integration and production rollback checkpoint (2026-12-27 UTC)

- Owner merged #57 at `c95b92d985f67827438650146d46c32591b91945`. Vercel production `dpl_EbGpJiNjvbuRkbZ8Ry59MxNNSEG8` is READY with production alias; live domain returned HTTP 200 and title Veyra Burning. This confirms deployment identity and availability, not the earlier outstanding RPG/hardware gameplay requirements.
- Exact Git tree comparison: main equals #57 final head `7ae494a`; compared to the original #58 dependency `0267ce8`, main adds only `docs/RELEASE_CHECKPOINTS.md`. Reconciliation retains the exact original #58 gameplay/test tree (previous head `553b860`), plus main's documented rollback checkpoint and release-status updates. The post-reconciliation game diff contains the same 29 intended surface-network/transport files, no unrelated feature.
- Ran `node tests/suite.cjs --tier=1 node- --json` after integration: **33/33 passed**, 40.222 s, zero failures, timeouts or incomplete jobs; no baseline update. Includes real Node controller driving/walking, bridge collisions, save/ownership, map, RPG, Kharuun and orbit.
- Isolated Format-2 parser/write downgrade rehearsal against exact main modules: old Kharuun Act 2 choice and rover migrate, #58's parked runabout survives reading/writing the copied slot by #57's parser, #58 reopens it, and an independent slot retains its credits. This is not proof of full gameplay downgrade after main.js reconstructs state: retain pre- and post-release export copies and complete browser Continue/import and downgrade verification.
- **Release blocker remains:** Playwright Chromium executable absent, no hardware GPU device, previous cloud preview input too slow for complete traversal. No installation retry. Browser surface/apron touch and keyboard, mobile/desktop hardware budgets, pending inherited gameplay and full Tier 3 acceptance not run; the unchanged thresholds in HANDOFF apply. #58 remains unmerged, and only the owner-authorized #57 is live. See [rollback checkpoint](docs/RELEASE_CHECKPOINTS.md).

## Authenticated preview browser smoke (2026-12-26, supersedes access blocker only)

- Verified Vercel deployment metadata resolves PR #57 to `0267ce8` and PR #58 to `515612f`, both READY previews. Connector returned HTTP 200 and actual Veyra Burning HTML for both. Owner explicitly authorized temporary preview links solely for testing; no production deployment/promotion, protection setting change or access-link value recorded.
- #57: actual cloud Chrome opened protected title, boot finished, screenshot showed rendered city/title screen, Settings displayed. New game and low quality activation were not verified because the browser's input/protocol calls timed out, and settings continued to show High. This is a real preview startup smoke, not Kindling or RPG acceptance.
- #58: branch-alias link initially redirected to login; an authorized link for the exact immutable deployment loaded the actual game. Keyboard Enter started a new game normally on Halden Terrace (250 cr, health 100, 'Collect your Kestrel from Odessa'). M opened the real map; selecting Orrery Collegium showed 'Follow the surface bridge to Orrery Collegium' and a drawn bridge path. Selecting Anchorage showed two ordered surface links through Collegium, and ordinary taxi travel arrived at Anchorage with 210 cr (exact 40-cr fare). Selected Anchorage runabout bay, displayed the walk route and activated waypoint at 173 m. A five-second keyboard movement input advanced the distance readout to 172 m. Captured title, gameplay, map/route and arrival screenshots through browser. Paused the preview after another graphics-settings input timed out.
- **Still blocked:** remote Chrome interaction/rendering was extremely slow, with repeated protocol timeouts; no hardware GPU/heap verification and no complete drive, Kindling, save/return, or release suite. Do not count these smoke checks as full gameplay or performance passes. Browser-auth access now works; a browser that can execute the ordinary test harness at hardware speed is still required. No baseline update.

## Combined release readiness check (2026-12-26)

- PR #57 head `0267ce8` targets main `1acd733`; PR #58 mounted checkpoint `3ffce93` targets #57 at exactly `0267ce8`. GitHub reported both draft/open and mergeable; Vercel preview statuses success, no GitHub Actions workflow runs or gameplay check results. Preview build success is not gameplay verification.
- Reused 29/29 deterministic checks on #57; combined inherited+feature Tier 1 on #58 33/33 (37.1 s). Additional deterministic continuous drive through actual Anchorage apron, Collegium and Halden with one vehicle, no position resets between districts, completed in 4,670 controller frames and preserved final Halden parking across serialized restoration. These are real controller checks, not browser acceptance.
- **Genuine browser blocker:** on the attached Dot environment Playwright Chromium executable is absent and the system Chromium wrapper has no browser binary. No install retry. Served the exact frozen #57 checkout locally; cloud browser could not open the loopback URL (ERR_CONNECTION_REFUSED). The actual #58 Vercel preview opened a Vercel authentication page, not the game; #57 preview protection was already observed earlier. No gameplay screenshot, hardware heap result or comprehensive browser release verdict from this environment. No baseline acceptance.
- Both PRs remain **not release-ready** until a browser-capable hardware environment completes the exact acceptance in HANDOFF; review of implementation may proceed without treating this as approval to merge. Do not start cinematic prologue, merge or deploy production. Retarget #58 to main only after #57's separately authorized merge and then reconcile/retest the integrated branch.

## PR #58 mounted surface network checkpoint (owner approved)

- Base `abd7876`; owner approved the six links and ten local rail openings. Exact scoped rail collider cuts and visual rail-bar/post clipping, no tower or building changes. Normal scene builds the network; existing layout/mission spot/pad/NPC/node data match original. Addressed a demonstrated seam defect: sphere contacts against the receiving deck stopped the ground vehicle at the bridge threshold; ground contacts now distinguish valid ground-height contact from barriers. Scoped deck ray/sphere/walking support and cleanup tested.
- `node tests/surface-play.mjs` runs all five through-road paths in both directions through the real ground controller, walks each path and the Pier pedestrian spur; the physical Glass–Ward road serves Glass–Pier and Pier–Ward, with a 2 m pedestrian approach beside the existing west landing pad instead of crossing the aircraft ring. All reached endpoints. Actual street collider paths connect the multiple portals within Glass, Anchorage and Collegium. New bridge fixture checks slope support, underside, side/ray/sphere boundaries, edge stopping and cleanup. Touch stick reverse overrides the slider, boarding clears stale throttle, mobile boost is available.
- Road streaming: 39 spatial batches, one active merged mesh, 19 deck/rail colliders. Node sweep measured at most 9,334 road triangles at phone range and 12,902 at desktop range, one road mesh, about 6.71 MB retained heap growth from collider mounting (forced-GC Node check). **Not browser draw/heap acceptance.** All 33 deterministic jobs passed (37.1 s) with no failures/timeouts. New hardware browser route fixture syntax passes only. Browser and comprehensive release suite remain pending; no threshold or baseline changes.

## Connected World PR #58: surface clearance network

- Base `3f46549`. Selected a six-link tree connecting all seven requested surface districts through existing grid gaps. Lengths 870–1,980 m, grades 0–14.58%, 12 m width, 4 m swept headroom. Frozen proposal and ten precisely identified 14 m railing openings (no tower removal). All six 1 m envelopes clear actual seeded towers/bridges and all district boxes after cutting copies of the rails; 0.5 m deck thickness intersects only existing endpoint floors. The shared Pier branch must be mounted once. No live bridges or railing changes.
- `node tests/surface-network.mjs` passed; [surface proposal](docs/SURFACE_NETWORK.md) records lengths, exact cut coordinates and consolidated approval request. No geometry or budget acceptance claim.

## Connected World PR #58: Anchorage apron prototype

- Base `2a05b09` on `feature/connected-world`, dependency frozen PR #57. Scanned actual deck colliders, pads, NPCs and mission spots of the seven named districts. Anchorage has a 185 m × 10 m clear service lane (x 2390, z 720–905, y 30), alongside existing civilian apron facilities. No wall cuts or new suspended decks.
- `node tests/surface-transport.mjs` runs the actual registered ground controller on the shipped Anchorage deck boxes: batched marking, ordinary claim handler, generic boarding, full lane drive, unsupported edge stop, dismount, serialized parking, one restored runabout, recall, map route and zone cleanup. `node tests/suite.cjs --tier=1 node-surface-transport node-rover node-saves node-mapdata --json`: 5/5 passed (8.5 s); subsequent standalone map-direction and malformed Veyra parking assertions passed. No browser or performance pass claimed.
- New browser fixture `VB_HARDWARE=1 node tests/apron.cjs` starts from the named bay checkpoint then uses keyboard interaction and driving, map and normal Continue. Syntax passed; not run here. Touch/gamepad, live visuals and hardware budgets remain mandatory. No threshold or baseline changes.

## Final PR #57 stabilization checkpoint

- Base `c912686`. All 29 deterministic jobs passed `node tests/suite.cjs --tier=1 node- --json` (37.1 s, zero failures, timeouts or uncompleted jobs). New road fixtures test exact copied wall cuts, 685.61 m surveyed route/12.15% grade, 29 clear candidate piers, 7.99 m conservative drain clearance, clear turnaround and pedestrian connection, and four unmounted mesh batches with exact shared seams. No in-game road or portal geometry changed.
- Reproduced ground recovery lifecycle flaw in code: ship spawn cleanup removed the rover just restored by the surface load, leaving its content-owned handles stale. `resetAircraftForSpawn` now leaves ground vehicle lifecycle to content; real Kharuun scene regression verifies the restored rover survives aircraft recovery. The Dustrunner's unused wheel geometry allocation is removed; private chassis/tyre geometry and tyre material dispose exactly once per removal, shared hull material stays live. Node disposal event assertions pass.
- Hardware acceptance harness is opt-in via `VB_HARDWARE=1`, rejects software/unreported renderer and missing heap in hardware budget mode. Node classifier fixture passes; browser path not run. The default software-rendered test behavior and all numerical ceilings are unchanged.
- This is the final feature-stabilization checkpoint of draft PR #57. Future feature work belongs on dependent `feature/connected-world`; PR #57 is frozen for outstanding browser/hardware acceptance and demonstrated release-critical fixes only. No merge, production deployment, or changed baseline. See [HANDOFF.md](HANDOFF.md#connected-world-browser-and-budget-gate) for exact commands and [GROUND_TRANSPORT.md](docs/GROUND_TRANSPORT.md) for proposed portal approvals.

## City descriptor memory checkpoint (PR #57)

- Base `4b51ea1`. Reproduced excess retained JS heap in the real city generator: a 48×48 cell sweep retained **828,829 facade rows** even without requesting detail (mobile quality never draws them). With `node --expose-gc tests/city-cache.mjs --profile` on the unchanged implementation, the forced-GC heap delta was 164.99 MB; the same sweep on the patch retained zero facade rows from base requests and measured 10.99 MB. Both generated 81,967 base rows. Eight fixed SHA-256 descriptor hashes (base, collision, ad, detail, hologram) match the old generator before and after eviction.
- Base cache is bounded to 1,024 recent cells; detail is generated only for the near render cells, in a distinct 48-cell cache. Both clear on surface unload; city mesh/material reuse and existing draw/instance limits remain unchanged. This is a measured Node allocation reduction, **not a Chromium heap-budget pass**.
- `node tests/suite.cjs --tier=1 node-city-cache node-mapdata node-deeplevels node-rover --json`: 5/5 passed including syntax (11.8 s). Use `node tests/budget.cjs phone` and `node tests/budget.cjs desktop` on hardware-backed Chromium; each must finish every scene at default quality with no page errors and every unchanged ceiling met. Phone heap ≤260 MB, desktop ≤245 MB. Complete the separate comparison desktop run at `806c4a0`; no thresholds or baseline modified.

## Scoped save recovery checkpoint (PR #57)

- Base `153e58d`. The scoped destination registry previously resolved by current zone, while the format-2 recovery ID was unscoped. A disposable second-orbit fixture demonstrates the ambiguity when two facilities share an ID. Optional `lastZone` now accompanies `last` at normal arrivals, Kharuun approach and spawn; continue, respawn and recovery resolve the saved scope, not the current orbit. Legacy unique IDs still load; invalid optional scopes do not reject a save; a removed or ambiguous facility falls back to Halden rather than the wrong world.
- The real slot read/write fixture and two-orbit lookup regression pass. The existing browser save fixture now also compares the scope on reload; syntax passed, browser not run. All 26 deterministic jobs passed again in 50.0 seconds, no failures or timeouts; no baseline update, blocked browser-install retry, or geometry change.
- Independent foundation work is checkpointed. Remaining playable expansion requires the browser-capable Living RPG and registered travel verification, applicable full-suite baseline, budget gate and portal/corridor review documented in the handoff. Do not treat the deterministic results as hardware or gameplay acceptance.

## Reusable orbital facility and ship offer checkpoint (PR #57)

- Base `c3aa2f5`. Decoupled facility lookup, dock construction, chart arrivals and radar from a single orbit. The existing Veyra story gate remains its registered policy. The registry rejects foreign/stale transition descriptors and wrong source zones; shared crossing rejects non-spacecraft and interrupted fades. Actual same-orbit Veyra/Kharuun travel, docking and UI remain browser acceptance requirements.
- `node tests/orbit-facilities.mjs` checks real station model dock coordinates, two disposable orbital registrations with overlapping asset IDs, public access, rank/standing/story restrictions, unavailable facilities and radar ranges. `node tests/universe.mjs` checks scoped destinations and registered transit. `node tests/fleet.mjs` checks the shared shipyard path with a disposable venue-restricted hull, including denied access, invalid quotes, exact single charge and preserved active hull/fittings. No production faction offer or new orbit added.
- `node tests/suite.cjs --tier=1 node- --json`: **26/26 passed**, 48.5 seconds, zero uncompleted jobs. No new install attempt, browser claim, geometry, performance threshold or accepted baseline. Browser commands and remaining architecture/content gates are recorded in [HANDOFF.md](HANDOFF.md) and [FLEET_ORBIT.md](docs/FLEET_ORBIT.md).

## Vehicle ownership and recovery checkpoint (PR #57)

- Base `9eac867`. Two save regressions failed before the patch: a selected older hull missing from the owned list was not retained, duplicates persisted, and malformed optional parking survived parsing. The shared vehicle-state interface now preserves canonical ship and aircar records, provides one roster, and stores validated planet-local ground ownership/parking. Existing legacy Dustrunner ownership migrates to one record, keeping format 2 and its old flag. Both regressions pass.
- Real Kharuun lifecycle Node check loads and disposes the existing scene, restores one Dustrunner and its board handle at the saved parking coordinates, exposes its map row, recalls it to the yard and removes the handles/vehicle on departure. The old yard point (16, 0, -27) failed the shipped scene's actual collision check; the corrected point (16, 0, -26) clears the boxes. No geometry was changed. Ground parking is saved on voluntary dismount, invalid/blocked imported poses recover to the existing bay, and recall does not use aircar storage. The hangar roster reads existing ship ownership and shows registered ground vehicles separately.
- `node tests/suite.cjs --tier=1 node- --json` passed all 25 jobs including syntax, new shared ownership tests, saves, hangar, fleet, the expanded ground controller/lifecycle fixture and existing RPG/universe tests. No Chromium retry, live browser validation, new Veyra corridor construction, baseline changes or production deploy.

## Registered ground vehicle foundation (PR #57)

- Base `554de04`. Reproduced a real controller defect: passing the Dustrunner to the generic boarding entry set `G.mode` to `fly`. It now uses the ground path and rejects wrong-zone boarding. Kharuun registers its existing model/terrain; wheel motion remains in that content module. The shared `js/ground.js` factory, drive step, parked box refresh and support policy are reused by a disposable second-surface model. The aircraft path and legacy Dustrunner ownership flag are preserved.
- `node tests/rover.mjs` passes existing clear/blocked dismount checks, the generic boarding regression, Dustrunner drive/boost and wheel motion, scoped registration/rejection of flying or incomplete specs, a supported synthetic ramp and footprint edge stop, reverse recovery, forced parking/cross-zone collision, cleanup, and full-height wall/parked vehicle clearance. These are deterministic controller/geometry fixtures, not a Veyra road or live gameplay test.
- All 24 deterministic jobs (including syntax, RPG, save, universe, Kharuun state, vehicle, fleet and test runner) passed `node tests/suite.cjs --tier=1 node- --json` on the ground implementation; the additional Dustrunner motion assertion passed in the subsequent standalone rover run. No production geometry, route opening, new vehicle content, saved parking format, performance ceilings or baseline file changed. The blocked Chromium installation was not retried. Browser and hardware performance gates remain open; exact commands are in [HANDOFF.md](HANDOFF.md#open-verification-and-historical-records).

## Deterministic Kharuun and universe verification (PR #57)

- On base `434f0f1`, reproduced three save-parser failures: an invalid local step and weir choice were retained, an empty Act 2 table could never offer its opening, and an invalid meter choice could advance Act 1. Format 2 now repairs only malformed local steps/choices; valid progress, ownership, unrelated fields and the input object survive. Existing migration tests and all three new regressions pass.
- `node tests/kharuun-state.mjs` drives the real Ashwater and Verdant Wells dialogue/mission handlers for rigged/deal and cut/fight, with player positions and combat results explicitly stubbed. It recreates both campaigns from the serialized save after each checkpoint, checks removed fights restart, checks ownership and choices, exact 600/450 or 700/350-credit payouts and no repeat payout after re-talk, and verifies local character/handle cleanup. Both routes pass.
- `node tests/universe.mjs` verifies shared and distinct orbit registrations, campaign isolation, scoped descent and duplicate zone rejection. Targeted Tier 1 (`node-kharuun-state node-universe node-saves node-jobplay node-jobflight`) passed 6/6 including syntax. No browser attempted in this continuation; normal input, travel, real hardware and performance are still pending.

## Dot takeover: Sump checkpoint fixture (PR #57)

- Base: `b9058a9`, clean checkout on `codex/consolidated-development`. Added optional `--from-sump` and `--quiet-exit-only` modes to the existing Kindling fixture. The default path and its clerk/guard assertions are unchanged. The named shortcut retains the accepted seed and reward, restores step 3 at the Court with the loud choice recorded, and checks flight, report, progress, relationship, precise payout and service. It is a suffix check, not a replacement for the full arc.
- `node --check tests/kindling.cjs` passed. `node tests/jobplay.mjs` passed including the new real mission-logic regression for the Sump checkpoint and preserved 355-credit quote. `node tests/suite.cjs --tier=1 node-jobplay node-jobflight node-saves --json` passed all four jobs (including syntax) on the patch. The stubbed mission regression does not prove browser play.
- Browser setup blocked: Playwright's local Chromium executable was missing; the system Chromium wrapper could not find its binary; the Playwright Headless Shell download returned HTTP 403. The branch Vercel preview redirected to protected login. Running `node tests/kindling.cjs --from-sump --quiet-exit-only` exited 1 at browser launch (Chrome distribution missing), without reaching any game assertions. Hardware-backed Chromium and the remaining RPG/Kharuun browser gates are unverified. No gameplay code, ceilings, baseline or release changes.

## Quiet Exit and Connected World preparation (PR #57)

- **Quiet Exit, `4d1a1a0`.** A Chromium diagnostic replay reached the Court after pursuit heat cleared and showed four required guards still alive and passive. The heat reset now preserves scripted hostility on mission troops. `node tests/jobflight.mjs` passed, including the new patrol-versus-objective regression. The corrected browser replay stayed on the Court deck and advanced from the guards to “Fly the family down to the Sump”. The 105-second drive cap stopped the replay en route. Quiet Exit completion, the remaining Kindling jobs and relationship acceptance remain open.
- **Registered dock approaches.** The targeted hangar Node tier passed both jobs, including syntax. The extended `node tests/planet-travel.cjs` fixture passed after waiting for the chart’s normal input guard. It selected Cinder Dock through the chart, checked the plotted dock approach and continued through the existing round trip.
- **Footings alignment.** Sampled collision boxes from the existing Footings, Undercroft, deep levels, Silt and seeded city chunks. The documented preferred route clears the tower boxes at a 6 m half-width and 4 m headroom. Its remaining intersections are documented in [Ground transportation](docs/GROUND_TRANSPORT.md#detailed-alignment). This is a static survey before construction.
- **Pre-ground budget comparison, `806c4a0`.** Ran `node tests/budget.cjs` on an isolated copy using Chromium with SwiftShader and the suite’s default quality settings. The phone pass measured all 36 scenes. Stillwater reached 210 draws (ceiling 210), Footings drew 182, and Spindle peaked at 1,331 ktris (ceiling 1,460). Reported heap was 272.8 MB against the 260 MB phone ceiling. Desktop opened at quality 2 but did not complete before the 270-second cap. This is partial comparison evidence. A complete desktop budget reference, hardware-backed verification and an applicable full-suite baseline remain open. No limits or baseline files changed.


## Resumed Living RPG and universe work (PR #57)

- **Contract persistence, `ff57443`.** The side-job save now carries the accepted reward in an optional format 2 field. The regression compares payout with and without a reload after reputation changes. Existing saves without a stored quote still load.
- **Targeted Tier 1, 12 passed.** The working snapshot during the registry implementation passed syntax, factions, relations, job flight and play, saves, commerce, map data, orbit, fleet, hangar and rover.
- **Orbital and campaign registry, `cdca586`.** `VB_JOBS=1 VB_TIMEOUT=115 node tests/suite.cjs --tier=2 planet-travel orbitrespawn --json` passed both jobs on the implementation snapshot. `planet-travel` verified chart destinations, the Veyra–Kharuun round trip, active scene roots, and a temporary second orbit’s load and unload hooks. `orbitrespawn` verified stable turret and subsystem counts and one player ship across repeated respawns. These are smoke fixtures with named positioning shortcuts.
- **Faction browser evidence.** Chromium with SwiftShader and low graphics quality reached 11 assertions on the first run, including Dead Drops, promotion, amends, hazard combat, progression UI and membership reload. The 210-second cap stopped the final resignation interaction. That working-tree run began before the registry edits and crossed a reload, so use it as partial evidence only. The isolated follow-up fixture passed all 14 assertions at low graphics quality and exited 0 with no uncaught page errors. It verified three Court drops, one service increment, the exact one-time payout of 355 credits, promotion, amends, ambush, hazard combat, progression UI, save and reload, and the standing loss on resignation.
- **Kindling browser evidence.** The isolated low-quality run took Quiet Exit from Tamsin. The 240-second cap stopped the fixture during that job. The endings and relationship branches still need a complete browser verdict.
- **Planetary save recovery, `7129423`.** `node tests/saves.mjs` and the changed module syntax check passed. The fixtures preserve valid older Kharuun and Verdant Wells state, and remove malformed optional tables without discarding good Ashwater progress.
- No hardware-backed render device was available. The full Living RPG browser acceptance, Kharuun Acts 1–2 input playthrough, release suite baseline and hardware performance evidence remain open. Connected World and fleet implementation remain behind the roadmap dependencies. The baseline file is unchanged.

## Consolidated development (PR #57)

- **Living RPG, `e4ebd8c`.** Targeted baseline Tier 1 passed 7 of 7. The expanded `node tests/jobflight.mjs` passed, including exact payout comparisons with and without reloading after a resignation, and the corresponding eligible independent case. The saved field is optional in format 2.
- **Tier 2 on `e4ebd8c`.** `node tests/suite.cjs --tier=2 factions kindling kharuun saves --json` used Playwright Chromium Headless Shell with SwiftShader. Factions reached the standing gate, signed up at Tamsin and accepted Dead Drops on both attempts. Both attempts timed out during drop collection (170 seconds each). The first saves attempt reached reload with RPG state, import and slot checks passing, then timed out waiting for a page load. The retry also timed out on reload. Kindling and both Kharuun jobs were interrupted during closeout. No complete browser verdict from that run.
- **Save browser retry on `70987e2`.** A standalone run with the navigation-commit helper passed 15 assertions, including old-save migration, checkpoint recovery, RPG persistence, slot isolation and the HUD check. The 120-second closeout cap interrupted the run. The full browser save fixture remains open.
- **Planetary travel, implementation `1c68681` and fixture checkpoint `70987e2`.** `node tests/planet-travel.cjs` passed in Chromium at low graphics quality. The fixture checked both orbit destinations, crossed both planets' registered boundaries, and checked that Kharuun's NPC handles load and unload on the round trip. It sets the ship near each boundary. The full input-driven skip, landing, campaign and return remain open.
- **Tier 1 on the architecture checkpoint.** `VB_JOBS=2 node tests/suite.cjs --tier=1 node- --json` passed 22 of 22, including syntax, all deterministic jobs, and runner infrastructure.
- **Harness.** Node map and hangar checks found that the fake DOM lacked the insertion method used by the objective tracker on the baseline. The affected fixtures now implement that method. Browser reload helpers now wait for navigation commit followed by the existing game-ready assertion, matching the onboarding harness. Tests retain their gameplay assertions.
- Hardware-backed live checks, touch faction and ending coverage, the connected world and fleet acceptance checks, and the full release tier remain open. No baseline changed.

The documentation reconciliation reused this evidence. It did not rerun gameplay checks or change the baseline.

Earlier entries below retain their original test and branch context.

## Testing workflow efficiency

- The bare suite command ran syntax only. A Tier 1 fixture ran syntax and `node-fleet` and emitted valid JSON with artifact paths. `node tests/infra.cjs --e2e` passed, including filter validation, timeout reporting with both attempt logs, flaky and interruption controls, and baseline protection on disposable copies.
- `node tests/suite.cjs --tier=2 primary-fire --json` ran one Chromium job. All 19 assertions passed, and the JSON summary reported the saved report and log paths. The full release tier was outside this check.

## Codex takeover (base `877e819`)

- **Orbital checkpoint, `450a447`.** `node tests/orbitrespawn.cjs` on the baseline measured 34 capital subsystems and 24 turrets on arrival at Long Patience, then 68 and 48 after both respawns. The fixed code kept 34 and 24 throughout, with one player ship and no page errors. The test calls the respawn handler from a named checkpoint fixture. The complete Mission 7 run is separate.
- **Rivalry, `450a447`.** `node tests/jobflight.mjs` reproduced four failed checks on baseline logic. Leaving could advance the race from a stale position or end the duel when Vantry was removed alive. All 50 checks pass with the fix, including Vantry returning on both steps and yielding at half hull. This test stubs the engine and does not verify the flight to orbit by input.
- **Syntax and logic.** `node tests/suite.cjs syntax node` passed 21/21. The saved baseline was not rewritten.
- **Browser setup.** Node 24.22.3, Playwright Chromium 161, SwiftShader. The pre-install smoke could not launch. After installing Chromium, `cantina.cjs` launched on baseline but failed before the fight. The screenshot still showed the title over the test's checkpoint: the launch click was suppressed by the title's 180 ms input guard.
- **Live checks on baseline.** Desktop and phone each started a new game and reported zero completed frames and zero clock advance. An independent RAF callback on the same game page ran. Startup traces found the HUD removed the boot overlay before the city, title and game loop were ready. Commit `0a14a7c` leaves the overlay up until the title is prepared. This accounts for premature startup sampling. On the fixed tree, live title frames were delivered (desktop 3.7 fps, phone 2.7 fps), but both still exceeded the 1 s stall limit. The desktop click timed out. Phone entered play but failed motion, picture and pause checks. These are failures in the SwiftShader run; no hardware-backed or real-device rate was measured. `noloop` and `noinput` failed with the same baseline symptoms, so they did not discriminate. `pageerror` recorded the injected exception and exited 1. `norender` reached the 150 s watchdog after requesting context loss. These results do not establish a passing live baseline.
- **Full baseline run.** `VB_JOBS=2 node tests/suite.cjs` on an isolated `877e819` snapshot. M5 passed. M6 and M7 failed both attempts. The first M7 attempt finished the generator attack and docked with no deaths, then died approaching the reactor. The second died during the generator assault and stopped there. The logs do not isolate duplicate turrets as the sole difficulty problem. M8 also failed both attempts. All three graphics shards timed out at the 170 s runner limit. M1 and M2 passed in 175 and 33 simulated seconds with no deaths. The suite was stopped to free browser slots for focused checks, with four passes including syntax, three failures, three timeouts and 93 jobs marked incomplete. No baseline was accepted.

- **Opening and chapter 2.** The cantina smoke passed after the launch-click fix. The player reached the six-trooper fight by dialogue input at the chapter 2 fixture, won in 16 simulated seconds with 25 health, and got the next Tamsin objective. The screenshot shows the map tip and objective card unobstructed at 960 × 540.
- **Opening choice.** `node tests/opening-choice.cjs torn` and `signed` passed. Both started at the Canopy landing checkpoint, reached Marsh by input, took each answer, checked its credits and radio line, completed chapter 1, and used Continue to verify the outcome and payout persisted. The tests start after the first flight and end at chapter 2's opening objective.
- **Landscape tap regression.** At 844 × 390 the visible movement tip passed but `Got it` could not be tapped because the joystick's touch area intercepted the event. The CSS fix puts the foot HUD higher on short touch screens and gives only the tip button a pointer target above the stick. Portrait at 390 × 844 and landscape at 844 × 390 passed touch dismissal and Continue on the fixed tree. The initial desktop and portrait screenshot attempts timed out in Chromium before their interaction checks.

- **Living RPG targeted runs.** Kindling membership gating, joining at Tamsin, taking Dead Drops and accepting Quiet Exit were observed. Both `factions.cjs` and `kindling.cjs` were cut off by a 240 s outer timeout during onward play. Contract completion, payouts and storyline endings remain pending in a browser.
- **Map.** The browser run checked filters, persisted choices, player level and position, destination routes, Escape and the phone sheet. Its pan assertion compared an offscreen marker before and after the drag. A screenshot-enabled follow-up timed out before the assertion. A separate Chromium input run with PNG capture disabled passed the revised check: zoom held (479,215) and drag moved the marker to (411,175). The phone sheet and page-error checks passed. Map screenshots exist from the first run.

- **Transitions and jobs.** The Footings run checked all five lift round trips, bought a meal, and completed the lamp job before the delivery portion timed out. The Kharuun run reached orbit's skip offer, traveled to the planet, landed at Ashwater, earned and boarded the Dustrunner, drove to the wreck, won the scavenger encounter and reboarded. Full planetary campaign and return verification require a complete verdict.
- **Desktop tips.** The refined test moved and looked, reached Odessa, saw the talk tip, reached the Kestrel, saw the board tip and boarded by E. Continue retained the learned tips. The Settings portion still needs a final clean verdict. Desktop title and movement captures and the 844 × 390 title and movement captures were collected. The landscape dismissal run passed separately.

### Integration with PR #53 (`b9606ea`)

- Targeted syntax checks passed for the input and UI modules in both builds, the player module, the test runner and the focused regression scripts. The test list retains the takeover regressions and adds primary-fire.
- Chromium Headless Shell with SwiftShader passed all 19 `primary-fire.cjs` checks, including Left Ctrl tap and hold on foot and in flight, mouse fire, independent C descent, and Dustrunner throttle. The `orbitrespawn.cjs` checkpoint passed at low quality. Two respawns preserved 34 subsystems, 24 turrets and one player ship, with zero detached parts or page errors.
- `rover.mjs`, `orbital.mjs` and `jobflight.mjs` passed. These are focused checks. Full Living RPG and traversal playthroughs, a clean combined desktop onboarding run, live frame pacing and budget acceptance remain pending. The full suite and the economy simulation were outside this closeout.

### Focused takeover sprint from `1a08846`

- **Dustrunner dismount.** `node tests/rover.mjs` reproduced the player intersecting a wall on the starting revision. On the fix it selects the open side, stays in drive mode when all four exits are blocked, and allows a subsequent clear exit. A Chromium input fixture parked the unlocked rover next to Ashwater's east gate post. Pressing E boarded it in `drive`; pressing E again left the player on foot at x = 72.61 with no overlapping collision box and the rover parked. The fixture sets up the parked rover beside the gate.
- **Node and syntax.** On the starting revision, `node tests/suite.cjs syntax node` passed 20 of 21. The economy simulation hit the 170 s watchdog on both attempts. The final targeted run passed 6 of 6 (`node-rover`, `node-saves`, `node-onboarding`, `node-liftmarks`, `node-jobflight`, `node-jobplay`). Changed JavaScript passed syntax checks.
- **Environment.** Standalone tests used Chromium 156 and Playwright Chromium Headless Shell 151 with SwiftShader. The system browser timed out waiting for title-click actionability in onboarding, factions, Kindling and Kharuun. Headless Shell got past the title and exposed a reload timeout in desktop onboarding and a PNG capture timeout at the orbital map in the Kharuun run. These are browser or harness failures. Hardware-backed live and budget acceptance remain open.
- **Desktop onboarding, partial run.** The first bundled Chromium run got from a fresh save through boarding and Continue, including saved tip mastery. It missed the Talk tip at the fixed sample time and timed out on the reload before Settings. With the test sampling the active Talk tip while the Odessa prompt is in range, the low-quality run observed the tip, opened the dialogue, and walked to the Kestrel before the checkpoint stopped the run. The new reload helper waits for the actual title boot condition. A separate low-quality Chromium run completed Settings by input. It toggled Tips for new players from On to Off, went back, started empty slot 2, and verified after 4 simulated seconds that the tip was hidden and `VB.G.hints` was false. Exit 0 with no page errors. A single clean end-to-end desktop run is still pending.
- **Kharuun travel, partial run.** A low-quality input run with PNG captures disabled reached the orbit map's skip and entered Kharuun after 3.5 simulated seconds of approach. It was stopped for this checkpoint. The full campaign, reload and return verdict stays open. New Living RPG and Footings playthroughs were deferred at the usage checkpoint.

## First-time player experience (2026-12-26, pre-merge evidence for PR #50)

**Change.** Tips for a new player (`js/coach.js`, new; drawn by `ui.js` under the objective card): walk, look, talk, sprint, board or call the ship, the game saving itself, the open city at chapter 2, map, pack, factions, fighting with dash, medkit, shops, skill points, full hold, Ledger-9's jobs, Marsh's side job. Worded for keyboard, gamepad or touch (`hints.js device`), lit on the touch controls they name, ended by doing the thing, by "Got it", by timing out (one more showing later) or by Settings, "Tips for new players". Kept in `G.flags.tips` (a save table); saves already past chapter 1 without it get none. A one-line premise on the title screen; the arrival banner names the pilot; the Court's loudspeakers speak on Halden Terrace (`ADDRESS` in `js/lines.js`). Chapter 1 (`G.story` 0): Odessa says what the Dominion does to pilots and where optional work is; Dead Weight has its stakes line, a success banner and a fixed "lost your lights" line; place markers are hidden while it runs; at Marsh, the Court form about Captain Ibb (tear it up: Calm, Kindling +5, Dominion -3, two sunfruit; sign it: Fury, 150 cr, Dominion +6, Kindling -5), kept as `G.flags.ibbForm`, answered on the radio, in Marsh's and Odessa's greetings and in Tamsin's offer in chapter 2; then a banner that the city is open. Chapter rewards land as one card and toasts queue (ported from pull request 35, the archived first-hour tips). No save format change, no story step added or renumbered.

- Passed: `node tests/onboarding.mjs` (new), 44 checks: tips in all three input styles, mastery ends a tip for good, an unanswered tip returns once then never, "Got it", Settings off, a talk done before the tip suppresses it, the board tip, tips through a save and `upgrade` and after a reload, a damaged tips record dropped, the saving tip once, the open-city tip at chapter 2, old saves; a new game's first objective, Odessa's new line, a board job taken and dropped before the first flight with the story still waiting at boarding, both answers to the Court form with their standing, reward and radio, the open-city banner, the choice through a save, Tamsin's line for each answer, Odessa's greeting, a reload after answering neither asking again nor paying twice. It drives `js/missions.js` with the page and engine stubbed; it is not a playtest.
- Passed: `node tests/suite.cjs syntax node`, 21 of 21 (syntax check, the 19 Node checks including `node-onboarding`, `node-infra`), on `80e7f11`.
- **Not run:** every browser job, including `opening`, `deadweight`, `cantina` (mission 1), `campaign 1-2`, `saves`, `map`, `flight`, `talk`, `shop`, `opentouch`, `touchfly`, `live`, `budget`: no browser could run here (Playwright's browser download is refused by this network). No browser test was written for the tips; the checks to write are in `docs/BROWSER_VERIFICATION.md`, section 8. No screenshots. Not seen on any screen: the tip plate, its "Got it" button, its fit beside the objective card and the slider on a phone in landscape, the touch highlights, the title's premise line, the toast queue. Not played by anyone.

## World map and navigation (2026-12-26, pre-merge evidence for PR #48, base `e1f4b0d`, updated through `54972fc`)

**Change.** The map screen (M) is now `js/mapui.js`, with its data from `js/mapdata.js` (new, pure). It draws the real shape of each place (decks, buildings and pads from its collision boxes), the streamed city's towers from `chunk()`, lifts and stairs (handles now carry `peer` and `kind`), interior doors, Kharuun's ground from `khland.js`, and the orbit's bodies, belt, lanes and patrols; five height layers on Veyra, opening on the player's own; pan, wheel and pinch zoom, keys and gamepad; a high-contrast player arrow with a view cone and a "You are here" label, an edge arrow when panned away; a strip naming planet, place, level, altitude and mode; on phones a bottom sheet, with details and a route (walk graph, lifts, stairs, pads) only for what is picked. The Footings' 480 m map offset (`MAP_DZ`) is gone: it has its own level.

- Passed: `node tests/mapdata.mjs` (new), 64 checks, on the real twelve districts, sky platforms, the Silt, the Undercroft, the deep levels and the Footings built in Node: layers and indoor placement; every place's geography inside its 156 m; tower footprints, none on district chunks, a few chunks a call; all 20 lift and stair handles paired into 10 connections, five to the Footings; walk joins along the drain and through the culvert, found by floor and line checks; routes (the Sump to the Footings by its lift, the walk over linked nodes only, Halden to the Glass Market by air, the Footings to the Glass Market by lift then air, Halden to Culvert Cross by the freight lift and the drain); view maths, label placement; Kharuun's ground filled a few rows at a time; and the screen driven with stub elements and a canvas that records nothing (rows, distances, filters, levels, wheel, pinch, Center on me, picking a row and a drawn objective, waypoint, sky-taxi, the phone sheet).
- Passed: the other 13 Node checks (`econ`, `fleet`, `hangar`, `items`, `catalog`, `commerce`, `saves`, `cards`, `contracts`, `deeplevels`, `interiors`, `orbital`, `liftmarks`), `node tests/infra.cjs` and the syntax check.
- After merging `main` at `54972fc` (the Living RPG, pull request 47): `node tests/suite.cjs syntax node`, 20 of 20 (the syntax check, all 18 Node checks including `factions`, `relations`, `jobflight`, `jobplay` and `mapdata`, and `node-infra`). Text conflicts only, in `CLAUDE.md`, `QA_REPORT.md` and the suite's Node job list, kept both sides; no code conflicts.
- Looked at: pictures of the map canvas drawn in Node with `@napi-rs/canvas` from the real geometry, before and after, desktop and phone sizes (Halden, the Sump with the Footings picked, the Footings, flying over the city, orbit, Kharuun). Only the canvas: the HTML around it (header, level buttons, zoom buttons, the list and sheet) is not in them. Draw time there 1 to 5 ms; first map's geography 10 ms for every place, walk joins 5 ms, Kharuun's ground 220 ms spread over frames. Software numbers, not frame rates.
- **Not run:** `tests/map.cjs` (extended: the strip, opening level, the marker's position and colour, wheel, drag, Center on me, level buttons, picking, Escape, and a phone size) and every other browser job, including `shop`, `shop-touch`, `deeps`, `footings`, `kharuun` and `quest-*`, which open the map: no browser could run in this session. Not tried with a mouse, a finger, a gamepad or a screen reader, and not played: walking, flying, driving, landing, lifts, underground, the skip drive to Kharuun and loading a save with the map are all unchecked.

## Living RPG: fights won by leaving, and a logic run of every new job (2026-12-26, branch `feature/living-rpg` from `f0ba4ba`, pre-merge evidence for PR #47)

**No browser could run in this session**: there is no Chrome or Chromium in the cloud computer, Playwright is not installed and its browser downloads are refused by the network. Nothing below was played, seen on a screen, or tried by touch.

**Fault, reproduced.** A fight step built with `kill()` in `js/missions.js` finished when the player left the zone, because `combat.clearZone()` (run by `setZone()` in `js/main.js`) removes every entity and `removeEnts()` sets `alive = false`, which `gone()` read as beaten. Reproduced in Node on the real `js/missions.js` and `js/combat.js` by `tests/jobflight.mjs`: on the unchanged source, the ordinary board jobs `thugs`, `scrappers`, `relay` and `convoy` all finished and paid after the player left the zone, and also after a trip to Kharuun (where `missions.update` does not run, so the branch's `stay()` wrapper never saw the other zone): 12 checks failed.

**Fix.** `removeEnts()` marks an entity it takes away while it is still alive (`removed`); `kill()` treats any removed target as not beaten, clears its step's spawns and spawns the fight again when the player is back in range. Killed targets (hull at zero) are unaffected, so beating a fight in place and a death (which still sets the job back) behave as before. This also covers story chapters and every module that builds on `kill()`: leaving mid-fight now means fighting again on return instead of the step counting as done.

- Passed: `node tests/jobflight.mjs`, 42 checks (four board jobs, each left by a zone change and by a Kharuun trip: no finish, no pay, the targets return, beating them finishes and pays once; a fight beaten in place finishes; a death sets the job back unpaid).
- Passed: `node tests/jobplay.mjs`, 36 checks, a logic run (not a playtest: the page and engine are stubbed, the player is put at each marker and targets are zeroed): all eight faction contracts, the four hazard and elite jobs, "Three Names", every approach of the four Kindling jobs (talk, pay and force at the clerk; burn and take the hauler; give the runner to Varro, to Tamsin, or turn them) and the three endings (council, command, accord), each finishing and paying; each ending recorded in `flags.arc`; the accord shut without the trust it needs.
- Passed: `node tests/suite.cjs syntax node`, the Node jobs 18 of 18 (`node-jobflight`, `node-jobplay` added) and the syntax check.
- **Independent review** (one reviewer, read-only, its own Node reproductions; `git diff e1f4b0d..ad87aa2 -- js tests`). Confirmed and fixed here, each with a check that fails on the unfixed source: (F1, major) a number or text in `flags.arc.kin` or its `pick` threw on every frame for a Kindling member, or at the first arc choice; (F2) an arc record at step 4 with no ending threw when talking to Tamsin or Varro; (F2b) any text in `arc.kin.end` counted as the arc done for Kindling rank 4; (F3) a number or text in `flags.arc.names` repeated Tamsin's radio line and a save every second; (F4, major) a Kharuun trip after the `fac_kin2` escort spawned decided "burn" with its lasting effects (Keelside prices, Tamsin -8, Dominion -6); (F5) signing with the Dominion again after apologising no longer estranged Tamsin. Left for the owner, not changed: (F6) every faction's ambush crew is thugs, so killing them lowers Syndicate standing whoever sent them; (F7) faction gear keeps its stats after leaving; (F8) leaving the Kindling mid-arc still finishes the job with the free-agent bonus; (F9) "the Meter", the "tithe barge" and "Order is what gets allocated" sit near the water-authority secret, and the Traders' "the floor" collides with the lore's Floor. Found sound: old saves without the new tables, malformed `fac` and `rel` tables, rank, arc and Three Names rewards paid once, no buy-and-sell loop, the faction rules against `docs/LIVING_RPG.md` §1, and no module that relies on removing `kill()` targets to end a fight.
- After the fixes: `node tests/suite.cjs syntax node`, 19 of 19; `tests/jobflight.mjs` 43 checks and `tests/jobplay.mjs` 39 checks pass.
- **Read in the code, not reproduced, not fixed:** the same "removed reads as gone" pattern elsewhere: `js/quests.js:160` (the strongroom guards) completes on leaving (out of the review's scope); escort and ward fights (`js/factionlife.js` `guard`, `js/missions.js` distress, `js/aloftjobs.js`) fail rather than finish on leaving.
- **Not run:** every browser job, the full suite, budgets, touch and phone checks, the four `VB_LIVE_FAULT` controls. The precise list for a session with a browser is in `HANDOFF.md`, "Browser verification handoff".

## Living RPG: the owner's review decisions and two old markers (2026-12-26, branch `feature/living-rpg` from `c6d0e7a`, pre-merge evidence for PR #47)

No browser in this session either; nothing below was played.

- **Decisions built** (`docs/LIVING_RPG.md`, "Owner's decisions on the first review"): ambush crews carry their sponsor and charge its standing; faction gear is kept with its numbers after leaving or expulsion while perks and member stock end; leaving or expulsion drops that faction's running job unpaid and leaves the storyline step to be played again; the free agent's tenth needs free-agent status from start to finish; faction text reworded (no Meter, allocation, tithe or floor).
- **Reproduced and fixed:** the heist's strongroom guards (`js/quests.js`) counted as dealt with when the player left the city (the objective moved to "Lift the ledgers"); now they are back on return. The shared `interact` step (`js/missions.js`) kept its marker on the first spot after it was taken, so the mining and salvage jobs stalled for anyone following the marker; it now moves to the next spot still waiting.
- Passed: `node tests/factions.mjs` 75 checks (new: gear kept, worn, with its numbers after leaving and after expulsion; the rank perk and member stock end; player text in six faction modules free of the revelation words), `node tests/jobplay.mjs` 53 checks (new: sponsored and ordinary kills, an ambush marked with its sponsor, leaving mid-storyline and mid-contract drops the job unpaid and the step plays again, no free-agent tenth for a mid-job resignation, the mining and salvage markers move, the heist guards return), `node tests/jobflight.mjs` 43 checks. Each new check except the gear ones (which guard behaviour that was already right) fails on the source before these changes.
- Passed: `node tests/suite.cjs syntax node`, 19 of 19.
- **Read in the code, not reproduced, not fixed:** the rivalry quest's duel (`js/quests.js`, "Shoot until she yields") reads Vantry as having yielded when she is no longer alive, so leaving the city mid-duel would settle it; escort and ward fights fail rather than finish when the player leaves.
- **Not run:** every browser job, the full suite, budgets, touch. See `docs/BROWSER_VERIFICATION.md`.

## Lift waypoints at a new game (2026-12-25, pull request 46 from `main` at `29d734a`, live on `main` at the user's word without a full suite run)

**Fault.** A new game showed a lift waypoint at once. Cause, from reading the code and confirmed by `tests/liftmarks.mjs`: the rule pull request 43 added to `hud()` in `js/main.js` marks every tagged lift door in the player's current district, and Halden Terrace, where `begin` puts a new game (`spawnAt('halden')`), holds the street-level top of the Stillwater freight lift (`DEEP_LIFTS` in `js/deeplevels.js`), placed 8 to 45 m from the spawn spot. Location detection is right (`placeAt` finds Halden), the markers are built fresh each frame from `G.handles` (nothing is initialized early), and mission state plays no part (no mission sets a lift marker). Only Halden had a tagged lift door at street level.

**Fix.** `js/liftmarks.js` (new): lift waypoints show only in districts below street level (`y < 0`: the Sump, Keelside, the Silt, the Undercroft, the Footings, the deep levels). `hud()` calls it in place of its own test; nothing else in the HUD, the mission markers or the lifts changed.

- Passed: `node tests/liftmarks.mjs`, 20 checks, on the real Silt, Undercroft, Footings and deep levels with stand-in street districts: a new game is detected in Halden, which holds one lift door (the freight lift top) and shows no lift waypoint; none in a street district without a lift or between districts; the exact doors in each of the eight underground places; marker counts along Halden, Sump, Footings, Silt, Undercroft, Footings, Sump, Halden were 0, 3, 5, 3, 2, 5, 3, 0; ordinary prompts never marked; nothing in another zone; every lift keeps its handle. It also checks that `main.js` still finds places as the test does. With the old rule put back, the new-game check and the walk check fail (1 waypoint at both Halden ends).
- Passed: `node tests/suite.cjs syntax node`, 15 of 15 (`node-liftmarks` added).
- **Not run:** `tests/liftmarks.cjs` (new; the drawn markers after a real New game, the Sump, Footings, Silt and back to Halden, the first mission's waypoint, and the Sump lift by E) and every other browser job: no browser could run in this session (Playwright's download is blocked and none is installed). Not looked at on a screen or a phone.

## QA infrastructure repair (2026-12-25, pull request 45 from `main` at `786dc02`, live on `main` at the user's word without a full suite run)

The suite runner could pass jobs that never passed. This branch fixes the runner and adds real-time browser checks; no game code changed. **No browser could run in this session** (Playwright's browser download is blocked here and none is installed), so every browser check below is written but **not run**: those acceptance criteria are blocked, not passed.

**What the old runner did** (`tests/suite.cjs` at `786dc02`), reproduced on disposable copies of `main` with Node-only stand-ins:
- A hung job killed at its time limit exited by signal with code `null`, which counted as a pass. `node-items` made to hang: `ok`, suite exit 0, and `--accept` saved it into the baseline.
- `m7` replaced by a script that hangs: `ok`, exit 0, and `--accept` overwrote mission 7's baseline with `{"ok": true}`, removing its time and death numbers so later runs skipped those checks.
- A pass on the retry counted as a pass; time and death regressions were notes only; stuck counts were never compared; one SIGTERM was sent and never followed by SIGKILL.

**What the runner does now** (`tests/runner.cjs`, driven by `tests/suite.cjs`):
- Each job runs in its own process group with a hard lifetime: limit, SIGTERM, SIGKILL 5 s later, then abandoned 5 s after that. Descendants are tracked from `/proc` (Playwright puts its browser in a group of its own) and killed too.
- Statuses: `pass`, `fail`, `signal`, `timeout`, `spawn-error`, `incomplete`, `invalid` (missing or malformed result, or a mission baseline without numbers), `regressed`, `flaky` (failed, then passed on retry). Only `pass` passes; anything else gives exit 1, an interrupted run exit 130, an unreadable baseline exit 2 before anything runs.
- Results: `campaign<n>.json` must say `done: true` with a valid time and death count; `gfx-<n>.json` must hold every scene `gfx.cjs` lists in the new `gfx-<n>.expect.json`. A failed attempt's files are deleted before the retry.
- Regressions now fail: time over 1.6 x baseline + 30 s and deaths over baseline + 1 (the old limits, unchanged), and stuck stalls over 1.6 x baseline + 4. The stuck limit is provisional: in the three accepted baselines (`f0307fb`, `ae0cfd0`, `a4be73e`) no mission's count moved by more than 1 (range 0 to 13); run-to-run spreads have not been recorded.
- `--accept` writes the baseline (temporary file, then rename) only if every selected job passed cleanly and the run was not interrupted. Untouched entries, best mission runs and merged gfx scenes are kept as before.
- Every attempt's output: `tests/shots/logs/<job>.<try>.log`; summary: `tests/shots/suite.json`. Lines a test prints as `UNAVAILABLE ...` are listed separately, never as passes.

**Browser-side changes (not run):** `tests/lib.cjs` now fails any process whose pages raised an uncaught error, whatever the test checked (`nolock.cjs`, `journey.cjs`, `map.cjs`, `talk.cjs`, `trade.cjs`, `orbital.cjs` and `kharuun2.cjs` never checked); `nolock.cjs` also checks it itself. `budget.cjs` prints `UNAVAILABLE` when the browser reports no heap instead of measuring 0 MB. New `tests/live.cjs desktop|phone` (1280x800; 400x860 with touch) runs the game on its own frame loop and checks the title screen's loop, new game, frame loop and clock in play, the W key or touch stick moving the player, pictures that draw and change, pause (a legitimate stop) and resume, page errors; `tests/liveness.cjs` judges the samples, treating a stall over 1 s anywhere in a window as a freeze. `VB_LIVE_FAULT=noloop|noinput|norender|pageerror` breaks the game on purpose for negative controls. Added to the suite as `live-desktop` and `live-phone`.

**Seen to pass (Node, this session, at the pushed head):**
- `node tests/infra.cjs`: 61 controls, every one behaved. Negative: a hung process; one ignoring SIGTERM (killed by SIGKILL in about 2 s); SIGKILL and SIGABRT deaths; a program that cannot start; a stuck child left behind; a browser stand-in in its own process group; fail then pass (FLAKY, exit 1); missing, malformed, unfinished, death-less, NaN-time and bad-stuck results; a failed try's stale result; a graphics result missing a scene or its list; 11 deaths against 0, too long, stuck too often; a baseline erased to `{ok:true}`; `--accept` after a killed, flaky, timed-out or regressed job (baseline byte for byte unchanged); a malformed baseline; an interrupt (exit 130, no retry, nothing saved). Liveness: a stopped loop, a standing clock, a 2.75 s freeze hidden in a window, blank or unchanging pictures, missing heap reported unavailable. Healthy: a clean run exits 0 and saves the baseline; a legitimate pause, loading and a pause inside a running window are not freezes.
- `node tests/infra.cjs --e2e`: the real `suite.cjs` on a disposable copy: healthy jobs pass; a hung `items.mjs` times out, exit 1, baseline unchanged; a broken module fails `syntax`; a clean narrowed `--accept` saves only its own job.
- `node tests/suite.cjs syntax node-`: 14 of 14, including `node-infra`.
- Independent review (one reviewer, read-only, own fixtures): no path found where a job that did not pass is reported as passed or the baseline is written after an unclean run. Its three should-fix findings (an interrupt still started the retry; Playwright's browser escapes the group kill; a freeze inside a sample window passed) are fixed here and have controls above. Not fixed, minor: a missing baseline entry still passes with a note (deliberate, for new missions; `main` did the same); the baseline is read at the start, so edits to it during a run are lost on `--accept`.

**Blocked (needs a browser):** every acceptance criterion about the browser: production frame-loop failure detection in a real page, input, rendering, page-error enforcement in practice, telemetry. To close them, in a session with Chromium: `node tests/live.cjs desktop` and `phone` must pass, and each of `VB_LIVE_FAULT=noloop`, `noinput`, `norender`, `pageerror` must make each exit 1; then the full suite. The live test's thresholds (1 s stall, 2 frames a second, 0.5 m of movement in 1.5 s) are reasoned, not measured, and may need tuning on software rendering.

**What the next full run will show** (expected from earlier results, not run): `m7` fails (11 deaths in its last run, limit 1); `bounty`, `weapons`, `hushpowers` and `quest-escort` fail as FLAKY if they again pass only on retry; any browser job whose page raises an uncaught error now fails. These are gameplay or test faults to record, not runner faults.

**Corrections to earlier entries:** every "N of M jobs passed" count in this file was made by the old runner, which counted a job killed at its limit, and a pass on retry, as passed. "Full suite and three fixes" (82 of 87) therefore overstates: at least `bounty`, and in the first run `weapons`, `hushpowers` and `quest-escort`, passed only on retry, and `m7` regressed. Baselines accepted by the old runner may hold `{ok: true}` for a job that was killed; the current `tests/baseline.json` has numbers for all eight missions.

## Unified visual integration (2026-12-25, live on `main`)

Reconciled `feature/art-bible`, `feature/art-halden` and `feature/art-flight` (all three forked from the same point and each contained the one before it) onto current `main`; `feature/orbital-visuals` and `feature/visual-fidelity` were already merged in. Cherry-picked the four art commits plus the art-bible/urban-kit/flight documents, resolving the textual conflicts in `QA_REPORT.md` and `js/main.js` (kept Kharuun's own relight branch, added the new district-air and haze factors to it) by hand, then merged current `main` (which had since gained the Kharuun playtest and the underworld/wildlife work) back in; both merges were clean or hand-resolved with no further conflicts.

- **Syntax check:** every module, clean, after each merge step.
- **`quality.cjs`:** passes at all three graphics settings, no shader errors.
- **`budget.cjs`:** phone unchanged, no failures. Desktop: the heap overage already on `main` (256.5 MB against a 245 MB limit, every scene) rises to 272.8 MB, the same rise already measured and recorded for the Halden prototype alone; no new failure, nothing newly over a limit besides that pre-existing one. Draw calls and triangles are within about 2% of `main` everywhere except Halden (ktris +9 to +10%, inside the kit's own prior measurement).
- **`flight.cjs`, `opening.cjs`, `kharuun.cjs`:** pass, every check.
- **`commerce.mjs`, `catalog.mjs`, `shop.cjs`:** pass, every check.
- **Screenshots:** `tests/showcase.cjs` (new; captures street, underground, upper-air, orbit and Kharuun views with movement frames) run on `main` and on the merged code at desktop size. One `visual-critic` review of the pairs that changed (Halden and anything touching sky/space) found one real regression: a magenta crown-glow colour with no basis in the palette, which I confirmed by eye and fixed to the Dominion violet used elsewhere at night, then recaptured and confirmed fixed. Its other two findings I checked against the same screenshots myself and found pre-existing, not caused by this merge: a malformed crowd NPC head (present in `before` too, from unrelated crowd code) and a small floating prop in the space views (present at the same position in both `before` and `after`).
- **Not run to completion: the full suite.** Started (`VB_JOBS=3 VB_TIMEOUT=420`) and stopped partway through at the user's explicit instruction, overriding the usual rule to run it first. Of the 28 jobs that had reported before it was stopped, 27 passed; `gfx-2` failed its first try (`rain-flight` draw calls at the limit, matching the pre-existing intermittent failure recorded in "Full suite and three fixes" above) and had not yet been retried. The remaining jobs were not run. Not run: a real phone, a gamepad, independent QA.
- **Known limitation, unchanged by this work:** only Halden Terrace carries the urban kit; every other district still renders as before. Extending it is future work, not attempted here.

## Underworld atmosphere and wildlife (2026-12-25, branch `claude/underground-wildlife-17981742937978`)

**Seen to pass:**
- Syntax check of every `js/*.js` module.
- `tests/wildlife.cjs` standalone: 12 checks (counts of moths, skitters and hounds in the Footings; hounds are `beast` entries; none sleeps within 24 m of arrival; a skitter bolts; a hound rests, watches and warns at 30, 13 and 7 m; it charges and bites for 9; it is shot down by mouse and weapon in 1.5 s for 14 xp; the three Codex entries unlock; saving works; leaving removes the animals and returning makes new ones) and no page errors. After a later change to the screenshot step only the screenshot line was seen to print, so a full re-run of this job is outstanding.
- In a suite run on the same tree, before I stopped it: `character`, `quality`, `map`, `npc` and `deeps` ok.

**Not run, or not seen to finish:**
- `wildlife`, `underground`, `footings`, `deeplevels`, `budget` and `saves` through the suite. `budget` matters most: the animals add draw calls in the Footings and the deep levels.
- Gamepad and touch. No independent `qa-engineer` or `visual-critic` review.
- The underworld bed and the banner were not listened to or screenshotted; the one wildlife image is `tests/shots/wildlife-hound.png`.
- Full suite against `tests/baseline.json`.

**Known limits:** the test places the player by hand (walking there is covered by `footings`); hounds respawn on each visit.

## Underground campaign, chapter 1 (2026-12-25, branch `feature/underground-campaign`, merged with `main` at `e7f8976`)

- Passed: `node tests/underground.cjs`, all 17 checks, no page errors: Vessa offers the chapter; three leads (Tallant, Dessa, Lusk) across the Silt, Footings and Undercroft lifts; two bottles of stout bought at Mabry's stall; a real death mid-chapter (the "Get back up" modal clicked) keeps the leads; the yard's menu closed with Leave and reopened; the bribe spends the stout and frees Dannet with no fight; the decision (Floor) ends the chapter and raises traders standing; the chapter is not offered again; save and reload keep it; Vessa's stock carries `choir_sheet`.
- Passed, on the merged tree, through `tests/suite.cjs`: `syntax`, `underground`, `silt`, `footings`, `deeps`, `deeplevels`, `talk`, `checks`, `npc`, `shop`, `shop-touch` and every `node-*` job (24 jobs, all passing once `saves` was fixed). Nothing was accepted as a new baseline.
- Test fault fixed: `saves.cjs` takes about 155 s alone and the suite killed it at 170 s under load ("browser closed"); it now has the longer limit and passes (140 s).
- A first full pass before merging main ran 21 of the early jobs (all passed) and the rest of the suite; 15 jobs failed, and the same jobs failed the same way on a clean `origin/main` (`100c461`). Main has since fixed most of them (`QA_REPORT.md`, "Full suite and three fixes"), so those results are not repeated here.
- **Not run:** the full suite on the final merged tree, `gfx`, `budget` and `m1` to `m8` (the chapter changes no rendering and no mission step). The "Go in loud" fight at the yard and the Kindling and Syndicate decisions (the test takes the bribe and the Floor). Gamepad and touch. A screenshot of the chapter. Independent `qa-engineer` or `visual-critic` review.

## Full suite and three fixes (2026-12-25, pull request 38, live on `main`)

- **Before**, full suite on `2e8170a`: 76 of 86. Failed: `m7`, `encounters`, `deeps`, `quest-rivalry`, `touch-phone-wide`, `journey`, `budget-desktop`, `story-a`, `-c`, `-d`.
- **After**, full suite on `c962604` (merged as `c217f20`): 82 of 87 as counted by the old runner (retry passes counted as passes; see "QA infrastructure repair"), the extra job being `kharuun`, which passed. Nothing was accepted as a new baseline.
- Game faults found and fixed: a side job's conversation steps were never delivered (the errand could not be finished); the rivalry meeting was placed at the Canopy; the lesson panel covered the Speed slider on landscape phones. The first two were reproduced without the fix. `journey` now passes every step, including both reloads.
- Test faults fixed: `story` pressed the hangar terminal and did not match the freighter's heading; `encounters` ignored kill pay and pressed inside the dialogue's 180 ms; `deeps` predated the Footings lifts; the pilot never docked again after a death inside the Meridian; `quests` had no check on where Vantry is met.
- Also seen to pass: `jobsave` (not in the suite); every opening lesson clear of the touch controls at 844x390 and 667x375 (a one-off probe, emulated).

**The five failures in the run after:**

| Job | What was seen | Cause |
|---|---|---|
| `budget-desktop` | Heap 256.5 to 272.8 MB, limit 245 | Live memory, not garbage: at 256.5 MB, about 150 MB was buffers, mostly geometry. Limit unchanged. |
| `gfx-2` | `rain-flight` 101 draw calls; limit 100 (baseline 72) | 97 to 99 on three reruns: the scene sits at the limit. Passed in the run before. |
| `encounters` | `dice/call out` loses standing and alignment | The pilot shoots bystanders (one failing run: one hit, one felled). Passes when none are hit. |
| `interiors` | Garrison not cleared, player died, both tries | Not settled. Passed in the run before. |
| `blade` | Focus not full after the wait, both tries | The player is dead by then. What killed them was not captured; passes most runs. |

**Passed, but not cleanly:**

- `m7` took 856 s of play with 11 deaths (baseline 143 s, none), 10 of them in the assault on the shield generators. Deaths in that assault varied widely between runs. Cause and human difficulty not settled.
- `bounty` passed only on retry, in both full runs: its "no troops left" checks count every troop, and the survivors named were Dominion, which a warrant does not spawn.
- `weapons`, `hushpowers` and `quest-escort` passed on retry in the first run only.
- **Not run:** gamepad, a real phone, independent QA, a visual review.

## Verdant Wells and Act 2 (2026-12-25)

- `node tests/kharuun.cjs` (Act 1 and the round trip) passes every check on the Act 2 code.
- `node tests/kharuun2.cjs` passes every check, including the bargain branch, on the tree merged with `origin/main` at `9ecda29`. Its first full run failed only that last check, a test fault (the test replaced the saved Act 2 object while the running story held the old one); fixed in the test, not the game.
- Seen to work: Hadda starts the act, the Dustrunner reaches the Wells by the road, Ondrea and Pike advance it, the weir asks its question and the fight is cleared, Ondrea pays (credits 380 to 1080), Sera's shop buys, a reload at the Wells keeps the step and choice, Hadda pays (to 1390), no page errors. Screenshots: `tests/shots/kh2_*.png`.
- Not run: the full suite on this code, a draw-call and frame-time measurement of the Wells, a phone screen, gamepad, independent visual or gameplay review. Landing a ship on the Wells pad and the hangar kiosk there were not played. The terrace risers are steep enough to stop the Dustrunner, which is not tested either way.

## Kharuun (2026-12-24 and 25, live on `main`)

- `node tests/kharuun.cjs` passes, every check, on `2e8170a`: skip drive and fly in, land at Ashwater, "The Dry Line" (rigged meter) by talk, driving and a fight, buy from Nim, reload, fly home, no page errors.
- Full suite on `55e2ba0` (before the later fixes): 74 of 89 jobs passed. Three failures were jobs pointing at files that do not exist (since removed). `saves`, `encounters`, `deeps`, `interiors`, `journey`, `touch-phone-wide`, `quest-rivalry`, `budget-desktop` and `story-a`, `-c`, `-d` also fail on the pre-Kharuun code `969e9ac`, so they are old faults, not fixed here. `footings` is flaky: 14 of 14 when run directly, on both versions.
- Later changes (arrival height, map, called ship, meter, driving HUD, cistern) were covered by the job above and separate probes, not by a second full suite run.
- Separate probes, all passing: a death mid-fight keeps the scavengers and rover; "Cut it loose" and the troopers' fire; the map; calling the ship; touch boarding, driving and getting out at 844x390.
- Kharuun measured (five views): at most 112 draw calls, 288k triangles, 77 geometries, 23 textures. Heap after garbage collection 242 MB, the same as without Kharuun.
- **Not run:** gamepad, a real phone, independent QA or visual review.

## Deep-levels test fix (2026-12-24, pushed straight to `main`)

- `node tests/deeplevels.cjs`: all 15 checks pass, no page errors. Two faults in the test, not the game: it tried to sell a medkit from a pack that had none (now adds one first); and it walked the return trip from the Listener hall with the generic pathfinder, which does not know the hall's raised bridge deck is passable once raised, so the pilot got stuck against the deck's edge (now walks it by held keys, as a player would, matching `CLAUDE.md`'s rule to drive gameplay by input).
- Syntax check of every module: clean.

## Release readiness (2026-12-24, branch `fix/release-readiness`, released to `main` without a full suite run)

- Passed: syntax check of every module; `node tests/budget.cjs phone` (every scene, `street:stillwater` 205 draws of 210; before the change 295); `quest-heist`, `quest-rescue`, `quest-investigation`, `bounty` in a partial suite run on the merge with pull request 28.
- Before `main` was merged in: `interiors` passed in full (13 garrison foes, no death) and `deeplevels` passed except the hall and lifts, which were not seen.
- **Failing on the final code:** `deeplevels` ("a leap crosses the last gap, the echo raises focus, and a way back rises"; the other checks and all three lifts pass) and `interiors` (the garrison fight and the no-refill check; two runs). Both fail identically on `1c2959d`, before the draw change, so it did not cause them. Cause not settled; a change from pull request 28 or random fights are candidates.
- Failed in that partial run, not rerun with the longer time limit: `deeps`, `encounters`. Not finished: `quest-escort`, `quest-rivalry`, `journey`, the story segments, `touch-phone-wide`; the run was stopped.
- Not run: the full suite, desktop budget, tablet, Hush, `tests/tour.cjs`, any screenshot review, independent QA. The hiding of districts and characters in the drain has been measured, not looked at.
- Game fault fixed earlier on this branch and already on `main` (pull request 27): quest markers crashed escort and rivalry.
- Browser use this session: all Playwright through the test scripts; no screenshots were viewed.

## Prototype B, flight and orbit (2026-12-24, branch `feature/art-flight`, from `feature/art-halden`)

Changes (visual only, no colliders, nodes or layout random numbers): far ground is a city-pattern disc (blocks, streets, arteries, lit windows); skyline crown glow; horizon haze band; thinner fog with altitude; running-light trails in flight; nebula and a third star layer; procedural planet (regions, arteries, city cores, sea, clouds, rim); sky and cloud shaders now tone mapped, so the phone sky matches the scene (paler than before; desktop unchanged).

Measured: `capture-air.cjs` (20 views) draws and ktris within about 2% of baseline. `budget.cjs`: same failures as before this work (Stillwater phone 295/210 draws, desktop heap over 245), nothing new; `fly:skyline-dusk` and `fly:orbit` unchanged in draws and ktris. `quality.cjs`, `flight.cjs`, `moves.cjs`, `map.cjs` pass. Layout fingerprints identical for all 36 places.

Review: one visual-critic pass (mixed, leaning improvement) and one correction (sparser planet lights, smaller sun hot spot, brighter night side). Open: the high cloud deck (about 3800 m) is flat beige-white where the old render had warm gaps; fog drives it, not ground colour. Distant skyline still thin at noon. Night stills do not show the sky or trails (a tower fills the frame). Not run: `gfx.cjs`, the full suite, frame rate on a real device, a second review.

## Prototype A, Halden Terrace (2026-12-24, branch `feature/art-halden`)

Headless software rendering; nothing here is a frame rate and no real device was used.

| Halden street scene | Before | After | Change |
|---|---|---|---|
| Phone draws / ktris / geometries / textures / heap MB | 176 / 862 / 163 / 20 / 242.2 | 177 / 949 / 165 / 21 / 256.5 | ktris +10.1% (my rule: 10%), heap +5.9% |
| Desktop draws / ktris / geometries / textures / heap MB | 193 / 980 / 164 / 35 / 256.5 | 195 / 1069 / 167 / 36 / 272.8 | ktris +9.1%, heap +6.4% |

- No new scene crosses a limit. Desktop heap was already over 245 MB in every scene and is now higher; Stillwater draw calls are unchanged and still over.
- `quality.cjs`: passes at all three settings. `shop.cjs`, `npc.cjs`: pass. `opening.cjs`: fails "Dead Weight flown by input alone" and "takes about three minutes", as it did before the change. `cantina.cjs`: intermittent both before and after (mission 1 fight).
- Collision boxes, walk nodes, NPCs, spots, pads and lamps: fingerprints identical for all 36 places (`tests/capture.cjs`).
- Edge detail (`gfx.cjs` det), before to after: noon .036 to .039, dusk .045 to .044, rain .043 to .042, night .047 to .043. The "does not fall" criterion is missed at dusk, rain and night.
- One `visual-critic` review: five deficiencies, verdict fail on one new defect (contour lines on the road), one correction pass. The defect is gone; no second review.
- Still weak: leaf crowns read as large flat cards; the large red halls stay flat at distance; the night road is dark.
- Not run: the full suite.

## Art bible baseline (2026-12-24, `main` at `21385ed`, no game code changed)

Headless software rendering, one run each; nothing here is a frame rate.

- `node tests/gfx.cjs`: 26 scenes captured, no page errors. It does not judge draw calls against the budget.
- `node tests/budget.cjs`: **failed**. Phone: one failure, Stillwater 295 draw calls (limit 210); heap 242.2 MB (limit 260). Desktop: heap 256.5 MB in every scene (limit 245), and Stillwater 306 draw calls (limit 225). Worst otherwise: desktop 209 draws, 1214 thousand triangles, 164 geometries, 47 textures. Not rerun; the heap cause was not investigated.
- `quality.cjs` and the suite were not run.

## Commerce (2026-12-24, branch `feature/inventory-commerce`)

**Baseline:** full suite on untouched `main` at `6938a47`, before pull requests 23 to 27: 65 of 83 jobs passed. Failed: `encounters`, `deeps`, `interiors`, `bounty`, `journey`, `deeplevels`, `quest-escort`, `quest-investigation`, `quest-rivalry`, `touch-phone-wide`, `budget-phone` (`street:stillwater`, 295 draws), `budget-desktop` (heap 256.5 MB, limit 245), `story-a`, `story-c`, `story-d`, and `node-rooftops`, `node-bounty`, `node-arena`, which the suite lists and have no test file. Nothing was accepted as a new baseline.

**Seen to pass on the branch before `main` (23 to 27) was merged in**, so not yet on the merged code:
- `node tests/shop.cjs` and `node tests/shop.cjs touch` (390x844): walk to a stall, buy, wear, use, sell, stow in the ship locker, save and reload, taxi to the Glass Market, compare prices and shelves. Start of game and purse set up through the debug handle; walking by keyboard in both.
- `trade`, `economy`, `character`, `safehouse`, `saves`, `liberation`, `quests heist` and `quests rescue` (with their one-time keepsakes).
- `budget phone`: every scene within limits except `street:stillwater` (295 draws, as on `main`). Heap 256.5 MB against 242.2 on `main`, limit 260. Desktop not run.
- Screenshots looked at: stall, buy, sell, inventory, ship locker, dealer, map with shops (desktop and 390x844). Two phone faults found this way and fixed: the list spilled under the detail panel, and the map's shop types widened the page.

**Seen to pass on the merged code:** syntax check of every module; Node `items`, `catalog`, `commerce`, `econ`, `saves`, `hangar`, `contracts`, `fleet`, `cards`, `deeplevels`, `interiors`. The `deeplevels` check that looked for the fences' old option now checks that both fences buy from the pack.

**Released without the full suite, at the user's word.** An independent QA agent, stopped early, found three faults, all fixed before release: the ship locker moved things from anywhere; loading a full pack with quest items aboard unequipped new gear; a second press on Sell sold the next item. It did not check gamepad, 10 of 11 stalls, 37 of 38 counters, phone landscape or tablet. On the final code: syntax and the eleven Node checks passed, and `map` passed before the merge. `saves`, `jobsave`, `shop` and `shop touch` were still running then; they passed on the same code, as did `economy`, `trade`, `liberation`, `character` and `safehouse` run after it. The full suite has not run on it.

## Pull request 22 crash fix (2026-12-24, its head `579cfb2` merged with `main` at `4d58a12`)

One-off browser scripts, not suite jobs and not kept in the repository, on copies of `main` and of the merge.

- `main`: after taking the grain run or "Beaten to it" and boarding, `Cannot read properties of undefined (reading 'd')`. The same after saving on the grain run and reloading, and the next frame's step threw too.
- Merge: the job markers read "Grain barge" and "Vantry"; after the reload "Grain barge", and the next step ran. `pilot.travel` took a taxi from Halden to Canopy Gardens.
- `git merge-tree` of the merge: no conflicts; syntax check of every merged module and of `tests/pilot.js` clean.
- The one-line fix alone on `main` at `5081b76`: both markers show, a saved grain run reloads and the next step runs, syntax check clean.
- Not run: `quest-escort`, `quest-rivalry`, `deeplevels`, `interiors`, or any other job with that pull request's test changes. Neither quest was played to the end.

## Side-work persistence (2026-12-24, branch `claude/confident-curie-aky70o`)

- Passed on the final code: syntax check of every module; `node tests/jobsave.cjs` (a board job survives a reload and a death, dropping it sticks, a street encounter still ends on death, a calling chapter resumes at its checkpoint, a save without the new fields loads).
- Passed before the last change to `js/missions.js` (which narrowed the death rewind): `node tests/saves.cjs`, all checks.
- `arena`, `bounty`, `encounters` and `quests heist,rescue` were started on the final code and stopped at the user's word before finishing: no result.
- The test calls `respawn()` directly rather than being killed in play. Not run: the full suite, a kept job replayed to completion after a reload, the pit exclusion by itself.

## The Footings (2026-12-24, branch `claude/affectionate-lovelace-8pfz1p`)

- Syntax check of every module; `node tests/footings.cjs` passed (walk graph, five lifts both ways by input, vendor, both jobs, map listing, save in format 2).
- `node tests/budget.cjs phone`, limits unchanged: every scene passed, including `street:footings` (178 draws, 825k triangles), except `street:stillwater`, over the 210 draw limit. It also fails on `origin/main` (291 draws).
- Six further viewpoints inside the Footings on phone settings: 98 to 187 draws. These are not part of the budget job.
- Screenshots were looked at (desktop software rendering). No real phone. Before release, `node tests/silt.cjs` (its builder is now shared; the name-tag job passed) and `node tests/saves.mjs` passed. Not run: the rest of the suite, including the desktop budget.

## Operation verification (2026-12-24, branch `fix/operation-verification`)

Released at the user's request before a full suite run on the final code. A full run of commit `1b8c138` was stopped at 55 of 74 jobs (39 passed, 16 failed); the failures were then taken one by one.

- Passed in that run: missions 1-5, 7 (2 deaths, baseline 0) and 8, `gfx`, `quality`, `opening`, `flight`, `saves`, `silt`, `deeps`, `trade`, `deadweight`, `trials`, `touchfly`, `photo`, `touch-phone`, `quest-heist`, `quest-rescue` and the other jobs not named below.
- Passed alone after repair: mission 6, `character`, `loose`, `encounters`, `npc`, `silencer`, `safehouse`, `garage`, `duel`, `hangar`, `aloft`, `saves` (with the wanted level), `deeps`, `quest-heist` (stricter checks). On the release code: `cantina`, `opening`, syntax and all nine Node checks.
- **Failing or unproven:** `deeplevels` and `interiors` fail, cause not settled; `quest-investigation`, `quest-escort`, `quest-rivalry` failed and have not passed; `journey` reached the lit buoy but has not been seen to finish.
- Not run: `touch-phone-wide`, `touch-tablet`, `touch-tablet-wide`, `budget-*`, `hush-*`, `story-*`, `tests/tour.cjs`; no screenshot review.
- Machine limits: mission 6 and `journey` ran out of real time with several browsers running; their real-time caps were raised, the game-time caps were not.
- Independent QA found that a reload dropped the wanted level at quiet mission checkpoints; fixed and covered in `tests/saves.cjs`. Still true: a reload removes the pursuers, and from level 5 the search fades in about 22 s. Known weak tests: `duel` and several fights bypass input or refill health; `interiors` never shows that rain is visible outside.

## Stabilization (2026-12-24, branch `fix/gameplay-stabilization`)

- Seen to pass: `trade`, `deeps`, `quest-heist`, `quest-rescue`, `quality`; Node checks `fleet`, `hangar`, `items`, `saves`, `econ`, `contracts`, `cards`, `deeplevels`, `interiors`.
- `silt`: map, sluice and sifting checks pass. **The name-tag job fails** (`no prompt` for Tallant), also with the test walking through the tally house door. Cause not settled.
- Causes: test helpers did not page dialog speech (the harness disables animation frames), matched option text with its number, spent forced random rolls on unrelated code, and let the pilot talk to a passer-by. One game fault: the toll-dodging job passed `steps` as an array, so fighting the raiders threw `def.steps is not a function`.
- Not run: the full suite, independent QA, screenshots and budgets, the other three quests to completion.

## Asset and agent-limit change (2026-12-24, no game code changed)

- `claude plugin validate .claude/agents` passed; `asset-researcher` started as a session agent on Haiku with `Bash`, `Write`, `Edit`, `WebSearch` and `WebFetch`.
- `node tests/suite.cjs syntax` passed with `assets/` in the snapshot. No browser job was run.
- Not run: the researcher as a spawned subagent, any asset download, the concurrency setting.

## Agent configuration check (2026-12-24, no game code changed)

- `claude plugin validate .claude/agents` passed (Claude Code 2.1.358).
- Each of the nine agents was started as a session agent (`claude -p --agent <name>`): all were listed, each ran on its assigned model, and none had the `Agent` tool. The five with `Bash` were given no separate `Grep` or `Glob` tool.
- Syntax check of every module in `js/`: clean.
- Not run: any agent as a spawned subagent, worktree isolation, turn limits, the concurrency and nesting settings, and the test suite or any browser job.

## Documentation reconciliation run (2026-12-24, code `486b5f8`, no browser)

Run for this report, nothing else:
- Syntax check of every module in `js/`: clean.
- Node checks passed: `hangar`, `items`, `saves`, `econ`, `contracts`, `cards`, `deeplevels`, `interiors`.
- **`node tests/fleet.mjs` fails**: it passes its first checks, then stops with `ReferenceError: upgrade is not defined`. It slices `function upgrade(o) {` out of `js/main.js`; the function is now `upgrade(o, ships)` in `js/saves.js:11`. A stale test, not a game fault.
- No browser job was run. The deep levels and interiors pass pull request 12's Node checks only; their browser tests have never run.

## Release of 2026-12-24 (partial run)

Passed: syntax, quality, opening, m1 (177 s, 0 deaths), map, saves, economy, deadweight, econ.mjs. Failed, not investigated: silt, deeps, trade, quest-heist, quest-rescue. Everything else was not run; the user stopped testing to release.

## Living City, step 0: baseline (2026-12-24)

- Code: `06b9e5a`. Chromium 159.0.8154.112 starts in this environment.
- **Run here:** syntax check of all 37 modules: clean. No browser test has been run on this branch yet.
- **Reported by the previous session, not repeated here:**

| Code | Passed |
|---|---|
| Final | loose, liberation, blade |
| Just before liberation | hushpowers, talk |
| Earlier the same session | checks, finds, gfx, budget, enemies, cantina, map, the three Node checks |
| `49ce38e`, before the merge of `main` | 31 of the 33 suite jobs that finished, missions 1-8 included |

## Saves (built 2026-12-24, untested)

Only the syntax check has been run. `tests/saves.mjs` (new) and `tests/saves.cjs` (extended) are written and wait for the test pass. One existing check now reads slot 1 after the page reload instead of before it, because leaving the page saves; it still compares the whole slot.

From reading the code, a save holds: last place, chapter and checkpoint step, pack, gear, skills and powers, credits, ships with paint and modules, standing, alignment, journal, finds, dialogue checks and Dominion posts. It does not hold the wanted level, the running side job or the map waypoint.

**Exact position: not recommended.** The last place visited plus the mission checkpoint always loads somewhere safe. An exact position could load inside a moved prop, in mid-air or in the middle of a fight, and would need its own checks for little gain.

## Built after the saves work (2026-12-24, untested)

Safehouses, garage, Silencer, touch flight, the connected journey, the Silt, cards and time trials. Only the syntax check has been run on the finished code, plus a check that every named import exists. `tests/hangar.mjs`, `tests/items.mjs` and `tests/saves.mjs` were run once by mistake while safehouses were half built; the first two passed and the visible end of the third did, which says nothing about later code.

## Performance limits

Set in `tests/budget.cjs`, about 20% above the worst scene measured before liberation was added:

| | Draw calls | Thousand triangles | Geometries | Textures | Heap, MB |
|---|---|---|---|---|---|
| Phone, worst measured | 168 | 1214 | 457 | 68 | 215 |
| Phone, limit | 210 | 1460 | 550 | 85 | 260 |
| Desktop, worst measured | 185 | 1214 | 444 | 82 | 202 |
| Desktop, limit | 225 | 1460 | 540 | 100 | 245 |

## Gameplay audit

Not started. The merged systems are played in the test pass at the end.

## Not checked

- Sound and music: nobody has listened to them.
- A real phone, a physical gamepad, frame rate on a real graphics card.
- Home-screen install on a phone; iOS needs a PNG icon, which does not exist.
- Liberation: music, banners and flags by eye; draw calls; interference with missions.
- Map filters: Objectives with a second objective; Enemies in orbit.
- Crush and Chain Arc against civilians; stray shots in missions raising heat.
- Flying through the cloud decks, watched in motion.
- Trees and lantern strings close up; the big explosion fills much of the view from close range.

## Testing efficiency follow-up (base `7ce8799`)

- Reused the tiered snapshot runner; compact summaries now persist at `tests/shots/summary.json` for unattended execution, with per-job durations and setup-failure uncompleted counts. No CI workflows added; no recurring compute.
- Passed: `node --check tests/suite.cjs`, `node --check tests/infra.cjs`, `git diff --check`; `node tests/suite.cjs --tier=1 node-rover --json` (2/2 jobs, about 5.2 s).
- Passed: `node tests/infra.cjs --e2e` (every control behaved), including tier boundaries, syntax-only default, persisted summary parity, malformed baseline setup, hung/killed/flaky jobs, malformed results, regressions and baseline protection on disposable copies.
- Not run: browser/gameplay tests or Tier 3; no gameplay changes. Release gates and existing hardware verification limitations remain open. Summaries and logs are replaced by the next run; invalid CLI arguments report to stdout with `--json` after invalidating previous verdicts.

- Interruption follow-up: previous `summary.json` and `suite.json` are removed before validation/snapshot setup; compact summaries publish by atomic rename. Missing summary means no current verdict. Passed `node tests/infra.cjs --e2e`, including real-suite SIGTERM (exit 130, incomplete summary) and SIGKILL (no summary), each seeded with an old passing verdict and checking baseline preservation. Script syntax and diff checks passed; no browser tests run.

## Adaptive mobile HUD partial checkpoint

Base `9d48f07`, code `e844435`, PR #56 before merge. Stopped on owner's usage instruction. Passed `node tests/suite.cjs --tier=1 node-onboarding --json`: syntax and Node onboarding, 2/2 jobs, 6.6 seconds. Passed `node tests/objective-tracker.cjs`: deterministic UI-function test for dismissal, one-click restore, 6.5-second expiry, meaningful content updates, no objective mutation and touch event propagation. The test initially failed because the VM harness returned no function; fixed and rerun successfully. `git diff --check` passed.

Not tested: real DOM rendering, touch gestures, desktop pointer lock, persistence, all five requested viewports, production escort/Marsh/completion scenarios, screenshots, browser regressions, independent QA or full suite. No visual evidence or gameplay acceptance claim. The [archived adaptive HUD checkpoint](docs/archive/HANDOFF_before_consolidation.md#work-in-progress-adaptive-mobile-hud) preserves the original gaps and continuation notes. Current priority is in [HANDOFF.md](HANDOFF.md).

## Cinematic prologue: The Uncounted Run (2026-12-27)

- Branch `feature/cinematic-prologue` based on `df426cf`, parallel with PR #59, with no merge or production deploy. [Handoff and exact browser checklist](docs/PROLOGUE_HANDOFF.md).
- Latest owner-directed scope: Measured Horizon briefing into the original full flight/ground tutorial, then Valech’s private report scene before Halden. The [merged narrative bible](https://github.com/zwend94/veyra-burning/blob/f148f45e54dda8f2bae8f1a1bb445163ea1e28d3/docs/lore/VALECH.md) was reviewed and reconciled from main into this feature branch. No parallel feature branch or generated asset dependency was integrated.
- Tier 1 `node tests/suite.cjs --tier=1 node- --json`: **34/34 passed**, including syntax, new prologue, saves, onboarding, `kharuun-state`, universe, surface and infrastructure; zero failures, timeouts or incomplete jobs. No baseline changed.
- `node tests/prologue.mjs` verifies format-2 briefing/debrief reload, cinematic or whole-prologue skip, old slot isolation, cast/script continuity, compact bridge/exterior geometry and disposal, projection at four target aspect ratios and stationary reduced-motion framing. Rendering, camera composition in the actual WebGL canvas, DOM focus and device input are not verified by this harness. The same harness steps real flight, pilot key/mouse processing, ship and ground shots, actual Kharuun height/scene colliders and the relay collision provider in Node. Checks gate order, defeated-vs-despawned targets, checkpoint retry without duplication, explicit arrival guard, local interaction, cleanup, escort loss and immediate reconstruction, no live campaign damage by impact or splash, bounded chart travel, stale defeat-prompt cancellation, format-2 validation, legacy/malformed save safety and slot isolation. The visual ring, title/dialogue and atmospheric arrival are fixture boundaries, not browser evidence.
- `VB_HARDWARE=1 node tests/prologue.cjs desktop` stopped at Playwright launch: the configured Chromium executable is absent and the fallback Chrome distribution is absent at `/opt/google/chrome/chrome`. No hardware device was present. No browser install retry. The four desktop/phone/tablet input and screenshot tests now cover the bridge, both cinematic checkpoints, flagship exterior, stinger, legacy Halden entry, and the preserved gameplay. They are written and syntax-checked, but not played, and no visual, touch, hardware or Tier 3 verdict exists.

### Main reconciliation (PRs #64 and #61)
- Reconciled main at `47215c4` into #60 with both registered-orbit transfer and tutorial isolation, both format-2 cleaners, both suites, and the asset catalog and showroom unchanged in main. The historic pilot cannot trigger contemporary orbital dispatch or boarding. Ship GLB loads only for launch, with tested fallback and release on late/failed acquisition. The bespoke bridge/cast fallback remains for camera-safe console placement.
- Targeted actual Node prologue test now traverses registered Kharuun skip via `skipTo`/real input and descent detection; the async zone-crossing callback, DOM, touch, GPU and production remain unverified. Added browser checks for free pointer at new/resumed briefing and resumed stinger and kept all old acceptance requirements. No Chromium reinstall or baseline change.
- First integrated Tier 1 snapshot completed at **34/36**: asset-library and prologue asset loading failed because the Tier 1 snapshot omitted assets. Fixed targeted snapshot copy for these two jobs, included showroom HTML in browser and infrastructure fixtures, and reran syntax plus both jobs: **3/3 passed**. Added browser assertion of the actual distinct orbit before descent. Existing acceptance thresholds are unchanged. Full combined rerun `node tests/suite.cjs --tier=1 node- --json`: **36/36 passed**, 71.0 seconds, zero failures, incomplete jobs or retries. This is deterministic evidence only; hardware acceptance remains open.

### Prologue chart click in Chromium

- Playwright Chromium Headless Shell with SwiftShader reached the opening briefing, resumed it through Continue with an unlocked pointer, advanced the dialogue, launched, cleared the guide rings and exercised defeat and escort recovery before reaching the chart. The desktop walkthrough then failed to transfer from Veyra orbit.
- A named Format 2 chart checkpoint reproduced the real mouse click leaving the chart open with no skip queued. Focusing the destination action opened a card that moved the target between mouse press and release. The map now previews keyboard focus while keeping pointer actions stable. The same checkpoint passed with a real mouse click, closed the chart and transferred the craft into registered Kharuun orbit. The full prologue test now checks that the click queues the skip before stepping time.
- The complete `node tests/prologue.cjs desktop` rerun passed using SwiftShader after the reload helper waited for navigation commit and then the existing game boot condition. It covered the briefing, launch, escort fight and retry, chart transfer, Kharuun descent, relay defenses, stinger, Halden return, Continue, both skip paths and independent save slots. Screenshots were captured. Hardware performance and physical mobile release acceptance remain open.

## Asset fidelity phase 2 (2026-12-27, branch `feature/asset-fidelity-phase-2`)

Cloud container, headless Chromium 158 from the npm package `@sparticuz/chromium` with SwiftShader (software WebGL 2). No physical device or GPU.

- `node tests/suite.cjs --tier=1 node- --json`: 38/38 passed.
- `node tests/suite.cjs --tier=2 prologue-desktop --json`: 1/1 passed (the live game loads `measured-horizon` through the changed loader).
- `node tests/asset-showroom.cjs`: passed; desktop and phone-sized captures of all nine sets, keyboard and touch movement, bridge draw and triangle caps.
- Workbench at 390 x 844, default camera (draws / triangles): bridge 17/10,182, consoles 9/1,392, industry 9/856, interiors 15/926, streets 11/1,554, settlement 9/1,121. Blocking `command-console.glb` showed one blockout fallback and no page error.
- Not run: the other browser jobs, the full tier 3 suite, `tests/budget.cjs`, hardware frame time. No baseline or limit changed.
- Priority 1 addition (flagship and cast): `node tests/suite.cjs --tier=1 node- --json` 38/38 passed; `node tests/asset-showroom.cjs` passed with the `cast` and `flagship` sets; `tests/asset-library.mjs` now also checks that the prologue's camera shots see past the bridge models. The prologue itself is unchanged and still draws its procedural bridge.
- Priorities 2 to 5 added (city, Kharuun, orbital, townspeople and tavern), after merging main at `fc660f0`: 63 manifest entries; `node tests/suite.cjs --tier=1 node- --json` 41/41; `--tier=2 prologue-desktop` 1/1; `node tests/asset-showroom.cjs` passed across all sets. Software WebGL only; no physical device.

## Mobile UX refinement (2026-12-27; separate draft)

Base `fd85fee`. Sole Begin story title entry opens The Uncounted Run; original Halden gameplay remains available by explicit prologue skip. Save/backup confirmation paths and format 2 unchanged. Touch HUD compacted with collapsed objective summaries, expandable exclusive tracker, grouped steering/throttle/primary buttons and contextual secondary controls. Radio and district announcements serialize in a compact subtitle lane; conversations retain their full text and choices. On-foot keyboard aim defaults to U and can be reassigned to N/K/O in Settings; keyboard, mouse, gamepad and touch source logic remains independent and keyboard aim never becomes a flight action.

- `node tests/suite.cjs --tier=1 node- --json`: **40/40 passed**, 57.5 seconds, no retry, failure, or incomplete job. Includes new input-aim and objective-tracker checks. `git diff --check` clean.
- Test entry helpers now traverse the actual sole title option and explicit prologue skip; full prologue walkthrough continues to exercise the real story and protected save slots.
- Physical/browser acceptance pending: this environment has a Chromium wrapper but no actual installed browser binary; earlier installations failed and were not retried. Added `node tests/mobile-ux.cjs desktop|phone|phone-wide` to capture title, briefing, ground, canonical Court announcement, atmosphere and orbit presentation fixtures, and assert remapping/release, touch objective/More controls and announcement serialization. Named scene transitions are presentation fixtures, not proof of ordinary player travel.
- Run `VB_HARDWARE=1 node tests/suite.cjs --tier=2 mobile-ux prologue- onboarding- saves touch- live- --json`, then phone/desktop budget commands unchanged. Capture matching before/after portrait 390×844 and landscape 844×390, inspect safe-area insets, larger devices, roll/boost/throttle, accessibility, visible ship/reticle, no collisions between control/HUD regions, objective and subtitle readability with concurrent tips, actual full prologue, normal flight and physical gamepad/mouse/touch. Use the authenticated exact-head preview; do not treat a title-only smoke or deterministic checks as visual or hardware acceptance. Do not mark ready or merge until required acceptance passes.

## Zenith Exchange: preliminary foundation

Separate `feature/zenith-exchange` originally based on `fc660f0`, reconciled with main `8db5359` (shared celestial sky). Combined final `node tests/suite.cjs --tier=1 node- --json`: **43/43 passed**, 46.568s, no failure or incomplete job. Initial all-node snapshot **42/42** passed in 45.173s after correcting the model-derived plain-object pad selection and updating the exact lift-marker place-predicate mirror for custom facility membership. Original merchant registry invariants were extended to include the known Zenith station, still requiring every expected place, unique assortment, correct scope and stall IDs. No baselines or hardware limits changed.

`node tests/zenith.mjs` verifies: actual dock/approach and scene geometry, clear supported paths at both levels, collision bounds, real reachable Anchorage cabin, scoped reloading and transit policy, actual registered merchant buy, original board/dice and existing Undertow rules, bounded first-win reward with one write and duplicate prevention, explicit-state inventory/XP/access/fleet and race record adapters, distinct sandbox fixture data and no grant/save callback during sandbox play. Local station shell **4 mesh draws, 844 triangles, 51 colliders** before existing-world overhead; not Chromium measurements. Complete device walkthrough, rendered image/controls and hardware budgets remain outstanding. [Exact manual acceptance and remaining scope](docs/ZENITH_EXCHANGE.md).

## Zenith and metropolitan modular asset kit (independent draft)

- `node tests/asset-library.mjs` passed: all 74 registered files, byte/hash and bounds equality, strict decode, manifest lifecycle, actual 72 GLBs loaded in bounded batches within unchanged 8 MiB / 150,000-triangle mobile resident limits, 80 synthetic independent registry acquisitions with release/disposal, gallery open-aperture raycast, showroom walking and original scene ceilings. New assets each ≤1,148 triangles, ≤3 draws, ≤22 KiB, no textures. Three new sets independently cost 61,740 bytes / 3,024 triangles / 12 draws (retail); 46,768 / 2,240 / 9 (leisure); 49,408 / 2,238 / 12 (metro). These are model-only measures, not whole-game hardware render metrics.
- Browser screenshots and hardware budgets remain outstanding; exact commands and placement contracts in [modular kit handoff](docs/MODULAR_ZENITH_METROPOLIS_ASSETS.md). No prior visual evidence is attributed to the new GLBs.
- Full deterministic suite on reconciled #77 dependency `8fe8b6e` / equivalent local tree `6f5865a`: `node tests/suite.cjs --tier=1 node- --json` **45/45 passed** (including syntax, prologue, saves, all 72 actual GLBs and mobile HUD), zero failures/timeouts, no baseline update. Regenerating every new GLB and manifest from source produced no tracked changes.
- Reconciled with latest main `efb7078` (owner changelog-only commit). Repeated complete Tier 1 deterministic suite: **45/45 passed**, exit 0, no failures or timed-out attempts; no baseline update. Verified inherited changelog blob SHA matches GitHub exactly.

## Zenith Crown of Commerce — commercial interiors

Independent `feature/zenith-exchange-commercial-interiors`, reconciled main `efb7078` (#77 loader budget and changelog). Final combined `node tests/suite.cjs --tier=1 node- --json`: **45/45 passed**, 62.731 seconds, no failed or incomplete jobs. Earlier reconciled checkpoint also passed all 45 (64.753s). No baseline or hardware ceiling changes.

- `node tests/zenith.mjs` builds actual orbital geometry and original Spindle market collision, uses the actual character collision controller for the connected route both directions, checks every original canopy's support, guards, eleven merchant and attendant positions, current dock anchors and sampled true Catmull–Rom route clearance above the market canopy. Validates actual commerce/craft, property and vehicle ownership, shared save records, two arcade courses and reflex-game rules, normal once-only credit reward, and separately scoped fixture data. The local static shell reports **6 draws, 4,074 triangles, 205 colliders** (not actual rendered game performance).
- Main-only centralized GLB loads: 14/14 leases released; optional modular #79 exact tree `9b1f1a4d` (remote PR head `29ce06b` matched to local asset checkout), 18/18 leases released, every seven preferred station module ID actually acquired. Both variants used the same tested geometry and merchant IDs; no hard dependency on unavailable models. Late model promise release verified. Optional test runs by setting `VB_ZENITH_ASSET_ROOT` to the file URL of the verified #79 checkout, then running `node tests/zenith.mjs`.
- Physical/browser acceptance **not run**: Chromium's Playwright executable is absent; previous blocked installation was not repeated. Exact `VB_HARDWARE=1 node tests/zenith-commercial.cjs` and `VB_HARDWARE=1 node tests/zenith-commercial.cjs touch` fixtures capture route, shop, upper gallery and arcade sheets. They begin from a station fixture, not proof of full normal orbit travel. New explicit `tests/budget.cjs` hangar, dining and both end-stall samples require real GLB loading and unchanged limits. Full ordinary travel, player-controlled landing/departure, property reload/vehicle recall, actual desktop/mobile arcade play, physical device input/frame rate, comparison screenshots, repeated scene unload and hardware GPU/heap acceptance remain required per [station activity matrix and acceptance](docs/ZENITH_EXCHANGE.md). No merge/deploy authorized.

## Habes independent royal district and orbit (2026-12-27 UTC)

Branch `feature/habes-development` rebased on `f9e8b50` (#79–82). Deterministic preparation: `node tests/suite.cjs --tier=1 node- --json` **46/46 passed**, 70.920 s, no failures/retry or incomplete jobs and no baseline update. `tests/habes.mjs` exercised 5 actual landing districts, 2.8 m road clearance envelope, interaction positions, regular story handlers, all three endings, optional review, shared legacy Sump/Zenith plus Habes residence ownership, scoped save, parked runabout, orbital dock floor and one-time slow-read/reward, live crowd definition, real centralized GLB lease/refusal/late release lifecycle. Static regional shell **17 mesh draws / 51,234 triangles / 267 collision boxes** without shared sky, characters or effects, not a renderer measurement. Browser acceptance commands `VB_HARDWARE=1 node tests/habes-browser.cjs [touch]`, whole existing mobile/desktop budget commands include Habes views; Chromium expected executable not present here, no install retry; browser/device screenshots and full gameplay acceptance not claimed. See [Habes handoff](docs/HABES.md). No merge or deployment.

Habes second checkpoint: `node tests/habes.mjs` passes actual shared moveBody traversal through council and four regional room entrances, all three independent service mediation resolutions, independent liaison and shared house standing, dated courier order/rollover/rollback/once-only payout, new shared residence IDs, actual free-play game rules and once-only reward, Amber Sill gallery clear floor and two-hangar manifest copy. Current static local shell 22 mesh draws / 52,648 triangles / 348 boxes, not actual browser telemetry. First complete 46-job deterministic run: 45 pass and inherited node-zenith fixture flaky (existing fixed 40ms async visual-root assertion line 105 was not ready; unchanged Zenith check passed on retry). Repeated entire suite with `VB_JOBS=2 node tests/suite.cjs --tier=1 node- --json`: **46/46 passed**, exit 0, 120.262s, zero failures/retries/incomplete jobs, all thresholds and baselines unchanged. Source branch based on f9e8b50; later base integration delegated to lead. No browser or physical-device pass.

## Metropolitan landmark kit (2026-12-27)

`node tests/asset-library.mjs` passes with 93 assets: every model within 256 KiB, 6000 triangles and 10 draws, every workbench set within 350 KiB, 10000 triangles and 24 draws. The six new sets were rendered with software WebGL and inspected. Physical devices, phone frame cost and in-city placement were not tested.

## "Cast and models" button on the title screen (2026-12-27 UTC)

Branch `feature/cast-and-models-button`, from main `13e6c06`. The title menu opens `asset-showroom.html?scene=cast` in a frame over the title; "Back to the game" or Escape removes it, and the game's frame loop pauses while it is open. `node tests/title-models.cjs` and `node tests/title-models.cjs phone` (software WebGL, 960x540 and 375x553) passed: the cast set loads with no fallback and is drawn, the game clock stays still while covered, closing returns to the title, no page errors. `node tests/onboarding.cjs phone` passed. `node tests/suite.cjs --tier=1 node- --json` 53/53. The full browser suite and a physical phone were not run. Not deployed.

## Audit coverage index

[Defect register and release gates](docs/INDEPENDENT_AUDIT_FINDINGS.md)

## Hosted development test protocol

- **OpenAI products, including ChatGPT and Codex.** Use the [ChatGPT-hosted development site](https://veyra-burning-development.glowingnylon128.chatgpt.site) for hosted browser testing. Always keep the site synchronized with GitHub `main`. Reload before each session and verify the served commit against GitHub.
- **Claude.** Use the [private Claude artifact](https://claude.ai/artifact/FUZ7USHDabDBttMYi6GhWH) for hosted browser testing. Always keep the artifact synchronized with GitHub `main`. A Git push does not update the artifact. Follow the artifact publishing instructions in [CLAUDE.md](CLAUDE.md#publishing) and verify its source commit before each session.

If either environment is stale or its revision cannot be verified, resolve synchronization before proceeding or record the blocker. Confirm authenticated access, WebGL rendering and actual asset loads before gameplay. Record the loaded SHA, input profile, screenshots, console errors and reproduction steps. Use local branch environments for unmerged changes and retain the established test tiers and acceptance criteria. Vercel production requires explicit release authorization.

**Access check blocked.** The Cloud browser failed to initialize with `the gaas-browser node_repl sandbox cannot be disabled`. A separate unauthenticated HTTP request to the site's root returned 401. GitHub main resolved to `488d5555259f9df4114398c762fb804e06e270d0`. The served revision, authenticated access, WebGL, asset loading and gameplay remain unverified. No browser screenshot or game console evidence was available from this attempt.
### Overnight Hour 2 — Halden lift noticeboard (draft #91 only)

Focused Node passes: `tests/veyra-campaign.mjs`, `tests/saves.mjs`, `tests/relations.mjs`, `tests/factions.mjs`, `tests/mission-cues.mjs`, `tests/five-worlds.mjs`; changed module syntax and diff checks passed. All 12 mandate/custody combinations exercised the appropriate Tamsin prompt; both policy branches, defer/revisit, stale action guard, one autosave and one journal event, Format-2 recovery and no extra credits/XP passed. Existing endings, underground, companion quests and off-world records remain intact. Browser acceptance (actual Halden interaction, Continue, repeat with both branches and all mandates) remains open on a browser-capable machine; no new geometry/control/render budgets affected and no physical mobile claim. Not merged/deployed.

## Dominion Quarter completion checkpoint (2026-12-27)

- Isolated `#78` based on `8d4d3b8` (main `488d555`). Existing 2,485 m Concord Road, eight Court cuts, Halden connection and 13 streets/3 roads retain the existing physical plan.
- `node tests/metro.mjs` **passed**: 16 markers, 111 walked waypoints, eight lift legs, 663 tram frames, 9,704 traffic metres, 23,781 driving frames, all three roads both directions, 2,485 m tower-clear Concord Road, shop and recovery fixtures, sealed doors, parking. Added interrupted lift regression and 13 manifest/GLB profile/fit checks (10 compatible model slots including two whole building placements; three aperture/banner placeholders retained). Renderless near triangle count 62,794, far 20,984; not hardware acceptance.
- The existing browser artifact screenshots belong to earlier branch work; no fresh rendered acceptance here (Chromium target binary absent and hosted dev site is main-only, browser timeout reported). Actual loading/visual aperture fit, physical GPU/mobile budgets and ordinary-input acceptance outstanding. Final combined integration awaits core checkpoint #95/#96/#94/#91. No deployment or merge.

### Dominion Quarter combined release candidate

- Tested exact integrated candidate tree `3973c7fca27c79f6395d6f5b77599d650388519c` (core `9f447c5`, metro `dd0db24` with the cancelled-fade correction and Chandra test-readiness correction). First combined run was 55/56 (one Chandra orbit-immersion flake: fixture polling exited when two of three leases mounted; original equality assertion correctly failed). Corrected the polling predicate to await each dock's actual fixture count, preserving assertion, time bound and baseline; three direct repeat passes.
- `VB_JOBS=2 node tests/suite.cjs --tier=1 node- --json`: **56/56 passed** in 249.537 seconds, zero failed/flaky/uncompleted/timeouts, no baseline update. Focused additional metro passed, including cancelled fade false result preserving position and newer fade.
- Reconciled actual core main `8fb89f636b9e46f0dc37f7526dac07bbab9995b9`: runtime, tests and assets byte-identical to the tested candidate. Only documentation and Vercel preview config differ; the original disabled preview rules and active main production config are preserved. No new deployment.
- Three surveyed fallback visuals remain safe and intentionally procedural until purpose-fit models can be verified. No new owner-unapproved canon. Owner permits browser/hardware deferral for release; this is not an executed browser or physical-device pass. Run `node tests/metro.cjs` on the exact hosted revision after release and existing mobile/physical GPU budget checks when available.
## Sentry runtime review branch
On branch from `488d555`, isolated SDK harness confirmed actual development event `136884c275114fe7bd98b7e7744b9823` in [VEYRA-BURNING-1](https://zmw-te.sentry.io/issues/VEYRA-BURNING-1). Focused telemetry fixture, asset-library (93 registered and 80 actual loads), asset-places, and saves tests passed. Harness was an actual pinned browser SDK with Node VM browser stubs and real transport, **not** a rendered browser or gameplay acceptance. No production config/deploy, no user/save content sent; server-derived coarse geo is disclosed. See [configuration and outstanding verification](docs/SENTRY_RUNTIME.md).

### Sentry stabilized-core compatibility
Isolated combination of #97 `9f447c5ab6e449462461867fa3eb63e1db2762e1` (tested 55/55) + #98 `a59b800a23c587ecafae40e60e3d116993641d6a`: local tree `0149a94f400090daa782a7db84c37d3a79521330` passed 7/7 (81.151s; syntax, telemetry, saves, asset-library, asset-places, five-worlds, Chandra orbital immersion), no retry, timeout, incomplete job, or baseline edits. Runtime hooks merged cleanly; additive HANDOFF/QA conflicts and the test runner snapshot file list reconciled while preserving Chandra's asset-loading fixture selection and adding telemetry config. No changes to core branches. Phase-two error-storm correction limits ordinary SDK calls to 16 per document (including dropped duplicates) as well as the eight-event cap; 5,000-error fixture proves that bound. Hosted/browser play and physical hardware remain unverified.
## Zenith interior storefront correction — 2026-12-27

Base: main `488d5555259f9df4114398c762fb804e06e270d0`; independent branch, no merge/deploy. `node tests/zenith.mjs` passed, including actual authored collision walking from both pads to every one of eleven ground-floor merchant positions and back, no climbing or falling; actual stock, shop IDs, keeper orientation/clearance, station save/property/crafting, existing sky cabin and launch spline overhead clearance. Static shell 6 draws, 4,716 triangles, 248 colliders, under unchanged 8-draw/12,000-triangle local ceiling; 36 acquired real GLB leases and 36 released, nearest-four/12 model draws gate unchanged. `node tests/commerce.mjs` and `node tests/orbital.mjs` passed. Syntax and diff checks passed. Browser `tests/zenith-commercial.cjs` updated for all eleven shops; not executed because Chromium wrapper target missing. No rendered arrival or aerial screenshots, live disembark/departure or actual phone/GPU acceptance claimed. Prior tested spline/registered dock gate and actual collision controller are deterministic evidence only.
### Five-world orbital artwork checkpoint (2026-12-27)

Base `488d5555259f9df4114398c762fb804e06e270d0`; tested implementation tree `a147cbd4b45f160c7ea8a76d7d9b9c3934a903b6` (local commit `97d3fed`). `VB_JOBS=2 node tests/suite.cjs --tier=1 node- --json`: 53/53 passed in 231.689 s, exit 0, no timeouts, failures, incomplete jobs or baseline edits. The strengthened existing five-worlds fixture tests pairwise palette differentiation without labels, all 20 directed routes, fixed four remote bodies per orbit, stable cache identity, exact shared local map bytes, material/texture disposal and scoped Format-2 save. Focused celestial, Elyndra, Chandra and Habes fixtures passed; existing docking/commerce, progression and asset-library checks passed in full suite. Static scenery uses only already registered civilian shuttle/tug assets. Core candidate #97 merge-tree dry comparison found additive HANDOFF and branch-only preview configuration conflicts, no runtime conflict at the checked exact heads; combined release suite not run here. Post-suite edits are documentation and isolated-preview disable only.

Browser runtime unavailable (Chromium wrapper exists but its executable target is absent; previous hosted cloud browser inspection failed after sign-in). No actual rendered planetary/arrival screenshots, device GPU/heap or mobile/desktop visual acceptance claimed. Recheck five orbits, near/far texture continuity, horizon/crosshair/navigation and real GLB approach/leave cycles on supported browser and existing hardware budgets; no new thresholds. This art checkpoint doesn't establish graphical completeness.

### Production asset batch A (feature/asset-production-batches)
Actual Node runs: `node tests/asset-library.mjs` and `node tests/asset-places.mjs` passed, 99 registered assets. Decoded rays across 8×8, 8×9 and 3×4 portal apertures clear; both piers intersect. Existing 14 modular models remain within original aggregate 192 KiB cap, and each remains ≤32 KiB/1500 triangles/3 draws; workbench portalFits 30,084 bytes/1,176 tris/9 draws, zenithHubFittings 23,012 bytes/792 tris/9 draws. Existing registry/lease/disposal/placement checks pass. Initial count fixture and 0.01m protrusion detected; fixed expected count for new additions without weakening ceilings and corrected geometry. No browser rendering/physical budgets verified (runtime unavailable); models are consumer-ready, not yet mounted in gameplay.

### Production asset batch B
Actual Node runs asset-library and asset-places passed (107 assets). Three regional props fit consumer-requested widths, seven static new GLBs max 3 draws and <16 KiB. Rigid civilian surveyor 129,488 bytes, 4,248 tris, 9 draws with four existing-compatible clips; animation profile and runtime disposal checked. Workbench groups 144,548 bytes/4,632 tris/18 draws regional, 22,328/816/9 architecture, 5,020/128/3 craft, all within unchanged ceilings. Existing registered cast binary hashes unchanged after regeneration. No rendered/physical/mobile or mounted gameplay claim.

## Zenith permanent gameplay integration hub — 2026-12-27

Stacked on exact #100 `3eabe9b10bbe73d8de20b54b5ffa0f5d8821932c`, no merge/deploy. `node tests/zenith.mjs` passed: actual registered station meshes, all five district floor supports, eight directed adjacent lift links and twenty cross-floor route plans, guard invalid/stale calls, ordinary collision controller paths from both lift doors to all 13 desks, top window collision, all 51 registry file references, original eleven vendor supports and both pad walking routes, orbital/city transit registration and unchanged Format-2 residence/fixture tests. Static 7 draws/6,340 triangles/326 boxes under existing 8/12,000 local ceiling; 73 actual asset leases acquired and 73 released, nearest-four/12 model draws unchanged. Extended ordinary-input browser fixture for all five floors and existing live screens, and budget scenes for added levels; syntax only, Chromium runtime executable unavailable. Actual visual, mobile, GPU/heap, rendered disembark/launch and ordinary-input tests remain required; no baseline changes or hardware claims.

Focused Tier 1 suite on runtime checkpoint `fc731c9` passed **10/10** (92.607s; syntax, relations, commerce, saves, contracts, orbital, Zenith, orbital expansion, mapdata and five-worlds), no failures/timeouts/baseline updates. A subsequent small Zenith-only crowd graph correction includes full upper-deck collision, verified by the focused station test.

### Kharuun six-region / Acts IV–V checkpoint

From main 8529389, `node tests/kharuun-frontier.mjs` passed all three remedy/ending pairs with Format-2 round trips, single rewards, correction of unsupported inference, six registered destinations, pad/interaction and road clearance sampling. Corrected canyon landing clearance after the first fixture exposed wall overlap; retained existing Reach road order after pre-existing fixture reported the reorder. Then `node tests/kharuun-reach.mjs`, `node tests/kharuun-state.mjs`, `node tests/five-worlds.mjs`, `node tests/orbital-expansion.mjs` and `node tests/saves.mjs` passed. No full suite, browser gameplay, rendered screenshots, physical-device or GPU budget verification claimed. Orbital acknowledgement branch and ordinary input need additional acceptance.

Follow-up: expanded `node tests/kharuun-frontier.mjs` passed the three local favor routes with save/reload and earned-once checks, plus actual shared Dustrunner controller traversal on each new spur in both directions (172/172, 404/406 and 286/285 frames; support checked each frame). `node tests/orbital-expansion.mjs` passed all three final settlement receipts, no additional credits and format-2 recovery; prior Reach receipt remains separate. `node tests/saves.mjs` passed. `node tests/asset-places.mjs` passed real GLB mount, near-only regional lease and disposal tests with six existing model placements, after moving one scrub placement found on the roadway. No full suite (release coordinator requested bounded CPU usage); physical browser/device/GPU acceptance remains outstanding.

### Milestone 9 onboarding checkpoint (2026-12-27)
- Source audit: playable prologue has six objective-bearing stages and two films, then Halden's independently saved campaign. Existing Dead Weight teaches flight/landing; Marsh's Court-form choice and the first paid reward remain intact. New players previously had insufficient timeline context, no explicit scene progress, no local-world generic coach, and no contextual lift/rover guidance.
- Implemented: scene count and unambiguous identity/timeline transition; clearer relief stakes, delivery motivation, landing objective and free-world handoff; contextual menu, lift, drive, map and pack tips with existing bounded saved tip state. No new rewards, progression gates, cinematic film assets, combat tuning, world geometry or save fields.
- `node tests/onboarding.mjs` passed, including touch lift/gamepad driving/local map checks, legacy save and both Court outcomes. `node tests/prologue.mjs`, `node tests/rover.mjs`, `node tests/saves.mjs` passed. Syntax and diff checks clean. These are deterministic fixtures, not a timed human playtest.
- Outstanding: rendered gameplay from a fresh save, natural desktop/gamepad/touch inputs and first-hour unfamiliar-player acceptance (owner-arranged participants), visual clipping at smallest mobile sizes, later milestone-8-specific Kharuun campaign handoff and device/GPU budget. Local Chromium wrapper has no executable target; no repeated install. Hosted site serves main, not this branch.

- Follow-up: docking and landing prompts now teach only when the actual interaction is available; the scripted flight objective retains priority over general tips. Added touch docking/keyboard landing fixture; reran `node tests/onboarding.mjs` with all checks passing.


## Sentry release-stamping preparation
Separate review branch from main `57ea0f4`. Standalone `node tests/sentry-config.cjs` and `node tests/telemetry.cjs` both passed; exact configuration build fixture only, no new telemetry sent, no hosting mutation or actual deploy. Build-generated static config validates the existing project public DSN and exact SHA, defaults disabled and requires a separate explicit production opt-in. Host build/actual browser volume and physical hardware acceptance remain open. See [configuration and activation gates](docs/SENTRY_RUNTIME.md).


## Sentry actual browser and production activation gate
Exact merged main `fc91fbf` (tree `104d37c`) served from Git archive in [isolated GitHub Actions run 52146789638](https://github.com/zwend94/veyra-burning/actions/runs/52146789638), job 161248195821: software Chromium actual WebGL/title/Begin story/Skip briefing and 5 seconds live opening, no page errors, one controlled envelope and privacy allowlist passed, actual event `6963f0a6d021420f8fb2ca434a74fc5a` confirmed with matching development release. Temporary limited key deactivated. Vercel quota 402 prevented preview; owner-authorized production variables staged, no deployment. See [activation status](docs/SENTRY_RUNTIME.md#isolated-real-browser-receipt-2026-12-27).

### Permanent CI/CD checkpoint (pre-integration)

Local Node 24: CI path-selection fixture, static production-smoke positive /
negative / HTTP-error fixtures, and static ES module graph (183 parsed reachable
modules) passed. Both workflow YAML files parsed. With checkout main
`85293893d037008bab2ed2e92a9cf0f1f872c544`, live Vercel alias returned matching
SHA-256 bytes for index.html, js/main.js, assets/manifest.json and sw.js.
Hosted Actions run 52136087426 passed static setup, deterministic Tier 1
**56/56** in 89.311s, and Chromium installation on original CI candidate tree `02c2fd5c86d97874bbde6d17990411413da654cc`.
Browser Tier 2 completed **21/29**, eight repeated failures (no runner timeouts,
no baseline update; 32m38s; artifact 17988607014). Phone heap 326.2 MB
(limit 260), desktop 347.1–368.1 MB (limit 245); Stillwater exceeded draw ceilings
(227/210 phone, 245/225 desktop). The Chromium memory reading was constant across
scenes; diagnose precise memory accounting separately, without relaxing ceilings.
Live desktop/phone SwiftShader loops failed throughput and frame/real-input checks.
Opening-choice-torn failed to reach/interact with Marsh, then timed out on the
dialogue; metro received a correct lift prompt but did not move after E. These
remain unclassified, not waived. Prologue-phone and prologue-phone-wide completed
the main tutorial but failed final skip: touchbot drops Escape/KeyP rather than
dispatching the existing touch Menu; both keys now map to that button with a
passing DOM-fixture regression. Full browser retest not executed for this fix.
Main advanced to c0f8e825c81b59a38740a8f251100480ac460494; this exact candidate
must be validated separately. See [CI/CD](docs/CI_CD.md) for activation follow-up.

#### Follow-up hosted evidence

Review-only #112, run 52140790174: 60/60 Tier 1 (including Sentry configuration),
18/33 Tier 2, no baseline update. Repeated budget phone heap failure, desktop
budget and Zenith commerce timeouts, live software frame-loop failures,
opening-choice-torn failure, two touch-prologue skip failures, six mobile HUD
notification fixture failures and one flaky desktop onboarding Talk hint.
Metro passed (previous lift failure did not reproduce). The new mobile fixture
had mistaken the preceding legitimate mission-assigned banner for the routine
arrival; it now isolates the routine event and checks that routine radio/arrival
cannot replace an active important announcement, without weakening visibility
assertions.

Review-only #118, run 52147704430, exact candidate tree
`4d5b2b549930d61d927711284a33c7e9e2784d6f`, based on #117 main
`742894818f87bdb4978cd5361f2d61f67038a15d`: 59/59 hosted Tier 1 + local
standalone `node tests/sentry-config.cjs` passed on that exact tree, and all six
mobile notification browser viewport tests passed with unchanged baseline.
The missing Tier 1 Sentry registration is explicitly covered by a mandatory
standalone invocation in permanent validation; its host fixture requires
repository-root Vercel/tools files and never sends live telemetry. Other focused
browser group verdicts pending; neither diagnostic tree is a merge candidate.

#118 completion: focused software-browser results mobile notifications 6/6,
onboarding 3/3, showroom, metro and Zenith touch passed. Opening torn/signed
both walked to within 2 m of visible Marsh but fixture compared canonical
`Talk to Marsh` against rendered lowercase `E Talk to marsh`, and never pressed
E. #113 follow-up corrects the comparison and preserves mission/reward checks.
The two touch prologue tests again reached the final optional skip but did not
open Pause. Source fixture stops RAF; the next test now steps the early flight
HUD and uses a real Playwright touch on Menu, checking that Pause actually opens
before clicking Skip. These two corrections require focused browser retest.
Budget phone improved to observed 256.5–272.8 MB but still failed (260 limit;
Stillwater 227/210 draw count); desktop timeout and both live loop failures
remain unresolved. Zenith desktop reached several functioning merchants but
timed out at 170 s both times, not an assertion failure; touch completed its
full five-deck route and all merchant/return checks. Separate diagnostic tests
must distinguish software runner timing from runtime defects, without changing
limits. No release acceptance inferred from partial passes.

#118 narrow follow-up (run 52151430619, exact tree
`b8570942831641476a541ea9eda7e5530de3efcf`): four targeted browser jobs **4/4**
passed in 242.291s, torn/signed Marsh choice and phone/phone-wide complete
prologue. No baseline update, zero failures. #113 label/fixture correction was
merged separately as main `586a4cfa3680c26de3afdaebe13371c846f849da`; permanent
CI retains only verified prologue/mobile harness changes, not the source change.
Sentry fixture and static integrity also passed on every follow-up runner.
Budget diagnostic artifact 17993076778: phone 289.9 MB/260, Stillwater 227/210
draws, 304k triangles; dispatch breakdown identifies four rig shadow passes
(player, knuckle, sorrel, hessel) totaling 55 calls and matching color calls.
Budget remediation remains separate; no change to budget limit.
Zenith independent bounded timing diagnostic exited 124 at 300s after reaching
the Grand Concourse lift; previous checks showed real shop interactions,
five-deck lifts, skills, the isolated bench, flight simulator, and canonical
state unchanged. No assertion failure logged prior to timeout; timeout is still
a non-pass. This diagnosis does not replace the original 170s strict gate or
apply a timeout relaxation. Live throughput remains red. Diagnostics do not
authorize merging the review-only tree or enabling the mandatory branch gate.

#### Final release-coordinator handoff — 2026-12-27

#118 exact rig-shadow tree `94c79338f88ddfd3fb7b9e1fb5b52aa873d84fa9`,
run 52153478229 measured Stillwater **227 → 192 draws** (210 unchanged
ceiling), 310k triangles, 167 geometries, 24 textures, other phone renderer
metrics within ceiling. Phone failed strict heap 272.8 MB/260; desktop 170s timeout.
Exact rover/deep-retention and passive-sampling follow-up
`a9afdb3c17099e343f04d0e54bb43f556f221aaf`, head d54a7d2, run 52156856322,
artifact 17994318443: strict phone budget remains **FAIL** because
`performance.memory.usedJSHeapSize` returned the same 272.8 MB across all
69 scenes. Stillwater 192 draws. Separate CDP `Runtime.getHeapUsage` sampled
passively after each original metric (no forced GC) reported JS used
49.44–128.18 MiB, total 113.77–173.96 MiB, embedder 9.05–30.84 MiB and
backing storage 204.85–244.08 MiB. Habes orbit 128.18 MiB used fell naturally
to 49.82 MiB on Habes surface; final Spindle 71.90 MiB. These distinct API
measurements are diagnostic, not an acceptance substitute. Do not manufacture
a passing result by switching metrics or thresholds. #115 owns retention and
render optimization; desktop/physical hardware and live-loop gates remain red.

Review-only #120, hosted run 52157218549: baseline SHA
`68a2a3ffc5b656aaab8efb8567a5383cb388979a` tree
`9c5d8cb196e6de5e3ec078412b3a4c6fcaea91ff`, fixed SHA
`3ab57576e1f87483d2136b22e67667e165212f20` tree
`ee845b7448064c6088746743905473eb8b3fe831`. Both SHA-pinned software-render
diagnostic jobs succeeded. Crownwater raw stale-camera distance 5,497.93 m,
stable 3.59 m; both stable captures show intended floor/camera rendering.
Baseline reproduced two Halden notices offworld; corrected sample showed zero
offworld notices and preserved both Halden notices in their intended location.
Elyndra orbital approach, Habes skip/descent/landing controlled fixtures passed.
Fixed candidate also passed Habes desktop/touch and Elyndra desktop/phone
**4/4** in 89.607s, no baseline update. Artifacts 17995092803/17995051544.
This supports #114 scoped rendering/notice work, not artistic parity, actual
live player corruption or physical performance acceptance. Never merge either
diagnostic PR #118 or #120. Preserve independently owned #114/#115 source.

Freeze parallel development here; one release coordinator owns further
reconciliation. Main observed 586a4cfa3680c26de3afdaebe13371c846f849da.
Permanent #108 fixture/workflow changes exclude #113's already merged source
paths. Local four CI fixtures, static 191-module checker, changed test syntax
and unchanged baseline checks passed. No mandatory branch checks activated,
no CI gate green claim, no production deploy.
