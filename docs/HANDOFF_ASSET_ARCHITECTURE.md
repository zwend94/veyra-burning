# Asset pipeline and world architecture handoff

## Modular runtime (#424, #466, #475, #502)

Status: combined successor [#466](https://github.com/zwend94/veyra-burning/pull/466) merged as `a4aa178e`; original #424 branch is preserved. Evidence is in [QA_REPORT.md](../QA_REPORT.md#combined-architecture-successor-466--verified-source-release-pending). Everything below this section is the #379 record.

### Contracts

| Module | Contract |
| --- | --- |
| `js/world-lifecycle.js` | `createMountScope(name)` owns everything one visit creates. `own(resource, release)`, `adopt(promise, release)`, `child(name)`, `signal`, `dispose()`. Release is last in, first out and happens once; one failure does not stop the rest; a late arrival is released at once. `createRuntimeSlot(name, importer)` passes attempt 0 for the canonical module, then 1/2 after failed import; the three existing lazy surfaces use deterministic same-origin retry URLs only on failure. After three failures explicitly reload the game; success reuses the runtime, failed mount rolls back to ready. |
| `js/universe.js` | `registerZoneRuntime(zone, importer)` runs a zone on a slot. The importer accepts the bounded failed-import attempt and returns `{ load(scope), unload() }`. `prepareZone(zone)` returns null when there is nothing to wait for. |
| `js/planet-package.js` | `registerPlanetRuntime(zone, { modules, assets, variants })` puts a planet's surface on a slot. Each `modules` entry imports one file; a refused file alone is retried under a new address. `modules.runtime` exports `mount({ scope, root, acquire, catalog, parts })` and returns any of `update, objective, marker, relight, refresh`. `acquire` leases only the declared `assets`; the catalogue closes after everything in the scope. The handle's `load, unload, relight, refresh, campaign` go straight into `registerPlanet`. All four remote worlds use it; Chandra (`js/chandra.js`, `js/chandra-runtime.js`, `js/chandra-*-catalog.js`) is the example to copy. |
| `js/worlds.js` | The worlds, in registration order. Append only: the order fixes chart and merchant order. |
| World declarations | On the planet: `sound: { bed, places }`. On a codex entry: `map: [zone, placeId]`. In the catalogue: `registerSavedTable(name, clean)` (`js/saves.js`) for an optional Format-2 flag table, `registerLeasedResidence` (`js/safehouse.js`) for a residence whose lease lives in the world's own flags. |
| `js/zone-session.js` | The one route between zones: prepare, leave, enter, settle. A stale request is void on both fulfillment and rejection. Failed destination mount rolls back partial hook resources and runtime, restores the prior zone and returns the original error; failed cleanup is reported without stranding the player. `whenReady(zone, run, { failed })` hands faults to the caller's recovery. |
| `js/render-service.js` | Renderer, composer, size, quality and dynamic resolution. The backend is passed in; `createWebGLBackend` is the only one. A WebGPU backend would implement `{ kind, renderer, pipeline(scene, camera, tier) }`. |
| `js/hull-stream.js`, `js/hull-plans.js` | `reserveHull(type, pos)` gives dock, targets, size, collision and permanent fore, aft and spin anchors with no geometry. `mountHull(hull, scope)` fills the anchors. Plans are generated: run `node tools/build-hull-plans.mjs` after changing `js/capitals.js`; `node-orbit-stream` fails when they are stale. |
| `js/orbit-stream.js` | `createOrbitFacilities({ zone, root })`: `define(spec)` at boot, `load()` and `unload()` with the orbit. `dress` runs once for collision and once per mount for meshes, so it must be repeatable. |
| `js/asset-catalog.js` | `createAssetCatalog(packages).open(id)` leases only the canonical assets a package or its dependencies declare. `addManifestShard(rows)` in `js/asset-library.js` adds a package's own rows; the 256-row and 1 MiB limits apply to each shard, not their validated union. Duplicate IDs across any shard or the base are rejected before publishing new rows. Combined metadata adds no resident models until a package acquires them; all existing lease and memory limits still apply. |
| `js/building.js` | `defineBuilding` holds identity, placement and collision. `mountBuilding` streams exterior and near-range interior rows through `placeAssets`, with stand-ins. Used on Habes (`habes-runtime.js`) and Kharuun (`kharuun-buildings.js`). |

### If your work touches these systems

These contracts apply on main after the #466 release. Refresh current main and coordinator ownership for each follow-up.

| If you | Then |
| --- | --- |
| Change zone in `js/main.js` | Use `zones.whenReady`, `zones.prepare` or `zones.enter`, never a zone's own `load` and `unload`. |
| Write a test that travels | `await` the arrival (`VB.spawnAt`). In Node, `await prepareZone(zone)` before `load()`. All four remote surfaces fetch code on first entry. After a reload and Continue, wait for `G.zone` before reading state. |
| Read a hull's meshes | They exist only while its orbit is mounted. Dock, targets, size, collision and the `fore`, `aft` and `spin` anchors are always there. Attach extras to an anchor. |
| Change a hull in `js/capitals.js` | Run `node tools/build-hull-plans.mjs` and commit `js/hull-plans.js`. |
| Add or dress a station | Use `define(spec)` in that orbit's facilities. `dress` must be repeatable. Release what you create through the scope. |
| Add a merchant, contact, residence, codex entry or anything a save names | Register it in that world's `*-catalog.js`, which loads at boot. `node-planet-package` fails if fetching or mounting a world adds one. |
| Add a planet | Write one content module that calls `registerPlanetRuntime`, `registerPlanet` and `registerOrbit`, import its catalogues, and append it to `js/worlds.js`. The made-up planet in `tests/planet-package.mjs` is a complete small example. |
| Add or change a globe painter | No closures, arrays or spreads per sample. Painting one globe takes millions of noise samples. |
| Move code between modules | Run an undeclared-name check (ESLint `no-undef`) over `js/`. `node --check` passes a file whose import was left behind. |
| Add an enterable building | Use `defineBuilding` and `mountBuilding`. |
| Add scenery, story or an activity to a remote world | Put it behind that world's `*-runtime.js` and add the file to `DEFERRED` in `tests/planet-package.mjs`. Declare new models in its `*-asset-catalog.js`, or `acquire` refuses them. |
| Write a function that runs per terrain sample, per walk link or per vertex | Use indexed loops over rows and return numbers. Iterators, destructuring and `Math.hypot` allocate, and one arrival makes hundreds of thousands of calls. |

### Decisions

- **Save-facing data stays at boot.** Places, docks, links, merchants, contacts and residences register before any save is read. Only meshes and scene code are deferred.
- **Hull colours are exact.** Hulls draw paint variation from one shared random stream. `tints` in `js/core.js` steps over a deferred hull's draws and replays them at mount, so nothing built later changes colour.
- **Veyra's fleet hulls** mount on the first climb to `space`, stay while the player is on Veyra or in its orbit, and are released on entering another world. Zenith stays resident.
- **Waiting happens in flight.** A descent fetches its world before the screen fades and gives up after 15 seconds. Arriving in an orbit fetches the worlds below it early.
- **A failed Continue cannot damage a save.** An import refusal returns to the title without save mutation; a failed built-scene restore seals the session and reloads. Only landing/ground historical checkpoints require Kharuun before Continue; orbit and films are independent.
- **Streamed hulls build in reused scratch buffers** (`scratchKits` in `core.js`), so arriving in an orbit leaves little garbage. Use it only for a build that merges all its kits before returning.
- **Building collision never waits for a model.**
- **Package saves** still belong to `js/galactic-expansions.js`. Nothing here activates an expansion world.

### Next

1. Orbits still load at boot. `arriveOrbit` in `js/main.js` enters an orbit without preparing it, and the skip drive in `js/player.js` has no way to wait, so an orbit on a deferred runtime would refuse a chart jump. Prepare the target when the skip begins, then move `*-orbit.js` onto `registerZoneRuntime`.
2. These still name the shipped worlds: capital assignments (`capital-facility.js`, `capital-state.js`), orbital service rooms, regional stock seeds (`shop-accessibility.js`), surface finish families and the authoring manifests (`galactic-geography.js`). A new planet runs without a row in any of them.
3. A Sevenbridge arrival still allocates about 130 MiB, mostly its ground mesh. Building that into typed arrays is the next saving.
4. Check phone memory and arrival time on a physical device.
5. Confirm in Safari and Firefox the bounded same-document retry proven under refused network imports in Chromium for Kharuun and Elyndra; separate Habes browser failure path remains untested.

## Dot corrective acceptance — Dec 29 17:12 CST

The initial three deterministic failures were resolved with real focused passes and unchanged assertions, then required run 52632470015 passed. [Exact corrected runtime/fixture 380ae37](https://github.com/zwend94/veyra-burning/commit/380ae37aed7e2f11926aaadac8410a357a75a7de) passed the full four-family [desktop/phone fixed-camera diagnostic](https://github.com/zwend94/veyra-burning/actions/runs/52633682828), including desktop compressed KTX2 and mobile High fallback, canonical collision and departure release. Holding one native streaming eye after the initial step resolves the failed fixture. Original failure evidence below remains historical. The 50-synthetic-package stress test uses actual GLB leases with isolated save records and zero retained leases after each exit; there are no additional active worlds. Final required run 52634635180 passed; #379 merged as 24655174 and production exact READY. No physical-device/full-game budget claim, existing orbital facilities remain eager. Review QA_REPORT and current PR for release status.


**Status at the usage checkpoint on 2026-12-29.** Draft [PR #379](https://github.com/zwend94/veyra-burning/pull/379) carries a partial vertical slice. The owner directed Codex to stop development, preserve the branch and hand it to Dot. Keep the PR draft while the open failures are addressed. Nothing from this PR was merged or deployed.

| Revision | Identity |
| --- | --- |
| Starting main, immediately after #378 | `f2447227f497e1402f1bbb6142055bee34ade7d5` |
| Branch | `feature/asset-world-pipeline` |
| Initial scope reservation | `51145e2859a255d1baae2cd2144f2b5d3006f4bc` |
| Latest implementation checkpoint | `83d2dbd151d5c6db080b68a1bc4c65a69c56aaeb` |
| Latest handoff revision | The PR head carries this document. The PR description records the exact handoff SHA. |

The checkout was freshly cloned and clean at the verified starting SHA. No open competing PR was present before #379. Codex was the sole implementer. There were no secondary worktrees or subagents to recover. [Main validation](https://github.com/zwend94/veyra-burning/actions/runs/52612053899) passed Plan, Integration and Acceptance for the starting revision. Software browser jobs were skipped on that run.

## Objective and scope

The original task asks for a working production pipeline for higher-fidelity assets, a path to 50 independently loadable worlds, bounded mobile operation and authored desktop Ultra. It calls for a working existing-world and test-expansion slice, matched visual and resource evidence, old-gameplay/save compatibility and exact validation. Three.js r170, the existing registries and gameplay, Format-2 saves and canonical world/asset IDs govern this work.

| Area | Checkpoint state |
| --- | --- |
| Asset intake and generation | Six deterministic-delivery GLBs were generated using original geometry and a generated shuttle plating texture. The compiler builds into the existing manifest; all six passed the local Khronos validator with zero errors. Ultra shuttle reported two validator warnings. A repeat-build byte-for-byte comparison remains outstanding. |
| Asset runtime | A bounded self-contained glTF 2.0 delivery profile joins the legacy rigid/hero paths. Meshopt decoding was exercised in Node. The source implements KTX2 transcoding, shared mesh/material leases, pending cancellation, last-reference eviction and skin/instance cleanup. Actual KTX2 rendering and positive instancing/skinning fixtures remain outstanding. |
| Tier mapping | Four assets have genuinely distinct authored Ultra geometry in the files. Existing Low bytes and native placement IDs are retained. Near-field variants keep canonical bounds, orientation, collision, draw count and clip names. The resolver caps new Ultra variants at High for coarse-pointer or low-memory devices. Browser proof of all higher tiers is blocked. |
| Existing world | Habes surface code is dynamically imported. Lightweight routing/recovery, terrain queries and save-facing registrations remain available at boot. Surface scene, local casts, lease-backed decoration and campaigns mount through the existing zone lifecycle. The original Habes orbital facility bootstrap and geometry remain eager. |
| Expansion world | One non-canon, default-off test package uses the existing entitlement, dependency, budget, lease and Format-2 isolation mechanisms. Its loaded orbit owns a real Meshopt shuttle lease. This fixture does not activate any game world. |
| Unstarted | Independently streamed existing orbital facilities, a complete 50-runtime-content proof, pack-scoped asset catalogue scaling, a standalone source `.gltf` ingestion path, comprehensive gameplay continuation and physical-device evidence. Delivery currently accepts self-contained GLB. Draco and WebGPU remain outside this slice. |

## Decisions and boundaries

- The existing asset library already deduplicates downloads and shares geometry by asset ID. The new loader feeds the same library and placement system. Legacy runtime assets retain the 256 KiB/6,000-triangle project profile. New production rows declare a category and tier with explicit file, triangle, draw, geometry, texture size and texture allocation ceilings. Aggregate mobile/desktop file and triangle ceilings are unchanged. The pool adds a conservative geometry/texture reservation. The service worker verifies responses up to 1 MiB and keeps the original 256 KiB disk-cache admission limit and 256-entry cap.
- The GLB intake requires local digest-pinned payloads, one self-contained default scene, bounded buffer/accessor and node graphs, supported extension declarations, embedded Basis KTX2 and triangle/instance accounting. Khronos validation runs in the authored build. Compiler tools are optional and off the game runtime path. A real texture decoder receives WebGL capabilities at runtime and retires its worker pool when active parses end.
- Canonical assets still own collision and placement identity. Near-field detail may fail while the loaded canonical representation stays visible. New production budgets describe the authored deliverable. Existing whole-scene limits, renderer counters and physical-device acceptance still govern integration.
- The main engine needs chart and recovery data before choosing a destination, and commerce/save cleaning requires the shops, contacts, residences and journal catalogue at boot. Moving those records into a side-effect-only catalogue preserves the old APIs. Surface loading is staged before commit or save restoration. Dynamic imports are shared and retryable at the registry boundary. ESM module definitions can remain cached after visiting. Exit releases mounted resources. The base runtime uses the existing shared engine services; there is no second gameplay engine.
- Expansion loading wraps `createExpansionLeases` and adds an explicit local importer table and an asset authorization service. The caller supplies release policy and trusted shared assets. The package mounts through an abortable scope, reports unique owned asset bytes via actual leases and returns a disposal function. Save flags never grant entitlement. The fixture stays under tests.
- The source uses original in-repo authorship for an exact envelope and rig. Provider preflight at about 21:01 UTC used GitHub repository search for `veyra burning`, fal `search_models` for `low polygon game asset mesh GLB` with `image-to-3d` and Magnific `magnific_start` with empty arguments. Fal returned Seed3D and priced options including Tripo at $0.40/job. Magnific reported Free/Basic with a 3D generation tool listed. These were catalogue/account reads. No generation, asset uploads or provider spend occurred. Reproducing the original collision envelope and clip bindings favored the native builders.

## File map

| Files | Purpose |
| --- | --- |
| `js/asset-budget.js`, `js/asset-gltf-profile.js`, `js/asset-gltf.js` | Category/tier and device guardrails, binary/accessor/texture preflight, and lazy Three.js decode and resource disposal. |
| `js/asset-library.js`, `js/asset-places.js`, `js/asset-variants.js`, `js/asset-quality.js` | One shared asset pool, cancellation and GPU estimates, placement swap and fallback, regional finish compatibility, and tier selection. |
| `js/asset-showroom.js`, `js/main.js`, `sw.js` | Pass renderer capabilities to asset loading. Main also prepares lazy zones on spawn, crossing and save restore. The service worker widens the verified response limit while retaining the prior disk admission bound. |
| `js/vendor/three/examples/jsm/loaders/{GLTFLoader,KTX2Loader}.js`, `math/ColorSpaces.js`, `utils/{BufferGeometryUtils,SkeletonUtils,WorkerPool}.js` | Three.js r170 example modules. Imports of Three resolve to the existing vendored build so renderer, tool and model use one Three instance. |
| `js/vendor/three/examples/jsm/libs/{meshopt_decoder,ktx-parse,zstddec}.module.js`, `libs/basis/basis_transcoder.{js,wasm}`, `js/vendor/three/asset-loader-licenses/` | Upstream r170 decoder dependencies, WASM and notices. No new runtime package install or bundler. |
| `tools/build-{cast,interior,kit,orbital}-assets.mjs` | Original geometry builders for dockhand, table, building and shuttle. Their CLI guards prevent import-time writes. |
| `tools/build-asset-production.mjs`, `tools/asset-production.mjs`, `tools/registry/production-tiers.mjs` | Original asset bake, optional compression and Khronos validation, Node metadata inspection with a texture probe, and production rows. |
| `tools/registry/quality-variants.mjs`, `tools/update-asset-manifest.mjs`, `assets/manifest.json` | Preserve legacy rows and produce canonical production metadata, SHA-256, provenance and tier compatibility. |
| `assets/buildings/kharuun-hab-ultra.glb`, `assets/characters/dockhand-ultra.glb`, `assets/interiors/table-set-ultra.glb`, `assets/ships/relief-shuttle-{medium,high,ultra}.glb` | Six original generated assets. The original source, asset IDs, collision and previous asset files remain in Git. |
| `js/universe.js`, `js/habes.js`, `js/habes-runtime.js` | Zone preparation and load/unload façade, eager Habes routing, and deferred surface mount. |
| `js/habes-catalog.js`, `js/habes-court-state.js`, `js/habes-court.js`, `js/habes-orbit.js`, `js/habes-story.js`, `js/corrowmere.js` | Extract eager save/cast/economy metadata and the shared Court state machine from the delayed surface story. |
| `js/galactic-world-packages.js`, `tests/fixtures/galactic-world.mjs`, `tests/galactic-world-packages.mjs` | Expansion package adapter, real asset fixture and repeated mount, budget, abort, default-off and save isolation checks. |
| `tests/habes.mjs`, `tests/habes-court.mjs`, `tests/corrowmere.mjs`, `tests/habes-browser.cjs` | Existing test flows now await first-time lazy preparation where required. |
| `tests/asset-library.mjs`, `tests/asset-cache-sw.cjs`, `tests/asset-production-visual.cjs`, `tests/suite.cjs`, `tools/ci-plan.cjs` | Deterministic validation and cancellation, service-worker response/cache cap, matched software browser evidence, suite entries and CI selection. |
| `HANDOFF.md`, `ROADMAP.md`, `QA_REPORT.md`, `docs/DOCUMENTATION_INDEX.md`, `assets/CREDITS.md` | Current ownership, pending milestone status, exact evidence navigation and source credits. |
| [Archived evidence](evidence/asset-architecture-379/) | Original local screenshots, per-sample browser JSON, and test logs, including the failed capture. |

## Verification and known failures

These local results were produced on the checkpoint worktree before commit. Some runs preceded the last test registration edits. Main and the scope-reservation checks have their own immutable CI runs. Check the actual PR head run before attributing hosted results to this implementation.

| Check | Outcome |
| --- | --- |
| `node --experimental-vm-modules tools/check-modules.cjs` | Passed, 386 static modules. The earlier invocation without the VM flag exited with `SourceTextModule is not a constructor`. |
| `node tests/asset-library.mjs` | Passed after the native decode window excluded the KTX2 case, which needs a renderer. Modern rows are still checked for manifest metrics and digest. Shared waiter cancel, last waiter cancel, retry and disposal passed. |
| `node tests/asset-cache-sw.cjs` | Passed. A 512 KiB response verified online and remained outside the disk cache; above 1 MiB was refused. Legacy two-version, 256-entry, corruption recovery and offline behavior passed. |
| `node tests/galactic-world-packages.mjs` | Passed after supplying the fixture asset in `approvedAssets`. Metadata-only registration, retry, 10 base mounts, 12 shared pack acquisitions with zero retained handles/bytes, private Format-2 record, byte-budget refusal, and abandoned import passed. |
| `node tests/habes.mjs` and `node tests/habes-court.mjs` | Passed. Native clearances, stories, mounting/unmounting, old saves, orbit operations, commerce and Court outcomes ran. Habes shell measured 25 draws, 99,452 triangles, 916 colliders and 5,107,559 geometry bytes. |
| `node tests/ci-plan.cjs` | Passed path planning, real prefix resolution, browser/required gate separation and nightly scheduling checks. |
| `node tests/asset-places.mjs` | **Failed** at line 228, `library.usage().bytes` was 18,804 after orbit unload, expected 0. This is exactly the new High shuttle's transfer size. The local orbital test wraps the regional acquire as `async id => regional(id)`, so its wrapper ignores the new abort argument. Earlier Kharuun and basic placer checks passed. Verify whether a stale in-flight lease drains and instrument the wrapper/runtime before changing any assertion. |
| `VB_CHROMIUM_EXECUTABLE=/usr/bin/chromium node tests/habes-browser.cjs` | Passed chart Skip, boundary descent, ordinary keyboard walk, Regent audience and local campaign with zero page errors. Chromium/SwiftShader desktop. |
| `VB_CHROMIUM_EXECUTABLE=/usr/bin/chromium node tests/asset-production-visual.cjs desktop --single=relief-shuttle` | **Failed**. Low → M → H → U → Low resolved expected IDs in the fixture, but every rendered mesh was the Low asset (352 tris, 3 draws). No compressed map was observed. Stable collision and original desktop scene thresholds passed. The target camera is overwritten by `camera(dt)` in `main.step` before orbital dressing updates. The avatar remains at the berth, outside the intended close detail radius. Treat this as a strong fixture hypothesis, then confirm native selection and actual KTX2 before declaring the runtime correct. |
| Other verification | Remaining production browser targets, phone/physical-device coverage, packaged transition stress, ordinary save/reload and broader campaign/commerce/combat verification were not completed. Required candidate CI was triggered by the push. Current status is on the PR and in the final handoff summary. |

[Habes route log](evidence/asset-architecture-379/habes-browser.log) · [Landing](evidence/asset-architecture-379/habes-desktop-landing.png) · [Regent approach](evidence/asset-architecture-379/habes-desktop-palace.png) · [Shuttle failure log](evidence/asset-architecture-379/shuttle-browser.log) · [Shuttle metrics JSON](evidence/asset-architecture-379/production-desktop-relief-shuttle.json) · [Low capture](evidence/asset-architecture-379/production-desktop-relief-shuttle-0-q0.png) · [Requested Ultra, rendered Low](evidence/asset-architecture-379/production-desktop-relief-shuttle-3-q3.png)

The failed shuttle capture reported 63 scene draws and 72,860 scene triangles at each request. JS heap was 207.55–218.43 MiB. The JSON separately records CDP heap/JS backing, per-sample renderer counts, draw CPU submission timing, asset file/decoded estimates and scene GPU estimates by geometry, texture, shadow and post allocations. Rasterizer was ANGLE Vulkan SwiftShader Device (Subzero). CPU submission timing is a command-submission diagnostic. A fixed comparable Ultra frame, GPU timing, unforced hardware frame pacing and exact GPU allocations are still open.

| Authored files | Low / Medium / High / Ultra triangles | Low / Ultra file bytes | Draws at each tier |
| --- | ---: | ---: | ---: |
| Relief shuttle | 352 / 968 / 2,112 / 5,640 | 9,324 / 64,884 | 3 |
| Kharuun dwelling | 192 / 648 / 1,736 / 2,956 | 6,612 / 30,828 | 2 |
| Table set | 383 / 785 / 1,669 / 2,917 | 10,432 / 27,272 | 3 |
| Dockhand | 4,284 / 4,476 / 5,504 / 11,280 | 131,984 / 176,644 | 9 |

The Ultra shuttle's delivery profile estimates 108,192 decoded geometry bytes and up to 349,536 texture bytes with fallback RGBA mip storage. The actual transcoded texture format/device allocation has yet to be observed.

## Resume and migration instructions

1. Fetch and switch to the existing branch. Verify PR #379 is draft, fetch main and read exact validation results. Historical recovery instructions only. #379 has merged; do not reopen or edit the completed branch. Begin any follow-up from verified main.

   ```sh
   git fetch origin main feature/asset-world-pipeline
   git switch feature/asset-world-pipeline
   git pull --ff-only
   git status --short --branch
   gh pr view 379 --json isDraft,state,headRefOid,statusCheckRollup
   ```

2. Reproduce the two actual blockers first. In the visual fixture drive the actual game camera to an ordinary shuttle approach before each identical capture. Prove the native placement chooses the manifest ID, actual mesh has the expected triangles/draws, collision is unchanged, and Ultra binds a transcoded KTX2 map. Trace outstanding stale requests in the unloading test and preserve the original zero-lease criterion. Assert sender cancellation reaches real `acquire` wrappers and verify late parse disposal before marking the fault closed.

   ```sh
   node tests/asset-places.mjs
   node tests/galactic-world-packages.mjs
   VB_CHROMIUM_EXECUTABLE=/usr/bin/chromium node tests/asset-production-visual.cjs desktop --single=relief-shuttle
   ```

3. To regenerate the six GLBs in this checkpoint, use Node 24 and a user-owned tool prefix. The only executable permission change is for the locally installed offline encoder. Its CLI binary reported Basis Universal 1.16.4. The vendored Three.js runtime comes from the exact `three@0.170.0` package.

   ```sh
   npm install --prefix /path/to/veyra-asset-tools --no-audit --no-fund basis_universal@1.16.4-1 meshoptimizer@0.23.0 gltf-validator@2.0.0-dev.3.10
   chmod u+x /path/to/veyra-asset-tools/node_modules/basis_universal/bin/basisu
   VEYRA_ASSET_TOOLS=/path/to/veyra-asset-tools node tools/build-asset-production.mjs
   node tools/update-asset-manifest.mjs
   git diff --exit-code -- assets/
   ```

   For another authored tier, preserve the canonical ID as the collision/placement anchor. Export a self-contained glTF 2.0 GLB with embedded KTX2 where needed, register its source/license/category/tier in the existing registry, then regenerate and validate the one manifest. Add compatibility, range and fallback evidence before native placement. The current emitter is wired to the six proof files; add an explicit general-source ingestion/validation entry point before calling the tool universal.

4. Harden the package lifecycle before migrating more worlds. Test aborted preparation and active mount failure without stranding the player or mutating a saved place. Preserve native orbit dock metadata at boot while moving orbital runtime ownership behind a tested preparation boundary. Confirm lazy requests in the browser network ledger and repeated return to the same root/provider/handle baseline. Verify actual Format-2 Continue for a Habes surface save and the five-world routes, including chart skip, combat and trade along their ordinary entry points. Add a 50-package runtime request-count test with scoped budget ownership before claiming 50-world readiness.

5. After fixes, run applicable native suite and hosted Integration/Acceptance on the exact candidate. Run advisory targeted desktop and phone browser jobs, then physical-device checks per policy. Preserve existing limits. Report asset bytes, submitted triangles/draws, real frame intervals, JS heap/CDP backing and estimated GPU allocation separately. Record exact renderer, camera/lighting controls and source SHA. For new changes, submit a separate scoped PR and retain evidence. [Browser policy](BROWSER_VERIFICATION.md#authoritative-risk-based-testing-and-release-policy)
