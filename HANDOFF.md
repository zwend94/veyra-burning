# Development handoff

## Parallel milestone 7: Veyra campaign

[Draft PR #63](https://github.com/zwend94/veyra-burning/pull/63), branch `feature/veyra-campaign-completion`, was cut from main `df426cf` (merged #58) and reconciled with main `f148f45` (merged #62, owner-approved Valech bible), then reconciled with `47215c4` (merged #61 fleet and #64 assets). It implements seven playable post-Act-I chapters, three mandates, four personal quests, and the City Beneath through chapter 12 with three settlements. The original Act I and the older evidence below remain unchanged, and the separately developed prologue can precede Act I independently. [Campaign routes, exact local setup and remaining hardware acceptance](docs/VEYRA_CAMPAIGN.md). All three mandates remain independent of Valech’s four custody choices (12/12 tested combinations); optional prologue/planet records and existing save compatibility are preserved. Comprehensive Tier 1 passed 35/35 (44.144 s) before the later fleet/assets merger; latest combined relevant Tier 1 passed 14/14 (31.562 s), including earned survey licence and asset-manifest preservation. Hardware-backed browser and ordinary mobile controls remain genuine release blockers. This branch is not merged or deployed.

## Fleet and orbital expansion checkpoint

The fleet and orbital expansion PR #61 merged into main at `47215c4` after asset PR #64 merged at `105053e`. The prior implementation checkpoint is retained below; the merges alone do not prove gameplay acceptance. See the [asset library handoff](docs/ASSET_LIBRARY_HANDOFF.md) for showroom and manifest verification. Parallel master step 6 ships a distinct registered Kharuun orbit, the original Dry Measure tender with a public hangar, Red Lintel’s boardable hostile cargo hold, two intercept/recover/return dispatches, independent mining/survey, hull rebates and an earned utility fitting. [Play instructions, integration notes and hardware acceptance](docs/FLEET_ORBIT.md); [observed tests](QA_REPORT.md#fleet-and-orbital-expansion-checkpoint). For this campaign PR do not merge or deploy; desktop/mobile hardware and earlier campaign gates remain in force. External asset-library candidates were coordinated but are not a runtime dependency.

## Retained Connected World handoff

Historical pre-merge evidence for [PR #58](https://github.com/zwend94/veyra-burning/pull/58), branch `feature/connected-world`, retargeted to `main` after owner merged PR #57 at `c95b92d985f67827438650146d46c32591b91945`. The prior #58 head was `553b860`; reconciliation verified main's tree is exactly the frozen #57 tree plus the release-checkpoint document, and preserved all 29 intended Connected World changed files. The owner authorizes #58 merge and deploy only after mandatory acceptance. No prologue work. [Release and rollback checkpoints](docs/RELEASE_CHECKPOINTS.md).

Owner priority (2026-12-26): build one playable road/ground vehicle prototype, then connect Halden Terrace, Glass Market, Anchorage, Orrery Collegium, Lantern Pier, Quiet Ward and Canopy Gardens using simplest feasible links. Defer Footings/underground expansion until substantial surface connectivity. Continue independently wherever clearance and approval permit; no new tower or wall cuts without scoped clearance/approval, and no release until browser/hardware gates pass.

## Release readiness and required environment

**Production #57:** verified main `c95b92d`, Vercel production deployment `dpl_EbGpJiNjvbuRkbZ8Ry59MxNNSEG8` READY with production alias and real HTTP 200 game HTML. This is the #58 rollback target, not a claim that the owner-merged #57 passed its previously outstanding browser/hardware gates. After reconciling main, 33/33 Tier 1 deterministic jobs passed in 40.2 s; a copied-format-2 parser/write rehearsal with exact main and #58 modules preserved Kharuun campaign/rover, runabout parking and an independent slot. Full game downgrade and ordinary input remain unverified. Dot cloud Chromium executable remains absent and there is no GPU device; previous live preview interaction was too slow. Do not repeat failed installs. A browser-capable hardware environment is still required.

On the now-live #57 revision (isolated checkout, not a feature branch), reuse the existing Quiet Exit checkpoint, verify the complete Kindling path and then run remaining integrated acceptance:

```sh
git worktree add --detach ../veyra-release57 c95b92d985f67827438650146d46c32591b91945
cd ../veyra-release57
VB_HARDWARE=1 node tests/kindling.cjs --from-sump --quiet-exit-only
VB_HARDWARE=1 node tests/kindling.cjs --from-sump
VB_HARDWARE=1 node tests/kindling.cjs
VB_HARDWARE=1 node tests/suite.cjs --tier=2 factions planet-travel orbitrespawn orbital hangar saves primary-fire kharuun kharuun2 --json
VB_HARDWARE=1 node tests/budget.cjs phone
VB_HARDWARE=1 node tests/budget.cjs desktop
```

Then return to the primary checkout and run #58 (combined integration):

```sh
git switch feature/connected-world
git pull --ff-only
VB_HARDWARE=1 node tests/apron.cjs
VB_HARDWARE=1 node tests/suite.cjs --tier=2 surface- map saves garage hijack flight footings --json
VB_HARDWARE=1 node tests/budget.cjs phone
VB_HARDWARE=1 node tests/budget.cjs desktop
VB_HARDWARE=1 node tests/suite.cjs --tier=3 --json
```

The surface jobs capture route screenshots and verify keyboard/touch arrival, map and parking; manually confirm all portal rail joins, drive both ways, steer/boost/reverse/dismount via desktop and mobile, use the Pier pedestrian spur without blocking the landing pad, verify safe edges and lifts, and inspect screenshot/heap reports. The Node combined continuous drive and parking restoration passed, but none of these browser paths can be declared passed here. Follow the unchanged budgets and baseline rules below; a successful Vercel build or Node suite is insufficient.

**Merge sequence:** #57 was merged by the owner and its production deployment is verified READY. #58 is now based on main, with the intended Connected World-only diff; the owner has supplied conditional merge/production authorization. Finish the hardware-backed browser acceptance and final comprehensive regression suite, verify rollback rehearsal with actual game save imports/Continue, and fix only demonstrated blockers. Only after every mandatory gate passes, merge #58 alone, verify the resulting production domain and core gameplay; roll back to the recorded #57 deployment if serious regression occurs. No cinematic prologue. #58 is not yet release-ready.

## Active PR #58 checkpoint

The Anchorage service apron has a marked 185 m local lane and a claimable ground-only runabout using the existing model/controller. Map endpoints, parking, recall and format-2 Veyra ownership are wired into actual gameplay; Node tests with actual deck geometry pass. Owner-approved six-link surface network is mounted, all ten local rail openings are implemented, and all five through-road paths drive both ways and walk end-to-end in deterministic tests. At Lantern Pier use the 2 m pedestrian spur from its road junction beside the existing landing pad, not through it. No tower removal ([surface network](docs/SURFACE_NETWORK.md)). Run `node tests/surface-transport.mjs`; browser acceptance: `VB_HARDWARE=1 node tests/apron.cjs`, then touch/gamepad ordinary play and both unchanged budgets. Continue on the surface network, not underground expansion. Existing PR #57 acceptance requirements below remain release gates.

Updated #58 browser acceptance jobs: `VB_HARDWARE=1 node tests/apron.cjs` and `VB_HARDWARE=1 node tests/suite.cjs --tier=2 surface- --json` (five road routes, Pier pedestrian checkpoint, and touch). These fixtures seed a named start, then dispatch actual keyboard or touch events, capture screenshots, and check arrival/parking; road fixtures reload through Continue. Run both unchanged phone and desktop budgets, map/flight/save/campaign focused tests, and one final comprehensive suite after fixing demonstrated defects. Authenticated browser smoke was subsequently verified: title on #57, new game/map/route/taxi on #58; no full browser path or hardware verdict. The merged network uses one streamed render mesh for up to 39 spatial batches; deterministic Node heap count is not a hardware budget verdict.

## Current status

| Work | State |
|---|---|
| Living RPG | Factions, progression, the Kindling arc and Tamsin relationship prototype are integrated on `main` through PR #47. PR #57 preserves the accepted reward and independent bonus eligibility in optional format 2 fields. Deterministic coverage passed. The isolated Chromium faction fixture passed through payout, promotion, reload and resignation. Broader browser acceptance remains open. |
| Extensible universe architecture | Partially integrated in PR #57. Veyra and Kharuun register destinations, boundaries and transitions. Kharuun supplies settlements, map data and the active local campaign. The existing orbit uses the orbital registry for lifecycle and presentation. Browser fixtures covered round-trip travel, a temporary second orbit and orbital respawns. Kharuun Acts 1–2 deterministic state, recovery and payouts now pass; full browser gameplay remains outstanding. Shared ground/ship roster, scoped save destinations and orbital facility/travel interfaces are implemented and deterministically checked. |
| Connected World | Surveyed. The Dustrunner and Footings lifts are available in the existing game. The shared Dustrunner ground factory/controller and isolated bounded-surface Node checks are implemented; Kharuun ownership/parking restoration, map marker and yard recall have deterministic coverage. PR #58 mounts the surface road network and runabout; actual browser and hardware performance acceptance remain outstanding. The owner approved studying Footings–Undercroft. The [preferred alignment](docs/GROUND_TRANSPORT.md#detailed-alignment) is surveyed. The precise portal/turnaround/span survey and unmounted road component checks pass; owner opening/geometry approval and browser/performance gates remain open. The unchanged comparison revision failed phone heap and timed out on desktop. A targeted city cache fix removes unused facade descriptors and clears them on unload; Node allocation evidence passed, but browser budget acceptance remains open. |
| Reusable fleet and orbit | The existing fleet fittings, hangars, orbit, docks and traffic provide starting systems. Shared vehicle-state roster now reuses existing ship/aircar records and optional planetary ground records; shared orbital facility/dock/chart and offer/access interfaces are implemented and deterministically checked ([specification](docs/FLEET_ORBIT.md)). A playable faction-linked prototype and dedicated Kharuun orbit remain outstanding. |
| Veyra | Act I and underground chapter 1 are implemented. Veyra Acts II and III and the rest of the underground campaign remain outstanding. |
| Kharuun | Ashwater, Verdant Wells and Acts 1–2 are implemented. Four regions, Acts 3–5 and a dedicated orbital environment remain outstanding. |
| First-time player experience | Contextual tips and early-story improvements shipped in PRs #50 and #52. PR #56 adds a partial objective tracker. The major overhaul and acceptance with unfamiliar players remain outstanding at step 7. |

[ROADMAP.md](ROADMAP.md#master-development-sequence) owns priority and dependencies. [QA_REPORT.md](QA_REPORT.md#consolidated-development-pr-57) owns test verdicts and limits. [CHANGELOG.md](CHANGELOG.md) owns release history. [CONTRACT.md](CONTRACT.md) owns shared interfaces. Project design specs own the remaining feature requirements.

## Inherited PR #57 acceptance (not a prerequisite for independent feature work)

1. **Finish Living RPG browser acceptance.** Reuse the passing faction fixture. On a browser-capable checkout, run `node tests/kindling.cjs --from-sump --quiet-exit-only` to exercise the explicitly named Sump checkpoint through the report. Then run `node tests/kindling.cjs --from-sump` for the remaining arc; the unmodified default path still tests the entire arc. See [Dot takeover evidence](QA_REPORT.md#dot-takeover-sump-checkpoint-fixture-pr-57); only syntax and mission logic passed because the local browser executable was missing and the protected preview required sign-in. Use hardware-backed Chromium for the remaining [browser acceptance paths](docs/BROWSER_VERIFICATION.md).
2. **Verify architecture through normal play.** Reuse the passing registration and respawn smoke results and [deterministic campaign/registry verification](QA_REPORT.md#deterministic-kharuun-and-universe-verification-pr-57). Run `tests/kharuun.cjs` and `tests/kharuun2.cjs` through the actual skip-drive approach, local activities, save and return. Keep format 2 readable and shared zones keyed through `js/universe.js`.
3. **Ground and fleet follow in roadmap order.** Reuse the [Footings corridor survey](docs/GROUND_TRANSPORT.md#construction-ready-survey-and-reusable-components-proposal-pr-57) and the unmounted road components. The owner has paused additional universe/fleet expansion. Reuse the extracted `js/ground.js` factory/controller and registered Dustrunner. Do not start the corridor or new speeder until existing gates are met. The documented full-suite baseline and corridor alignment and budget approvals remain open before the ground milestone. The fleet foundation extends that ownership interface through `js/fleet.js` and `js/hangar.js`; reuse [FLEET_ORBIT.md](docs/FLEET_ORBIT.md). No new playable faction catalogue or orbit construction until the gates pass.

## Open verification and historical records

The full release tier, hardware-backed live and budget verification, and real phone and gamepad testing remain open. On a browser-capable checkout run these in order, using the existing compact summaries and no baseline changes:

```sh
node tests/kindling.cjs --from-sump --quiet-exit-only
node tests/kindling.cjs --from-sump
node tests/kharuun.cjs
node tests/kharuun2.cjs
node tests/suite.cjs --tier=2 planet-travel primary-fire --json
node tests/orbitrespawn.cjs
node tests/orbital.cjs
node tests/hangar.cjs
node tests/saves.cjs
```

The full default Kindling fixture and other Living RPG paths in [BROWSER_VERIFICATION.md](docs/BROWSER_VERIFICATION.md) still apply. The ground corridor prototype is not built; no browser corridor test yet exists. `node tests/road.mjs` verifies the surveyed route, exact copied-wall cuts, piers and deck batches; `node --expose-gc tests/city-cache.mjs --profile` checks descriptor retention. See the [approval recommendation](docs/GROUND_TRANSPORT.md#construction-ready-survey-and-reusable-components-proposal-pr-57). During the Kharuun browser runs also park at the wreck, leave/reload, confirm the saved rover map waypoint and one owned vehicle, and recall it from the Ashwater yard; older saves without parking must recover at the yard. Verify the hangar ground roster does not consume aircar bays. Finish `node tests/budget.cjs desktop` on the unchanged comparison revision `806c4a0`; then apply the roadmap’s baseline gate without changing the ceilings. On the updated revision run `node tests/budget.cjs phone` and `node tests/budget.cjs desktop`; require every existing scene and unchanged ceiling to pass, including reported heap. The previous desktop heap overage and browser timeouts are in [QA_REPORT.md](QA_REPORT.md). Use the compact runner summary before opening detailed logs. Push coherent checkpoints to PR #57. A merge or deployment requires explicit owner authorization.

### Connected World browser and budget gate

Do not retry blocked installs here. The default browser harness forces SwiftShader, so a successful default run is **not hardware verification**. On a browser-ready hardware environment, the opt-in `VB_HARDWARE=1` removes the forced software flags, records the actual game's unmasked WebGL renderer and refuses software or unreported renderers. Hardware budget mode also fails if heap is unavailable. Execute on the current branch:

```sh
VB_HARDWARE=1 node tests/budget.cjs phone
VB_HARDWARE=1 node tests/budget.cjs desktop
VB_HARDWARE=1 node tests/kindling.cjs --from-sump --quiet-exit-only
VB_HARDWARE=1 node tests/kindling.cjs --from-sump
VB_HARDWARE=1 node tests/kharuun.cjs
VB_HARDWARE=1 node tests/kharuun2.cjs
VB_HARDWARE=1 node tests/suite.cjs --tier=2 planet-travel orbitrespawn orbital hangar saves footings map garage hijack flight primary-fire --json
```

Run the comparison on the unchanged **game** revision `806c4a0` in an isolated worktree; use the same test-only hardware launcher (copy these three harness files from this branch; do not patch the comparison game or commit the copied files):

```sh
git worktree add --detach ../veyra-budget-806c4a0 806c4a0
cp tests/lib.cjs tests/gpu-check.cjs tests/budget.cjs ../veyra-budget-806c4a0/tests/
(cd ../veyra-budget-806c4a0 && VB_HARDWARE=1 node tests/budget.cjs phone)
(cd ../veyra-budget-806c4a0 && VB_HARDWARE=1 node tests/budget.cjs desktop)
```

If the first comparison command fails its ceiling, still run the other separately and preserve both reports; an over-budget reference does not authorize a higher limit. Record both raw results and GPU. All 36 scenes per pass, default quality, no page errors, numeric heap at every scene, no new failures, phone ≤210 draws/1,460 ktris/550 geometries/85 textures/260 MB and desktop ≤225/1,460/540/100/245. The current revision must meet every ceiling; no scene may exceed the applicable accepted start reference by more than 10%. Capture the full applicable suite baseline using `node tests/suite.cjs --tier=3 --json` without `--accept`; no baseline weakening, no acceptance of incomplete runs. Owner approval of the specific openings and baseline is necessary before mounting geometry.

After the gate, create `tests/ground.cjs` using ordinary driving/walking input: board, drive both directions, turn/park/dismount, stop at edge without flight, cross below drain, walk to existing Undercroft path, use both original lifts, verify rescue beyond deck, route map, save/reload and ownership; include phone touch and desktop. Compare outside-corridor geometry, draw/heap costs at both portals and midpoint, and asset cleanup on repeated crossings. The test is not yet written because the playable route is not mounted.

[Earlier handoffs](docs/archive/HANDOFF_before_consolidation.md) and the [release-era handoff](docs/archive/HANDOFF_2026-12-24_release-era.md) preserve prior branch snapshots, decisions and investigations.
