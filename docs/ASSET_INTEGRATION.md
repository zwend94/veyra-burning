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

Every registered model and variant must meet the [Low minimum fidelity](VISUAL_STANDARDS.md#low-minimum-fidelity-permanent) and its validation rules.

The settings are not a model LOD alias: the base library GLBs are byte-identical at Low, and explicitly registered Medium/High detail variants provide actual additional geometry within the original visual/collision envelope. The first supported native families are:

| Canonical asset | Low / Medium / High triangles | Draws per tier | Detail entry radius |
|---|---:|---:|---:|
| Kharuun dwelling | 192 / 648 / 1736 | 2 / 2 / 2 | 36 m |
| Dockhand | 4284 / 4476 / 5504 | 9 / 9 / 9 | 12 m |
| Crooked Lantern civilian courier | 1380 / 1540 / 1686 | 3 / 3 / 3 | 30 m |

The existing builders produce these with `--quality-variants`. Original IDs, provenance, palette, bounds, collision and exact animation tracks remain canonical. `js/asset-quality.js` is the explicit resolver; `placeAssets` only changes its visual lease, with an 18% exit margin, altitude-aware detail distance, no old collider gap or duplicated active model, and preservation of the current animation phase. A failed detail retains (or loads) the canonical original; canceled requests release late arrivals. The shared library's existing byte, geometry, draw, resident and concurrency caps remain unchanged. No new textures or shaders are added. Models not registered here are not silently upgraded. Direct exhibit/cinematic consumers retain their explicit canonical model selection rather than unexpectedly altering their compositions.

Focused deterministic checks: `node tests/asset-library.mjs` and `node tests/asset-places.mjs` validate manifest digests, unchanged envelope/draw counts, all clip tracks, visual swap/canonical collision, late cancellation, downgrade and fallback/disposal. The actual native matched quality audit uses `node tests/asset-quality-visual.cjs desktop` and `node tests/asset-quality-visual.cjs phone` through visible Settings controls and ordinary movement, with unchanged resource limits and screenshot inspection. Physical-device visual/performance acceptance is separate.

Actual hosted matched evidence at runtime source `1cc8753` and baseline `23ffc9a`: first [audit 52405225764](https://github.com/zwend94/veyra-burning/actions/runs/52405225764) failed the original desktop 245 MB raw heap gate (candidate 256.5 MB, baseline 272.8 MB on every sample), and the dockhand camera was obstructed. Both problems were preserved, then isolated without threshold changes or forced GC. The corrected [audit 52406308418](https://github.com/zwend94/veyra-burning/actions/runs/52406308418) passed desktop and phone with one fresh browser per real native scene, identical baseline/candidate Low→Medium→High→Low settings sequence, normal input, ordinary game-time settling/departure and full unobstructed actor view. Candidate worst raw heap 242.2 MB on each profile (<245/260); desktop/phone worst draws 132/152, ktris 1339/1347, geometries 92/103 and textures 24/24. The exact CDP Runtime.getHeapUsage diagnostic separately measured variable used heap (roughly 40–73 MB at candidate tier samples) and comparable backing storage over the same baseline/candidate route; no progressive retention signal from this scoped route. The existing same-source 75-view desktop budget also passed with identical coarse 242.2 MB across all scenes, illustrating why the first repeated bucket was not attributable to the new assets. The new native fixture keeps the original raw measurement, limits and release assertions; pre-existing multi-scene budget and asset lifecycle tests are unchanged. Both screenshot sets show actual modeled dwelling awning/shutters/roof ribs, full dockhand workwear/face refinements, and the initial freighter prototype cargo fittings; those freighter images remain historical prototype evidence only after the local-budget correction below. Deterministic Integration validation 30/30; broader selected urban/metro/Collegium fixtures remain independently unresolved, no full release or physical-device claim.


**Cinder simultaneous local cap correction (2026-12-28).** The first freighter prototype met the exact whole-scene browser ceilings but the existing Cinder local <7,500 triangle / <224 KiB / ≤13 draw assertion measured only canonical registry IDs. Actual concurrent freight + both visible speech actors at High would have totaled 10,630 triangles. Do not treat this as an exemption. Reauthored only the optional variants: 1,380 / 1,540 / 1,686 freighter triangles with the original full Low hull unchanged and added readable cargo frame ribs, mounted roof straps and surface fittings using only attached visible faces. Actual combined native three-lease Low/Medium/High: 7,126 / 7,286 / 7,432 triangles, 212,608 / 216,128 / 219,728 bytes, exactly 13 draws, all inside original local limits. `node tests/cinder-crew.mjs` now measures those **actual** simultaneously visible native meshes, complete original actor prompts and return-to-Low, not just manifest entries. Existing whole-scene limits remain unchanged. New source-pinned native freighter screenshots/strict browser acceptance pending; prior 4,884-triangle prototype screenshots are not evidence for this corrected geometry.

**Freighter split-out: preserved blocked scope.** Corrected original candidate `6972cd31` and its exact [Cinder audit 52410955395](https://github.com/zwend94/veyra-burning/actions/runs/52410955395) retain both additional original freighter tier assets, the actual 7,126/7,286/7,432 triangle simultaneous three-model guard, handles and screenshots. Corrected actual phone passed at every unchanged strict ceiling. Desktop raw heap failed (256.54 MB at startup and all later tier samples, even canonical Low). CDP same-route used/backing remained comparable and no progressive retained allocation was demonstrated, but the raw gate is not waived. The previously merged core release included only the previously passing dwelling/dockhand source-proven tier assets, exact original Low bytes, and original canonical Cinder model at every quality. It retains the actual all-through-quality simultaneous Cinder guard, both actors and interaction/pose/collision checks. Do not interpret the preserved historical prototype or corrected freighter screenshots as shipped by that earlier core release.

Preflight (2026-12-28 22:56 UTC): fal's live read-only image-to-3D model search returned Seed3D 3.0 and Hunyuan 3D v3.6 (the latter $1.30 image-to-3D/$1.40 text-to-3D per job); free-availability query returned Unknown tool. Magnific live start returned Free tier and 3D generation discoverable, but it does not establish a free shape-preserving rig/clip workflow. The narrow GLB loader requires existing bounds, material groups, animation nodes and validated economy; an unverified externally generated mesh would change the exact original asset and require costly retopology/retargeting. The owner-authorized native original builders were therefore used directly, preserving identity/mesh performance; no source upload, generated provider job, spend or credits consumed. Existing #223 finish applies by canonical asset family across all tiers; no invented plugin output.

### Forge variants

Ten more models have Medium and High variants made by the shared generators in `tools/forge`: cargo tug, Elyndra monitoring skiff, docking arm, station hub, habitat ring, hangar bay, corner store shell, transit shelter, Zenith dining booth and cargo crate. [The forge record](asset-fidelity/forge/README.md) has the costs, pictures, limits and the steps for adding a model. The Dominion Quarter draws its models as shared instances, so `js/metro.js` swaps in detail for the nearest copy of each only, inside the district's existing triangle allowance; ordinary models always come first.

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

## Halden frontage kit

Six street-front bays with recessed, stocked interiors and medium and high detail: `frontage-residence`, `frontage-grocer`, `frontage-provisions`, `frontage-teahouse`, `frontage-repair`, `frontage-clothier`. Furnished rooms: `room-teahouse`, `room-workshop`, `room-quarters`. Kharuun fronts: `kharuun-front-dwelling`, `-water`, `-salvage`, `-spice`. Civilian craft: `civic-skycab`, `freight-hauler`, `crew-bus`. Civilians: `civilian-porter`, `civilian-elder`, `civilian-mechanic`, `civilian-scholar`. Envelopes, swaps, costs and renders: [frontage kit](asset-fidelity/frontage/README.md). Four shop bays, the hauler, the bus and the sky cab stand on Veyra's port-to-market street; the rest are not placed yet.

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

Ids must be unique; the builder stops on a repeat.

### Partitioned catalogues: the registration contract

The base manifest is full (256 of 256 rows) and stays that way. New production rows go in a catalogue of their own.

- **Register** in your own `tools/registry/<name>.mjs` and export `shard`, named `<planet or family>[-<scope>]` in lower case: `kharuun-props`, `veyra-orbit-vehicles`. It may be a function of the row, to keep some rows in the base list (see `tools/registry/forge.mjs`). Then run `node tools/update-asset-manifest.mjs`. Never edit the generated files.
- **Generated:** `assets/manifest-<shard>.json`, its digest in the base manifest, and `assets/catalogue-index.json`, which maps each partitioned ID to its file.
- **Using an ID** needs nothing new. `acquireAsset`, `placeAssets`, package catalogues and quality tiers load the one catalogue that holds it. The index is read only when an ID is not already in memory.
- **Reading rows yourself:** pass the IDs, `assetManifest([id, variantId])`. A bare `assetManifest()` returns only what is already loaded, so code that caches that list will miss partitioned rows (`js/metro.js`, `js/concord-rows.js` and `js/chandra.js` still do).
- **Limits** are unchanged and apply per file: 256 rows and 1 MiB. Split a catalogue that would pass them. Resident models, leases, bytes and triangles keep their own limits.
- **Quality tiers** may live in a different catalogue from the model they stand in for.
- IDs never change when a row moves between catalogues, so saves are unaffected.
- **Not yet done:** rows of a visited catalogue stay in memory until the page closes.

## Imported CC0 props

Twelve Poly Haven models are converted by Blender into the same textureless
profile, with Medium and High tiers, in `manifest-workshop-props`. The
[intake record](../tools/intake/README.md) has the commands, how to add one and
what the conversion loses. They stand in the Footings (`FOOTINGS_PROPS`).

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

### Listening Court and Zenith native quality follow-up (stacked)

The Halden Court Listener gate and nave and the named Zenith civic observation crown have original authored quality geometry from their existing builders. Their exact canonical model envelopes, facing, original base bytes, material draw counts, plan-owned collision and routes remain unchanged. Gate: 2,516/3,676/4,340 triangles (3 draws); nave: 1,356/2,484/3,588 (2 draws); crown: 272/948/3,476 (2 draws). No new textures. The first unsimplified court pair exceeded the established 18,000 simultaneous GLB triangle cap, so microscopic bevels, hidden faceting and repeated narrow rings were simplified in the **added** geometry; actual combined High remains 17,578 triangles, 26 draws, 271,428 bytes within the original local 18k/30/400k caps, without changing the shell or original model bytes. The existing deterministic route, save and quiet-practice requirements remain unchanged.

The native gate and hall use the existing shared near-field visual resolver at 48/34 m. Zenith quality streams only the named civic station's crown within 650 m (same 18% exit hysteresis), not other hulls using the canonical crown. The existing merged visual fit is 7,124/7,800/10,328 triangles in the same two owned solid/glow batches. It retains the previous complete visible station fittings until a validated new set is ready, retires replaced geometry exactly once, and releases all temporary model leases even when canceled or unavailable. The same core hull and docking route remains canonical. The deterministic `tests/fleet-detail.mjs`, `tests/halden-sanctuary.mjs`, `tests/asset-library.mjs` and `tests/asset-places.mjs` exercise the actual geometry and lifecycle. Run `node tests/asset-quality-visual.cjs desktop --single=listener-gate`, `--single=listener-hall`, and `--single=zenith-crown-spire` (repeat phone) for source-pinned actual quality/collision/flight departure and resource evidence. These three additional subjects join the existing suite without changing any original limit. Hosted comparison/screenshots and physical-device acceptance remain distinct pending checks.

**Reconciled tier candidate status:** The retained Listener and Zenith tier geometry remains isolated source work pending exact renderer acceptance. The previous nave diagnostic measured 230 baseline draws and 246–248 candidate Medium/High, above unchanged 210/225 draw budgets. Gate and Crown independently had passing scoped evidence; the nave must not be called resource-accepted. The corrected Crooked Lantern preserves the prior failed desktop raw heap evidence and local simultaneous budget assertion above. No acceptance threshold or prior failure is waived.
