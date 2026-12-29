# Asset integration for gameplay work

**Current consumers:** #78, #94 and the prior Zenith/Kharuun placement work use the existing registry. #95's proximity and late-release handling are merged. Batches A+B (#102/#106) are registered on main; #111 additional placements remain unmerged; keep collision authoritative in the consuming scene, do not duplicate a model or relax existing budgets. [Current handoff](../HANDOFF.md).


For anyone wiring library models into the game. Ids are stable; sizes, bounds and collision boxes are in `assets/manifest.json`. The ids in **City, settlement and interior pieces** are in `main` (pull request #68). The other registered pieces and restaged `bridge-dressing` are in main after #70. Build against IDs, keep procedural fallbacks, and do not duplicate asset files into a consumer branch.

## Using a model

```js
import {acquireAsset} from './asset-library.js';
const lease = await acquireAsset('command-console'); // rejects if missing or invalid
scene.add(lease.scene);                              // origin on the floor, metres, +Y up
// on leaving the zone:
lease.release();
```

- Keep the procedural version until the promise resolves, and if it rejects.
- The consumer owns collision, triggers, level-of-detail distances and `AnimationMixer`s. A manifest `collision` of type `box` is only the model's bounds.
- Call `release()` for every lease, including one that arrives after its scene was disposed.
- The live game loads the manifest over the network. **The registry supports up to 256 entries and a 1 MiB manifest.** It currently has 63 real entries; metadata is loaded without GLBs. Model decoding stays lazy and reference-counted with at most 64 distinct resident/in-flight models and 256 active leases (including clones). Release every acquired handle on teardown; an unused decoded model is immediately disposed. On limit or load failure retain the existing procedural fallback. The per-GLB 256 KiB and existing geometry/material/scene budgets are unchanged. Do not increase limits without measuring use and hardware budgets. At most four models load at once. Distinct models held are also capped at 8 MiB of files and 150,000 triangles on touch or low-memory devices (24 MiB and 400,000 elsewhere); past that `acquireAsset` rejects with `asset memory budget`.

## Authored graphics quality (native near-field variants)

The settings are not a model LOD alias: the base library GLBs are byte-identical at Low, and explicitly registered Medium/High detail variants provide actual additional geometry within the original visual/collision envelope. The first supported native families are:

| Canonical asset | Low / Medium / High triangles | Draws per tier | Detail entry radius |
|---|---:|---:|---:|
| Kharuun dwelling | 192 / 648 / 1736 | 2 / 2 / 2 | 36 m |
| Dockhand | 4284 / 4476 / 5504 | 9 / 9 / 9 | 12 m |

The existing builders produce these with `--quality-variants`. Original IDs, provenance, palette, bounds, collision and exact animation tracks remain canonical. `js/asset-quality.js` is the explicit resolver; `placeAssets` only changes its visual lease, with an 18% exit margin, altitude-aware detail distance, no old collider gap or duplicated active model, and preservation of the current animation phase. A failed detail retains (or loads) the canonical original; canceled requests release late arrivals. The shared library's existing byte, geometry, draw, resident and concurrency caps remain unchanged. No new textures or shaders are added. Models not registered here are not silently upgraded. Direct exhibit/cinematic consumers retain their explicit canonical model selection rather than unexpectedly altering their compositions.

Focused deterministic checks: `node tests/asset-library.mjs` and `node tests/asset-places.mjs` validate manifest digests, unchanged envelope/draw counts, all clip tracks, visual swap/canonical collision, late cancellation, downgrade and fallback/disposal. The actual native matched quality audit uses `node tests/asset-quality-visual.cjs desktop` and `node tests/asset-quality-visual.cjs phone` through visible Settings controls and ordinary movement, with unchanged resource limits and screenshot inspection. Physical-device visual/performance acceptance is separate.

Actual hosted matched evidence at runtime source `1cc8753` and baseline `23ffc9a`: first [audit 52405225764](https://github.com/zwend94/veyra-burning/actions/runs/52405225764) failed the original desktop 245 MB raw heap gate (candidate 256.5 MB, baseline 272.8 MB on every sample), and the dockhand camera was obstructed. Both problems were preserved, then isolated without threshold changes or forced GC. The corrected [audit 52406308418](https://github.com/zwend94/veyra-burning/actions/runs/52406308418) passed desktop and phone with one fresh browser per real native scene, identical baseline/candidate Low→Medium→High→Low settings sequence, normal input, ordinary game-time settling/departure and full unobstructed actor view. Candidate worst raw heap 242.2 MB on each profile (<245/260); desktop/phone worst draws 132/152, ktris 1339/1347, geometries 92/103 and textures 24/24. The exact CDP Runtime.getHeapUsage diagnostic separately measured variable used heap (roughly 40–73 MB at candidate tier samples) and comparable backing storage over the same baseline/candidate route; no progressive retention signal from this scoped route. The existing same-source 75-view desktop budget also passed with identical coarse 242.2 MB across all scenes, illustrating why the first repeated bucket was not attributable to the new assets. The new native fixture keeps the original raw measurement, limits and release assertions; pre-existing multi-scene budget and asset lifecycle tests are unchanged. Both screenshot sets show actual modeled dwelling awning/shutters/roof ribs, full dockhand workwear/face refinements, and the initial freighter prototype cargo fittings; those freighter images remain historical prototype evidence only after the local-budget correction below. Deterministic Integration validation 30/30; broader selected urban/metro/Collegium fixtures remain independently unresolved, no full release or physical-device claim.


**Freighter split-out: preserved blocked scope.** Corrected original candidate `6972cd31` and its exact [Cinder audit 52410955395](https://github.com/zwend94/veyra-burning/actions/runs/52410955395) retain both additional original freighter tier assets, the actual 7,126/7,286/7,432 triangle simultaneous three-model guard, handles and screenshots. Corrected actual phone passed at every unchanged strict ceiling. Desktop raw heap failed (256.54 MB at startup and all later tier samples, even canonical Low). CDP same-route used/backing remained comparable and no progressive retained allocation was demonstrated, but the raw gate is not waived. The present branch includes only the previously passing dwelling/dockhand source-proven tier assets, exact original Low bytes, and original canonical Cinder model at every quality. It retains the actual all-through-quality simultaneous Cinder guard, both actors and interaction/pose/collision checks. Do not interpret the preserved historical prototype or corrected freighter screenshots as shipped by this branch.

Preflight (2026-12-28 22:56 UTC): fal's live read-only image-to-3D model search returned Seed3D 3.0 and Hunyuan 3D v3.6 (the latter $1.30 image-to-3D/$1.40 text-to-3D per job); free-availability query returned Unknown tool. Magnific live start returned Free tier and 3D generation discoverable, but it does not establish a free shape-preserving rig/clip workflow. The narrow GLB loader requires existing bounds, material groups, animation nodes and validated economy; an unverified externally generated mesh would change the exact original asset and require costly retopology/retargeting. The owner-authorized native original builders were therefore used directly, preserving identity/mesh performance; no source upload, generated provider job, spend or credits consumed. Existing #223 finish applies by canonical asset family across all tiers; no invented plugin output.

## Prologue bridge and flagship

| Id | Where it goes | Notes |
|---|---|---|
| `horizon-bridge` | bridge scene origin | Shell; viewport toward -Z. |
| `bridge-dressing` | bridge scene origin | Table at (-0.25, 0, -0.97), where the current desk is; stations and chairs. |
| `valech-hero` | (-0.82, 0, -2.27), yaw 0.29 | Skinned, `js/hero-model.js` + `js/hero-performance.js`; not a library GLB. |
| `valech-command` | (-0.82, 0, -2.27), yaw 0.29 | Fallback. Clips `Idle`, `Walk`, `Consult`, `Offer`. |
| `officer-quill` | (1.23, 0, -2.57), yaw -0.36 | Same clip names. |
| `receipt-returns` | (-0.285, 0.921, -0.8) | For the private returns (not the public briefing's separate dispatch). |
| `measured-horizon-capital` | where `measured-horizon` is now | Same origin, scale and envelope. |

Cinematic Phase II consumes these six models in the actual prologue. The five interior leases mount together only at a camera cut; an incomplete set retains the matching procedural room/cast. One mixer per actor plays `Idle`, `Consult` or `Offer`, frozen at a deliberate pose under reduced motion. The high-detail flagship uses the shared catalog lease and falls back to the low-detail hull or procedural hull. Both planetary backdrops remain borrowed visuals, and all late or unused leases release. New camera rails keep the room's original actor marks and the camera inside its shell; tests raycast the assembled room and check the real cast and prop geometry on four viewport ratios. See [cinematic handoff](PROLOGUE_HANDOFF.md). No asset models changed.

Historical workbench screenshots: `docs/asset-fidelity/prologue-shots.jpg`. They are not actual Phase II browser screenshots.

## City, settlement and interior pieces

| Need | Ids | Placement |
|---|---|---|
| Street fronts | `facade-bay`, `facade-bay-shop`, `storefront-provisions`, `exchange-storefront` | Front faces +Z; facade bays tile every 3.2 m along X. |
| Elevated walkways | `skywalk-span`, `deck-lamp` | Span is 8 m along X with its deck top at y=0. |
| Ship and station interiors | `corridor-section`, `bulkhead-door` | Corridor repeats every 4 m along Z; the door has a `Cycle` clip and no collision. |
| Desks and plant | `command-console`, `station-helm`, `station-twin`, `station-compact`, `holo-table`, `command-chair`, `cargo-crate`, `pump-skid` | Screens face +Z. |
| Kharuun | `kharuun-hab`, `kharuun-condenser`, `kharuun-stall`, `kharuun-scrub`, `kharuun-wind-ledge` | Massing and dressing; build collision to suit the site. |

## Metropolis kit

| Id | Size (m) | How to place it |
|---|---|---|
| `tower-podium` | 24 square, 8.45 high | On the ground, entrance toward +Z. |
| `tower-shaft-warm` | 20 square, 16 high | Stack from y=8.45 in steps of 16. |
| `tower-shaft-glass` | 18 square, 16 high | Same stacking; do not mix widths in one stack without a ledge. |
| `tower-crown` | 20 square | On the top shaft. |
| `tower-far` | 24 square, 80 high | Skyline stand-in for a whole stack. |
| `road-deck` | 12 wide, 16 long | Along Z, running surface at y=0. |
| `road-junction` | 16 square | A span meets each side. |
| `road-pylon` | 24 high | Origin at the top; 1.6 below a deck. |
| `transit-stop`, `street-tree` | | On a sidewalk, front toward +Z. |

A district needs many copies. `acquireAsset` clones share geometry but each still costs one draw per material, so use the mesh geometry in a `THREE.InstancedMesh` (or merge it) and count draws against the game's budgets. The workbench set shows one of each for that reason. None of these carry collision for roads; the road network stays the authority on where a vehicle can drive.

## Kharuun regions

| Id | Size (m) | Use and collision |
|---|---|---|
| `ruin-arch` | 15.2 wide, 8.6 high | Entry frame with a 6 m clear opening; collide the piers and side walls separately. |
| `ruin-wall` | 8 m run | Chain and rotate to make courts. |
| `ruin-column`, `ruin-stela` | about 2 to 4 | Court landmarks. The stela gets no explanatory dialogue. |
| `kharuun-windpump` | 9.6 high | Play the `Turn` clip on a loop. |
| `kharuun-cistern` | 6 across | Town square. |
| `redscar-spire`, `glass-outcrop` | 11 high, 3.6 high | Landforms; instance and rotate. |

`js/khreach-geometry.js` builds the Forgotten Reach's walls and collision today. These models can dress or replace its meshes; keep its boxes and prompt positions.

## Orbital stations, hangars and craft

| Id | Size (m) | How to place it |
|---|---|---|
| `station-hub` | 23 across, 37 high | Origin at its centre; ports toward the four compass points. |
| `station-ring` | 45 degree arc, radius 40 | Same origin as the hub; rotate about Y in steps of 45 degrees. |
| `docking-arm` | 30 long | Root at the origin, runs toward +Z. |
| `hangar-bay` | 24 wide, 20 deep, 10 high | Floor at y=0, mouth toward -Z. Build wall and gallery collision. |
| `cargo-tug`, `relief-shuttle` | 16, 12 long | Bow toward -Z. No flight definitions or collision. |

These are free-station pieces in the art bible's warm style. They are not the Cinder Dock or any named station; gameplay decides where they go.

## Placed in the game: Kharuun and both orbits

`js/asset-places.js` puts library models into a zone: `placeAssets({parent, zone, rows, ground})`. It draws within the configured range (240 m by default), starts loading at 1.2 times that range, and releases the model and its collision beyond 1.5 times the range or on zone unload. Orbital placements include altitude in the range check. Collision comes from the manifest box unless a row supplies `boxes` or opts out with `solid: false`. Procedural scenery stays available if a model fails to load. `js/khdressing.js` holds the Ashwater, Forgotten Reach, wild and Kharuun orbit rows.

`js/orbit-dressing.js` builds a free waystation (`waystation([x,y,z])`: hub, four ring quarters, two docking arms, hangar bay, a tug and a shuttle) and gives an orbit `load`, `update` and `unload`.

For another orbit or planet (Act 3 and the third planet): write rows, call `orbitDressing(zone, rows)` or `placeAssets`, and call its `load`/`update`/`unload` from that zone. `tests/asset-places.mjs` checks that nothing placed touches a hull or crowds a read point; add the new zone's hulls and points there.

## Townspeople and tavern

| Id | Use |
|---|---|
| `dockhand` | Docks, hangars, yards. Clips `Idle`, `Walk`, `Consult`, `Work`. |
| `market-vendor` | Markets, counters, taverns. Clips `Idle`, `Walk`, `Consult`, `Offer`. |
| `tavern-bar` | Front faces +Z; a keeper stands behind it at local z about -0.5. |
| `table-set` | Table, three stools and a lamp hanging from y=3. |

Figures are about 4,300 triangles and 9 draws each. Use them for named or nearby people and keep the procedural rigs for crowds.

## Adding models from another workstream

1. Build the GLB into `assets/<folder>/` with `tools/asset-profile.mjs` or `tools/asset-shapes.mjs`.
2. Add `tools/registry/<your-area>.mjs` exporting `rows`, keyed by id: `{path, family, title, facing, source, use}` (see `tools/asset-registry.mjs`).
3. Add the rows to `assets/CREDITS.md`, run `node tools/update-asset-manifest.mjs`, then `node tests/asset-library.mjs`.

Ids must be unique; the builder stops on a repeat. If `assets/manifest.json` conflicts on merge, take either side and run the builder again.

## What to watch

- Frame cost on a phone has not been measured. Count instances: each model is one draw per material, per node.

## Zenith and metropolitan modular visual kit

See [modular Zenith and metro kit](MODULAR_ZENITH_METROPOLIS_ASSETS.md) for the 11 additional original identifiers, measured envelopes, placement, collision contracts, working demonstration scenes and acceptance commands. Keep existing fallback assets and lazy loading. The isolated asset branch is based on merged #77 and the subsequent changelog update at main `efb7078`; no campaign/shop/minigame behavior or city geometry is implied by the asset supply.

### Further planet workers

Five-world development uses this one library. Existing #77 finite load and scene-lifetime limits and #79 modular kit are merged on main `f9e8b50`. New worlds use separate original visual registry modules, namespaced IDs and native geometry fallback; no duplicated GLBs or unbounded per-world leases. Read [Art Bible planetary proposals](ART_BIBLE.md#17-five-world-visual-identity-owner-scope-2026-12-27-proposals) before new visual design. Original Elyndra research and habitat, Chandra public civic/passenger, Habes garden and hospitality assets may expand after local workers identify concrete gaps. Shared showrooms are not physical hardware acceptance.

## Independent placement verification

[Asset lifetime and browser findings](INDEPENDENT_AUDIT_FINDINGS.md#defect-register)

## Production asset fits
[Production backlog and precise envelopes](ASSET_PRODUCTION_BACKLOG.md) contains the latest optional geometry for surveyed Dominion portals/standards and Zenith hub fittings. Acquire via stable registry ID; keep plan-owned collision, near-only leases and fallback. These are not automatic gameplay placements.

### Content-versioned model delivery

The loader uses the manifest's existing SHA-256 as `?sha256=<64 lowercase hex>` on registered GLB requests. A secure-context SHA-256 check precedes decoding even before the worker controls the page. A corrupt or wrong-size model never enters the geometry/lease cache. An old offline installation can reuse only exact verified unversioned bytes, with ordinary procedural fallbacks if unavailable. No save schema or asset paths changed.

The service worker keeps a separate cache-first store for validated model URLs only; each hit and incoming body is verified, up to two verified versions per path for open older tabs, at most 256 entries of 256 KiB each (64 MiB upper bound; normal shipped library is much smaller). Explicit reload/no-cache/no-store bypass cache hits; no-store does not add content. Ordinary JS/HTML, telemetry exclusions, and vendor caching remain unchanged. This disk cache does not retain decoded objects; existing reference counts, memory budgets and disposal remain authoritative.

Verification: `node tests/asset-library.mjs`, `node tests/asset-cache-sw.cjs` pass deterministic real-model checks, exact digest rejection/repair, verified offline promotion, cap and first/repeat network counts (1/0 in the deterministic fixture). The new `node tests/asset-cache.cjs desktop` and `phone` fixtures measure actual server request counts and render the real terminal model in Chromium. Local browser launch is blocked by missing Playwright Chromium/system binary; run hosted tests for actual cache/renderer evidence. No FPS or physical-device improvement is claimed.

### Exact #274 heap attribution (diagnostic-only, unresolved)

Source `f99daca8cf8aeb344d27f536422983558b7b2475`, tree `b60df79036994c2555b803467e28def14c87a5cd`. Hosted [run 52414175031](https://github.com/zwend94/veyra-burning/actions/runs/52414175031), artifact `18101338563` (ZIP SHA-256 `9e42e0a3f10ca198fd70452906f1481d243ba2bba223e7909b3996aaa5027381`). The first desktop attempt failed all dwelling raw heap samples, including the canonical Low before upgrading. Retry passed the raw test; this is a flaky result, **not strict source acceptance**. Both attempts kept original geometry, normal keyboard input, collision, departure, other renderer ceilings and error assertions intact. Phone passed original raw gate.

The workflow pins [Playwright 1.55.1](https://raw.githubusercontent.com/microsoft/playwright/v1.55.1/packages/playwright-core/browsers.json), Chromium 140.0.7339.186. The exact [Chromium version's memory code](https://raw.githubusercontent.com/chromium/chromium/140.0.7339.186/third_party/blink/renderer/core/timing/memory_info.cc) rounds upward into quantized buckets and reuses a bucket for 20 minutes in the usual coarse mode; [WindowPerformance](https://raw.githubusercontent.com/chromium/chromium/140.0.7339.186/third_party/blink/renderer/core/timing/window_performance.cc) chooses precision based on site process locking. The exact [pinned V8 inspector revision](https://raw.githubusercontent.com/v8/v8/6d56a0bd0840ce46c80ada63f8c962bd1bb336aa/src/inspector/v8-runtime-agent-impl.cc) shows `Runtime.getHeapUsage.usedSize` and `backingStorageSize` report the same V8 numerator terms used by Blink's raw JS memory reading (live heap and external storage); the CDP sample follows the raw read, so their sum is a separate-time diagnostic rather than a shared measurement. In this fixture the first raw read occurs after `lib.cjs` ordinary Halden recovery and before Settings Low or Ashwater/detail selection; every tier and departure inherits exactly that same bucket. The fresh browser per subject avoids inter-subject cache carryover but cannot measure these tiers accurately through that coarse API. The desktop threshold 245 MiB lies between observed 242.23 and 256.54 MiB buckets.

All six successive entries below: startup, Low, Medium, High, return Low, departure. MiB, rounded to 0.01; raw value stayed fixed for each subject. CDP sums are derived from logged used and external terms, not raw gate values.

| Profile/attempt | Subject | Fixed raw | CDP used+external by stage |
|---|---|---:|---|
| Desktop 1 | Dwelling | 256.54 FAIL | 242.78, 229.01, 246.65, 241.32, 244.40, 247.38 |
| Desktop 2 | Dwelling | 227.93 pass | 224.67, 230.07, 249.92, 246.89, 244.12, 248.07 |
| Desktop 1 | Dockhand | 242.23 pass | 234.52, 235.60, 237.43, 224.50, 240.38, 250.93 |
| Desktop 2 | Dockhand | 242.23 pass | 236.72, 259.90, 234.62, 250.57, 240.61, 252.06 |
| Phone 1 | Dwelling | 242.23 pass | 241.87, 256.76, 256.78, 248.35, 236.44, 245.02 |
| Phone 1 | Dockhand | 256.54 pass | 242.32, 237.36, 230.13, 251.50, 233.16, 263.75 |

Desktop dwelling backing-storage samples in attempt 1 vs 2: startup 164.02/162.44, Low 185.73/183.99, Medium 180.24/180.25, High 181.03/181.03, return Low 179.90/179.90, departure 180.68/180.77. Desktop dockhand backing after initial Low is identical across both attempts: 179.85, 179.81, 180.47, 179.63. Identical fixed geometry/camera/device settings and stable post-transition backing do not show progressive retention attributable to the two optional model families. Four optional GLB files total 391,164 bytes; existing loader retains only bounded near-field leases and removes/uncaches/releases last references. Existing deterministic placement/cache tests and actual no-detail departure assertions remain unchanged. However some live CDP sums exceed desktop 245 / phone 260, even at original Low and departure, so the raw failure cannot fairly be waived as merely rounding. This is isolate-wide memory, not GPU or total device memory.

No source-local allocation defect attributable to the variants has been demonstrated; no runtime changes or weakened tests made. Shared boot and scene memory warrants a separate source-attributed analysis: `main.js` `buildPlaces()` eagerly initializes every city and orbit geometry before the first safe gameplay sample; that is not owned by this narrow asset patch and actual stage/source allocation proof is needed before changing it. For future authorized isolated diagnostics, preserve old raw results and the exact existing `node tests/asset-quality-visual.cjs PROFILE --single=kharuun-hab` / `dockhand` route on baseline and candidate; separately launch the same test with [Chromium's documented `--enable-precise-memory-info`](https://raw.githubusercontent.com/chromium/chromium/140.0.7339.186/content/child/runtime_features.cc) in an audit-only fixture. Retain strict caps, no forced GC, no waiting/selective sampling to chase a passing bucket, capture the original raw and current precise results at every startup/tier/departure and actual stage-local buffer ownership before optimizing. This diagnostic is not permission to replace the existing mandatory measurement. No new browser dispatch or release claim.
