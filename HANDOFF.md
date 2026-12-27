# Veyra release and development handoff

## Owner-directed handoff freeze — #114 (2026-12-27, 13:13 CST)

Feature expansion stopped on owner instruction. Root is sole integration/release coordinator. Latest main independently refreshed: `586a4cfa3680c26de3afdaebe13371c846f849da`, compare to draft #114 source checkpoint `248bcdc9c8c2100e1b75ceb5ed4eb2b2b70ad9e5` tree `f9d7f2ea07d410b120cb6cc7c7862f7f69365e79`: 0 behind, 78 ahead, main is merge-base, no new conflicts to reconcile. Local syntax check of main and branch diff-check passed after exact hosted diagnosis. Source runtime plus test checkpoint is `3ab57576e1f87483d2136b22e67667e165212f20` tree `ee845b7448064c6088746743905473eb8b3fe831` (subsequent content is evidence/handoff only); test evidence explicitly references exact SHAs recorded in QA. No new systems, merge or deployment.

- Verified: exact two previous 59/59 deterministic checkpoints, focused actual native GLB lifecycle, traditional local campaign/save/market tests, actual shared Habes runabout both new roads, #119 software-browser 8/8, #120 stable render diagnosis both variants with corrected local opening timers and revised Elyndra/Habes 4/4. Audit PRs #119 and #120 are review only, preserve artifact links and never merge.
- True remaining work: #114 is **not** Veyra-equivalent depth. Independent screenshot review rejected visually sparse regional arrival/surface density and atmosphere; corrected stable captures need independent quality review. Owner-reported live rendering corruption not fully reproduced. Need native asset integration coordination with unmerged #111, richer physically connected urban/regional neighborhoods, interiors, noticeable civilian life and meaningful optional/local gameplay, distinctive orbital locations and natural flight/landing across worlds. Retain existing save format, lore, Hush boundaries and architecture. Hardware-backed mobile/desktop resource ceilings, repeated real transitions and long-session graphics lifecycle, natural gameplay and comparative screenshots remain exact release/visual acceptance requirements. Root owns continued scope and integration; no broad new engine or speculative asset/feature generation.
- On future authorized integration, refresh main again and semantically reconcile competing shared files/QA (including #115 memory, #111 asset registry, #108 CI); run one deterministic consolidated exact final tree, targeted browser regression for relevant updated source, inspect actual screenshot artifacts and preserve available lifecycle/performance ceilings. Existing exact reports are historical scoped evidence and not proof of a subsequently modified integration tree. Keep #114 draft until whole accepted checkpoint or root explicitly chooses an independently releasable subset.

## Visual timing diagnosis and localized opening notices — #114 draft (2026-12-27 19:10 UTC)

Independent visual review of #119 rejected the initial black/nebula views and highlighted sparse environments. Review-only #120 [run 52157218549](https://github.com/zwend94/veyra-burning/actions/runs/52157218549) compared the same diagnostic on exact baseline `68a2a3ffc5b656aaab8efb8567a5383cb388979a` tree `9c5d8cb196e6de5e3ec078412b3a4c6fcaea91ff` vs exact fixed runtime `3ab57576e1f87483d2136b22e67667e165212f20` tree `ee845b7448064c6088746743905473eb8b3fe831`. Both software Chromium diagnostic jobs succeeded with no uncaught page errors. This proves the stale-frame cause for the cited test screenshots, not a universal explanation for reported real-player corruption.

- Baseline Crownwater raw camera distance 5,497.9 m due paused RAF and draw without step, central screenshot dark fraction 74.18%, 542 triangles. Actual transparent fade and stepped scene: 3.59 m, 1.28% dark, 128,856 triangles. Fixed stable 3.59 m, 1.33% dark, same triangles.
- Baseline Elyndra orbital raw camera 50,760.3 m away from the foot actor (previous surface camera); stable camera 3.81 m, physical floor/body both -3249, 103,110 tris, 3.76% dark. Fixed stable same camera/floor/triangles, 3.75% dark.
- Baseline Habes raw landing camera 882.1 m from the foot actor; stable 3.81 m, floor/body both 0, 125,014 triangles and 1.36% dark. Fixed stable same distances/floor/triangles, 1.38% dark. Actual controlled Elyndra ascent, Habes chart skip and boundary descent settled and rendered in both variants. Controlled fixture positioning remains explicit.
- Genuine runtime defect independently reproduced: two old delayed Halden opening title/Court address calls fired on Crownwater. Fix scopes timers to same campaign, active actual Halden foot location and existing opening context. Fixed observed **zero** offworld startup calls; both old and fixed preserve two correct on-Halden calls. No new narrative, save changes or production camera/render behavior; screenshot settle helper only in browser tests.
- Exact fixed revised existing tier-2 fixture commands `VB_JOBS=1 node tests/suite.cjs --tier=2 elyndra-desktop elyndra-phone habes-browser --json` **4/4 pass**, exit0, 89607ms, zero failed/uncompleted/timeouts/unavailable, unchanged baseline. Earlier #119 8/8 exact result still recorded separately, but its initial black/nebula images are invalid evidence of stable gameplay. Exact #120 artifacts [baseline](https://github.com/zwend94/veyra-burning/actions/runs/52157218549/artifacts/17995092803) and [corrected](https://github.com/zwend94/veyra-burning/actions/runs/52157218549/artifacts/17995051544). Both audit PRs must never merge; no preview/deployment.

[Remaining] Independently inspect corrected images, actual real-device performance and natural flight/landing, diagnose any actual player-observed corruption not reproduced by the settled fixture, dramatically improve environmental and civilization breadth of sparse worlds. The camera/notice diagnosis and better test timing do not imply acceptable visual quality or complete planetary parity. #114 remains draft.

## Exact software-rendered four-world browser checkpoint — draft #114 (2026-12-27 18:39 UTC)

Review-only #119, hosted [run 52153177779](https://github.com/zwend94/veyra-burning/actions/runs/52153177779), explicitly checked out **`68a2a3ffc5b656aaab8efb8567a5383cb388979a` tree `9c5d8cb196e6de5e3ec078412b3a4c6fcaea91ff`** in every job. Renderer ANGLE/Vulkan SwiftShader, not a physical GPU. All matrix jobs succeeded, `VB_JOBS=1 node tests/suite.cjs --tier=2 <prefixes> --json` **8/8**, no failed/uncompleted/timed-out/unavailable jobs, exit 0 and unchanged baseline in each. Source stamp and real screenshot/log artifacts retained by GitHub (7 days).

| World | Exact software fixture verdict | Supplemental rendered capture contexts | Artifact |
| --- | --- | --- | --- |
| Kharuun | `kharuun`, `kharuun2` 2/2, 269027ms; actual input flight/arrival and Acts I–II | Glass Expanse, Redscar, Irongrave; 146–155 draw calls, 411213–425816 triangles | [17993102884](https://github.com/zwend94/veyra-burning/actions/runs/52153177779/artifacts/17993102884) |
| Elyndra | `elyndra-desktop`, `elyndra-phone` 2/2, 55696ms; charter callback progression and ferry UI, recovery/orbit | all six region recovery spawns; 75–87 calls, 117928–128856 triangles | [17993665682](https://github.com/zwend94/veyra-burning/actions/runs/52153177779/artifacts/17993665682) |
| Chandra | `chandra-travel`, `chandra-touch` 2/2, 25899ms; chart skip, boundary descent and recovery docking, touch-emulated layout | Lakecrest and Orchard; 71–104 calls, 88593–93279 triangles | [17993646233](https://github.com/zwend94/veyra-burning/actions/runs/52153177779/artifacts/17993646233) |
| Habes | `habes-browser`, `habes-browser-touch` 2/2, 57215ms; chart skip, boundary descent, input walking and audience dialogue including real touch event fixture | Aulren, Tessivar, Silverfall, Quiet Isle; 63–87 calls, 100696–103822 triangles | [17993662017](https://github.com/zwend94/veyra-burning/actions/runs/52153177779/artifacts/17993662017) |

All supplemental captures verified actual expected surface zone/recovery place/foot mode with no uncaught page errors. Quality0 frame snapshots are **not** whole-game budget or physical-device data. Existing fixtures explicitly use position/recovery shortcuts for some transitions and interactions; Kharuun fixture acts I–II not proof of newly added frontier Acts IV–V ordinary play. The added Habes road routes have prior deterministic actual drive evidence, not hosted manual driving. Artifact files were produced and uploaded; this worker could not open their pixels because attachment download failed with read-only filesystem even after one environment reattach. Independent screenshot inspection, comparative actual visual parity, real-device performance, longer ordinary planetary routes, pressure-gallery flight/descent and remaining full civilization-depth work are still outstanding. Do not merge #119 (verification-only, preview suppressed); #114 stays draft, no deployment/merge. Existing earlier exact 59/59 Tier1 and subsequent focused road tests remain separate evidence.

## Four-world parity final bounded route checkpoint — draft #114 (2026-12-27 18:34 UTC)

- Exact runtime `c090731006a9aa1c5b9c9f840ffa95f47b849f7e`, tree `f13ecabfa7c2be27f4249c44f8301debd40752f9`: Southern Public Promenade Tessivar–Quiet Isle is 634 m vs 799 m via Glassmere (21% shorter). North Aulren–Silverfall remains 740 m, 38% shorter. Both are continuous mitered paved links on the shared terrain, named map waypoints (no taxi), same road draw group. Actual shared runabout drive in **both directions on both paths**, specific route deviation <6.5m, sampled paved walking lanes, all prior road/pad/mission/commerce/save/asset/orbital checks: `node tests/habes.mjs` pass, 25 shell draws/68,248 triangles/450 colliders under unchanged budget. `node tests/asset-places.mjs` passed existing registered model placements, collision, lazy mount/release/refusal and orbit scenery.
- Reconcile now-current main `586a4cfa3680c26de3afdaebe13371c846f849da` (#113 canonical Marsh name/test; root's exact hosted opening 4/4, distinct scope), only js/main.js and tests/opening-choice.cjs changed upstream; no overlap with parity source. Preserve both prior exact 59/59 deterministic results, latest at fc802c2, and latest focused road tests; no third full suite. Reconciled checkpoint `c05416446bad4af69d1c49508a7b956cb78c0689`, tree `1ef7f90b68c7a102dea6dc64637147d8055f807b`: verified latest-main ancestry (0 behind), exact unchanged upstream main.js/opening-choice.cjs, syntax of main and Habes runtime/test, whitespace-clean branch diff and clean local tree; no redundant full suite. #114 stays draft; not a claim of release readiness, complete planetary parity, actual visuals or hardware acceptance.

## Four-world parity route checkpoint — draft #114 (2026-12-27 18:29 UTC)

- Exact all-suite checkpoint `fc802c2f071e878c40347d1bbfbe3a58533850e4`, tree `94712d28f1e85333179a554a667f68188ea56626`: `VB_JOBS=1 node tests/suite.cjs --tier=1 node- --json` **59/59 pass**, exit 0, 390955 ms, zero failed, uncompleted, timed-out or unavailable jobs, no baseline changes. Standalone `node tests/sentry-config.cjs` passed. Supersedes previous all-suite in tested scope; includes all four local civilian profiles and six Elyndra region populations.
- Independently focused-tested new runtime `19f7bfd7b0b5d75bfa65df8e7a59b0b584790bf9`, tree `ed98f5f26867b4af1e6236f4ed10cd6b8703670d`: Habes northern public through-road connects existing Aulren and Silverfall junctions, 740 m against 1194 m through Glassmere (38% shorter), continuous mitered shared road ribbon merged into current draw group, duplicate legacy segments eliminated, map route and named waypoint, no new fast travel/save keys. `node tests/habes.mjs` passed actual shared runabout throttle/steering both directions, sampled walk/drive clearance and level shared floor, existing pads, missions, local outcomes, save/commerce/orbit assets. 25 shell draws/68,640 triangles/453 colliders, unchanged ceilings. `node tests/asset-places.mjs` passed existing placements, near-only load, geometry envelopes, release and orbital scenery.
- No actual rendered screenshot, browser or hardware acceptance; every remaining world-depth and independent QA gate remains open. Branch stays draft, root owns integration; next executable work is a geographically measured inter-district road link on Habes or native regional transportation/density, coord. pending #111 and refresh main. Full suite applies to the exact older tree, not post-road runtime. See [planetary parity ledger](docs/PLANETARY_PARITY.md).

## Four-world planetary parity checkpoint — draft #114 (2026-12-27 18:15 UTC)

- Exact consolidated checkpoint `722b2a608efaf09b342cdf2743db79cdcfc14019`, tree `d0e1b86d8bef7c57c4d6c01f085d045511c2ab2d`, on main `742894818f87bdb4978cd5361f2d61f67038a15d`: `VB_JOBS=1 node tests/suite.cjs --tier=1 node- --json` **59/59 passed**, exit 0, 448085 ms, zero uncompleted/timed-out/failed jobs and no baseline update. Standalone `node tests/sentry-config.cjs` passed. Earlier failed crate overlap repaired and now full suite passed. This evidence is not the same as the later tested runtime tree.
- Cultural identity correction `fdaf30cf848cd44562ea7ca05a1da5c1722e154f`, tree `5b1a6878321f64bbbe6ecb2ad8cd40787cc1be92`: local jobs and ambient talk/rumour/work UI for all four offworld surface civilizations, local completed political choices surface in ambient conversation; existing Veyra jobs and old identity keys unchanged. `node tests/five-worlds.mjs` passed with actual NPC population, 50 dialogue samples per world under Veyra flags, real callback checks, Format-2 and other legacy coverage.
- Current runtime checkpoint `6d69ddcca0b0dd5536db7cd18ed76e614ea4f62e`, tree `74ab3f3b497bc160ab14d285cb5375276a9df6e7`: `node tests/elyndra.mjs` passed all six civilian graphs, sampled clearance and unload, 12 static minimum draws, 90,580 peak triangles, 416 colliders, plus all prior campaign/market/asset/docking/Format-2 checks. No budget changed.
- [Remaining] Actual four-world Veyra-level breadth, connected transport and neighborhoods/interiors, native asset distribution after #111, varied local activities, browser screenshots/desktop/mobile rendered acceptance and physical-device budgets; no claim of final parity. Keep draft. Root release coordinator owns merge/deploy; refresh latest main before further integration. Detailed source coverage and next tasks: [docs/PLANETARY_PARITY.md](docs/PLANETARY_PARITY.md).

## Four-planet parity immersion (draft #114)

Isolated branch `feature/planetary-parity-immersion` from `c0f8e82`; runtime checkpoint `e83abb6` corrects source-confirmed Elyndra sky/pad and Habes pavement depth defects and supplies a walkable Crownwater academy reading hall, gardens and shared crowd circulation, plus Shattered Coast sorting hall, civilian circulation, salvage stock and six island flight LOD silhouettes; Habes public court arcades, extended civilian circulation and native coastal day/night sky; Chandra Orchard Field Commons and paved depth offsets; Kharuun Irongrave public hall, frontier silhouettes, and real crowd mount/disposal; Verdant Reach physically accessible conservation blind and existing census lore, Silverfall overlook and Quiet Isle public resort terrace; Lakecrest walkable public market and genuine shared commerce transaction; Glass Expanse reclaimed cargo shelter/register, diverse frontier stock, shared population and five-world deterministic routes; Redscar public shelter/notice/crowd, Skyroot physically open instrument chamber and Silent Basin survey shelter, mathematically stitched Drowned Archive terrain seam and dry public pressure shelter, Aulren greenhouse merchant and Tessivar arrival market; Votive public civic forum with citizen route and persistent political outcome minutes; corrected Irongrave registered asset collision; native shared commodity trade across four worlds and exact cargo/persistence regression; six direct post-economy tests pass. Aulren shares free-play garden board and first-win reward with Quiet Isle; six Elyndra daily field surveys now native contextual decisions with stale/duplicate reward guards; Chandra rotating three civic service record destinations and old-save compatibility, Kharuun three existing political settlement choices now persist modest local market price outcomes; Crownwater existing licensed GLB table-set actually mounted by nearest one-lease local selection with matching collision and fallback/refusal/late release regression. Reconciled #117 latest main; existing Orchard witness-terminal GLB at the actual commons and native Habes reception terrace replaces Tessivar canopy with clear central approach and unchanged draw cap; dedicated Elyndra orbital monitoring skiff scenic leases and rounded Habes coastal shelf, widened Elyndra ocean horizon. No new playable terrain or collision. Habes and Chandra existing political endings also persist modest native market terms. Combined Tier1 prior 58/59, failure corrected and direct tests pass; newer exact full-suite gate outstanding. Focused deterministic checks pass; no rendered/device acceptance. See [comparison, exact SHA evidence, limitations and continuation checklist](docs/PLANETARY_PARITY.md). Keep separate from #111 asset placements, budget and onboarding workers; do not independently merge or deploy.

## Current verified release and remaining gates (2026-12-27)

Latest verified production before this documentation-only PR: main `57ea0f49fce08025960f2270c478bc1410d9b3cf`, Vercel READY `dpl_3JYVGJDGzZtK3k5JrxzbjUvd5HAW`. Owner-authorized source sequence #98 `4a6d5a1`, #99 `5935603`, #100 `453de38`, #101 `5f74ea3`, then #102 `8a2d1ec`, #106 `ba1ca7c`, #105 `4f68383`, #109 `1184c25`, #103 `75972a9`, #104 `57ea0f4`; every fetched staged tree matched. #107 reconciles documentation only, no duplicate #97 merge. Latest combined exact tested tree `91667f55e3546d9491ea47fac5fa2d570d89d344` passed 59/59 deterministic and ten focused checks. Kharuun Acts IV–V and six regions, contextual early-player guidance, five Zenith decks and 18 gallery exhibits now implemented on main. Asset batches A+B add 14 original registered GLBs (107 manifest entries); native fitting of new batch models is still pending, not claimed by gallery mounts. Sentry remains production-disabled. CI #108 separate, hosted browser outcome pending. Owner explicitly deferred unavailable environment-only browser/physical hardware gates; actual rendered verification and unfamiliar-player study remain outstanding, not waived as evidence. Preserve Hush/Convergence restrictions and existing budgets. Earlier sections are historical snapshots, not instructions to restart or claims of current branch status.

## Downstream authorized stabilization (2026-12-27)

Following core `8fb89f6` and Dominion #78 `8529389`, owner authorized the sequential release of Sentry #98, HUD #99, Zenith storefronts #100 and five-world orbital visual #101. #98 squash `4a6d5a11cb171ad683c1d5bb4b1c2136f80115a0`, #99 `59356039597e109ea284e3e9444cf3f95d8c328e`, #100 `453de381d46d7c4f5cc66dd1db33d9b5900a0f93`; each fetched main exactly matched validated staged tree. #101 carries final batch verification and a fixture-only race correction. Exact combined executable tree `225746745fd8281c4c7f4414cfcca83b5980a692` passed 58/58 Tier1 and nine focused jobs plus three direct Chandra runs. Initial 56/58 failed due unchanged economy resource timeout and Chandra's mock-refusal cache race, no retry-as-pass. Production telemetry remains disabled; Sentry development receipt is not production activation. Last production verified READY at #100 `453de38` deployment `dpl_6RmZmWcyauJvsTHbd6KtJiP6eDNA`; subsequent auto release verify separately. No manual deployment, no #97 duplicate merge. Physical hardware / hosted natural gameplay deferred by owner, not passed. New Zenith hub, Kharuun, onboarding, CI and other PRs remain separate.
## Current release and active work (2026-12-27)

At the documentation audit start, main and Vercel production both resolve to `85293893d037008bab2ed2e92a9cf0f1f872c544` (#78), deployment `dpl_G5abYaCBBTfnz8fCfukaCuCgsXym` READY. This confirms the deployed revision, not rendered gameplay. #95 → #96 → #94 → #91 merged sequentially; their runtime matches review-only #97's tested runtime. #78 subsequently added the four-district Dominion Quarter and ground connection to Halden; its corrected combined candidate passed 56/56. [QA_REPORT.md](QA_REPORT.md) records the exact evidence, [CHANGELOG.md](CHANGELOG.md) the actual merges. #97 must never be merged: it duplicates the four core source PRs.

| Workstream | Current scope at audit start |
|---|---|
| #98 Sentry | SDK implemented, development event receipt independently verified; production monitoring disabled until configured. Await sequential release reconciliation. |
| #99 mobile notification priorities | Implemented bounded compact routine feed; viewport fixtures present, rendered acceptance pending. |
| #100 Zenith storefronts | Implemented inward-facing 11 shops and walkable routes from both pads; awaiting release reconciliation. |
| #101 planetary/orbital visuals | Distinct local/distant visual identities and bounded civilian scenery implemented; awaiting sequential integration. |
| Zenith five-level hub | #105 open separate expansion after #100; five districts and reusable mechanic coverage registry, not yet integrated or accepted. |
| Kharuun milestone 8 | #103 open for Acts IV–V and six regional settlements; main currently has Acts I–III. |
| First-time experience milestone 9 | #104 open for independent first-hour onboarding; Kharuun-dependent acceptance follows milestone 8. |
| Asset pipeline | #102 open for batch A surveyed Dominion portals and Zenith fittings; subsequent civilization, Kharuun, character and vehicle batches assigned. No new main asset count or acceptance claimed. |

Owner's 09:45 CST release directive allows otherwise verified releases when browser infrastructure is unavailable after one recovery attempt. Critical or high-severity defects, failed mandatory automated tests, save corruption and security defects remain blockers. Record browser/device evidence as outstanding, not passed. All entries below are historical checkpoints unless explicitly dated later; do not resume obsolete branches, treat older rate-limit notes as current, or construe older no-merge instructions as current release authorization.


## Owner-approved core release sequence (2026-12-27, 09:45 CST)

Owner explicitly approved #95 → #96 → #94 → #91 with browser and hardware gates deferred (not passed). #95 squash `c55c71d8d6db32246543a47709d24f7653e5ef71`, verified exact source; #96 incremental documentation-only squash `97d6d060fdfcacf9e1ea7a9c037368732065fd9b`; #94 Chandra squash `947326d7d978a543c1c1a886cacfc7fd191ac0df`, verified exact rehearsed tree. #91 is the final sequential release PR carrying this record. Review-only #97 `9f447c5ab6e449462461867fa3eb63e1db2762e1` tree `59b0589609ceb41ab065f9976fc66040e8024dbc` passed 55/55 deterministic jobs, ten targeted checks; final release runtime, tests, CSS, index and assets compared byte-identical to that accepted candidate. Only documentation and review-branch Vercel configuration differ. Earlier draft-only / no release authorization notes below are historical and superseded only for this four-PR release. Never merge #97 as duplicate. #78, Sentry #98, HUD #99 and other independent work remain excluded pending separate review/authorization. Hosted sign-in handoff was followed by two browser runtime resets; no served commit, WebGL, natural gameplay, physical device or GPU/heap acceptance claimed. Production last verified READY `939ac7d48ddb0b27a71af0090379130b437684a1`; rollout and quota-safe retry owned by release coordinator, no manual deployments from this branch.

## Chandra Republican Civilization, Visual Reconstruction & Orbital Expansion

Owner-directed isolated `feature/chandra-immersion` from main `0d1215b`, reconciled with `488d555` (#93). Surface reconstruction, regional roads, academy/cultural court and bounded district landmark leases; richer political dialogue, two optional quests/ten outcome cues and expanded Parallax + Commonwater Observatory orbit. See [Chandra immersion](docs/CHANDRA.md#republican-immersion-reconstruction-featurechandra-immersion) for actual features, authored asset counts, independent critic findings and pending browser/hardware acceptance. Preserve original IP, Hush boundaries, and separate overnight #91. No merge/deploy authorization.
## Overnight immersion Hour 12 — final checkpoint (draft #91)

Program finished. Combined temporary #91/#95/#96/#94 candidate 943e34a passed 55/55 deterministic checks; five #91-specific tests also passed. No runtime changes in Hour 12. #78 still owns Dominion Quarter and its unresolved combined conflicts/landmark/canon acceptance. Recommend owner-approved #95 first, reconcile stacked #96, then #94 and #91, #78 last. Hosted GPT site authentication required; exact SHA, WebGL, real gameplay/physical acceptance outstanding; no false visual pass. No merged/deployed changes. See [ledger](docs/OVERNIGHT_IMMERSION_LEDGER.md) and [QA](QA_REPORT.md#overnight-hour-12--combined-stabilization-2026-12-27). Do not start further scheduled expansions without new direction.

## Overnight immersion Hour 11 (draft #91)

Shared shop Max now respects actual stock, carrying room, funds, local merchant purse and rising commodity prices. Five targeted Node jobs passed. Browser/device checks outstanding. Next Hour 12 final regression and consolidated report; no merge/deploy. See [overnight ledger](docs/OVERNIGHT_IMMERSION_LEDGER.md).


## Overnight immersion Hour 10 (draft #91)

Two optional Habes Quiet Isle scenes add Dara's personal reflection on the completed Open Invitation decision. Five focused Node jobs passed; rendered and physical verification pending. Next Hour 11 living-world activities, commerce, transport and exploration. See [overnight ledger](docs/OVERNIGHT_IMMERSION_LEDGER.md). No merge/deploy.

## Overnight immersion Hour 9 (draft #91)

Sere now offers an optional comparison with the player’s completed Forgotten Reach hearing at the existing charter decision and after completion. Three custody-specific responses, no imported jurisdiction or new reward. Four focused Node jobs passed; browser/device outstanding. Next Hour 10 cinematic/dialogue refinement; see [overnight ledger](docs/OVERNIGHT_IMMERSION_LEDGER.md). No merge/deploy.

## Overnight immersion Hour 8 (draft #91)

The existing Character > Factions people panel now displays earned relationships from Veyra and Habes together, including repaired neutral contacts. Four focused Node jobs passed; rendered/mobile checks pending. Next Hour 9 mission quality and interconnected narrative. See [overnight ledger](docs/OVERNIGHT_IMMERSION_LEDGER.md). No merge/deploy.

## Overnight immersion Hour 7 (draft #91)

Atmospheric sightseeing gains two bounded public destination labels on four non-Veyra surfaces and datum height on all five. Four focused Node jobs passed; rendered/device checks pending. Next Hour 8 shared RPG/companions/persistence; see [overnight ledger](docs/OVERNIGHT_IMMERSION_LEDGER.md). No merge/deploy.

## Overnight immersion Hour 6 (draft #91)

Habes optional Open Invitation uses existing Dara and house envoys for a persistent cultural decision after mediation and liaison. Four focused Node jobs passed; rendered and device QA outstanding. Next Hour 7 fictional arcade flight; see [overnight ledger](docs/OVERNIGHT_IMMERSION_LEDGER.md). No merge/deploy.

## Overnight immersion Hour 5 (draft #91)

Redirected from Chandra #94's owned campaign/geometry/orbit to public visitor notices and corrected interplanetary chart semantics across five worlds. Four focused tests passed; rendered travel/device QA outstanding. See [overnight ledger](docs/OVERNIGHT_IMMERSION_LEDGER.md). Next Hour 6 Habes relationships. No merge or deploy.


## Overnight immersion Hour 4 (draft #91)

Elyndra's optional post-charter Unpublished Interval links two existing regional studies with a philosophical choice and lasting Sere/Nevi/Sova callbacks. Four focused Node jobs passed, no browser/device acceptance. Next Hour 5 Chandra; inspect #94 and avoid overlapping its changes. See [overnight ledger](docs/OVERNIGHT_IMMERSION_LEDGER.md). Do not merge or deploy.


## Overnight immersion Hour 3 (draft #91)

Kharuun optional post-survey spare-strip allocation now uses Maera and Perr’s existing interactions and a Hadda consequence; no new systems, economic payouts or changes to campaign closure. Five targeted Node tests passed; browser/physical acceptance outstanding. Continue Hour 4 Elyndra, inspect latest main and active work, preserve the [overnight ledger](docs/OVERNIGHT_IMMERSION_LEDGER.md). Do not merge or deploy this branch.
## Mobile notification priority

Isolated `fix/mobile-notification-priority` from `488d555`. Semantic priority and compact feed, with mission prominence; see QA_REPORT.md for exact verification and browser limitations. Reconcile shared `js/ui.js`, `js/main.js`, tests and docs after core integration. No merge or deploy.
## Zenith permanent gameplay integration hub

Independent `feature/zenith-gameplay-hub` stacked on #100 exact `3eabe9b`; retarget/reconcile against current main after #100 lands. Five connected station floors, adjacent local lifts and source-backed coverage index; 13 actual live/fixture desk interactions and 51 coverage records. Existing commercial concourse, docking, suite, games, native campaign gates and Format-2 saves retained. See `docs/ZENITH_EXCHANGE.md` and QA. Browser/device checks unverified. No merge/deployment.

## Zenith inward-facing retail correction

Separate branch `fix/zenith-interior-storefronts` from main `488d555`. Eleven shops now line the lower interior concourse; existing external Spindle commodity displays are independent, unaltered navigation targets, never retail stores. Landing paths, saves and upper leisure/residence retained. See `docs/ZENITH_EXCHANGE.md` and QA for deterministic evidence and pending browser/device checks. Reconcile isolated Zenith edits in `js/main.js` after the core integration candidate; no merge/deploy authorized.

## Mobile flight controls: taller throttle, Roll and Flip on the right

Branch `fix/mobile-flight-throttle-right-maneuvers` from main `0d1215b`, own PR, no merge or deploy without the owner's word. CSS only. Browser job `tests/mobile-flight-layout.cjs` extended but not run here (no browser); see `QA_REPORT.md`.

## Conditional external asset integration

Owner approved external PRs only when ready. #89 original landmark library and #88 Kharuun/orbit dressing independently verified in combined five-world runtime 53/53; final integration recorded in QA, no hardware pass. #78 Dominion Quarter explicitly remains WIP with asset slots not matching #89's IDs and outstanding test/reconciliation; no merge. Hourly branch #91 must reconcile latest main before Hour 2. Vercel rate-limited; do not deploy intermediate revisions.

## Five-world narrative integration and overnight program

Owner-approved #90 earned optional mission cues integrated after #87; all five worlds, existing shared systems and Format-2 save preserved. 52/52 combined deterministic checks, exact evidence in QA. Separate overnight branch `overnight/five-planet-immersion` will maintain `docs/OVERNIGHT_IMMERSION_LEDGER.md`, with one primary worker/cycle and 12-hour stop condition. External #78 metropolitan and #88/#89 asset branches remain separately owned and unmerged; avoid overlapping them. No Convergence runtime implementation, no browser/hardware pass or production deployment implied.

## Five actual planetary registrations and optional cinematics

Owner-approved #83, #86, #84 and #85 integrated in order, #87 approved for the combined release. All five worlds' existing local campaign and shared travel registrations now coexist; 50/50 deterministic suite passed and added 20 directed jump route/Format-2 tests. Cinematic core is independent from mission advancement; the narrative cue content worker remains separate until tested against this exact main. #78 external Dominion Quarter remains draft and conflicted; do not duplicate its geometry. See QA for unverified physical/browser/device gates. Production remains subject to Vercel rate limit, not equivalent to main.

## Galactic narrative and earned campaign scenes

Independent `feature/galactic-mission-narrative`, stacked onto exact cinematic infrastructure #87 head `748b8f6` (based on merged Chandra `07cf3e0`). [Master narrative audit and scene matrix](docs/GALACTIC_NARRATIVE_CINEMATICS.md) documents three movements, the approved Valech continuity, original musical direction, existing Veyra/City Beneath/faction/companion/orbit and Kharuun Acts I–III scenes, plus implementation-ready future campaign links. **69 earned optional cues** are wired to actual safe NPC and settled dispatch dialogs. Access is local, validated by existing committed choices; play/skip is presentation only. Two Veyra–Kharuun comparison scenes require actual existing local receipts and protect private material. No new campaign state, reward, mandatory cutscene or Convergence code. Full combined deterministic 49/49 on `99d6a46` tree, source flags and earnings checked, physical/browser acceptance remains outstanding. Retarget/reconcile after foundation merges and after any other concurrent planet integrations; do not duplicate #87 or weaken tests. No merge/deploy by this branch.

## Campaign cinematic infrastructure

Separate branch feature/campaign-cinematic-infrastructure: reusable opt-in cue registry, native captions/skip, bounded safe live-zone camera, motion/accessibility and checkpoint/input restoration. Optional format-2 presentation history only. Narrative lead independently owns cue content and mission hooks. [API and exact verification](docs/CAMPAIGN_CINEMATICS.md). Historical prologue untouched. Frozen #87 is reconciled to main `07cf3e0`; final 47/47 Tier 1 passed (78.886s), including asynchronous pointer capture recovery. The remaining browser/device and authored cue checks are documented; root owns reconciliation with later parallel branches. No merge/deploy.

## Five-world galactic narrative and roadmap integration

Owner-approved independent `feature/galactic-campaign-integration`, based on merged `f9e8b50`. **Documentation only**, no game changes, merges or deployment authorized by this workstream. [Preserved owner amendment](docs/ROADMAP_AMENDMENT_2026-12-27_FIVE_WORLDS.md) authorizes milestone 10A/B/C parallel local planets; [galactic lore](docs/lore/GALACTIC.md) and [six-campaign outlines/matrix](docs/GALACTIC_CAMPAIGNS.md) distinguish established Veyra/Kharuun facts, worker proposals and future cross-campaign contract. The Convergence has a proposed five-act design, five durable political resolutions and explicit neutral/withheld/old-save fallbacks, **no implementation**. Keep each local campaign independent and every open Hush mystery open. No release acceptance implied. The following release and workstream checkpoints are historical; production last verified at `939ac7d`, later rate-limited. Dedicated local workers `feature/elyndra-development`, `feature/chandra-development`, `feature/habes-development` must reconcile precise IDs, local choice/completion keys, proposed names, shared imports and save tests with this plan; they can continue independently and merge only when authorized. Prioritize local playable vertical slices, Kharuun Acts 4–5/remaining regions, shared travel and state validation, then full planetary completion and finally authorized Convergence implementation.

## Chandra civic planet

Owner-authorized independent fourth-planet branch `feature/chandra-development`, reconciled with main `f9e8b50`. Playable Votive Capital, independent political acts, shared transport/commerce/save interfaces, Parallax diplomatic orbit. [Chandra design, evidence and open scope](docs/CHANDRA.md). Canon reconciliation remains with parallel lead; no Hush reveal, merge, or deploy. Browser and physical budgets are pending.

## Elyndra development (milestone 10, parallel owner authorization)

`feature/elyndra-development`, reconciled to `f9e8b50` (merged #79–82). Six registered, physically built locations, two dockable orbit facilities, compact four-act charter and six distinct field studies, peaceful orbital research, public ferry, dry ground vehicle, merchants, daily surveys, residence and optional field companion. [Scope, state, lore and remaining gates](docs/ELYNDRA.md). Prior world campaigns unchanged; no merge/deploy permission. Shared changes: one main registration import, optional generic landing restriction and peaceful orbital-operation configuration, Elyndra format-2 cleanup and suite registration. Hush mysteries preserved.

## Library models in Kharuun and both orbits

Branch `feature/asset-integration`, from main `f9e8b50`. Places existing library models in Ashwater, the Forgotten Reach and the Kharuun wilds, adds a waystation and working craft to both orbits, and lets the asset workbench's set list swipe on phones. No mission, economy or save change. See `docs/ASSET_INTEGRATION.md` and `QA_REPORT.md`. Not played on a physical device; frame cost on a phone is not measured. The prologue already uses the library bridge, cast and flagship (#80).

## Independent corrective integration audit

Draft [#95](https://github.com/zwend94/veyra-burning/pull/95) on `audit/independent-integration-repairs`, based on main `488d555`. Save conflict protection, atmospheric and taxi recovery, graphics pass disposal and proximity-based asset leasing are verified in the [independent QA record](QA_REPORT.md#independent-corrective-integration-audit-2026-12-27). The branch disables its automatic Vercel preview. #78, #91 and #94 retain separate ownership and acceptance. Production was verified at `939ac7d` during the audit.

## Approved four-PR release checkpoint (#79–#82)

Owner authorized the ordered integration of modular asset kit, cinematic Phase II, Sundial Works and Zenith Crown of Commerce. Combined deterministic suite passed 45/45 on tree `c2d4cb8`; final release metadata only is added on #82. [Combined QA](QA_REPORT.md#four-pr-release-integration-2026-12-27) records outstanding browser/device verification. Distinguish main integration from confirmed Vercel production; prior public checkpoint `939ac7d`, Vercel cooldown pending. Follow actual production state before reporting live. Parallel planet branches Elyndra, Chandra and Habes plus galactic canon integration are owner-authorized and independent; preserve existing architecture and Hush revelation boundaries.

## Cinematic Phase II

Separate branch `feature/cinematic-prologue-phase-2`, reconciled to main `efb7078` (changelog-only after verified code `329573b5`). Actual Measured Horizon capital, bridge shell/dressing, both animated cast and private return assets are wired into the opening/closing render-only scenes, with atomic fallback and lease teardown. New orbital reveal, camera rails, evidence close-ups and Kharuun flagship arrival preserve the eased gameplay tutorial, single Begin story entry, mobile controls and save checkpoints. [Cinematic handoff](docs/PROLOGUE_HANDOFF.md) and QA_REPORT.md contain observed evidence and browser/device gaps. No merge or deploy.

## Kharuun orbit completion follow-up

Independent owner-directed branch `feature/kharuun-orbital-completion` from `d2f7a7c`, reconciled with `329573b` (#77 asset loader; also includes #70/#74/#75/#76). New public Sundial Works facility, real merchant, two mapped civilian survey beacons, ordered persistent Three Witnesses contract, optional closed Act III transit copy, and three existing shared asset IDs with native fallbacks. No shared engine or ground campaign changes and no merge/deploy authorization. See [orbit content](docs/FLEET_ORBIT.md#kharuun-orbital-expansion-sundial-works) and QA_REPORT.md; hardware/browser acceptance and additional bespoke environments remain open.

## Zenith Crown of Commerce continuation

Owner-authorized `feature/zenith-exchange-commercial-interiors` from main d2f7a7c, reconciled with efb7078 (#77 asset budget and changelog), preserving merged #75 and asset library #70. The existing six canopy decks at the Spindle are physically connected to Zenith, with real merchant counters, commodity information boards, covered retail route, original atrium/crown, distinct interior furnishings and shared asset-loader reuse. Added real property and city-aircar dealership ownership, arcade simulators and reflex drill, eleven actual merchant keepers, explicit-state sandbox adapters and station-specific flight clearance. Optional #79 modular visuals validated against its exact asset tree with #70 fallback. Final combined deterministic suite 45/45 passed. See [activity matrix and exact acceptance](docs/ZENITH_EXCHANGE.md). This branch is not authorized to merge/deploy.

## Asset load budget verification (#77)

Separate draft reconciled with main `d2f7a7c`. Loader budgets and fallback behavior unchanged from the PR, final reconciled deterministic suite 45/45; renderless reproduction isolates the prologue escort retry/pointer-lock timing path without hiding the original assertion. Browser repeats and hardware remain outstanding. See [QA_REPORT.md](QA_REPORT.md#asset-load-budget-77-integration-2026-12-27). Station and metropolis model supply must use separate registry modules and branches; no merge/deploy without owner approval.
## Mobile flight layout

Dedicated branch `fix/mobile-flight-layout`; scoped to flight HUD CSS and marker presentation. Existing input event wiring, Galactic Noir and gameplay preserved. See QA_REPORT.md for deterministic evidence, exact browser command, screenshot names (`tests/shots/flight-layout-*.png`) and physical-device checks. Browser executable absent locally. Do not merge or deploy without owner authorization.


## Asset roadmap release integration (#70, pending owner approval)

Reconciled with main `ec845483` (Zenith Exchange, Galactic Noir, Kharuun orbit); prior live checkpoint `939ac7d` is Vercel READY. Corrected the 64-entry registry bottleneck using a finite 256-entry cap, bounded manifest bytes, resident models and clone leases, and reference-counted disposal. [Asset integration](docs/ASSET_INTEGRATION.md) describes capacity and lifecycle. The asset PR is pending owner release approval; cinematic Phase II and mobile flight-layout workstreams excluded.

## Zenith Exchange independent foundation

Owner-requested canonical Spindle destination and reusable RPG sandbox. Branch `feature/zenith-exchange` from `fc660f0`, reconciled to main `8db5359`, merged in #75 at ec84548; historical foundation. [Location, playable features, isolation contract and remaining scope](docs/ZENITH_EXCHANGE.md). Preserve the old Spindle's price board/traffic, normal saves and all other release work; do not merge Galactic Noir or Kharuun expansion here. Browser/hardware acceptance and unfinished station amenities remain explicit.
## Kharuun orbital expansion release (#74)

Owner approved #74 and #72; combined main `939ac7d`, Vercel production `dpl_B9uw2sY6rPcjFJAV1cguzeEXWbrh` READY with HTTP 200. Earlier branch statuses are historical. Browser and hardware acceptance remain outstanding.

Based on main `fc660f0`, reconciled with the shared-sky release `8db5359`: new Copper Ledger Station, third explorable dock, independent ore receipt dispatch, optional discoveries and campaign witness, capped passive civilian traffic, instanced fragments and retained shared-sky distant Veyra visual. Only Kharuun content modules, docs and targeted test fixtures changed. No merge or deploy authorized. Preserve all previous orbit and campaign routing. Read [FLEET_ORBIT.md](docs/FLEET_ORBIT.md#kharuun-orbital-expansion-copper-ledger-station) and QA_REPORT.md; hardware/browser acceptance pending and further orbital parity remains open.
## Galactic Noir interface release (#72)

Owner approved and squash-merged #72 at `fd55089`; browser/hardware acceptance remains outstanding. The branch evidence below is historical.

Theme-only branch originally from main `fc660f0` (#71 tutorial ease integrated), reconciled with `8db5359` (#73 shared celestial rendering). The combined deterministic suite passed; no celestial changes are part of the PR diff. The owner-approved [Galactic Noir direction](docs/ART_BIBLE.md#13-interface-and-hud--galactic-noir) centralizes CSS and Canvas palettes, restyles the HUD, title, menus, dialogue, commerce, maps, mobile controls, cinematic overlays and application chrome without changing campaign, models, saves, or input behaviour. Existing cinematic and asset branches remain independent; preserve the theme CSS and presentation imports on reconciliation. Actual regression evidence and remaining visual acceptance: [QA_REPORT.md](QA_REPORT.md#galactic-noir-ui-theme).

## Introductory tutorial difficulty (owner-approved scoped release)

Based on main `be7a144`. One introductory fighter and one ground raider plus one airborne drone, slower movement, less frequent/less damaging actions and six-second grace. Only tagged historical tutorial opponents are affected; both ground opponents must still be cleared. Preserve the updated encounter and regression contracts when reconciling the independent cinematic Phase II staging branch. [Prologue handoff](docs/PROLOGUE_HANDOFF.md#owner-approved-introductory-difficulty-adjustment). No Phase II work is included.

## Shared celestial rendering (branch `feature/celestial-rendering`)

Owner request, part of master step 6: Veyra and Kharuun visible from each other's orbit, from one registry that takes further planets by registration. Implemented from main `fc660f0` (after #71); deterministic tests pass. **Next:** actual desktop and phone play and pictures in a browser (see [QA_REPORT.md](QA_REPORT.md#shared-celestial-rendering-featurecelestial-rendering)), then owner review. No merge or deploy is authorized. Design: [the shared sky](docs/FLEET_ORBIT.md#shared-sky). The asset branch (PR #70), the theme branch (PR #72) and the prologue files are untouched.

## Owner-authorized five-PR release integration (2026-12-27 UTC)

Owner authorized sequential squash release of #65, #68, #67, #66, #69 only. Prior stable main `fd85fee2dec93e8414877a4c386df13686932418`, production `dpl_GKuDDjgvvBH6SQbGeM9suiJXJACg` (READY), is the rollback checkpoint. Combined integration was validated before main mutation; see [QA_REPORT.md](QA_REPORT.md#five-pr-release-integration-2026-12-27). Browser and physical hardware gates are explicitly waived for this release only, not reported as passed. Earlier branch-specific status and authorization statements below are historical. Cinematic Phase II is excluded; continue it independently. The unresolved underground visual requires a reproducible screenshot, location and action.

## Current integrated verification

Main and production now include #59 (`708e71c`), #60 (`e4d32fb`) and #63 (`fd85fee`) after the earlier fleet and assets merges. Production deployment `dpl_GKuDDjgvvBH6SQbGeM9suiJXJACg` is READY. Separate `fix/integrated-release-verification` records the latest combined deterministic evidence and targeted save regression, not a release or geometry change. Continue the [milestone 1–7 verification checklist](docs/INTEGRATED_RELEASE_VERIFICATION.md) on actual hardware; browser and unresolved ground visual evidence remain open. The previous branch checkpoints below are historical.
## Asset fidelity phase 2

Pull request #68 is merged: the 3D Builds to GLB pipeline, the first library families and the rebuilt workbench bridge are in `main`. The follow-up on `feature/asset-fidelity-phase-2` adds Valech's close-range flagship, the cinematic cast, a bridge staging that matches the prologue's camera shots, and city, Kharuun, orbital and tavern kits (63 registered assets; expanded finite capacity is 256 entries); it awaits owner review, with no merge or deploy authorized. Ids and integration steps: [asset integration](docs/ASSET_INTEGRATION.md).

## Independent Phase I continuation: Glassway Terrace

Branch `feature/urban-neighborhood-phase1-next` from `fd85fee`, owner authorized another scoped neighborhood after Exchange's merge. Glassway Terrace mounts the actual approved Anchorage–Glass link, using widened 96×200m surveyed support, six collidable mixed-height blocks and lower cores, sidewalk/crossing/plaza, working provisions merchant, explicit parking and guarded walk-only upper terrace. It shares the existing road renderer, ground vehicle controller, map, commerce, shared asset loader and format-2 save; no other branch, topology or asset files changed. Existing road and Exchange controller paths and focused deterministic suite pass. See [Glassway scope and exact commands](docs/URBAN_DENSIFICATION.md#second-playable-checkpoint-glassway-terrace-anchorageglass-market), [QA_REPORT.md](QA_REPORT.md). Software-browser, comparative captures, hardware budgets and complete integrated acceptance remain outstanding on this head. Separate draft PR, no merge/deploy.

## Parallel master step 8: Forgotten Reach

Independent `feature/kharuun-regional-expansion` from latest main `fd85fee` (#63 merged). New playable third region and Act 3; no new global architecture or separate planetary zone. [Exact route, behavior and remaining browser/hardware gates](docs/KHARUUN.md#acceptance-regional-branch). The earlier merged assets, Veyra campaign and fleet/orbit evidence below remains intact. This branch is not merged or deployed.

## Release sequence

The owner approved squash integration of [Exchange Phase I (#59)](https://github.com/zwend94/veyra-burning/pull/59), [The Uncounted Run (#60)](https://github.com/zwend94/veyra-burning/pull/60), and [Acts II–III and The City Beneath (#63)](https://github.com/zwend94/veyra-burning/pull/63), in that order. #59 merged at `708e71c` and #60 at `e4d32fb`. Hardware acceptance was removed as a merge requirement for these PRs. Hardware measurements remain outstanding.

Exchange walking, driving and parking passed on desktop and emulated touch. The full desktop prologue passed through escort, Kharuun descent, the relay, both skip paths and save/resume. The campaign fixtures covered the mandate and custody combinations and the underground endings. Chromium restored a copied Act III and underground ending save at Dry Measure with the orbital fitting and an independent save slot intact. See [QA evidence](QA_REPORT.md), [campaign routes](docs/VEYRA_CAMPAIGN.md) and the [Kharuun development milestone](ROADMAP.md#master-development-sequence).

The sections below retain earlier branch checkpoints.

## Merged fleet and asset checkpoints

Owner merged #64 (asset library, `105053e`) and #61 (fleet/orbit, `47215c4`). Verified current production `47215c49fb203c485930f9938ed028a736401171`, deployment `dpl_BJwPGsuc2HXT4r3BHwPzpYk3gS6m` READY. The distinct Kharuun orbit, Dry Measure and Red Lintel interiors, orbital dispatches and fitting progression are live; see [fleet/orbit](docs/FLEET_ORBIT.md). Shared asset manifest and walkable showcases are documented in [asset library](docs/ASSET_LIBRARY_HANDOFF.md). Release gates are still open, including independent gameplay acceptance. No #59 release authorized.

## Phase I implementation checkpoint

PR #59 mounts the Exchange neighborhood on the existing Collegium–Anchorage road. Six street buildings, two sheltered counters (one real commerce shop), widened boulevard, cross street, plaza, protected walk-only upper promenade with fixed open-west-end route (full deterministic ascent and return), and collision-aware map destinations/footprints. No district relocation or tower removal. Existing runabout drives off the through-road into the side street. All prior deterministic road/parking paths pass, plus neighborhood controller, walking/clearance, route and cleanup regressions. [Exact remaining browser/capture commands](docs/URBAN_DENSIFICATION.md#acceptance-on-hardware-ready-checkout); Actual cloud preview displayed the new map routes and Anchorage taxi/walking input; hardware and full neighborhood visual acceptance remain blocked. Continue with actual comparative screenshot and hardware acceptance; do not widen the footprint until accepted. The owner subsequently authorized separate, independent prologue, fleet/orbit and campaign workers; do not change their branches or treat parallel development as a release authorization.
## Retained Connected World handoff

Historical pre-merge evidence for [PR #58](https://github.com/zwend94/veyra-burning/pull/58), branch `feature/connected-world`, retargeted to `main` after owner merged PR #57 at `c95b92d985f67827438650146d46c32591b91945`. The prior #58 head was `553b860`; reconciliation verified main's tree is exactly the frozen #57 tree plus the release-checkpoint document, and preserved all 29 intended Connected World changed files. The owner authorizes #58 merge and deploy only after mandatory acceptance. No prologue work. [Release and rollback checkpoints](docs/RELEASE_CHECKPOINTS.md).

Owner priority (2026-12-26): build one playable road/ground vehicle prototype, then connect Halden Terrace, Glass Market, Anchorage, Orrery Collegium, Lantern Pier, Quiet Ward and Canopy Gardens using simplest feasible links. Defer Footings/underground expansion until substantial surface connectivity. Continue independently wherever clearance and approval permit; no new tower or wall cuts without scoped clearance/approval, and no release until browser/hardware gates pass.

## Release readiness and required environment

Both PRs #57 and #58 were merged by the owner. Main and current Vercel production match fleet/asset checkpoint `47215c4`, deployment `dpl_BJwPGsuc2HXT4r3BHwPzpYk3gS6m` READY; prior docs-only `f148f45` deployment `dpl_7vxMFEjJtGQWKBZ99Dfp1jYpWkw7` retained; prior game checkpoint `df426cf` deployment `dpl_5wsALZ79Eh7RhgD9nkKLVF49rx5A` retained; prior #57 `c95b92d` rollback remains recorded. Deployment does not imply browser/hardware acceptance. The 33/33 deterministic suite and copied save parser rehearsal on the #58 code checkpoint passed. The browser Chromium executable and hardware GPU were unavailable, and remote preview was too slow for full input acceptance. Do not repeat failed installs. [Rollback record](docs/RELEASE_CHECKPOINTS.md). Preserve the merged Valech bible and both fleet/asset additions. Separate #60 and #63 remain open. Finish mandatory inherited acceptance before releasing dependent work; do not block independent implementation on unavailable hardware.

On the previously released #57 revision (isolated checkout, not a feature branch), reuse the existing Quiet Exit checkpoint, verify the complete Kindling path and then run remaining integrated acceptance:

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

Then return to the primary checkout and run the merged #58 revision in an isolated checkout or the current Phase I branch (combined integration):

```sh
git switch feature/urban-densification
VB_HARDWARE=1 node tests/apron.cjs
VB_HARDWARE=1 node tests/suite.cjs --tier=2 surface- map saves garage hijack flight footings --json
VB_HARDWARE=1 node tests/budget.cjs phone
VB_HARDWARE=1 node tests/budget.cjs desktop
VB_HARDWARE=1 node tests/suite.cjs --tier=3 --json
```

The surface jobs capture route screenshots and verify keyboard/touch arrival, map and parking; manually confirm all portal rail joins, drive both ways, steer/boost/reverse/dismount via desktop and mobile, use the Pier pedestrian spur without blocking the landing pad, verify safe edges and lifts, and inspect screenshot/heap reports. The Node combined continuous drive and parking restoration passed, but none of these browser paths can be declared passed here. Follow the unchanged budgets and baseline rules below; a successful Vercel build or Node suite is insufficient.

**Release sequence:** owner already merged #57 and #58; no new merge/deploy authorized. Independently verify inherited requirements and Phase I, then seek owner release authorization. Cinematic prologue is step 5 after the accepted representative Phase I checkpoint.

## Merged PR #58 checkpoint

The Anchorage service apron has a marked 185 m local lane and a claimable ground-only runabout using the existing model/controller. Map endpoints, parking, recall and format-2 Veyra ownership are wired into actual gameplay; Node tests with actual deck geometry pass. Owner-approved six-link surface network is mounted, all ten local rail openings are implemented, and all five through-road paths drive both ways and walk end-to-end in deterministic tests. At Lantern Pier use the 2 m pedestrian spur from its road junction beside the existing landing pad, not through it. No tower removal ([surface network](docs/SURFACE_NETWORK.md)). Run `node tests/surface-transport.mjs`; browser acceptance: `VB_HARDWARE=1 node tests/apron.cjs`, then touch/gamepad ordinary play and both unchanged budgets. Build Phase I on the surface network, not underground expansion. Existing PR #57 acceptance requirements below remain release gates.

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
| First-time player experience | Contextual tips and early-story improvements shipped in PRs #50 and #52. PR #56 adds a partial objective tracker. The major overhaul and acceptance with unfamiliar players remain outstanding at step 9. |

[ROADMAP.md](ROADMAP.md#master-development-sequence) owns priority and dependencies. [QA_REPORT.md](QA_REPORT.md#consolidated-development-pr-57) owns test verdicts and limits. [CHANGELOG.md](CHANGELOG.md) owns release history. [CONTRACT.md](CONTRACT.md) owns shared interfaces. Project design specs own the remaining feature requirements.

## Inherited PR #57 acceptance (not a prerequisite for independent feature work)

1. **Finish Living RPG browser acceptance.** Reuse the passing faction fixture. On a browser-capable checkout, run `node tests/kindling.cjs --from-sump --quiet-exit-only` to exercise the explicitly named Sump checkpoint through the report. Then run `node tests/kindling.cjs --from-sump` for the remaining arc; the unmodified default path still tests the entire arc. See [Dot takeover evidence](QA_REPORT.md#dot-takeover-sump-checkpoint-fixture-pr-57); only syntax and mission logic passed because the local browser executable was missing and the protected preview required sign-in. Use hardware-backed Chromium for the remaining [browser acceptance paths](docs/BROWSER_VERIFICATION.md).
2. **Verify architecture through normal play.** Reuse the passing registration and respawn smoke results and [deterministic campaign/registry verification](QA_REPORT.md#deterministic-kharuun-and-universe-verification-pr-57). Run `tests/kharuun.cjs` and `tests/kharuun2.cjs` through the actual skip-drive approach, local activities, save and return. Keep format 2 readable and shared zones keyed through `js/universe.js`.
3. **Ground and fleet follow in roadmap order.** Reuse the [Footings corridor survey](docs/GROUND_TRANSPORT.md#construction-ready-survey-and-reusable-components-proposal-pr-57) and the unmounted road components. The owner has paused additional universe/fleet expansion. Reuse the extracted `js/ground.js` factory/controller and registered Dustrunner. Do not start the corridor or new speeder until existing gates are met. The documented full-suite baseline and corridor alignment and budget approvals remain open before the ground milestone. The fleet foundation extends that ownership interface through `js/fleet.js` and `js/hangar.js`; reuse [FLEET_ORBIT.md](docs/FLEET_ORBIT.md). No new playable faction catalogue or orbit construction until the gates pass.

## Cinematic prologue

See the [prologue handoff](docs/PROLOGUE_HANDOFF.md) for Measured Horizon, Valech’s stinger, and remaining acceptance. The owner authorized parallel development. The prologue follows Phase I in the release sequence.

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

The full default Kindling fixture and other Living RPG paths in [BROWSER_VERIFICATION.md](docs/BROWSER_VERIFICATION.md) still apply. The surveyed Footings corridor is not built; no browser corridor test yet exists. `node tests/road.mjs` verifies the surveyed route, exact copied-wall cuts, piers and deck batches; `node --expose-gc tests/city-cache.mjs --profile` checks descriptor retention. See the [approval recommendation](docs/GROUND_TRANSPORT.md#construction-ready-survey-and-reusable-components-proposal-pr-57). During the Kharuun browser runs also park at the wreck, leave/reload, confirm the saved rover map waypoint and one owned vehicle, and recall it from the Ashwater yard; older saves without parking must recover at the yard. Verify the hangar ground roster does not consume aircar bays. Finish `node tests/budget.cjs desktop` on the unchanged comparison revision `806c4a0`; then apply the roadmap’s baseline gate without changing the ceilings. On the updated revision run `node tests/budget.cjs phone` and `node tests/budget.cjs desktop`; require every existing scene and unchanged ceiling to pass, including reported heap. The previous desktop heap overage and browser timeouts are in [QA_REPORT.md](QA_REPORT.md). Use the compact runner summary before opening detailed logs. Push coherent checkpoints to the active Phase I PR. A merge or deployment requires explicit owner authorization.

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

### Mobile UX refinement checkpoint (separate branch)

`fix/mobile-ux-refinement` from `fd85fee` contains UI/input/settings and test-harness changes only. No campaign-system, rendering asset or graphics-pipeline changes. See the mobile UX entry in [QA_REPORT.md](QA_REPORT.md) for the 40/40 deterministic result and exact remaining browser/hardware checks. The old direct New game button is intentionally removed; tests that need Halden use the real Begin story then explicit skip path. The cinematic Phase II worker is independent; preserve the sole entry and pause/skip/checkpoint contracts when integrating. No merge or deployment authorized.

## Independent modular asset supply (Zenith and metro)

Branch `feature/modular-zenith-metropolis-assets`, based on main `efb7078` (merged #77 plus the owner’s changelog-only update). Eleven actual original GLBs with compact profile, sources, measured bounds and credits; three isolated walkable showroom demonstrations and deterministic tests. [Exact IDs, dimensions, collision and integration examples](docs/MODULAR_ZENITH_METROPOLIS_ASSETS.md). Zenith/urban gameplay remains under its respective workers; adopt these IDs after merging or stacking the asset dependency, retain fallbacks, keep scene collision and release logic unchanged. No merge/deploy authorized. Browser/hardware acceptance outstanding.

## Independent Habes checkpoint

Branch `feature/habes-development` from efb7078, reconciled f9e8b50 (#79–82). See [Habes handoff](docs/HABES.md) for five landing places, public bypass, three-act political campaign, civic consequences and shared residence registration API. Core dependency is the existing registry; `registerResidence` and `visitRegisteredResidence` are additive shared hooks coordinated with peer planetary workers; no save format increment. Browser/device acceptance remains outstanding. No merge or deployment authorized.

Habes continuation: the original #85 checkpoint gained independent service-trust mediation, separate persistent liaison choice, daily public dispatch, additional staffed interior/property services and the Amber Sill public manifest activity. See the second checkpoint in docs/HABES.md. The original Crown ending and shared Format-2 fields remain compatible; browser/device gates still outstanding.

## Metropolitan landmark kit

Branch `feature/metropolis-landmarks`, from main `f9e8b50`. 19 original government, Listener temple, transport and street models with workbench sets; see `docs/LANDMARK_KIT.md`. Library only: city placement is left to the metropolis work. Not seen on a physical device.

## Audit review packet

[Detailed audit findings](docs/INDEPENDENT_AUDIT_FINDINGS.md)

## Dominion Quarter completion checkpoint

PR #78 independent changes: verified Concord Road and transport fixture, original library substitutions with safe fit and local lease budgets, whole building assets, neutral Tacet descriptions (no unapproved origin or Listener writing), stale asynchronous lift guard. Three model visuals intentionally keep procedural aperture/banner fallbacks; do not equate the mapped registry IDs with completed visual acceptance. Core #95/#96/#94/#91 are merged at 8fb89f6. Reconciled with verified combined candidate; see QA and docs/METROPOLIS.md. Physical browser acceptance remains outstanding.

### Final integration validation

Core main `8fb89f6` was reconciled into the existing #78 without changing candidate runtime, test, or asset files from `3973c7fca27c79f6395d6f5b77599d650388519c` (56/56 deterministic). Chandra orbital mount fixture waits for every expected model, preserving assertions; first combined run reported one flake, then three direct fixture passes and a full clean run. The existing production config is preserved; only the existing metropolis preview-disable rule is retained. No worker merged or deployed this PR.
## Sentry runtime review
Separate `feature/sentry-runtime-integration`: error-only optional SDK, disabled shipped config, exact release stamping and confirmed development receipt via isolated SDK harness. Reconcile additive main.js / asset-library / test runner seams after #95; preserve all other runtime changes. No deploy or enable-production authorization. [Config and verification](docs/SENTRY_RUNTIME.md), [QA](QA_REPORT.md#sentry-runtime-review-branch).
### Five-world orbital environment isolation

Branch `feature/lore-accurate-orbital-environments` starts at 488d555. See docs/FLEET_ORBIT.md (Five-world orbital artwork checkpoint) and QA_REPORT.md. New art only: original unit-sphere planetary painting, shared home/distant shader cues, bounded civilian dressing at existing Elyndra and Habes sites. Preserve #95's orbit-dressing lifecycle, #94's Chandra and #91's navigation during reconciliation. No changes to navigation, campaign, save rules or surface placement. Do not confuse deterministic tests with GPU or screenshot acceptance.

### Dedicated asset pipeline — Batch A
Six original fitted GLBs available in isolated asset branch, see docs/ASSET_PRODUCTION_BACKLOG.md for placement IDs, exact survey aperture, collision ownership and queued Kharuun/civilization variants. No gameplay files touched. Workbench updated. Consumer workers may adopt after registry merges; retain fallback.

### Asset pipeline — batch B
Eight additional original GLBs on branch feature/asset-production-batch-b stacked on batch A #102; docs/ASSET_PRODUCTION_BACKLOG.md lists source-backed IDs and exact footprints. Three requested Kharuun props, civilian surveyor compatible clips, three distinct architectural pieces and peaceful monitoring skiff. No gameplay dependencies. Retarget incremental-only diff to main after #102 merges.

### Kharuun milestone 8 completion branch – checkpoint

`feature/kharuun-milestone8-completion` based on 8529389: three remaining settlements, road/terrain/pad data and bounded geometry; local Acts IV–V receipt inquiry, three remedies, three endings, save repair, local relationship/commerce and optional Sundial final receipt. Existing campaign and authored mystery intact. See QA for six targeted deterministic tests. Next: complete additional independent regional side activities, verify actual road driving and browser/hardware, independent review and orbital integration against latest main. Do not merge or deploy independently.

Follow-up checkpoint adds three local favors and relationship/reward consequences, six near-range original GLB dressing placements and the distinct final orbit acknowledgement after the Reach record. Actual Dustrunner controller passed all six directed new-road traversals; orbital/save and real asset lifecycle fixtures passed. No full-suite rerun while release coordinator is testing; rebase and run final deterministic suite after release main stabilizes. No merge/deploy.

### Milestone 9 · first-time player checkpoint
Independent `feature/first-time-player-overhaul`, from main 8529389 (Dominion Quarter). Audit and implemented onboarding cues are described in QA_REPORT.md. This does not change prologue difficulty, saved checkpoints, Court choice economics, or campaign progression. Reconcile main/mission HUD seams with #99 and later release changes before approval. The independent Kharuun milestone-8 work is a dependency only of end-to-end first-hour acceptance/extended Kharuun onboarding; no speculative later-region hooks here. Natural-input browser and unfamiliar-player acceptance remain open.


## Sentry production activation staged
Real browser gate passed on exact merged `fc91fbf`; controlled development event confirmed, disposable key deactivated. Owner-authorized Production-only settings verified names-only; live static artifact unchanged until one ordinary next deployment becomes possible after Vercel quota. Do not force production test exceptions, and ensure actual public READY SHA, generated configuration and organic telemetry are checked. [Evidence and next checks](docs/SENTRY_RUNTIME.md#isolated-real-browser-receipt-2026-12-27).
### Isolated browser-budget regression fix
The rig clone metadata memory defect was independently reproduced and repaired, and deterministic tests confirmed unchanged shared rig resources and correct ambient traffic instance counts. See the final `QA_REPORT.md` browser-budget remediation entry for exact Node measurements and unresolved Stillwater/browser budget requirements. The failed hosted browser budgets are not cleared by the Node evidence. Release coordinator owns integration and hosted rerun.

Final budget worker handoff: strict hosted phone Stillwater draw reduction 227→192 verified; rig and rover duplicate metadata removal, tile builder closure release and exact animated shadow geometry tests retained. Strict whole-phone heap gate remains failed (cached 272.8 MiB); passive 69-scene CDP data prove backing storage is materially large and fluctuate even as cached metric remains unchanged. Desktop software budget run timed out. See the last QA_REPORT.md subsection for exact run/artifact details and next typed-buffer ownership investigation. Worker frozen per owner direction; release coordinator owns any subsequent reconciliation and acceptance.

### Permanent CI/CD workstream

Independent CI workflow and static orchestration checks, no game changes.
See [CI/CD](docs/CI_CD.md) for synthetic-merge validation, selection, manual Tier 3,
Vercel byte smoke and rollback. GitHub Actions run 52136087426 passed static
checks, deterministic checks and software Chromium installation, then failed
8/29 browser checks. The browser gate remains red; see QA_REPORT for the exact
failures. Corrected the touch harness's missing Pause mapping; browser rerun
required. Branch-protection enforcement remains outstanding.

The permanent CI source also preserves #117 Sentry configuration and mandates
its standalone release/privacy fixture. Review-only #118 corrected the mobile
notification fixture, passed all six touch viewports, and has three focused
browser groups running; see exact QA evidence. Do not merge the review-only PR.

#118 narrow follow-up passed all 4 opening/prologue checks; #113 canonical label
and fixture correction merged separately at 586a4cf. Permanent CI source
preserves independent touch/prologue and notification fixture corrections and
all unresolved budget, Zenith desktop and live software-loop status. Do not
activate the required merge gate before the production-relevant failures are
resolved and a real successful validation is recorded.

Final coordinator handoff: source CI retains verified #118 fixture repairs,
mandatory Sentry configuration, and #120 SHA-pinned diagnostic evidence.
Strict heap, desktop budget, live loop and desktop Zenith acceptance remain red.
Parallel work frozen; preserve #114/#115 independently, close diagnostic PRs
only when evidence is durably retained. Root owns next verification and release.


### Coordinator checkpoint: capital buffer retention
The sole release coordinator added exact CPU position/normal array sharing in capital builders. All 19 fixture models preserve bytes, dock/collision metadata and independent tint/geometry disposal; 23.59 MiB less unique backing storage in the Node fixture. The source PR remains draft pending the unchanged full browser budget and release verification. Do not merge review-only combined evidence branches; use the source branch after verification.

### Coordinator checkpoint: static city buffer compaction
#121 strict phone passed all 69 scenes at 227.9 MB; desktop fully completed all 69 with heap-only failure at 272.8 MB. Exact capital candidate also passed 59/59 Tier 1. Additional static city/underground batches now use exact full-attribute indexed geometry and omit unused unlit normals, retaining 23.68 MiB less CPU array storage across 18 actual areas without triangle/mesh or rendered attribute differences. Test triangle counts use the index when present. Source remains draft pending real browser retest; no changes to baseline or thresholds.


Both strict browser budget jobs now pass on the exact combined static-index candidate cb3b60e: all 69 scenes per device, cached 227.9 MB (limits 260/245), no page errors, and unchanged Halden render metrics. Full Tier 1 59/59. Review-only #121 artifacts preserve the results. Remaining live-loop and Zenith desktop acceptance must be tested; preserve source-only release order and deployment-rate limit.

### Elapsed-time render governor checkpoint
The memory budgets and 59 Tier 1 tests pass on the pre-governor combined runtime. Desktop Zenith direct 80/80 passed; underground pump and both software live tests remain red (live also red on unchanged main). Found and corrected adaptive resolution's capped simulation-time grace/slow accounting; targeted deterministic check verifies no change to physics or presets/scale bounds. New runtime needs real live retest. Do not treat platform slowness as a passed test, or merge the review-only reference tree.

Footings diagnostic on both pre-governor candidate and main passed all original assertions and actual pump pickup/return. Strengthened the unreliable fixture to wait for the actual Ratchet wave and verify each objective transition, rather than treating absent foes as victory. New exact fixture plus adaptive live-loop retest pending. No gameplay rules changed.

Stronger Footings fixture passed all actual stage assertions in run 52165215934. Software live still red with better mobile pause/resume and desktop actual movement; identified title camera's incomplete initial streamed batch and corrected boot readiness and severe-slow governor response within existing scale/preset bounds. No gameplay progression or test ceilings changed. Exact live and budget rerun pending; no software-performance claim.

### Resumed sole coordinator checkpoint
Run 52167460738 verified final boot candidate dbee80d: complete Tier 1 59/59, 195 modules and four CI/static fixtures; strict phone/desktop all 69 scenes pass (227.9/214.6 MB, unchanged limits). Real software liveness remains red on both profiles; earlier unchanged main independently exhibited the same failures. Profile actual callback/render elapsed time and renderer identity separately, then decide if a scoped actual bottleneck is fixable. Do not merge review-only #121, weaken thresholds, or call liveness green. Direct Zenith 80/80 and stronger Footings actual encounter completion verified earlier. Source release order remains #115 → #111/#114 → #108 after applicable gates.

Frame timing proved software SwiftShader GPU/backpressure: diagnostic .50 scale on phone improved max gap to 706 ms and FPS to 3.4; desktop preset downgrade previously reset ratio to .72. Scoped emergency resolution/recovery and bounded first-frame GPU readiness added to the live governor, preserving default quality presets, physics and fixed-budget tests. Actual unchanged liveness and budgets need retest; no release until eligible.


### Final release acceptance checkpoint — 2026-12-27 20:48 UTC

Run [52169043154](https://github.com/zwend94/veyra-burning/actions/runs/52169043154) tested the unchanged mandatory live scripts on the source `01d62b1` combined with #108/#111/#114 (review evidence `3f3fed9`, tree `d4a289199a94ff4d11198e8746be4f9e7b0564ed`). Both jobs failed: phone title 9.7 FPS, gameplay 1.3 FPS, touch movement 0.30 m/1.5 s, unreadable snapshots and pause gap; desktop title gap 1.02 s, gameplay 0.6 FPS, W movement 0.21 m/1.5 s, unchanged picture, slow pause/resume. Both reported zero page errors. Earlier combined run 52167460738 passed 59/59 Tier 1 and all 69 strict budget scenes per viewport (desktop 214.6 MB, phone 227.9 MB), before the final emergency scale/fence change; these results are not a pass of the latest tree. Software SwiftShader profiling 52168086238 indicated GPU backpressure; the existing main also failed original live acceptance. No thresholds or live scripts weakened. Required natural real-time acceptance remains failed, hardware-backed re-verification is needed, and release is blocked. Main/production unchanged by this checkpoint. No review-only branch may be merged.


### Transfer of independently verified zero-contribution sky shader optimization
Review-only #123 (`54c551e`) preserved [diagnostic run 52169920479](https://github.com/zwend94/veyra-burning/actions/runs/52169920479): fixed Halden median CPU simulation 0.6/1.3 ms phone/desktop, repeated GPU-complete default frames 452/4,229 ms in SwiftShader, no GLB requests; shadows and resolution account for portions of cost. [Exact shader A/B run 52170445463](https://github.com/zwend94/veyra-burning/actions/runs/52170445463) on `47105be8` passed both software profiles with all 20,520,000 RGB channels identical across ground, clear, night rain, atmosphere and orbital-sky fixtures, phone 5–9% faster, desktop inconclusive, same draws/triangles and zero page errors. Original city blob is identical on #115 and exact combined diagnostic; transferred only that tested city shader blob, not either review-only branch, workflow or diagnostic test. No new liveness pass claimed; mandatory natural hardware verification remains outstanding. Owner reports positive manual smooth gameplay on development Site main `586a4cf` (status verified 20:55 UTC), not this candidate. No test threshold or performance budget changed.
