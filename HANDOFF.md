# Current verified handoff — 2026-12-30 vehicles batch

## Spaceflight and fleet brief: first checkpoint, PR #589, 2026-12-31

Branch `claude/funny-meitner-10jhkh`, restarted from main after #572 merged. Implemented and locally verified, not merged or deployed: belt collision follows the drawn rocks (`js/rock-collision.js`), the target button walks every contact (`js/targeting.js`), and belt rocks have a surface shader (`js/rock-finish.js`). Checks: `tests/rock-collision.mjs`, `tests/targeting.mjs`, tier 1 jobs, and software Chromium desktop flights. Not run: full browser suite, phone layout, budgets (including the rock shader's cost on a phone), physical devices.

Stayed out of `js/military-operations.js`, `js/combat.js` and the Waterline files held by open PRs #580–#587.

Lane freighters and shuttles are now solid (`js/hull-boxes.js`).

**Next, unexamined so far:** fighters, patrol pairs and the dock queue are not solid against a player ship; docking and ship-to-ship transitions; fleet ownership after Continue; capital hull exterior lighting.

**Browser probe note:** after `VB.setZone('space')`, step about 240 frames before placing the ship, or the arrival moves it back to the dock and the check measures nothing.

## Buildings and interiors batch 2: orbital station interiors, PR #562, 2026-12-31

Branch `claude/orbital-interiors`, draft PR #562. Implemented and locally verified, not merged or deployed: `js/orbit-interiors.js` gives the seventeen tender and lighter facilities distinct interiors ([design](docs/FLEET_ORBIT.md#station-interiors), [evidence](QA_REPORT.md#orbital-station-interiors--pr-562-2026-12-31)). The shared dock builder, player capital ships and budget limits are unchanged. Prior Crown and Marrowlight fixture blockers corrected: both full exact optimized ordinary desktop/touch jobs pass; the all-station browser suite also passes 25 assertions, including collision/prompt coverage across 17 facilities and five actual out-and-back room walks. Crown High render-only occlusion lowers the exact room from 1,461,776 to 1,206,832 triangles with 14 pixel-identical desktop High / phone Low pairs and zero page errors; see QA. Physical-device and hardware verification remain open. Required hosted validation and final integration are pending. Batch 1 (Zenith) merged in PR #549. Still to do from the audit: Kharuun frontier places, Elyndra's repeated layouts, the Chandra watershed hamlet, dark and sparse Veyra interiors.

## Galactic Combined-Arms Warfare operation contract

The operation registry and Format-2 foundation (#577) is integrated (281c7cf2). Bounded strategic turns (#579) are reconciled against that release; targeted operation registry, strategy and documentation checks passed. Exact hosted acceptance remains pending. Next, connect an existing fight and objective interaction to the strategic event API, then wire the operation through the capital, vehicle and travel lifecycle. Coordinate shared runtime edits with the orbital interior and shared-sky workstreams. Fixture and limits are in [QA](QA_REPORT.md#milestone-6b-operation-registration-and-persistence).


## Shared rendering foundation, merged (#561), 2026-12-31

Branch `claude/eager-ride-pgta4m`. One sky light for every standard material (`js/sky-light.js`), one sky for Elyndra, Habes and Chandra (`js/planet-sky.js`), a finishing pass with edge smoothing at Low, half-size contact shading, repaired panel joints, and cast shadows on Elyndra and Chandra. At Low, Veyra's capital hulls are released in the city and rebuilt behind the climb fade (owner decision); the 200 MiB Low target is met in the six main zones in software measurement. Rules for new art: [shared rendering contract](docs/VISUAL_STANDARDS.md#shared-rendering-contract-for-new-art). Evidence and gaps: [QA](QA_REPORT.md#shared-rendering-foundation--2026-12-31). Merged 3c7647af; production READY, matching all 51 changed blobs.

**Remaining acceptance:** the historical desktop tier-switch failures are superseded by the actual a525ad74 four-lap software desktop pass (all six zones, zero shader/page errors; exact resource table in QA). Bloom high-pass program disposal corrected at 795f8ab6. Combined Low phone four-lap acceptance passed at 55c06dd9 (196.1 MiB maximum); current exact combined phone replay/hosted final gate tracked in #561. Physical hardware still unverified. Roofed rooms on Elyndra and Chandra now have their own warm light; the three reef-village rooms were not captured. The last visual fixes (Kharuun night, Glass Market night, hangar) were checked by the author only; the owner waived a further independent review.

## Buildings and interiors pass, 2026-12-31

Owner request: upgrade existing buildings, storefronts, facilities, residences and station interiors in bounded regional batches, without adding settlements until existing environments meet the Low standard. Branch `claude/modest-heisenberg-u5szzm`.

**Batch 1, Zenith Station (merged #549 at 96f63af1):** per-deck interiors, ten furnished rooms, eleven merchant displays, signs that read from both sides ([specification](docs/ZENITH_EXCHANGE.md#deck-interiors--2026-12-31), [QA](QA_REPORT.md#zenith-deck-interiors--2026-12-31)).

**Recovery check:** every file added by #420, #451, #452, #469, #471, #485, #489, #490, #522, #524, #526, #527, #537 and #538 is on main (#451, #522 and #524 were closed and carried by #469, #526 and #528).

**Audit of 98 places (screenshots, software renderer), remaining batches in priority order:**
1. 21 of the 22 orbital facilities (all but Zenith) show the same hangar, corridor and back room from `buildDock` in `js/capitals.js`, differing only in tint. `buildDock` also builds the player's own capital ships, whose collision plans and budgets must not move.
2. Kharuun frontier places (Reach, Glass, Redscar, Irongrave) are a pad and a shed; six Elyndra places share one pad-plaza-bench layout; the Chandra watershed hamlet is bare.
3. Veyra interiors are furnished; Stillwater and Sumpward are very dark, the counter hall and Quiet Annex sparse.

**Needs the interactivity owner:** Halden's laundry and key-cutting signs still advertise services that do not exist. No interaction, elevator, door or merchant was added by batch 1.

## Player spacecraft programme: fittings, merged PR #572, 2026-12-31

Merged at 489f7cc3. Catalogue data is `js/ship-modules.js`; flight tunables are `TUNING` in `js/fleet.js`, read by `js/player.js`. Add a fitting by adding one entry and stocking it in `js/merchants.js`; `node tests/fleet.mjs` fails one that changes nothing. Capital helm and interiors #547 is already merged; this work touches none of its runtime files, only shared documents. Hull finish and plume are `js/ship-finish.js`; per-class cockpits are `js/cockpits.js`; visible fitted parts are `js/ship-fittings-art.js`. Yard-linked exhaust and navigation lights are included; bespoke landing gear and capital exteriors remain outstanding.

## Ashwater living settlement, merged PR #548, 2026-12-30

Merged at 27a5b106; production READY, all 20 source/evidence files match. Ashwater's doors, stall, residents, daily upkeep and salvage run, on a reusable definition ([living settlements](docs/SETTLEMENTS.md)). Evidence and limits: [QA](QA_REPORT.md#ashwater-town-life--2026-12-30).

## Sevenbridge lamp maintenance, merged PR #574, 2026-12-31

Merged at bfe145cb; actual desktop/touch and native scoped fixture, original once-daily reward and immediate journal verified. [Chandra work](docs/CHANDRA.md). Physical-device and full cross-city route not covered.

## Capital ship helm, deck plan and interiors, merged PR #547, 2026-12-31

Merged at a54ca1e8; the production alias served that commit READY (not played on production). From the owner's playtest (helm unresponsive, poor navigation, unacceptable interiors): steered capital flight with courses and jumps, a deck minimap and deck plan with markers, and a shared interior fit-out for all fifteen hulls ([capital ships](docs/CAPITAL_SHIPS.md)); evidence in [QA](QA_REPORT.md#capital-ship-helm-deck-plan-and-interiors--2026-12-31).

**Next:** the owner's playtest on their own desktop and phone and physical-device checks (independent representative review is recorded in QA), then fix what they find. Known limits: far rooms are plain until approached; the hangar bay and hull exteriors are unchanged; on desktop the helm panel buttons are not clickable while the pointer is captured (their keys work).

## Environment prop fidelity, batch 2, PR #569, 2026-12-31

Kharuun scrub, Redscar spire and Glass Expanse outcrop upgraded with unchanged declared bounds and collision ([record](docs/ENVIRONMENT_PROP_FIDELITY.md#batch-2-applied), [QA](QA_REPORT.md#kharuun-props-environment-fidelity-batch-2-2026-12-31)). No independent Low review required (owner decision). Next: batch 3 (`monorail-span`, `road-deck`, `ruin-wall`); in-scene captures and budget evidence for the four batch-1 props are outstanding. Capture scripts are in `tools/capture/`.

## Elyndra: Emberstrand review fixes, merged PR #558, 2026-12-30

Branch `claude/elyndra-emberstrand-review-fixes`. Follow-up to merged #538: fixes from the independent Low graphics review plus a ferry pier and boat ([QA](QA_REPORT.md#emberstrand-harbour-review-fixes--2026-12-30)). Touches only Elyndra harbour code, one Elyndra prop position and harbour tests/docs. Independent exact source Low desktop/phone review and native harbour checks passed; final pier plank correction was rendered and tested. Exact hosted and combined native acceptance passed; merged at 112dcd8f and production READY.

## Odessa's workshop interior, merged PR #556, 2026-12-30

Branch `feature/odessa-workshop-fidelity`. The open repair bay on Halden Terrace (district frame `g`) is rebuilt: brick and steel shell, roof trusses and lamps, a skimmer on a lift, engine stand and hoist, machine wall, long bench and tool wall, parts racks, her corner, holograms, and five counters that open existing services or say a line. `js/odessa-workshop.js` builds it within 110 m and drops it past 150 m; `js/workshop-kit.js` holds parts other places can reuse (`js/workshop.js` is the unrelated customization service). Colliders are data in `js/odessa-bay-data.js`: the ten old footprints are unchanged, fifteen are added against walls. No new GLB, save field or control. Merged at 60d9feca; production READY, actual independent city departure eviction and one remount passed. Physical-device check open. Evidence in [QA](QA_REPORT.md#odessas-workshop-interior--pr-556).

## Chandra exterior and vegetation — consolidated PR #539/#541

Six original civic façade variants and thirty existing garden roots are improved together without touching buildings' interiors or existing collision. All native source and visual evidence independently reviewed. Shared scene hooks reconciled; exact combined checks required. See [natural assets](docs/NATURAL_ASSETS.md) and QA.

## Native civilian speeder fidelity — PR #545

Three original Kenney civilian types have nine approved authored tier variants with exact envelopes and two draws. Native and matched Low checks pass; controlled Chandra same-state tier transition preserves exact baseline draw counts. Original unsynchronized full-view failures remain visible in QA; no global renderer change or weaker ceiling. Final combined acceptance pending.

## Irongrave industrial exteriors — draft PR #546

Four existing Kharuun hall/shelter roofs now have native collision-matched industrial profiles, with unchanged entrances, 74 original colliders, stock, interiors and saves. Native building/route checks passed on standalone and reconciled source; 30 focused software-rendered views passed on the unchanged Irongrave runtime; matched sheets in [QA](QA_REPORT.md#irongrave-exterior-fidelity--pr-546). Root owns independent visual acceptance and exact hosted integration; not yet merged or deployed.

## Votive civic exteriors — PR #539

Six existing Chandra civic façades differentiated within their original footprint and static Kit batch; no interior/layout or interaction changes. Native façade geometry and full Chandra regression checks passed, with matched Low desktop and phone evidence. Exact combined CI remains required; see [Chandra](docs/CHANDRA.md#votive-civic-façade-differentiation).

## Native world materials — PR #540

Four native buildings use approved existing material atlas fittings across twelve tier variants. Native and matched Low desktop/phone plus High desktop checks passed; no geometry, layout, new model or shared registry changes. [Material pipeline](docs/MATERIAL_PIPELINE.md) and QA retain scoped evidence. Exact hosted acceptance pending.

## Elyndra: Emberstrand Harbour, draft PR #538, 2026-12-30

Branch `claude/elyndra-emberstrand-harbour`. A walk-in harbour settlement east of Cinder Steps with five furnished rooms, six residents and four daily activities ([Elyndra](docs/ELYNDRA.md#emberstrand-harbour--a-working-quay-on-the-volcanic-archipelago), [QA](QA_REPORT.md#emberstrand-harbour-elyndra--2026-12-30)). Elyndra-only code; no shared engine, asset manifest or transport changes. Integration checkpoint: resident talk handles now follow the visible four-rig budget, the real inbound ferry and residence use a unique harbour recovery place with the existing Silent Basin craft pad, and both desktop and touch ferry→Continue tests pass. Combined-main native package, Chandra towns and harbour checks pass. Actual desktop and touch harbour route, delivery, saved receipt/Continue and fourteen fixed resource views pass; matched Low review shows the causeway, quay and interiors replacing open sea. Exact hosted acceptance remains pending; not merged or deployed.


**Native furnishings follow-up (pending integration).** Emberstrand Station, Chandlery, Tea House and Loft now reuse seven registered Poly Haven CC0 prop families with existing Low/Medium/High mapping. Counter/table supports, native chair collision, all original room routes and harbour gameplay/save and lease release were verified by the native fixture. No new GLB, material, shared registry or gameplay authority. Claude retains ownership of subsequent building interiors; the prop workstream continues with bounded exterior working areas only. See the [furnishing verification](QA_REPORT.md#emberstrand-harbour-elyndra--2026-12-30).

## Chandra working towns, merged PR #537, 2026-12-30

Votive, Orchard Rise and Lakecrest gain eleven walk-in buildings, furnished civic halls, townspeople with daily routines and repeatable local work, saved under an optional `flags.chandraTowns` table. Chandra-only content; see [Chandra](docs/CHANDRA.md#working-towns-votive-orchard-rise-and-lakecrest). Not merged or deployed.

**Integration evidence:** combined native story/towns and save/package tests, desktop and landscape-touch actual town route/Continue, matched Low review, unforced resource views and repeated lifecycle pass. Paid partial parcel cancellation now preserves the daily reduced rate; negative control, mounted regression and ordinary desktop/touch cancel-and-Continue fixtures pass. Exact hosted acceptance pending; physical phone/controller and full natural progression remain separate.

## Chandra narrative and relationship continuation — merged PR #536, 2026-12-30

Eleven remembering contacts, The Next Delivery (three claims and four remedies), two personal accounts, the public record and Sevenbridge promise follow-up extend the existing civic campaign without changing existing stage IDs or the save format. Source reconciles mechanically with the three owner-merged releases (#527, #531, #535); see [Chandra](docs/CHANDRA.md#after-the-hearing-people-pumps-and-the-public-record) and [QA](QA_REPORT.md#chandra-narrative-continuation--2026-12-30). Combined native story, Sevenbridge, package and save tests pass; independent desktop and landscape-touch delivery routes including Continue, and six targeted resource views, also pass on the reconciled runtime. Exact hosted Integration and Acceptance passed; squash merge `5594bdf5` is live with exact source parity. Main post-merge CI pending at the integration checkpoint. Physical-device, full opening-to-hearing natural play and independent visual/hardware evidence remain separate.

## Universal interactive transport, open PR #530, 2026-12-30

Reconciled the existing `claude/sweet-galileo-1xreti` branch (previous head `033fb054`) with main through funding hotfix #534. Changelog conflict preserves both features; neither funding nor transport behavior was altered. Native `tests/transport.mjs` and `tests/playtest-funding.mjs` passed on the combined working tree. Previous author evidence and remaining R-items are in [transport](docs/TRANSPORT.md) and [QA](QA_REPORT.md#universal-interactive-transport--2026-12-30). The 39 classified rows include 22 live ground/hover models, 21 placed drivable ground/hover instances, 15 restricted/story entries and 33 separately audited native types (counts overlap; not additive). Author also tested two hireable flyers and a metro lane car. The branch is not integrated or deployed. Follow-up corrects stale copied boarding handles, reboarding the same active hire without another fee, existing compatible model quality swaps, lease disposal, and Ashwater zone-local truck promotion. Native lifecycle negative control reproduced the original moved-handle failure, then passed with the correction. Actual 844×390 touch hire/drive/exit/reboard now passes; targeted native ten suites pass. Exact desktop/phone budgets and Ashwater high-detail browser witness remain pending.

**Remaining acceptance:** finish regional paint and moving-vehicle fidelity (including wheel animation), review all touched assets against the current nine-item Low standard, measure matched desktop/phone budgets and ordinary controls, persistence, transitions and lifecycle. Resolve R1b/R4/R5 and access-policy questions without changing established story restrictions. Independent combined-tree desktop transport passed (all four regions, zero page errors). Owner confirmed visual evidence at 17:08 CST; mobile/resource gates and remaining functional obligations are not released. No paid asset work authorized. Preserve #527 and #531 until #530 is verified and integrated.

## Kenney vehicles and speeders, PR #530, 2026-12-30

Fifteen CC0 Kenney models (seven Car Kit ground vehicles in three tiers, eight Space Kit speeders in one) from a pinned `shorepine/kenney` mirror, built through the existing intake pipeline and registered in `manifest-ground-vehicles.json`. Recipe: [intake README](tools/intake/README.md#kenney-vehicles-the-kenney-table). Existing placements on Elyndra, Chandra, Habes and Kharuun now have transport adapters where supported. Evidence: [QA](QA_REPORT.md#kenney-vehicles-and-speeders-fifteen-native-placements--2026-12-30). The prior authored captures predate the latest visual requirements; do not claim Low acceptance without matched captures and independent review.

# Previous: equipment fidelity release

**Release:** #517 (eight original equipment families — headwear, visors, coats, armor, boots, backpacks, gloves, accessories — plus shared, cached item thumbnails) and #519 (equipment-asset research, documentation only) merged to main at `739385224274205f7807c95ba9470760a78900ee` and `cb8b1dc5b0920b514f7b42110632621a52e922ab` respectively, after merging latest main into each branch first and re-verifying (clean, no conflicts). Vercel production READY alias `veyra-burning.vercel.app` confirmed at the #517 SHA (`dpl_GwKqjdG4AmF5bNqybN3Kd9i9YPRe`); production smoke check passed. [QA evidence](QA_REPORT.md#equipment-art-pipeline-release--2026-12-30).

- Equipment overlays now call into eight shared procedural families (`js/equip-families.js`) instead of inline per-slot shapes in `js/equipment-appearance.js`; item ids, stats, slots, saves and purchase paths are unchanged, and the hero rig, the Gear-tab preview and the new item thumbnails (`js/icons.js`) all resolve appearance through the same existing `equipmentVisual()`/`syncEquipmentAppearance()` API. No Blender binary or `bpy` module was available in the implementing session, so the engine's existing `Kit` tool was used in place of `tools/blender/craft.py` — see the lesson recorded in [docs/CHARACTER_EQUIPMENT.md](docs/CHARACTER_EQUIPMENT.md).
- Three equipment-asset research passes (quaternius.com's full catalog, and GitHub CC0 mirrors this repo already trusts) found no sci-fi-styled, wearable, CC0-licensed equipment pack; two rigged/skinned stylised-fantasy candidates are recorded in [docs/EXTERNAL_ASSET_LIBRARY.md](docs/EXTERNAL_ASSET_LIBRARY.md#equipment-and-wearable-candidates-for-a-future-rig-retarget-iteration-30-dec-2026) for a possible future rig-retarget task. Per owner decision, research stopped there; nothing was downloaded or wired in.
- **Not yet done:** the five-world merchant/vendor art pass that would give each equipment family distinct per-world dressing beyond the existing per-origin palette, and a full `tests/suite.cjs --tier=2`/`--tier=3` run (left to CI per the risk-based testing policy, given the change's narrow blast radius).

The following exact previous snapshots are retained as historical evidence, not current assignment, policy, queue or deployment.

# Current verified takeover handoff — 2026-12-29

## Capital fleet and civilian orbits, PR #531, draft, 2026-12-30

Branch `claude/quirky-clarke-h9oy3x`; merged in #531. Implemented and integrated there: the eleven remaining capital hulls (all fifteen now playable), shipboard crew, stores and upkeep, helm control, and a civilian station package in each of the five orbits. Start with [capital ships](docs/CAPITAL_SHIPS.md) and [orbit packages](docs/FLEET_ORBIT.md#civilian-orbit-packages-all-five-orbits); evidence in [QA](QA_REPORT.md#capital-fleet-and-civilian-orbits--2026-12-30).

- **Integrator:** `js/main.js`, `js/universe.js` (`extendOrbit`), `tests/suite.cjs` and `tools/ci-plan.cjs` are shared files.
**Remaining acceptance:**

1. Capture every hull and station at quality 0, phone and desktop, and check them: the last fixes have never been looked at.
2. Get a new independent review against the [Low standard](docs/VISUAL_STANDARDS.md#low-minimum-fidelity-permanent). The last one failed ([findings](QA_REPORT.md#capital-fleet-and-civilian-orbits--2026-12-30)). Fix what it finds, or record owner-approved exceptions.
3. Measure draws, triangles, geometry, textures and heap aboard all eleven new hulls, desktop and phone. Nothing has been measured on the current geometry. Attribute buffers leave little room: the largest hull is 7.70 of 8 MB.
4. Re-run the full `node-` suite, then `capital-large`, `capital-resolute`, `capital-fleet`, budgets, `quality.cjs` and `gfx.cjs`.
5. Current main includes #534 and #530 and is integrated into this branch. #527 remains an open, separate building-kit PR.
6. Run the new desktop purchase, boarding, walking, storage, Continue and departure cases for the other ten hulls. Review the hulls’ distance-based detail and each station’s distinct working equipment on its shared dock core. Exterior detail uses the existing batches; no additional instancing path was introduced.
7. Owner visual review, pad input and a physical phone.

## Material pipeline, 2026-12-30

Draft PR #515 (`feature/material-production`): original material recipes and three native examples, not merged or deployed. Merge steps for the integration coordinator are in the PR description. How to extend it, costs and limits: [material pipeline](docs/MATERIAL_PIPELINE.md). Open: owner visual review and physical devices.

## Natural-environment assets, draft, 2026-12-30

Branch `feature/natural-asset-production`, draft PR, not merged or deployed. Reusable generators for plants, rocks and formations in `js/natural-*.js`, with three native habitat placements (Kharuun scree, Chandra west orchard, Habes avenue gardens), one draw call per set. #502 has merged and main is merged in; the kits are not yet named by a planet package. Start with [docs/NATURAL_ASSETS.md](docs/NATURAL_ASSETS.md): it lists what is ready to merge, the coordinator's steps and what is not done (no fal/Magnific/Blender pass, no physical device).

## Named figures' hair, beards, collars and cuffs, 2026-12-30

Ready to integrate: art only, 32 rebuilt GLBs (eight figures, four tiers) and the tools that build them. No runtime module changed. Evidence: [QA](QA_REPORT.md#named-figures-hair-beards-collars-and-cuffs--2026-12-30). Lessons and what is next: [character pipeline](docs/CHARACTER_PIPELINE.md).

- **If `assets/manifest*.json` conflicts:** take either side, run `node tools/update-asset-manifest.mjs`, and commit the result. Do not merge rows by hand.
- **Not done:** the crowd kit was not rebuilt with the new hair tools, and nothing was seen on a phone or a real graphics card.

## Architecture for ten Veyra districts, 2026-12-30

`js/district-facades.js` (towers and halls) and `js/district-works.js` (prison, port, foundry, wreck, pier) give ten districts their own architecture while the camera is near. How it works, how to add a style and mistakes to avoid: [Urban kit](docs/URBAN_KIT.md#near-facades). Evidence: [QA, towers](QA_REPORT.md#near-facades-in-five-veyra-districts--2026-12-30) and [QA, the rest](QA_REPORT.md#near-facades-in-the-other-five-districts--2026-12-30).

- **Not covered:** Halden Terrace has its own permanent kit, and the Hollow has no look to build from. The seeded city between districts is unchanged.
- **Free building parts:** `js/wall-fittings.js` copies seven CC0 models onto the walls of six of these districts (#527). An eighth, an extractor fan, was left out: thinned, its blades broke into shards. How to place more: [fittings](tools/fittings/README.md#placing-them). Evidence and limits: [QA](QA_REPORT.md#free-building-parts-on-veyras-walls--2026-12-30). No physical device or graphics card check. Not yet merged: `surface-anchorage-glass` is flaky on the branch and the cause is not known.
- **If a triangle budget fails in the city:** lower `CAP`, or `FIT` for the free parts, in `js/district-facades.js`. A building that does not fit is left plain, and `node-district-facades` then says so.

### Continuation prompt for Dot

> Resume [#527](https://github.com/zwend94/veyra-burning/pull/527) and then [#535](https://github.com/zwend94/veyra-burning/pull/535) in their existing branches and separate worktrees. Read `AGENTS.md`, the Low visual standard and the [wall-fitting QA evidence](QA_REPORT.md#free-building-parts-on-veyras-walls--2026-12-30). Confirm exclusive merge ownership with Dot and obtain the owner's merge authorization. Fetch both existing branch heads and actual main before each integration.
>
> Start with #527. The seven fittings are already mounted in six districts, and the previous integration with #530 regenerated the derived registries. Resolve the mandatory Glass Night resource failure on main through separately scoped, owner-authorized work. Re-run the affected fixed scenes against the existing baseline without relaxing it. On matching main and candidate checkouts, reproduce the Anchorage bridge route alongside Glassway with the pinned Playwright 1.55.1 Chromium. Keep first-attempt failures visible. Complete the phone and desktop budgets, quality checks and refreshed PR checks. Carry forward the matched Low capture and independent review when the visual inputs remain equivalent. Squash-merge only after the gates pass and authorization is confirmed.
>
> After #527 lands, refresh main and reconcile #535 using the existing asset builders, manifest generator and utilization generator. Verify the four props in their native sites with matched desktop and phone Low evidence, independent review, focused tests and both resource budgets. Update the utilization ledger and QA. Apply the same authorization and verification gates before squash-merging #535.

## Master integration candidate — #502

The existing #502 branch combines the planet packages, Foundry aisle paint from #500, vendor authoring recovery from #503 and release evidence from #512 and #516. Each source head is preserved in the candidate's ancestry. Required acceptance and affected browser routes must pass on the combined tree before production integration. See [the integration ledger](QA_REPORT.md#master-integration-candidate--502).

- #513 World Craft is held at its author's CI/ready gate. Its written handoff lists the planet-package changes needed to keep craft visible after integration.
- #514 animation and #515 materials remain with their authors pending hosted coverage and owner approval. #515 also requires visual approval.
- #495 Resolute needs ordinary purchase, boarding and locker checks. #497 private rest and #501 standing orbital dispatch need ordinary input and Continue evidence. Keep those branches available to their owners.
## Authored animation prototype, 2026-12-30

#514 is merged into main. Odessa and the Halden crowd play Blender-authored clips over the shared rig; see [ANIMATION_PIPELINE.md](docs/ANIMATION_PIPELINE.md) for use, limits and next steps. Stopped there on purpose: expanding to more people needs the owner to ask.

Merged by #523: `tools/animation/retarget.py` converts clips from a CC0 pack; `sit` and `explain` are converted, the rest stay authored.


## Sevenbridge memory, 2026-12-30

[#511](https://github.com/zwend94/veyra-burning/pull/511) merged as `0bf2958ecac4eda72d0423f787ccefa1a6d41370`. Exact production deployment, Acceptance and software memory evidence are in [QA](QA_REPORT.md#sevenbridge-memory-fixed-on-mains-code-and-the-check-replaced--2026-12-30). #507 is closed with its temporary Chromium diagnostic in branch history. #504 is closed because #499 shipped its byte-identical fixture and registered it in CI.

- `chandra-seven-browser` checks live memory after collection (190 MB) and the trip's peak (280 MB desktop, 260 MB touch). An isolated run is required for diagnosing a peak-only failure.
- Geometry builders can release dead working arrays via `freeBuffer` and `freeReplaced`. Shared hull arrays use `holdArrays` and `dropArrays`. Run `node-freed-buffers`.
- Browser memory jobs that steer without the mouse can pass `freePointer: true` to avoid the pinned Chromium's idle pointer-event flood.

## Mission tracking — remaining follow-up (2026-12-30)

The unified mission HUD, diamonds, map Missions tab and pause-menu journal are in; the follow-up closed live Convergence and Act classification, portrait-phone headings, wider journal givers and the map/reload/travel checks (evidence in [QA](QA_REPORT.md#mission-tracking-follow-up-live-classes-compact-headings-and-journal-givers--2026-12-30)). Convergence is the highest tier: it wins any destination it shares (`MISSION_PRECEDENCE`, `dedupeDestinations` in `js/mission-presentation.js`, applied to the diamonds in `main.js`) and any slot it occupies. Owner confirmed global hide removes only class-tagged mission objectives, never waypoints, enemies or the witness.

### Outstanding and where to look if this needs fixing

Shipped in #506 and #509 (production deployment READY and serving the #509 merge commit; no physical-device evidence). Open, in the order worth doing:

1. **Journal givers not listed.** `missions.journal()` reads eligibility from `quests.offers()`, `convergence.offers()`, `openRoad.offers()`, `below.next/personal`, `veyra.personal/ready`. Not covered: factions (`factionlife.js` `services()`), crew/companions (`companions.js`), territory (`territory.js`), couriers and Veyra companion arcs. None expose a read-only eligibility test; add `offers()/finished()` beside the module's own dialogue condition (as `open-road.js` does) rather than re-deriving rules in `missions.js`. Never advertise something the giver would refuse.
2. **Kharuun step 0.** `kharuun.js` `objective()` is null at campaign step 0, so the Acts group is empty at Ashwater until step 1. Engine behaviour, not changed by this work; `tests/mission-live.cjs` sets step 1 to check blue.
3. **Turn-in role is a heuristic**: the last step of a mission that has a marker (`missions.journal()` `turnIn`). A mission with a separate report step after its last marker shows as a plain active diamond.
4. **Convergence tier decision.** Interpreted as "Convergence wins every shared destination and keeps its own pink class and filter" (`MISSION_PRECEDENCE`, `dedupeDestinations` in `js/mission-presentation.js`, applied in `main.js` where the markers loop is). If the owner meant "fold Convergence into the Main campaign class", change `classifyJob`/`classifyStory`, the `Convergence` entry of `MISSION_FILTERS` and the pink in `MISSION_CLASSES`, and update `tests/mission-presentation.mjs`, `mission-hud.cjs` and `mission-live.cjs`.
5. **Not verified.** Physical phones and tablets, performance budgets (`tests/budget.cjs`), the wider browser suite beyond what CI plans, any non-software rendering. Portrait phones show compact headings below 500 px wide (`.mt-compact` in `css/style.css`); legibility on real screens is unchecked.
6. **Global hide scope (owner confirmed).** `;` and the Missions button remove only class-tagged mission objectives (calls to `mk()` in `main.js` that pass a class). Waypoints, enemies, the witness and post/home/work markers always show.

Mistakes already made, so they are not repeated:

- **Node tests stub the DOM.** The HUD builder called `style.setProperty`, which the Node DOM stubs in `node-hangar`, `node-deeplevels`, `node-interiors`, `node-metro` and `node-shop-portal` do not have; CI failed on #506 while every browser test passed. Guard new DOM calls in `ui.js`/`mission-hud.js` (`style?.setProperty?.`), and before pushing run `node tests/suite.cjs --tier=1 node- --json` (153 jobs, about five minutes). `--tier=1` alone runs only the syntax job and looks green.
- **Tests that name a control.** `mobile-ux.cjs` and `flight-coach-visibility.cjs` looked for the per-card `.objective-restore` / "Mission" button; the category header (`.mt-g[data-mission="main"] .mt-head`) now owns collapse. Search `tests/` for the old selector when moving a control.
- **Map and journal buttons ignore clicks for about 180 ms after opening.** Tests need a real `waitForTimeout(400)`, not `p.sim`.
- **`VB.spawnAt` is async.** Await it and give the zone about 300 ms, or the HUD still shows the previous world (this made Kharuun look broken while it was only slow).
- **A running job is saved as kind, seed and checkpoint.** `missions.start(story, { job: { kind, seed, i } })` resumes one for tests; `cv.spent()` rejects a chapter whose prerequisites are not in `G.flags.convergence.done`.

## Asset batches ready to integrate — 2026-12-30

Branch `claude/festive-dirac-handoff` carries the two batches below plus a fix for Habes craft that `main` stopped drawing after #502. #513 and #502 are merged. Integration steps, open work and how to make the next batch: [combined handoff](docs/handoffs/ASSET_BATCHES_HANDOFF.md). Its browser checks have not been run.

## Free props for the public places — 2026-12-30

Twelve CC0 Poly Haven models stand on Elyndra, Chandra, Habes and Kharuun; stacked on #521. By the owner's instruction of 2026-12-30, graphics work takes commercially usable free assets before modelling from scratch: [intake recipe](tools/intake/README.md), [integration note](docs/handoffs/FREE_PROPS_INTEGRATION.md). Mistake caught here: a finder run cannot see a neighbour that has not streamed in (a bucket landed inside a bench); `tests/craft-models.mjs` now refuses overlapping rows.

**Ashwater exterior working edges (pending integration):** four approved, already registered prop families now serve the windpump, condenser, cistern and cargo staging areas through the existing native Kharuun placement manager. No room layout, building, vehicle, gameplay or save change. Actual four-tier mounts retain the original manifest collider, walls/roads/interaction clearance, draw allowance and full lease/collision eviction. See [Ashwater working-edge QA](QA_REPORT.md#kharuun-district-craft--2026-12-30); Claude retains building interior ownership.

## Craft for the Kharuun districts — 2026-12-30

Eight more original models (`tools/blender/kharuun.py`) stand at Irongrave, the Glass Expanse, Redscar, the Forgotten Reach and the green cities; stacked on #513. Merge order and conflicts: [integration note](docs/handoffs/KHARUUN_CRAFT_INTEGRATION.md). `tools/forge/find-spots.cjs` now applies the placement test's margins and refuses a spot whose front is hidden.

## Craft for Elyndra, Chandra and Habes, PR #513 — 2026-12-30

Twelve original Blender models, three tiers each, placed by rows in `js/craft-places.js`; see the [placement ledger](docs/ASSET_UTILIZATION.md#original-craft-for-elyndra-chandra-and-habes) and [QA](QA_REPORT.md). Merge steps, including how to reconcile with #502: [integration note](docs/handoffs/WORLD_CRAFT_INTEGRATION.md). To add more: model in `tools/blender/worlds.py`, list in `tools/blender/sources.mjs` and `js/asset-quality.js`, build, run `tools/forge/capture-bench.cjs`, solve a spot with `tools/forge/find-spots.cjs`, then capture it with `tools/forge/capture-native.cjs`. Mistake to avoid: placed rows stream from the player's camera, so stand the player beside a model before judging that it failed to load. Not tried on a physical device.

## Asset catalogues and CC0 props, PR #499 — 2026-12-30

Merged through PR #499 (`6669c485`) on the owner's instruction of 2026-12-30 and deployed to production; see [QA](QA_REPORT.md#499-production-deployment--2026-12-30-1451-utc). It also carries #504's capacity regression, four original Blender craft and three more Forge detail sets. **Start with the [intake handoff](docs/handoffs/ASSET_INTAKE_HANDOFF.md)** for state, evidence and what to build next.

## Runtime and memory session: where it stopped, 2026-12-30

**Done**
- #511 is merged and was confirmed live: `veyra-burning.vercel.app` served the merge as deployment `dpl_7PRqfnuEymX4FshToCc1hGbA7nC1`. It frees geometry working memory at once and replaces the Sevenbridge memory check.
- #507 is closed. #511 replaced it.
- #502 (planet packages) was a draft at `988460fe`, with main merged in and required CI green. The integration coordinator is finishing it on its own branch, so this session pushed nothing more there. Independent checks of that commit passed: see [QA](QA_REPORT.md#later-readings-and-an-independent-check-of-502).

**To do, in order**
1. **Settle the touch memory limit.** On GitHub `chandra-seven-browser-touch` peaks at 236 to 264 MB against a ceiling of 260, and failed 2 of 7 readings. Live memory is steady at 175 to 177, so nothing is being kept. Either save about 10 MB more during the walk into town (start with `node tools/heap-probe.cjs . touch --buffers`), or the owner approves a higher ceiling. Do not raise it without that approval. The job is advisory and does not block a merge.
2. **Merge #502**, with the owner's go-ahead, because merging deploys to production. Then confirm the production alias serves the merge. Look up the rollback target just before merging.
3. **Defer the orbits.** Orbit code still loads at boot, because a chart jump cannot wait for it. It needs a prepare step in `arriveOrbit` (`js/main.js`) and in the skip drive (`js/player.js`).
4. **Release a world's asset rows when it unmounts.** This belongs in `registerPlanetRuntime`'s scope and is not built.

**Not tested:** any physical device, Safari, Firefox, or a normal Chrome 140 window with a real mouse.

## Foundry recovered paint-only art

Isolated restoration from historical `f63e42ed` of a single industrial aisle motif, adapted to existing actual clear Foundry work-deck coordinates (no stale whole-district restoration). 58 native batched marks add 116 triangles and no district mesh/draw or collision metadata change. [Exact paired ordinary desktop/phone route and before/after evidence](QA_REPORT.md#recovered-foundry-industrial-haul-lane-paint) passed existing strict software limits and visual review. Other old Court/Canopy/Ward/Keelside art remains unreviewed and is not part of this slice. Root owns final exact merge/deployment; no physical hardware claim.


## Historical asset recovery and native vendor follow-up (#491 / #496)

#491 recovered four exact original market-vendor and witness-terminal Medium/High GLBs from `72f16784` and `29560861` as catalogue exceptions. The base256/256 and character shard14/256 limits and independent source/license/geometry/lease evidence remain unchanged. The two witness candidates are still held: the Copper High witness would exceed its original 2000 triangle cap. Preserve that hold and the Ashwater elder replacement.

#496 recovers genuine native vendor quality without raising limits: one static Metro keeper replaces a submitted base instance, with two exact material batches rather than nine and explicit owned-buffer disposal. High at the Tacet Lamp Stall, Medium as a native High fallback at an existing Legation anchor; a 45k Medium scene may decline the slot. Prior phone fixed High baseline214 and unbatched221 draws were failures; corrected205/210 phone and203/225 desktop passed ordinary software views, with original bounds, indexed geometry, normals/colors, materials, collision and actual anchor matrices preserved. Corrected [review 52683740040](https://github.com/zwend94/veyra-burning/actions/runs/52683740040) and exact native gate [52683701172](https://github.com/zwend94/veyra-burning/actions/runs/52683701172) (46/46). [Exact QA](QA_REPORT.md#native-metro-vendor-quality-recovery-496). Physical devices, rendered Medium fallback and broader hardware performance remain separate; final current-main exact gate and deployment verification are the release lead's responsibility.

## Metropolitan release and final evidence reconciliation

#469 Forge is released independently as `db9b6593`; #452 was merged independently at `35ca44a891a7aeffea09818cb8dd1f4ec0d22426`; exact city/crowd/runtime parity to the verified #471 is established. #471 now contains only the remaining strict re-entry fixture, generated utilization reconciliation and independent evidence. Owner handoff and archive are retained. Original combined tested runtime `ffa22d23`, exact required green and paired phone standard budget/ordinary drive PASS; desktop counterpart matched pictures and ordinary drive PASS but both full budget arms hit the identical external 300-second timeout; the dedicated prior city exact run52667651894 passed 75/75 at 223/225 peak draws. Character #476 released at903776c4; exact combined candidate2ffd7246 [52669128422](https://github.com/zwend94/veyra-burning/actions/runs/52669128422) passed all75 standard rows on both software phone (peak200/210 draws) and desktop (218/225 draws). Latest main reconciliation retains the independently verified Kharuun #474 and pointer #486 leaves with no city/character renderer changes; fresh mandatory exact gate required. No hardware or repeated High return pass. See [independent evidence](QA_REPORT.md#integrated-metropolitan-candidate--independent-combined-evidence), [owner handoff](docs/handoffs/METROPOLITAN_FIDELITY_HANDOFF.md) and unchanged two-return diagnostic. Closed historical Pier draw violation on phone is independently 199/210 after architecture; no physical-device or repeated High return OOM claim. Keep current city scope decorative and existing services functional; no new interior/shop count.

## Touch memory margin at Sevenbridge, 2026-12-30

Settled on `claude/touch-memory`: `js/gpu.js` no longer frees hidden meshes over and over, so the touch peak passes its unchanged ceiling in 6 of 6 hosted runs. This closes the "touch memory limit" item in the runtime handoff that #502 carries. [Evidence](QA_REPORT.md#hidden-meshes-were-freed-over-and-over--2026-12-30).

## Shared desktop commerce pointer handoff

Independent #478 desktop test observed trusted pointer events redirected to the locked view canvas after normal dialogue→shop; keyboard purchase worked, touch complete buy/sell/Continue worked. The scoped input correction refuses new lock requests when gameplay is inactive and relinquishes late captures, restoring only an explicit close request. Native input regression and exact combined ordinary desktop raw purchase/sale, return and Continue pass (QA links). No change to commerce, cinematics or other modality controls.

## Private bunk session safety

Historical private-rest guard recovered on the existing actual mounted bunk, preserving original corvettes and forthcoming independent hulls. Current native reproduction exposed stale fade refilling/saving a replacement slot in another zone; revised actual bunk callback binds mount, player, save and location before lazy import and after fade, refuses unsafe/remote/rested and duplicate requests. Exact native fleet and locker tests pass. Ordinary input verification pending. [Evidence](QA_REPORT.md#private-bunk-session-safety).

## Shared Carry historical recovery

Recovered authored post-sitting optional Kharuun support inquiry from `a719d84e` on current shared public shelters and green campaign. Both real native water-round transactions and reporting policies, exact Format-2 state/log, one reward, separate relationships/Codex, stale/dead/remote/disposed refusal and original commerce/collision tests pass. Actual desktop/public and landscape touch/paired routes also pass ordinary local controls, two tank receipts, partial and completed Continue and no duplicate (declared regional recovery fixtures, not full unseeded flight/campaign). All six sampled ordinary view resource rows pass unchanged ceilings. [Scope and precise evidence](docs/KHARUUN.md#the-shared-carry--regional-reserve-activity). No new mission framework, travel gate, stock, terrain, asset or save schema.

## Three native public supply services

Existing Glass Expanse and Redscar shelters, and Elyndra's Shattered Coast sorting hall now expose their actual local shared commerce registers (no duplicate merchants, inventory, state, geometry, rewards or licence rights). Kharuun advances two existing service points (3/4 measured locally, excluding decorative industrial landmarks); Elyndra adds one existing accessible interior. Native walk, registered choice, exact buy/sell/shared stock, Format-2 save/read and stale/dead/remote/disposal guards pass. Ordinary software touch tested Redscar and Shattered Coast; ordinary desktop Glass and Shattered Coast complete after the shared modal pointer correction, all exact receipt/Continue. See [Kharuun](docs/KHARUUN.md#glass-expanse-and-redscar-public-supply-services-frontier-follow-up), [Elyndra](docs/ELYNDRA.md#shattered-coast-public-sorting-hall-service) and [QA](QA_REPORT.md#three-native-public-supply-services). Physical hardware and broader storefront coverage remain open; Halden laundry/key-cutting signs still require authentic services.

## Gear interaction correctness — recovered implementation

Historical gear fix `17b4778e` recovered as [#492](https://github.com/zwend94/veyra-burning/pull/492). Character Gear compares the actual selected bay, general Inventory labels both physical bays and move consequences, and denied existing equipment requirements no longer invoke stat/save callbacks. Exact matched software desktop/portrait native touch reproduced all three defects on untouched baseline, passed corrected ordinary trusted input, legitimate fitting, pack move/restore, appearance/loadout/workshop/scanner and actual Continue; no new progression, item, save fields or controls. Native test negative/positive demonstrated, original checks preserved. [QA evidence](QA_REPORT.md#gear-eligibility-and-physical-ship-bay-comparison--recovery). Exact source candidate passed required gate; final reconciled release and physical-device verification remain separate.

## Gameplay depth: remembered consequences — 2026-12-29

Branch `design/gameplay-depth`, draft PR #425. Not merged or deployed. Design and status: [docs/design/gameplay-depth](docs/design/gameplay-depth/README.md). Deeds (`js/deeds.js`, `js/deeds-veyra.js`), build approaches (`js/approaches.js`), helpers (`js/assist.js`), market crises (`js/crisis.js`), friends' requests (`js/calls.js`) and home parcels (`js/table.js`). Saves stay format 2; one optional table, `flags.deeds`. A new world adds rows through `registerDeeds`, `registerApproaches`, `registerHelper`, `registerCrisis`, `registerCall` and `registerTableItem`. Zenith coverage: exception — these read normal saves and add no sandbox state. Open: field cases (E8) and passengers (E9) need written content; ground surprises off Veyra (E10) belong on the lifecycle work in #424.

### PR #425 integration check

Crisis quotes and fulfillment follow ordinary merchant eligibility, including the existing essential-service exception. Cargo, credits, deeds and standing settle together through the commerce transaction. Targeted landscape touch coverage is in `tests/crisis-phone.cjs`. See [QA](QA_REPORT.md#gameplay-depth-remembered-consequences-pr-425--2026-12-29) for evidence and outstanding device acceptance.

### Coordinated release candidate — 2026-12-29 20:25 CST

The isolated E1–E7 successor retains the exact #425 owner head `7f2f81149668433cd7ac70b04765b15adf445c60` and #466 main `a4aa178e59a00b2003f9401615c357b0c069e6a8`; their source-union tree is `27d345668f3b5a5655cb824aca68af5f74fac8d7` before these evidence notes. All owner gameplay and architecture blobs remain intact. Independent combined native crisis, calls/table, deeds, saves, onboarding, commerce, zone-session and world-lifecycle pass. Prior actual seeded Moth ordinary-input and owner landscape crisis-sheet touch/Continue evidence is retained with its exact limitations in QA. E8/E9 still need authored content; E10 needs off-world encounter acceptance despite the architecture release. This candidate is not yet merged/deployed; physical-device/performance and existing bounty browser evidence remain outstanding.

## Forge detail variants, draft — 2026-12-30

Coordinator follow-up: #425 E1–E7 has merged as #468 `59bd33c8`. Forge #451 is independently reconciled onto that main in the #469 successor; the original owner checkpoint is retained. Duet still owns #452 and that city branch is not part of this release. Native acceptance and the affected independent standard budgets remain explicit gates; no district or scene ceiling increased. See the scoped QA evidence and PR.

Branch `claude/festive-dirac-rqpms3`, not merged or deployed. Shared generators in `tools/forge` make Medium and High variants of ten placed models; [the record](docs/asset-fidelity/forge/README.md) covers use, costs and limits. The Dominion Quarter's triangle allowance leaves no room for detailed corner shops, which needs an owner decision. **Taking over: start with the [Forge handoff](docs/handoffs/FORGE_HANDOFF.md).** Next: the tower podium and transit platform, the largest plain shapes left at street level in the Dominion Quarter.

## Characters, PR #508 — 2026-12-30

**State:** #505 is in main (merge commit `8470c49`) and its production deployment reached READY. #508 follows it, integrated by the project owner's instruction of 2026-12-30. This entry was written before the merge, so confirm its production deployment on Vercel. How to build and check: [CHARACTER_PIPELINE.md](docs/CHARACTER_PIPELINE.md); read its [lessons](docs/CHARACTER_PIPELINE.md#lessons) before touching a streamed model or a browser test. Results: [QA](QA_REPORT.md).

**What changed in #508**
- An independent review failed the crowds and figures merged in #505: claw hands, holes between clothes, skirts torn at a run, hard-edged hair. The crowd kit and all named figures were rebuilt from source to fix these. That reviewer has not seen the repairs.
- Commander Varro and Mara Tesk are sculpted, animated figures.
- Crowds on Kharuun, Elyndra, Chandra and Habes, and on their stations, wear their own cut of clothes, for the same triangles and draws.
- The prologue now releases Mara's model when it ends.

**If you work next to this**

| You are changing | Know this |
| --- | --- |
| Crowd routines, talking, jobs (`js/crowd.js`) | Free to edit. `updateCrowd` calls `figures.add(person, x, y, z, yaw, lean, scale, pose, distance)`; the pose is still 11 numbers. Set a person's `job` and `sp`, and the outfit follows |
| Asset lists (#499, #504) | `tests/asset-library.mjs` now checks each list against the 256 limit instead of the sum. #499 edits the same lines; keep the per-list rule. New character rows go in `tools/registry/characters.mjs`; run `tools/update-asset-manifest.mjs` instead of merging manifests by hand |
| Vendors (#503) | Named or posed vendors can stay separate models. For ordinary people, set `job` and let the kit dress them |
| Module boundaries (#502) | `crowd-figure.js` imports `core.js`, the asset modules and `crowdParts` from `people.js`. It must not import `crowd.js` |
| District budgets | Halden's street view fell by about 15 draws. That room is not a reserve: the Zenith market is still within about 1% of the triangle limit |

**Next, in order**

1. If another branch conflicts with the character list (54 of 256 rows), take both registry files and run `node tools/update-asset-manifest.mjs`; do not merge manifests by hand.
2. Try a real phone and a GPU. Neither has run any of this. If it is slow, lower `REACH` in `js/crowd-figure.js` first.
3. Walk the live site: Halden Terrace, Varro on the Long Patience, Mara in the prologue, and one street on each world. Watch for people who stay as the simple stand-ins.
4. Then the [next figures and polish](docs/CHARACTER_PIPELINE.md#next).

**Branches:** start from the latest main. #455 and #505 are finished; do not reopen them. To undo #508, revert its merge commit: saves hold nothing new.

## Gameplay and playtest remediation checkpoint — 2026-12-29 19:29 CST

Source baseline `404a4d0668caa8deae474364ddd681a22563ea74`; #450 was subsequently merged as `72cdd79` while this documentation was prepared. The exact release/evidence ledger is in [QA](QA_REPORT.md#fourth-gameplay-integration-and-playtest-evidence--2026-12-29-1929-cst); the dedicated auditor owns individual PT002–055 status and updates separately. PT001 is untouched. No production deployment assertion is made from source or hosted CI alone. Subsequent #453 ledger merged `d2391ebf`; #420 asset kit merged `c1c87a53`, exact gate [52653840290](https://github.com/zwend94/veyra-burning/actions/runs/52653840290), production READY per coordinator. Twenty families/60 authored GLBs are deliberately unplaced; original 174 rows unchanged, total 234/256. #451 generated-registry overlap requires owner reconciliation (expected 254/256), owner notified, not a release or runtime placement.

- **Released:** #441 Neret recall of the four chosen passage guarantees (32 native saved combinations); #444 landscape coach no longer covers actual ring/reticle/Speed control (ordinary touch first ring); #446 actual low-hover route guides 53 m toward the original 16 m circle and lands alive; #447 two Grain Run allocations match actual vendor/standing consequences; #449 actual phone Controls guide plus unchanged desktop; #443 actual four saved Dead Weight substeps return guidance; #448 stale side-quest choice and slot callbacks rejected, original reward and ordinary route unchanged; #450 already-offscreen desktop markers avoid measured HUD cards, true in-frustum positions unchanged.
- **Independent actual diagnostics:** Parallax (desktop/touch), Aulren (desktop) ordinary purchase and persisted result; Parallax's paused framebuffer did not establish restored visual state. Votive purchase, keyboard stored gear/chit, wardrobe and Continue/re-entry are partial evidence; pointer locator/UID fixture discrepancy not independently confirmed physical defect. Open Water functional ordinary landscape-touch mission through stage4 and Continue verified, but strict phone heap **326.2 MiB / 260 MiB FAIL**; no release/resource pass or hardware attribution.
- **Next execution:** #424 owner review-only; use exact Open Water route evidence to investigate resource lifetime, keep ceiling and graphics/gameplay; active vs stale deferred rejection callback guard needs owner correction/verification ([comment](https://github.com/zwend94/veyra-burning/pull/424#issuecomment-8206003545)). #425 owns shared encounters and depth; QA06 initial random street danger remains pending ownership coordination. Other first-player QA03 recovery semantics, QA04 boarding prompt, QA07 waypoint lifetime, QA11 display name, current ordinary/physical-device acceptance remain documented, not claimed fixed here. No competing edits to main/runtime/architecture.

## Gameplay and playtest remediation checkpoint — 2026-12-29 18:50 CST

51 independently reviewed gameplay PRs and four checkpoint/ledger PRs have merged from the 17:29 starting main. Public production verified READY at `50e4c5d557c7539e188ee5a51a7b79dc8e59a073` at this capture. The [18:29 individual 54-ticket register](docs/BASE_GAME_IMPLEMENTATION_HANDOFF.md) (merged #428 at 0d3b3f2e) excludes PT001 and records original-scope acceptance separately from partial/blocked work and physical-device evidence. Subsequent scope acceptance of the actual six-region Elyndra air traffic and three registered Kharuun desert variants is being assessed against the original wording by the single ledger owner; do not infer full world/vehicle catalogue coverage.

The 15 releases after the previous 18:22 canonical snapshot include the historical refugee evacuation rewrite, pointer-capture main objective control, real shared Irongrave and Crownwater public building functions, region-specific civilian traffic and three desert shell improvements, actual skill spending coaching, earned contextual dialogues and genuine obsolete-session/UTC payout corrections. All exact required gates passed; actual targeted software/rendered and native evidence are itemized below in QA. No budget or release requirement changed.

New external first-time-player evidence #440 at 0b186acd identified landscape flight instruction obstruction (QA02), nearby waypoints immediately clearing (QA07), Continue recovery position (QA03), boarding prompt choice (QA04), one random early delivery mugging (QA06) and stale objective copy (QA08). These are separate QA incidents, not additional master-roadmap tickets; actual current regressions being reproduced before remediation. QA01's original claim was retracted/corrected by the evidence author. Dot owns independent UI/local narrative work; shared main/player/saves/encounters remain with architecture/depth owners. PT001 remains excluded.

Owner workstreams held in draft: #424 shared world/asset/render lifecycle and orbital streaming now includes native PT049/PT053 fixes for the previously reproduced Silverfall/pool defects, pending exact combined integration/ordinary acceptance; #425 expanded from design into actual deeds/encounter/RPG UI/shop/save/shared systems and has exact source review and owner coordination comments; #420 48 original GLBs/16 quality families are intentionally unplaced, not live building or civilian vehicle improvements; #417 workbench tooling and #440 QA are not game releases. Maintain existing collision, functional-purpose, save and resource contracts. One actual Irongrave public service out of four accessible covered spaces is a verified local numerator/denominator (not global 25%); the two solid industrial landmarks are excluded from accessible-building count. [Existing art ownership handoff](https://github.com/zwend94/veyra-burning/pull/405#issuecomment-8204469226).


## Gameplay and playtest remediation checkpoint — 2026-12-29 18:22 CST

36 independently reviewed gameplay PRs and two checkpoint/ledger PRs were merged from the 17:29 starting main. Public production was independently READY at `8dece14b50bd1893f1f7d5ea704250535c820c52` during this snapshot. Current #405-derived [54-ticket register](docs/BASE_GAME_IMPLEMENTATION_HANDOFF.md) explicitly excludes PT001; the dedicated audit owner updates individual acceptance and ownership every 30 minutes. No original roadmap order, stable IDs, release gates or budget limits were changed.

The current original-scope verified requirements include desktop side-objective binding (PT003), distinct active purple waypoint (PT009), original interactive Kharuun racing minigame (PT032), tutorial-only Kharuun skip eligibility and actual Kharuun route (PT036), current mobile navigation/discoverability (PT044). Separate physical-device, whole campaign and optional expanded feature acceptance remain open. PT002 actual pointer-lock access gap is being corrected; do not close it from the earlier native test alone.

Independent released gameplay advances include mobile authored guidance, player-controlled approach copy, persistent rescue/Zenith terms, meaningful companion/merchant/residence/field activity, distinct civilian traffic and navigation. #410 existing Chart Assembly shop now has actual compact accessible service and matched authored native counter; #412 and #418 bounded ordinary regional atmosphere routes passed current software flight caps. #416/#419 refine real registered desert vehicle geometry at unchanged native model costs. See the exact [release/diagnostic table](QA_REPORT.md) for differences between native, seeded/software and physical evidence.

Architecture coordination: #417 (planet workbench, tooling only) and #420 (18 frontage assets, no placements) are external drafts and not merged. Their file ownership has been acknowledged in PR comments. No claim of started or completed shared renderer/world redesign. Habes art/architecture owners retain collision/streaming and shared asset registration: [precise signs, NPC and greenhouse art handoff](https://github.com/zwend94/veyra-burning/pull/405#issuecomment-8204469226); actual PT049/PT053 native repro [artifact](https://github.com/zwend94/veyra-burning/tree/review-only/pt049-pt053-habes-collision-native/docs/evidence/pt049-pt053) still open. PT005 central lift absent; front native walking routes pass, Crown collision requires architecture clearance. PT025 swimming requires shared movement/water contract. No new worlds activated.


## Modular runtime — planet packages, #502, 2026-12-30

**Ownership.** The integration coordinator is verifying the completed implementation on its existing branch, `claude/youthful-dijkstra-hsepkl`. Other PRs keep their implementation owners.

**Release prerequisites.** After #511, reconcile mandatory Acceptance with exact-tree Sevenbridge and zone-recovery evidence before merging #502. The conflict resolution keeps #502's direct packed normals alongside #511's other array releases, and retains #499's catalogue and capacity fixtures. Verify the production alias against the merge SHA. The preceding production deployment is `dpl_7PRqfnuEymX4FshToCc1hGbA7nC1`.

**Scope.** Kharuun, Elyndra, Chandra and Habes share `js/planet-package.js`. Worlds register through `js/worlds.js`. Save-facing records are loaded from each `*-catalog.js` at boot. First visits load story, people and scenery from `*-runtime.js`. [Contracts](docs/HANDOFF_ASSET_ARCHITECTURE.md) and [QA](QA_REPORT.md#planet-packages-and-transition-memory-502) cover registration, leases and Continue.

**Follow-up ownership.** #500 and #503 retain their scoped recovery branches. #497 and #501 still need ordinary input and Continue evidence. #495 still needs ordinary desktop and touch verification and the locker wording handoff. Deferred orbits, shard metadata release and physical-device checks are outside this surface milestone.

**Watch for.** `node --check` does not notice a name whose import was left behind when a module is split. That broke Elyndra's shoreline guard here until review caught it. Run ESLint `no-undef` over `js/` after moving code.

## Modular runtime — #466 integrated, Chandra follow-up, 2026-12-30

Owner-approved [#466](https://github.com/zwend94/veyra-burning/pull/466), merged as `a4aa178e`, consolidates #424/#459/#461/#464/#467, retaining #465 archive and later merged #460 landing radio/#462 first-delivery event gate/#463 ledger. Runtime `0861a8e8` passed required Integration/Acceptance [52661122013](https://github.com/zwend94/veyra-burning/actions/runs/52661122013), exact native + actual Kharuun/Elyndra recovery [52661070089](https://github.com/zwend94/veyra-burning/actions/runs/52661070089); successful-route ancestor Open Water 159.3/260 MiB and Open Muster 179.3/245 MiB both pass, not final-head heap measurements. Introduces deferred hull/scene/runtime and renderer contracts, correct stale rejection and partial rollback cleanup, transactional multi-shard catalogue, Kharuun-independent orbital/film Continue and bounded lazy import retry without save mutation. Pier and PT049/PT053 native evidence remains distinct from physical acceptance. No new world activation; production status remains the coordinator's separate verification. See [QA exact evidence](QA_REPORT.md#combined-architecture-successor-466--verified-source-release-pending) and [architecture contract](docs/HANDOFF_ASSET_ARCHITECTURE.md). Next: verified release, physical device/Firefox/Safari, remaining original shop, terrain and performance acceptance; do not re-merge predecessor branches or review-only diagnostics.

### Chandra deferred runtime/catalogue and scoped assets (consolidated draft #475)

Existing surface geometry and Sevenbridge runtime use #466 prepared runtime slot, boot catalogue keeps stable ordered save-facing registrations; actual Chandra GLB leases use a local declared mount catalogue. Owner-authorized consolidated #475 retains #480/#484 original branches. First-slice required gate52668911546 green; exact integrated review source `8f80d4fb` has byte-identical boot registry, full native Chandra/Seven/catalogue/lifecycle, actual independent scene/Seven retries and strict staged desktop/touch resource evidence; ordinary route, Continue/build-fault save/backup and exact scope disposal recorded [QA](QA_REPORT.md#chandra-save-facing-catalogue-and-scoped-surface-assets--consolidated-475). Final current-main mandatory gate/merge pending. Remaining other planetary story/catalogue migration and physical hardware are separate acceptance.

## Gameplay integration checkpoint — 2026-12-29 17:52 CST

21 independently reviewed gameplay PRs were squash-merged after exact required Integration and Acceptance passed. At this checkpoint main and public production READY matched `56c846617b8215040aa20417c632bc3fc4b5dc78`. Shipping #379 architecture and saves remain intact. Claude owns architecture redesign; Dot continues independent gameplay and verification. No milestone is closed solely by this batch. PT001 is excluded from the new remaining-playtest program; PT002–055 receive individual evidence and ownership audit in [the canonical playtest crosswalk](docs/BASE_GAME_IMPLEMENTATION_HANDOFF.md).

- Milestones 1/11: Ilse/Tamsin persistent follow-ups, Votive wardrobe/locker, safe contacts, cross-world prices, Reef/Concord/Pelagic repeatable activity persistence.
- Milestones 5/7/9/12: accessible objective tracker/chart, touch blur and stale action recovery, controller disconnect, Convergence refugee guidance and committed rescue/aid choices, original Broken Compass recruitment, mobile authored tutorial visibility.
- Milestones 6/8/10: orbital discovery/standing-run and witness guidance, stage recovery and cleanup; Kharuun waystation observation, not a dockable interior.
- Milestone 13: required CI and targeted browser/native evidence distinguish actual input software checks from hardware; no physical-device or whole-game resource pass. PT007 visual boost artifact, Pier 215/210 and full natural journeys remain open. PT049/PT053 actual Habes collision regressions reproduced on native source: visible geometry summit y108.2174 vs first Kestrel contact center y101.85 (6.3674m penetration); Aulren reservoir and Quiet Isle decorative pool walk-on-water. [Review-only reproduction evidence](https://github.com/zwend94/veyra-burning/tree/review-only/pt049-pt053-habes-collision-native/docs/evidence/pt049-pt053), no source fix claimed; Habes/Claude ownership dependency.


**Historical release, 17:21 CST (superseded by the current gameplay checkpoint):** #379 merged `24655174ec571f8e222d57bd686c2d65a078561d`, exact tree `2f608cd5a831daff57f23300e8756dbeb2fed5a8`, equal to the final reviewed candidate; public Vercel alias independently READY at that SHA. Final required 52634635180 passed and exact same runtime/fixed fixture 52633682828 passed all four desktop/phone tiers; physical-device/full ordinary-gameplay evidence remains open. #360/#376 Habes, #373 graphics, #366 shadow batching, #375 workshop, #372 base-game follow-up and #378 scoped phone evidence are integrated. No previous branch should be blindly re-merged. [Claude-ready pipeline handoff, all 55 playtests, and source-parity recovery](docs/BASE_GAME_IMPLEMENTATION_HANDOFF.md). Existing eager orbital facilities, Pier 215/210 draws, touch slider defects, performance/device verification and broader modular world/functional building coverage remain prioritized. Preserve exact existing requirements, no new active planets. No Claude/Codex session has been launched by Dot.

## Broken Compass dialogue (PT008) checkpoint — 2026-12-29

`feature/broken-compass-dialogue` rewrites the original four-step cantina chapter around the Kindling’s local stakes, Brannik/Tamsin’s offer and natural optional questions about work/trust; deferral remains safe and the exact Long Patience/Varro docking route is stated before departure. Native onboarding/Act I route/campaign persistence pass (legacy checkpoint/reward preserved); current ordinary browser and human narrative acceptance remain open. No quest or combat mechanic changes.

## Long Patience player-led briefing transition (PT020/PT045) — 2026-12-29

`feature/long-patience-transition`: original Varro carrier report references Tamsin and civilian stakes; two optional questions and safe deferral lead to the existing Deke convoy briefing, which names the refugee purpose and next player action. Native actual callbacks and Format 2 Continue preserve original 500-credit report and next convoy checkpoint without premature payout. Debrief no longer claims every passenger arrived regardless of outcome; no combat or visual scene changes. Ordinary browser/human acceptance and PT039 visual work remain open.

## Convergence refugee-aid checkpoint — 2026-12-29

Merged #386 at `50bb4313`: clearer natural Act I/II relief stakes and guidance; fixes immediate save/reload reopening the already-recorded Ashwater choice with inconsistent relationship consequences. Native Convergence (3,072 combinations), campaign persistence and onboarding pass; negative control reproduces the defect. Existing IDs, five endings, rewards and unlocked local campaigns remain unchanged. Original exact-head validation 52637955998 succeeded; new ordinary browser/physical play remains pending. See [Convergence](docs/CONVERGENCE.md#status-and-evidence) and [QA](QA_REPORT.md).

## New Hope relief persistence checkpoint — 2026-12-29

Merged #391 at `1594220`: actual native callback negative control reproduced the missing immediate donation save. The one optional medkit/+3 mercy now saves atomically with its receipt; a recorded rescue answer resumes rather than reopening the choice. Both rescue outcomes, with/without donation and empty pack, pass Format 2 restore and stale callback tests. No new job, reward, lock, or external architecture; hosted and ordinary-browser/device verification pending. [Evidence](docs/CONVERGENCE.md#new-hope-relief-persistence--2026-12-29).

## Zenith terms persistence checkpoint — 2026-12-29

`feature/convergence-table-verdict`: native actual table callbacks reproduced the absent finalized-verdict receipt. Unlimited negotiation until explicit close, validated saved final terms before acknowledgment, immediate Format 2 Continue resumes actual signatories and directs pilot to Comptroller Solo; stale rounds/sessions cannot revise the decision. Four original checkpoints, reward and all endings unchanged; current hosted/browser/device acceptance pending. See [Convergence](docs/CONVERGENCE.md#zenith-finalized-terms--2026-12-29).

## Historical asset pipeline and world streaming checkpoint (superseded by release above)

Draft [PR #379](https://github.com/zwend94/veyra-burning/pull/379) on `feature/asset-world-pipeline` holds the stopped Codex checkpoint. Six original tier variants, the bounded glTF 2.0 intake, lazy Habes surface and default-off expansion fixture are preserved. Native asset and Habes tests and the desktop SwiftShader Habes route passed in scope. The orbital placement test reported 18,804 bytes held at unload, and the matched shuttle attempt rendered Low at every request. Dot takes over investigation from the [asset architecture handoff](docs/HANDOFF_ASSET_ARCHITECTURE.md). At that checkpoint the draft was kept open; the current release above supersedes this status.

Dot corrective checkpoint: all three deterministic CI failures have focused local passing evidence, including strict immediate orbital zero-resident accounting. Hosted fixed-camera desktop and phone now pass all four authored families, including real compressed Ultra shuttle; original failed screenshots remain historical. Native 50-synthetic-package lease/save isolation passes. Physical-device and remaining orbital streaming are open. See QA_REPORT and the asset architecture handoff; no release claim.

## Kharuun historical prologue guidance checkpoint — 2026-12-29

`feature/kharuun-prologue-guidance`: native negative control reproduced the same skip-drive order after reaching Kharuun orbit. Authored objective now distinguishes outbound chart, active jump, forward orbital approach, marked Ashwater flats and automatic touchdown without changing the 12-stage story, actual flight rules, map restrictions or independent Convergence travel. Native arrival offset 395.0 m, pitch −0.40 rad; full native prologue and five-worlds/timeline pass. PT026 cinematic quality and ordinary desktop/touch evidence pending. [Prologue handoff](docs/PROLOGUE_HANDOFF.md#phase-specific-kharuun-guidance--2026-12-29).

## Stillblade customization and shared workshop service — 2026-12-29

Branch `feature/stillblade-customization`. Opening blades: player emerald (`0x39ff14`), Lord Malek crimson (`0xff2020`), white core with saturated edges, one material path at every graphics tier. Eight hues (`BLADE_COLORS`) and twelve frames across tiers I–V (`BLADE_FORMS`, six new reskins of existing hilt geometry) are catalog rows in `js/stillblade-forms.js`; adding either is a row, not code. Gear tab "Stillblade workshop" (`stillbladeWorkshop` in `js/rpgui.js`, live preview already there) shows tier, statistics, frame and hue selection.

**Reusable interface — `js/workshop.js`** (imports nothing game-specific): `defineCatalog`, `normalize` (repairs a saved `{owned, selected}` table), `fits` (declarative `fits:{slot,tags}`), `quote` (no mutation), `purchase` (validates all, then charges and grants once), `grant` (idempotent reward), `select`. Equipment ownership stays in the inventory; hue ownership is `G.flags.stillblade` (in `TABLES`). Tone recipes (`tone_*`, `gives.tone`) route through `purchase` in `rpg.craft`. A future armor dye or ship livery adds a catalog and a table; `tests/workshop.mjs` proves it with an armor-dye fixture.

**Acquisition.** Emerald: start. Amber/Cyan: Tollo's first-ribbon choice. Azure (Odessa, L3), Crimson and Silver (Quill, L5/L7), bench recipes. Violet is Silencer-associated and has no ordinary source (owner decision): reserved for a future lore-appropriate `grantBladeColor('violet')`; an already owned violet stays valid. Viridian: mastery rank 3 with any frame. Frames: Odessa bench `form_*` recipes for all non-standard frames, plus Penny's Barrow (Hearth Ember), Dredge Stores (Tallyman's Edge), Tapping Floor Workshop (Wardline Brackets), Long Library Desk (Listener's Mast), and all twelve at the Zenith outfitter (Convergence Reed L16, Vigil Refrain L18).

**Extending.** See `docs/ENGINE_GUIDE.md` "Workshop service" for the five steps to add armor, firearm or vehicle customization; none is implemented.

**Limits.** Hue purchase is at the existing bench, not inside the Gear tab. Legacy saves that chose a tone keep it (index mapped to id); everyone else now starts emerald, not amber. Emerald reads slightly lime in-engine after tone mapping; unretuned. At the earlier workshop checkpoint, the local fixture exercised three quality tiers; current #373/#379 actually support four. Reference hexes are starting points, not canon. Physical-device evidence: none.

**Closeout handoff:** [BASE_GAME_IMPLEMENTATION_HANDOFF.md](docs/BASE_GAME_IMPLEMENTATION_HANDOFF.md) (register, prompts, log alongside).

**Base-game completion program (Sonnet lead):** historical draft PR [#372](https://github.com/zwend94/veyra-burning/pull/372) holds the interiors test correction and a local baseline rerun; it also adds the daily standing orbital run (all orbits, optional `G.flags.orbitalRuns`), node-verified only. Owned corvettes also gained a crew-bunk rest. Open roadmap candidates from the source classification: property upkeep/income, companion gear, civilian vessel interaction. Do not touch Habes D/E (#360/#362) or graphics (#361/#370) files.

**Current scope and ownership:** Owner 07:56 CST transfers both exhausted Codex implementation sessions to Dot, superseding the previous exclusive Codex Habes assignment quoted below. The six-hour takeover proceeds through 13:56 CST: original roadmap order and existing workstreams remain; sole release coordinator owns merges/deployments. No unrelated worker restart, forced scope expansion or gate waiver. At this evidence capture #364 was main and the independently observed public production alias READY at `2e4e833287bfd835bcfacf603c5a1c302b48d53f`. Refresh main, PR heads, workspace ownership, exact checks and production before further action.

- **Verified since the prior handoff:** #359 documentation-only checkpoint (prior overnight 75-record audit); #363 exact native existing Habes Court order/final renewal save correction; #364 two native Drowned Archive pressure-witness consoles at existing surveyed benches, original interaction/reward/collision preserved. Both new gameplay/asset slices passed exact required Integration/Acceptance; software browser skipped, not passed. [Current QA evidence](QA_REPORT.md#takeover-release-and-performance-policy-evidence--2026-12-29).
- **Preserved active source:** Habes D [#360](https://github.com/zwend94/veyra-burning/pull/360) exact recovered `be71d2e356b9a679997ca66337fd1710da9f90f2`; E [#362](https://github.com/zwend94/veyra-burning/pull/362) originally `ffdf3a90e704ef15d1ffaf37583c4d42ebdba68d`, stacked on D. Graphics [#361](https://github.com/zwend94/veyra-burning/pull/361) originally `267e838ba6704ac9f5c9fdc8fe7a83718ca46fab`; corrected `3df2a73609c85a33d8f4a2673bf7ea6f810ca1a6` passed its exact deterministic gate. Transfer preserves branches and source; none of these unmerged candidates is a production/gameplay pass. Current workers handle D/E reconciliation on #363, real acceptance, matched resource diagnosis and #361 visual/quality/resource corrections independently; refresh exact head and source as they advance.
- **P0 resource and actual gameplay evidence:** Original D detached phone measurement 207.3 MiB Habes flight, 329.1 MiB Marrowlight hangar, other reported 302.8 MiB palace (over existing phone260). Matched original phone Low hosted main/D diagnostic reports both coarse 202.2 MiB throughout and identical Glass Market 258/210 and Pier 226/210 draw violations; both fail overall budget, no new heap cause or hardware acceptance proven. Further matched 75-CDP-samples-per-tree diagnostic also failed draws: main max used124.71/backing173.66 MiB vs D109.06/151.87 (separate values; no sum/GPU inference), coarse main227.9/D179.3 varies across runs. Prior native fixed-world/lifecycle and GLB evidence remains native-only. Investigate shared draw attribution, preserve original ceilings and resource detail; don't claim prior detached result disproved by different environment.
- **Owner 08:07 priority correction:** [Performance amendment and proposed real-device profile pilots](ROADMAP.md#owner-performance-amendment--2026-12-29-0807-cst). Standardize new memory reports in MiB; existing phone260 and desktop245 MiB browser thresholds and original draw/triangle/geometry/texture/gameplay limits unchanged. **200 MiB is a Low-only unforced gameplay JS heap target**, not a universal release gate. Stable 60fps on capable hardware / stable30 fallback, independent Low/Medium/High/Ultra resource profiles, profile-specific measured median/P95/P99, peak/retained memory and repeated cleanup across real devices. Separate JS/GPU/texture/geometry and native backing; SwiftShader absolute FPS diagnostic. Device thresholds are proposals pending validation; optional renderer-independent WebGPU groundwork must not force migration or invent a pass.
- **Remaining material priorities:** genuine current ordinary desktop/touch/Habes journey, device performance and actual heap/draw evidence, #360/#362 and #361 only after reconciliation and acceptance; existing specialty service gaps (158/161 audited; two key-cutting/one laundry), further region and campaign ordinary acceptance, no universe-wide coverage or whole-game readiness claim. Dormant pack registry remains default-off, five-world base and established stories preserved. Do not revive rejected over-package/geometry experiments or activate future worlds.
- **Galactic creative direction (authoring only):** the literary catalogue, 112 conversion proposals and fifty provisional worlds have been revised around adventure, under [the creative direction](docs/GALACTIC_CREATIVE_DIRECTION.md). Nothing is playable, activated or canon. It passed to Codex on 2026-12-29: start at the [canonical creative handoff](docs/GALACTIC_CREATIVE_HANDOFF.md). No package is ready without an owner or Dot approval.

The following exact previous snapshots are retained as historical evidence, not current assignment, policy, queue or deployment. In particular the superseded exclusive Codex ownership and universal 200 MB wording below are preserved history.

# Current verified handoff — 2026-12-29 independent QA reconciliation

**Release state:** The overnight window after #285 has 19 main merges through #304 before 00:12 CST, followed by 56 sequential merges (including docs/test-only #358; not 56 gameplay features). [Independent release audit and acceptance matrix](QA_REPORT.md#independent-overnight-qa-and-handoff-reconciliation--2026-12-29) rechecked all 56 exact PR heads, merge SHAs, required workflows and main ancestry. The 19 prior releases and 56 later releases each have exact READY production records; some earlier source/push gates failed, not all 75 were cleanly verified before merge. #279 is a non-main branch merge incorporated through #271, not another release. At this QA sprint baseline, zero open PRs; #358 was main and current exact Vercel public alias READY. Site v68 published same exact fallback; signed-in Site gameplay still unverified. Refresh `git log origin/main -1`, current PRs, mandatory checks and public alias before further action.

- **Current delivered scope:** #274 and #288 merged; #298 makes hosted software browser advisory without changing actual gameplay/resource acceptance. #295 and #303/#305/#306/#307 integrate native regional asset reuse; 76 regional definitions, 145 classified procedural candidates, 168 manifest entries (distinct categories). Vehicle fidelity #293, native tier families, Chandra and Habes regional additions, native route/commerce fixes and compact orbital services are in main. [QA](QA_REPORT.md) distinguishes each release, exact verified gate, historical failure, and native evidence.
- **Commerce/ownership:** 158/161 audited outlet targets functional (103 counters, 45/48 Halden, ten Concord; 146 retail, 12 other services). Existing portfolio and merchant-price, daily work, discovery/reward and Format-2 fixes delivered; three genuine specialty services remain (two key-cutting, one laundry), no invented retail substitute or universe-wide completion claim. [Bounded coverage](wip/shop-accessibility/COVERAGE.md).
- **Verification and performance:** exact #358 push [52502262270](https://github.com/zwend94/veyra-burning/actions/runs/52502262270) passed current selected Integration and Acceptance, browser skipped. Fresh desktop production title rendered but ordinary Begin Story click timed out; no new gameplay entered or save written. Fresh exact 16 native gameplay + 4 dormant-pack suites completed after a verified sparse-checkout asset correction, plus four-surface Low/High lifecycle yielded eight complete cleanup exits; 45 real GLB tier decode/lease cases returned 135/135 leases; prior #309 native backing savings 30,610,656 B and Zenith four-cycle static baseline remain scoped evidence. Native/Node numbers are not GPU, browser heap, screenshot or device acceptance. See [current matrix](QA_REPORT.md#current-acceptance-matrix-what-has-and-has-not-been-established).
- **P0 acceptance:** No claim of 200 MB unforced browser heap goal, whole-game ordinary desktop/mobile, accelerated physical-device, matched ordinary-camera tier visuals or commercial readiness. Local Chromium executable is missing; actual browser UI click timeout is a verification blocker, not a proven game progression defect. Historical #274 exact software gate failed; #288 final exact source software passed but exact push Footings was flaky. Preserve all prior failures and original ceilings. First next action: accessible real device/accelerated browser with ordinary controller route, clean save-slot state and measured unforced heap, before any commercial sign-off.
- **P1 scope:** Owner now assigns **exclusive Habes development to Codex**; do not edit Habes from Dot. The earlier [Habes D handoff comment](https://github.com/zwend94/veyra-burning/pull/295#issuecomment-8180763153) is historical evidence only (no independently acknowledged receipt/completion). Keep current bounded specialty-service gaps honest; native metro/archive experiments exceeded applicable package/geometry cap and were rejected, not released. No speculative scope.
- **P2 expansion:** dormant #296/#300/#304/#314 foundations remain isolated and inactive, five-world base intact. Independent four-suite exact native verification confirmed default-off registry, pack version/dependencies, save and resource isolation; no 50-playable-world claim. No unfinished pack/world activation.
- **Coordination:** New 07:17–09:17 CST owner-authorized QA/handoff sprint only, dedicated QA/release scopes and canonical documentation ownership; no unrelated implementation restart, autonomous merge via sole coordinator for verified eligible PRs. [ROADMAP.md](ROADMAP.md) #352 original milestone identities, order and requirements unchanged. Actual current evidence, not old draft/branch labels below, determines task ownership and release state.

The following exact prior snapshots are retained for historical handoff and evidence; their source, ownership, queue and deployment statements are not current instructions. The current checkpoint above supersedes them.

# Current verified handoff — 2026-12-29 final bounded checkpoint

**Release reconciliation:** 55 sequential recorded releases in three verified ledger entries (24 + 22 + 9, including docs/test-only changes, not 55 separate gameplay features). [Final exact source, merge, required CI and native evidence](QA_REPORT.md#release-reconciliation-final-continuation--2026-12-29). Current reported main and production READY/public alias `c5f6077c22d48429339810fe866173b48f410c86` (#357), private development Site v67 verified exact fallback at that revision. Authenticated Site gameplay remains unverified; the cloud browser rendered the real main menu but input clicks timed out. No claim of full browser or physical-device gameplay, unforced 200MB heap measurement or commercial readiness. Zero open PRs before this documentation checkpoint.

- **Last releases:** native Elyndra orbital pedestrian safety and actual Chart Assembly archive; Footings public dining near existing Mabry/Braxton; compact Crown Ledger existing maintenance service reception; real Forgotten Reach, Ashwater/Copper and Votive facade authored quality tiers. Original collision, routes, purchases/credits/quests/saves and bounded leases retained where affected; no new rendered/device evidence claimed. #348's prior required gate failure was reproduced and fixed at the source/test staging layer with original assertions preserved, then its exact corrected required gate passed. #351/#352 update canon-facing release record/status only, not game requirements.
- **Next:** three specialty services in [bounded storefront coverage](wip/shop-accessibility/COVERAGE.md) remain (158/161; two key-cutting and one laundry), no invented retail substitutes. Native metro/archive experiments that exceeded package/resource caps were stopped and not released; preserve original caps. Actual ordinary desktop/mobile/physical acceptance and measured unforced heap target remain open. Dormant expansion packs are inactive. New master Habes D owner-directed scope has a [handoff comment](https://github.com/zwend94/veyra-burning/pull/295#issuecomment-8180763153), not independently acknowledged external ownership or a completed implementation; confirm ownership/baseline before edit. No active implementation work at this checkpoint; resume only authorized scopes and refresh exact main, checks, production and PR ownership first.
- **Canonical constraints:** [ROADMAP.md](ROADMAP.md) #352 status-only refresh preserved all original milestone identities, sequencing and remaining acceptance; do not infer completion from scoped CI or deployment. See [QA](QA_REPORT.md) and [asset utilization](docs/ASSET_UTILIZATION.md), retain all historical failure/evidence records. No paid service activation or release gate weakening.

The following snapshots are historical and remain intact; their then-current queue, source and deployment status have been superseded by this final checkpoint.

# Current verified handoff — 2026-12-29 continuation checkpoint

**Release reconciliation:** 22 additional merged entries (#327–#347 plus #349) since the prior 24-release record. See [exact source, merge, required CI and native evidence](QA_REPORT.md#release-reconciliation-continuation--2026-12-29). At checkpoint, main and Vercel production READY/public alias were confirmed at `d3125dcac87400c42eb1fe1cafd7d8c5e0606b49` (#349). Private Site authenticated latest revision/play remains unverified by this checkpoint; consult coordinator for fallback publication. Deployment does not prove gameplay acceptance.

- **World presentation:** Skyroot chamber consoles, 11 table-set quality-tier placements, five civic arcades, two Listener chambers, Lakecrest loan exhibition, Verdant conservation blind and three Kharuun frontier service fixtures improve actual existing native venues. Existing geometry/clearance/lease budgets and interactions verified in focused native suites. No new rendered/hardware acceptance claim.
- **Accessibility:** Existing Parallax Chandlery, Open Water and Sundial dispatch points moved to distinct arrival bays; native simulated walking 104.5→21m, 102.5→13m and 85.25→12.75m. Existing rear services preserved. Pale Derrick, Transit Witness and active Regatta chart/HUD markers corrected. Prior audited shops remain 158/161; two key-cutting and one laundry specialty signs unresolved, universe-wide count unknown. See [coverage](wip/shop-accessibility/COVERAGE.md).
- **RPG reliability:** actual Act I, Habes Court, Kharuun Dry Line, Sevenbridge discoveries/Dead Letters, Open Petition stale UTC day/slot and legacy residence portfolio corrections; observed market prices use existing transaction terms. Native save/read/replay guards and existing outcomes verified. No new storyline or progression tier claimed.
- **Outstanding:** #348 native Footings seating candidate held because required CI's mini-golf asset fixture mounts 0 of 2; owner is correcting the missing test asset staging before a new exact required gate. #349 merged; no other open PR observed at the checkpoint. Preserve all prior test assertions and limits; do not infer 200 MB browser heap, rendered/mobile or hardware acceptance. Dormant expansions remain inactive. Keep [roadmap](ROADMAP.md) original sequence, refresh current main/CI/worker scopes before continuation, and use [QA report](QA_REPORT.md) for exact evidence. Independent release review is still required for this docs-only checkpoint.

The following handoff entries are historical snapshots. The newer checkpoint above supersedes their then-current queue and production statements without deleting evidence.

# Current verified handoff — 2026-12-29 release checkpoint

**Release reconciliation since the 00:12 CST baseline:** 24 scoped releases integrated sequentially (see [exact source/merge and required CI evidence](QA_REPORT.md#release-reconciliation--2026-12-29)). The coordinator verified Vercel READY/public production alias at merge `14e572f19d2afe92c32226356d1191ad542b7730` (#326). Private development Site v59 has the previous verified fallback at #325 `ed58758c8c3ca1f218b10bcd0b4c71b828158604`; dynamic refresh is configured but authenticated current revision remains unverified. Authenticated Site gameplay and physical-device acceptance were not independently verified here. A deployed revision is not a gameplay pass.

- **Commerce and housing:** 158 of 161 audited new native outlet targets now functional: 103 open counters, 45/48 Halden shutter targets (retail, Night Bunks paid rest and Pell Freight dispatch), and all ten documented Concord corner shops; 146 retail / 12 other services. Existing [storefront coverage register](wip/shop-accessibility/COVERAGE.md) documents the two remaining key-cutting signs and one laundry sign. No universe-wide storefront denominator or 100% coverage established. #312 adds actual owned residence directory and prevents current-home self-travel; #310 gives Concord delivery rounds review/continue/cancel without unearned rewards.
- **Art and reuse:** #295 and #303/#305/#306/#307 integrate material-isolated native regional acquisition; 76 regional definitions after sibling integration. The coordinator's inventory review classified 145 exported procedural candidates, not 145 standalone models or live placements. #318/#321/#323 add authored native quality geometry at four Elyndra field shelters, Chandra Ceramic Exchange and Ashwater windpump respectively; #325 reuses an existing garden arcade for actual Aureate public seating/supply shade. Existing geometry, collision and budgets are preserved where specified. Actual visual and hardware comparisons for the new slices remain open; see [asset utilization](docs/ASSET_UTILIZATION.md).
- **Reliability and progress:** #311 repairs Habes overlap; #315 allows an incomplete Watershed reflection circuit to be set aside/restarted; #316 repairs the deterministic audio fixture without changing runtime; #317 recovers independent mini-golf activation after an interrupted pointer hold; #322 fixes Corrowmere discovery checkpoint order and stranded legacy rewards; #326 unlocks the five earned Elyndra field observations in persistent Codex and safely restores legacy missing entries. #309 saves 30,610,656 B of native immutable backing in a bounded catalogue stress comparison, not browser heap/GPU residency or proof of the 200 MB goal. Four native Zenith lifecycle cycles returned all 80/80 leases; 751,896 B static backing, no actionable measured native leak above 5 MB. Unforced browser/physical memory remains unverified.
- **Expansion:** #296/#300/#304/#314 provide dormant independent release gates, leases, scoped Format-2 pack records and mandatory region dependency validation; no new worlds, missions or production imports activated. The 76 candidate pack/273 literary plan entries are proposals, not playable content. [Expansion specification](docs/GALACTIC_EXPANSIONS.md) remains authoritative.
- **Next handoff:** No other open candidate at the release coordinator's latest check; Skyroot worker owns its separate active scope after #326. Refresh exact remote state before action. Continue repository-defined roadmap in order, remaining specialty storefront scope only with genuine services, and independent physical-device/ordinary-play acceptance. Preserve prior baseline failures and performance ceilings; do not claim overall milestone completion. No new roadmap or worker assignment is introduced by this documentation checkpoint.

The dated checkpoints below remain historical source/evidence; their then-open PR and deployment statements are not current status. Refresh actual main and PRs before modifying any shared files.

**23:22 CST release reconciliation:** #288 was merged externally; its released tree is byte-identical to the previously included #288 source. The apparent squash-history conflicts in docs/test registries are resolved by the previously demonstrated exact semantic union of both original sources; no runtime content is discarded. Direct #274 candidate retains Footings post-encounter pedestrian route correction and all prior source. Public release stamp for #288 verified; hosted #288 Acceptance had one showroom timeout and other selected browser cases passed. #274 still requires independent actual evidence.

**23:08 CST direct integration:** #274 owns the consolidated candidate; root personally continues. Folded contextual tips, showroom resource close and native-evidenced ordinary Canopy route into the existing candidate, also refined exact selected-resident test navigation. Prior hosted 150/155 case result leaves Footings, Meridian pre-dock and other exact acceptance blockers; see QA. #288 is separate independently testable graphics/city release slice. No unverified merge or deployment.

**22:07 current-main consolidation:** exact existing #274 source plus final fixture repairs and independently reconciled #288 geometry/city slice combine with externally merged #285 at current main. Preserve all original checks, exact source, new packed native attribution and all remaining blockers. No release until final integrated acceptance.

# Current handoff — 2026-12-28 (unified roadmap checkpoint)

**19:44 corrected integration:** current main includes the separately accepted #283 stories; original #274 failed exact broad browser acceptance, not merged. This new candidate reconciles its independently preserved runtime repairs (Writ completion/parley/native rig shadow, displayed-crowd choice, exact immutable figure backing pool), test-only economy canonical chapter and verified native physical route fixes, with the Codex #281 moving cinematics/audio and coordinator pause adapter. Related original acceptance assertions, strict limits and prior evidence remain. Source-level verification only for the new exact candidate until its required gates pass. Further Resolute, avatar and additional authored fidelity scopes remain preserved in the follow-up rehearsal, not silently discarded.

**19:41 release:** #283 independently merged as ed09c952 after exact Acceptance 69/69 (52425160816); source #268/#272 runtime and test parity confirmed and superseded source PRs closed. Vercel exact production alias and release stamp confirmed, homepage HTTP 200. ChatGPT Site v52 fallback update failed official source preparation; private dynamic status cannot be independently confirmed. Preserve audience and retry only authorized source access after restoration.

**Main:** the tip of `main` on GitHub is the current state; `git log origin/main -1` shows it. This file does not record a SHA, because a commit cannot name its own hash and any SHA written here would be behind the moment it merged. Later merges: #275 Chandra reflection circuit (`a9cc2948`), #263 documentation rule (773e3ec), #265 Chandra surface handle cleanup (659d60e), #264 Habes orbital palette (bb78a30), #266 Convergence acceptance record (ec8b4a0), #267 authored dialogue (23ffc9a). Earlier merges, in order: #256 Planets tab map browsing (`f59c17f`), #258 verification rules (`9caee91`), #260 quest dialogue (`4fbb6c8`), #261 documentation consolidation and synchronization rule (`f8f8c32`). Before those: #259 (`5339152`), #257 (`92d63b7`), #254 The Convergence (`5943ffb`), #252 (`bf82afb`).

**Production:** Vercel READY and production alias/public release stamp confirmed on #275 merge `a9cc2948410c0676de4ab3aaedf1c958b429e2da`, public homepage HTTP 200. Private ChatGPT development Site v52 republished with exact verified fallback (four proxy tests and build pass; private live status inaccessible to unauthenticated request). This establishes deployed revision, not gameplay acceptance. Latest push workflow [52394883984](https://github.com/zwend94/veyra-burning/actions/runs/52394883984): integration validation passed, Acceptance failed; Convergence desktop flaky (first attempt Kharuun objective did not complete within test time; retry pass), Iron Meridian docking desktop timeout, other selected onboarding/prologue and Convergence phone checks passed. No assertion or limit changed. Local browser executable is unavailable; supported Playwright download was blocked. Hosted CI is the verification route.

**Unified program:** isolated coordinator branch `feature/unified-roadmap-integration-20261228`; Systems A owns RPG/economy, territory recovery and scoped saves; Graphics B owns real asset-tier variants and visual streaming; World C owns Elyndra's local follow-up story. Lead owns integration, QA and regression evidence. Roadmap remains in original order; its table is the sole milestone matrix. No new deployment or integration claim until the applicable checks pass. Full remote inventory: 334 branches at kickoff. Reviewed 17 recently changed branch tips since the previous forensic audit; later dialogue/Convergence/selector differences are newer main work, not permission for wholesale old-branch merges. Territory (`dfad1f0`) still a stub despite #252's title, and Muster/Writ (`aad368b`) is absent; recover narrowly using the forensic ledger. Never merge `feature/perf-187-memory-reconcile` (placeholder capital source).

**Combined recovery checkpoint (17:10 CST):** `feature/unified-roadmap-candidate-20261228` preserves coordinator #274 plus exact #269 `99f14296` (quest false-positive assertion), #268 `6f02015e` (Second Tally), #272 `8309cff5` (First Petition), #270 `fbc69352` (contested districts), #271 `1cc87535` (three actual native quality families). Integration tree `0a5f8030327ca9eb4731089601248e903c269a72` passed 15/15 selected deterministic tests, CI planner and 24 doc references. This branch is a recovery/integration rehearsal, **not release-ready and not a PR**; preserve individual PRs and their hosted evidence. Reconcile later worker updates before final integration. #269 exact ordinary-input proof passed (52404470687): earned recap remains visible, initial offer absent, correct after-dialogue and unchanged state. #271 rendered native quality tiers showed real geometry changes; initial desktop heap ceiling failed on both baseline and candidate, and dockhand is largely occluded in comparison; keep graphics in draft pending isolated measurements/clear view. Phone candidate passed original ceilings. See QA. At the initial checkpoint no worker source had been merged or deployed; #275 has since been released, see next checkpoint. Follow-on #275 `ca6a7522` adds a playable Watershed Reflection Circuit at the actual Chandra stones (same nine draws, +104 triangles); merged into the recovery candidate locally and checked with native movement, save and asset-lifecycle tests; ordinary hosted tests pending. #270 exact targeted hosted four-case audit passed, including desktop and portrait phone, lifecycle and existing liberation/saves. Standard Acceptance remains pending. Latest 17:20 CST rehearsal also incorporates #276 `61ac6752` and #277 `da7d9fb5` with both optional Format-2 tables (turf and capitalLockers), native separate corvette storage and actual compact-city nearest bay/canopy routing corrections. Combined locker, territory, save, CI plan, and 26 link checks passed. #276 and #277 ordinary hosted acceptance pending; act on actual gate, not prior advisory wording. No main merge. Economy baseline: legacy fixture attempted prohibited commodity buy at -100; strengthened candidate verifies legal -49 round-trip loss and full-hostility refusal with unchanged state (node pass, hosted pending). Shop/Cassius authored route is physically traversable in 33.4 simulated seconds; ordinary browser fixture now follows that graph, with actual touch controls and route diagnostics; hosted pending. No runtime geometry change.

**17:34 recovery update:** #271 amended fixture `9322c298` retains all original asset limits and exact runtime/GLB hashes; matched review-only run 52406308418 passed both desktop and phone after using one fresh browser per actual native scene and corrected character viewpoint. #278 exact `9f378f53` recovered the original authored Writ/Muster branch, preserves Warden anchor, native mount lifecycle/return, optional Format-2 and single-payment guard; combined source tree `48deb511357c159611dff2e65bd6093389b0a0fa` includes #271 amendment and #278 with semantic union of convergence/territory/road resume guards, capitalLockers/turf/road save tables and all test registrations. Original/native Muster, open-road, capital locker, territory, campaign persistence and CI planner passed. #276 actual desktop and portrait phone both passed 52406820508; overall Acceptance still outstanding. All are source evidence only; no release.

**18:24 separate follow-up rehearsal:** this branch is based on immutable #274 `f99daca8cf8aeb344d27f536422983558b7b2475`. It preserves the current exact release queue while staging independent #281 cinematic source and adapter `825980f4` plus Cinder selector correction `23423e0d`. Shared test selectors resolved semantically, retaining Elyndra/Habes, lockers, Muster, territory, native Cinder and new presentation coverage. Actual deterministic audio, immersion, cinematic, mission-cue/director, native prologue, canonical Cinder, CI planner, and documentation links pass. Source author's actual 69-frame opening and workshop desktop/phone evidence remains source-only; new pause/resume browser fixture not executed in this tree. No PR, no merge/deployment, no claim of current production; future exact release gates apply.

**18:06 scoped visual integration:** worker B isolated exact proven core `b83a6e643806c3a5afe665bc423c7cfd6018579b` from #271: four actual tier GLBs for Kharuun dwelling and dockhand plus shared resolver, both matched native desktop/mobile visual cases passed in 52406308418. Hold the corrected freighter variants on #271 `6972cd31`: #282 native phone passed, both actors and strict local totals passed on both profiles, but desktop raw heap 256.5MB at every tier including unchanged Low exceeds 245MB. Exact precise used/backing storage did not establish new retained allocation; do not waive or repeat to obtain a pass. Restore original Cinder canonical geometry and registered legacy ordinary desktop/phone tests; native actual three-model 7,126 tris/13 draws/212,608 bytes and both speeches pass at all settings. New variant-specific tests remain on the held feature branch; unchanged budgets and four focused asset suites pass with the proven subset. #279 nave actual baseline 230 draws; candidate Medium/High 246–248 exceeds unchanged 210/225 ceilings. Gate/Crown visible scoped cases passed; preserve full #279 and extract only independently verified source; never merge #280/#282 audit branches.

**17:59 release checkpoint:** #275 exact source `ca6a75223f83c19016563178138e6a381244fccb`, selected run 52406175608: Integration and all four browser shards plus Acceptance pass, including native Chandra travel desktop 36.9s and touch 36.4s. Merged as `a9cc2948410c0676de4ab3aaedf1c958b429e2da`; exact patch/tree equals verified source. Vercel alias READY/release stamp and public index verified; private Site v52 re-published with unchanged custom audience and verified seed, direct authenticated status unverified. Current combined candidate already contains #275 source as ancestor; reconciliation changes docs only, keeps remaining gameplay source and test registrations. #272 exact First Petition ordinary desktop 48.3s and phone 23.1s PASS with prior wider baseline failures noted. #281 external Codex active cinematic/audio no direct file overlap with previous #274. No other source merged.

**17:46 graphics checkpoint:** #271 corrected head `6972cd31` replaces the previous freighter variants, preserves canonical Low and both native cast assets, and now enforces the existing simultaneous Cinder local budgets across Low/Medium/High: 7,126 / 7,286 / 7,432 triangles, 212,608 / 216,128 / 219,728 bytes, 13 draws. Combined `cinder-crew`, `asset-library`, `asset-places`, and `asset-index` pass; actual corrected native browser proof in review-only #282 and overall integrated Acceptance remain pending. No release or budget waiver.

**Surface acceptance correction:** root reproduced exact historical Collegium–Anchorage stuck pose with the old keyboard fixture on mounted collision; original route is physically valid. New shared fixture uses legal feathered keyboard/proportional touch from real inputs, same points and 24000-step limits; 16/16 deterministic route/controller cases pass and browser test still required. This is a test-driver correction, not a change to handling or a claim of deployed improvement.

**Sentry:** authorized read of Veyra's production project, last 24h: three historical unresolved issue groups, latest 06:35 UTC. Uncaught readability trace is from the older #185 build; no current reproduction. Do not treat historical telemetry as current failure or resolve without evidence.


**Planet expansion:** Chandra's Sevenbridge (#289), Habes' Corrowmere (#287, draft) and the plans for Kharuun and Elyndra are in the [planet expansion handoff](docs/handoffs/PLANET_EXPANSION_HANDOFF.md).

**Latest session handoff:** [docs/CODEX_HANDOFF_2026-12-29.md](docs/CODEX_HANDOFF_2026-12-29.md).

## Pull request dispositions

| PR | Disposition |
|---|---|
| 2026-12-29 stabilization | **Merged:** #366 (`c3c6f8e`, matched `budget.cjs phone`: Glass 258→210 passes, Pier 226→215 still over the unchanged 210 ceiling, remainder is 149 colour + 26 shadow draws from unowned city meshes, not keepers; software-rendered counts, no hardware evidence). **Habes E:** net #362 delta applied to main in the reconciliation PR (#362 itself carries pre-squash #360 history and conflicts in four files; close it as superseded after that PR merges). **#375 Stillblade:** other worker, untouched. **Branch audit:** [docs/BRANCH_AUDIT_2026-12-29.md](docs/BRANCH_AUDIT_2026-12-29.md). **Still open for hardware/owner:** physical-device frame rate and heap, Pier draw ceiling, combined-graphics tier/transition/touch browser runs. |
| 2026-12-29 integration sprint (final) | **Merged:** #369 (`633c870`), #372 (`b3247da`), #360 Habes D (`8b3da78`), #373 (`e3a3e6a`, merge commit combining #361 streaming/terrain reuse/four tiers with #370 render profile, shadow anchor, composer targets, accounting; `main.js` conflict resolved semantically; #370's `wip/graphics-p0-evidence` scratch logs omitted because they fail `git diff --check`, still on #370 head `928693a`). Exact-head Integration, Acceptance and Plan green on #373; Vercel status success on `e3a3e6a`; production serves `render-profile.js`, `graphics-quality.js`, `habes-fleet.js`. **Closed as superseded (ancestors of main):** #361, #370. **Blocked, open:** #366 (own text: no merge before real Glass/Pier render measurements; baseline still fails 258>210/226>210 on phone), #362 Habes E (stacked on merged #360; owner lists natural Court input, touch route, heap in progress; no CI). Not done: hardware frame/heap, touch and browser tiers for the combined graphics work. Start new work from main at the merge commit of the last PR in this row. Branches under `audit/*` and `codex/*` were not triaged; many are ahead by commit count only because history was squashed. |
| #256 Planets tab, cross-planet map browsing | **Merged** by the owner as `f59c17f`. Its browser shards (head `ee38769`) were still running when it merged; final shard results were not reviewed in this pass. Local `map-planets.cjs desktop` passed with no page errors. |
| #259 documentation consolidation | **Merged** as `5339152`. Link checker: 14 documents, 24 references, none missing. |
| #258 verification and integration rules | **Merged** by the owner as `9caee91`, with its Plan check still queued. Conflict with #259 resolved (both sections kept); the autonomous-merge rule reworded to require explicit user approval unless an assignment authorizes named, verified changes. |
| #260 quest dialogue extraction (`js/quests.js` → `js/quest-lines.js`) | **Merged** by the owner as `4fbb6c8`, with its browser shards still running. Pure move of `NPC`, `AFTER`, `OFFER`, `RIVAL`. `tests/quests.cjs` has one failure, "the giver does not offer it again", which reproduces identically on `origin/main` at `92d63b7` (baseline, not introduced). Codex review failed to run (not a findings report). |
| #253 Convergence integration checkpoint | **Closed, superseded by #254.** Its base predates #254 and it would revert main's `first`, `lead`, `setAside` and `cleanConvergence` changes. Its checkpoint doc was not recovered; its open audit items are below. |

## Open verification gaps

- **Convergence (#254):** software-rendered whole-campaign pass only. Physical phone, human pacing and difficulty are unverified.
- **Convergence audit items from #253: closed.** A finished chapter in a save is neither replayed nor paid again, Kharuun's own campaign stays open to a new player, and an older save keeps its campaign: `convergence-recover.cjs`, passed in the hosted `5943ffb` run. No local controller gates on the Convergence.
- **Hosted browser run for `5943ffb`:** 117 of 130 jobs passed, including all five Convergence jobs. Nine failed, and all nine also failed on `bf82afb` before it: `economy`, `chandra-touch`, `chandra-travel`, `shop`, `shop-touch`, `metro`, `connected-worlds-desktop`, `surface-collegium-anchorage`, `urban-walk`. Four were flaky, each only on the heap ceiling; the campaign adds 0.1 to 0.2 MB of heap after collection.
- **Known baseline failures:** `tests/quests.cjs` "giver does not offer it again" (reproduced on main); `tests/deeps.cjs` one preexisting failure, "nothing to use inside but the stair…" (recorded at #252, not re-run on `f59c17f`); `tests/encounters.cjs` flaky on main (recorded at #252). A temporary DIAG line recorded in `tests/halden-sanctuary.cjs` at #252 was not found on main; re-verify before closing that item.
- **Zenith:** each gameplay PR must still assess coverage against the [hub](docs/ZENITH_EXCHANGE.md).
- **Capital fleet:** The three #156 corvettes are playable; 12 larger designs remain commitments ([Capital ships](docs/CAPITAL_SHIPS.md)).
- **Physical-device acceptance, visual parity and Sentry production receipt** remain open per the [roadmap](ROADMAP.md) milestone 13.

## Next five priorities

1. **Confirm post-merge state:** check CI for `9caee91`, `f59c17f` and `4fbb6c8`, and production READY status and SHA for current main.
2. **Convergence acceptance:** schedule a human playtest and a physical phone run.
3. **Clear known baselines:** fix or formally document `quests.cjs`, `deeps.cjs`, `encounters.cjs`. No weakened assertions and no baseline accepted from failure.
4. **Milestone 11 gameplay integration:** remaining capital fleet designs (12 of 15), each with Zenith coverage and an isolated fixture rather than live saves.
5. **Milestone 13 release readiness:** physical-device performance, required CI check enforcement, and Sentry production receipt, separately from software-rendered evidence.

## Where things are

- Roadmap and milestone status: [ROADMAP.md](ROADMAP.md). Evidence: [QA_REPORT.md](QA_REPORT.md).
- Older handoffs and release history: [archive](docs/archive/). The previous live handoff is [HANDOFF_2026-12-28_pre-integration.md](docs/archive/HANDOFF_2026-12-28_pre-integration.md).

## Glassway Provisions and complete original asset utilization classification

#489 preserves the existing functional Glassway Provisions counter and original Low skin. Three authored #420 provisions source IDs are mapped: base at distance, Medium/High near. Source `98bbde77`; ordinary software review [52673046503](https://github.com/zwend94/veyra-burning/actions/runs/52673046503) passed repeated quality switching 0→1→0→1→2, single facade, actual merchant/exit and cleanup; previous stress-only Medium base fallback remains unresolved, not claimed fixed. No additional shop or property mechanics. The [QA evidence](QA_REPORT.md#glassway-provisions--bounded-facade-placement-and-420-ledger-closure) retains earlier misses. All 60 #420 IDs classified in [utilization](docs/ASSET_UTILIZATION.md): 44 mapped, 16 explicit Exceptions (7 unselected metro High, 9 unplaced residence/dwelling/spice). This is source mapping, not every model rendered in ordinary gameplay; physical-device acceptance remains open.

## Cinder Bearing Held — recovered optional NPC depth

#494 restores the original unmerged 8fb71354 local consent follow-up in existing Cinder Dock. Both voluntary departure terms use existing persistent relationships and one Codex/note, with no credit, campaign, faction, vehicle or asset changes. Current native/ordinary desktop+phone source4a8bda97 has exact required 5/5 and actual software browser2/2 PASS, including real Continue/revisit and zero duplicate outcome, unchanged strict resource ceilings, prior #415 read-only passenger context, and native stale same-location save callbacks. See [exact QA](QA_REPORT.md#cinder-dock--a-bearing-held-voluntary-crew-story) and [Cinder scope](docs/CINDER_CREW.md#a-bearing-held--restored-local-optional-story). Physical-device/production acceptance separate.
