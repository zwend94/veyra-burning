# QA report

## Kharuun orbit: Copper Ledger regional checkpoint (2026-12-27)

- Base `fc660f0`, isolated feature/kharuun-orbital-expansion. `node tests/suite.cjs --tier=1 node- --json`: **41/41 passed**, 45.665 s; no failures, retries or incomplete jobs. `node tests/orbital-expansion.mjs` passed direct and in suite. Earlier scoped run: 10/10, 9.201 s. Baseline unchanged.
- Real Copper Ledger station geometry with three pads, continuous hangar route and all three reachable counter anchors; approved ordinary dock decision and scoped save recovery. New merchant's real purchase decremented stock/credits once. Optional water-witness contact is inaccessible until Ashwater's account is closed; saves exactly once. Independent commercial receipt dispatch reuses existing recovery, rejects excessive speed and survives encounter reset; reward once. Three prospect discoveries persist with prior water manifest and Red Lintel records. New chart approach corridors verified clear of instanced rock collisions; the pre-reconciliation low-resolution Veyra proxy was verified as visual-only; this branch now removes it in favour of merged #73's shared sky. Existing fleet, prologue, Kharuun regional and saved-state regressions passed. Up to five passive ambient ships; validated type variety/cap/unload. Field resources and handles clear on repeated load/unload. This is not a rendered playthrough.
- Hardware/browser unavailable: installed Chromium wrapper points to missing executable and no cached Playwright binary; did not retry installations. Existing planet-travel smoke now checks Copper Ledger chart/pads, discovery, and shared sky change through both orbits; added Copper Ledger flight and hangar samples to budget.cjs (unchanged thresholds). On hardware run `VB_HARDWARE=1 node tests/suite.cjs --tier=2 planet-travel orbitrespawn orbital hangar saves kharuun kharuun2 budget-phone budget-desktop --json`. Actual input: skip from Veyra to Kharuun; turn toward distant Veyra and confirm celestial framing; chart/skip to Copper Ledger, dock, walk each counter, browse/buy/repair, exit and undock; complete new receipt, all three discovery points and closed-account witness, leave/return/reload each reward once; verify both directions of atmospheric/orbital transfer, old tender and lighter; capture exterior/interior/asteroids on desktop and physical phone, check traffic and resource ceilings. No claims of measured browser/GPU/heap acceptance.
- Reconciled against merged shared-sky PR #73 at `8db5359`. Removed the duplicate Kharuun-specific distant planet proxy entirely and preserved #73's registered celestial bodies, Kharuun local globe unload, shared visual and travel/marker behavior. Direct `node tests/orbital-expansion.mjs` and `node tests/celestial.mjs` passed. Final combined Tier 1: **42/42 passed**, 45.607 s, zero failures/incomplete; tests/baseline.json untouched. The updated browser round-trip fixture checks the actual shared sky switching distant planets.
- No campaign, UI skin, shared main/space/merchant, models, or baseline changes. Do not merge or deploy this separate draft without owner approval. Wider orbital parity and further unique hulls/locations are open.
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

## Mobile UX refinement (2026-12-27; separate draft)

Base `fd85fee`. Sole Begin story title entry opens The Uncounted Run; original Halden gameplay remains available by explicit prologue skip. Save/backup confirmation paths and format 2 unchanged. Touch HUD compacted with collapsed objective summaries, expandable exclusive tracker, grouped steering/throttle/primary buttons and contextual secondary controls. Radio and district announcements serialize in a compact subtitle lane; conversations retain their full text and choices. On-foot keyboard aim defaults to U and can be reassigned to N/K/O in Settings; keyboard, mouse, gamepad and touch source logic remains independent and keyboard aim never becomes a flight action.

- `node tests/suite.cjs --tier=1 node- --json`: **40/40 passed**, 57.5 seconds, no retry, failure, or incomplete job. Includes new input-aim and objective-tracker checks. `git diff --check` clean.
- Test entry helpers now traverse the actual sole title option and explicit prologue skip; full prologue walkthrough continues to exercise the real story and protected save slots.
- Physical/browser acceptance pending: this environment has a Chromium wrapper but no actual installed browser binary; earlier installations failed and were not retried. Added `node tests/mobile-ux.cjs desktop|phone|phone-wide` to capture title, briefing, ground, canonical Court announcement, atmosphere and orbit presentation fixtures, and assert remapping/release, touch objective/More controls and announcement serialization. Named scene transitions are presentation fixtures, not proof of ordinary player travel.
- Run `VB_HARDWARE=1 node tests/suite.cjs --tier=2 mobile-ux prologue- onboarding- saves touch- live- --json`, then phone/desktop budget commands unchanged. Capture matching before/after portrait 390×844 and landscape 844×390, inspect safe-area insets, larger devices, roll/boost/throttle, accessibility, visible ship/reticle, no collisions between control/HUD regions, objective and subtitle readability with concurrent tips, actual full prologue, normal flight and physical gamepad/mouse/touch. Use the authenticated exact-head preview; do not treat a title-only smoke or deterministic checks as visual or hardware acceptance. Do not mark ready or merge until required acceptance passes.
