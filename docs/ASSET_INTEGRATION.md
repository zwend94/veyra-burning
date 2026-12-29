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
| Listener gate | 2516 / 3676 / 4340 | 3 / 3 / 3 | 48 m |
| Zenith civic crown | 272 / 948 / 3476 | 2 / 2 / 2 | 650 m |
| Chandra civic arcade | 216 / 466 / 666 | 3 / 3 / 3 | 20 m |
| Ashwater market vendor | 4200 / 4404 / 5348 | 9 / 9 / 9 | 12 m |
| Witness terminal | 96 / 252 / 540 | 2 / 2 / 2 | 12 m |

The existing native builders author these variants (see registry source references). Original IDs, provenance, palette, bounds, collision and exact animation tracks remain canonical. `js/asset-quality.js` is the explicit resolver; `placeAssets` only changes its visual lease, with an 18% exit margin, altitude-aware detail distance, no old collider gap or duplicated active model, and preservation of the current animation phase. A failed detail retains (or loads) the canonical original; canceled requests release late arrivals. The shared library's existing byte, geometry, draw, resident and concurrency caps remain unchanged. No new textures or shaders are added. Models not registered here are not silently upgraded. Direct exhibit/cinematic consumers retain their explicit canonical model selection rather than unexpectedly altering their compositions.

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

### Graphics follow-up staging on coordinator candidate (not released)

Exact source-pinned staged assets below are selectively integrated over coordinator #274 f99daca8, retaining the original Low models for Cinder and Listener nave after their separate strict acceptance blockers. No combined rendered acceptance is claimed. Gate and civic crown have exact asset evidence from the source-pinned #280 audit; arcade, market vendor and witness terminal are native deterministic proof only. The old unsupported freighter and nave detail remain recoverable in their original source branches.

### Independently extracted gate and civic crown scope (branch-only, not released)

Exact original #279 native gate and Zenith crown geometry and `fleet-detail.js` are preserved byte-for-byte, using the same shared quality resolver from the independently extracted dwelling/dockhand core. Gate 2,516/3,676/4,340 triangles and three draws; civic crown merged fit 7,124/7,800/10,328 triangles in the same two draw batches. Original low model bytes, location, placements, collider and station route remain canonical. The nave model remains its original base geometry at every tier; the separately authored nave and corrected Crooked Lantern are retained on #279 and #271, not emitted by this branch. The unchanged native simultaneous court cap is satisfied by actual Low/Medium/High 13,522/14,682/15,346 triangles, 26 draws, 203,596/220,752/232,372 bytes (original <18,000/≤30/<400,000). Native collision, quiet practice and campaign route tests remain intact; original fleet geometry, ownership, dock route, live swap, failure, disposal and cancellation tests pass. No new shader/texture.

The exact source-pinned [#280 audit 52410039798](https://github.com/zwend94/veyra-burning/actions/runs/52410039798) on #279 observed gate and crown candidate actual native tier geometry on desktop/phone under all original resource ceilings, ordinary input/actual flight, preserved collision, and Zenith's old merged buffers retired once each swap and departure. Gate screenshots show modeled arch bands and metal relief (phone clear; Medium desktop crowd obscures part); crown is localized subtle frame/observation trim, not a station redesign. Existing nave camera at x232,y1.65,z12 failed unchanged draws in baseline and candidate (baseline 230 Low/248 Medium/High; candidate 228–230/246–248), unrelated to extra tier draw count, and remains an unresolved native performance gate. No claim of a full #279 pass or a fresh combined-tree render; exact proven geometry evidence is retained for coordinator disposition and future narrow acceptance. No merge or deployment from this branch.

### Independent staged civic arcade quality (not released)

The existing native Chandra Ceramic Exchange's two original arcade placements and the shared Highwater public garden pair receive near-field (20m) authored pilaster fluting, ivory/jade fascia, bronze capitals and real coffer relief. Low/Medium/High 216/466/666 triangles, 6,472/11,516/15,916 bytes and exactly three material draws, all inside the existing regional 16 KiB/<9m/≤3 draws cap. Base GLB bytes, facing, original exact bound and source placement/collision descriptors unchanged. Every base triangle position remains byte-exact in both variants, and additional vertices are within the existing physical column boxes or above 4.03m overhead. No new obstacle, surface, route, shop or regional content. Native deterministic Chandra market five-model sum 2,298/2,798/3,198 triangles and 15 draws at all actual tiers; Highwater 1,761/2,261/2,661 triangles, 13 draws each, 42,764/52,852/61,652 bytes, original shared residency unchanged. Original Chandra static 64,121 triangles/9 draws (<65k/<10), route, commerce, save and lease departure checks pass. `node tests/chandra-ceramic-browser.cjs desktop --quality` and `phone --quality` add optional matched native arcade visual comparison to the unchanged actual commerce route; `node tests/kharuun-highwater-browser.cjs desktop` and `phone` verify shared actual native use and original budget. No rendered claim or new hosted run yet. Independent branch from proven dwelling/dockhand core; no parallel regional activity source files changed.

### Staged native Ashwater merchant fidelity (not released)

The existing opening Valech actor is already a specialized 25,784-triangle, 6-draw, 564,820-byte skinned close-up mesh against the 28k/640 KiB limits, so that rig is not expanded. Cinder's simultaneous local guard leaves no meaningful surplus for another named actor after the corrective ship pass; no Cinder actor is modified. The existing Ashwater market-vendor is an independently integrated civilian visual (not a new dialogue, merchant registry or actor identity). Its original 4,200-triangle Low GLB, all clip tracks and exact envelope remain unchanged. Medium 4,404 triangles / 137,244 bytes and High 5,348 / 165,904 use the same nine material/node batches and authored dimensional apron folds, layered teal head-wrap, berry garment seams, tactile clasp and closer cheek/jaw detail. No extra textures. Live nearby tier selection is the existing shared resolver at 12 m, and the actual native placement regression checks original pose phase, collider, sole active lease and departure. The source checkpoint is stacked on #279, requiring the corrected #271 parent reconciliation before review; rendered acceptance remains pending, including an unobstructed ordinary side/front view of the real market stall, actual original quality toggles and unchanged desktop/mobile budgets. No PR, merge or deployment yet.

### Independent staged witness-terminal quality (not released)

The actual player remains the original procedurally generated jointed rig with existing equipment/cloth lifecycle and fixed hero geometry; replacing it with the rigid GLB library profile would require a shared consumer/animation rewrite, so this checkpoint leaves player and cinematics unchanged. The existing native `witness-terminal` in Copper Ledger's public witness/store room and other approved sites receives modeled controls, panel seams and recessed service grille through the shared 12 m quality manager. Low/Medium/High: 96/252/540 triangles, 9,632/21,816/42,628 bytes, two draws, exact original surveyed bounds/collider, no new material or interaction. Actual simultaneous native Copper Ledger four-model set High 1,797 triangles, 10 draws, 84,448 bytes within unchanged original 2,000/12/512 KiB caps. Existing local test checks all three real visible tiers, canonical route/clearance and lease eviction. Run existing `node tests/kharuun-copper-interior.cjs desktop` and `phone` original ordinary store/boarding/departure requirements plus source-pinned matched close terminal screenshots/quality swaps/strict resource measurements before review. No source-specific visual acceptance, PR, merge, or deployment yet. Independent branch from corrected #271; other asset branches can reconcile without new renderer or player lifecycle.


#### Combined staging record

This branch selectively imports exact authored GLB digests from gate/crown `018841fe`, civic arcade `0d0ada11`, market vendor `72f16784`, and witness terminal `29560861` onto the read-only coordinator candidate `f99daca8`. All 142 prior manifest rows, all corresponding SHA-256 file hashes and all previous utilization records match exactly; 10 new rows produce 152 total entries. No optional Cinder or nave variants are registered or shipped. Source-pinned earlier evidence above is preserved; the independent branch wording describes those historical checkpoints.

Focused combined native checks (all passed): `asset-library.mjs`, `asset-places.mjs`, `asset-index.mjs`, `halden-sanctuary.mjs`, `fleet-detail.mjs`, `chandra.mjs`, `cinder-crew.mjs`. The existing Chandra static scene now measures 64,225 triangles / 9 draws with other coordinator changes (original <65k/<10 ceiling unchanged); campaign, save, commerce and orbital route checks passed. Cinder remains 7,126 triangles / 13 draws / 212,608 bytes in every tier; actual Court High 15,346 triangles / 26 draws / 232,372 bytes; Highwater 2,661 triangles / 13 draws; Copper 1,797 / 10 draws; crown fits 10,328 triangles / 2 merged draws; all canonical collision/animation/lifecycle assertions intact.

Remaining: exact-source combined browser/hardware visual proof, including desktop/phone `node tests/asset-quality-visual.cjs PROFILE --single=listener-gate`, `--single=zenith-crown-spire`, and `--single=market-vendor` (compare baseline canonical High with candidate Low/Medium/High/return, fixed ordinary scene camera, actual input and original strict budgets), ceramic/Highwater checks above, and actual matched witness terminal view plus original Copper route. No additional hosted job, PR, merge or deployment initiated. The excluded nave draw overage and freighter raw heap remain separately unresolved.

### Native world-avatar visual quality (staged, not released)

This isolated implementation starts from coordinator candidate `f99daca8`, not the other pending visual branches. It applies only to the actual present-day world player; no new actor, gameplay behavior, save field, GLB, shader, equipment or cinematic change. The original procedural rig, articulated joints, existing equipment, pose/animation state, moving hip cloth, collision capsule, and original Low geometry are unchanged.

- Medium authors actual shaped jacket construction, rear pack/layered service housing and higher-resolution head/scalp geometry in the existing static torso/head meshes.
- High adds modeled recessed enclosure grille, pack-cylinder saddles, additional dimensional garment seams and contoured face/hair detail. Original silhouette, appearance, material and existing attachments remain intact; rear views matter because the player ordinarily follows behind the avatar.
- A private per-rig quality owner swaps only those two existing mesh geometry references. The original templates remain canonical (and shared with unmodified previews/cinematics); the two active replacement buffers are exact-indexed using the existing immutable geometry indexing algorithm. Old owned buffers retire once at downgrade, hidden ship boarding, prologue suppression or wardrobe replacement. No quality change calls `dressHero` or replaces rig/attachment objects. No per-frame geometry creation at steady quality. The maximum simultaneously active geometry pair is bounded to 160 KiB and +900 triangles over original. These are **new patch-local safeguards**, not modified or substituted whole-scene thresholds. During synchronous quality substitution the old and candidate pair may temporarily coexist; both are bounded and the old pair is disposed immediately upon successful swap. No added draw or texture.

Deterministic proof, original coordinator base and ordinary equipped rig: Low/Medium/High 7,668 / 7,904 / 8,548 visible triangles, exactly 18 draws each, and 828,144 / 631,692 / 658,344 active visible vertex/index bytes. Exact indexing reduces active upload footprint despite the higher detail (it does not imply measured renderer heap). Original unenhanced Low returns exactly. Twelve existing wardrobe looks validated at both tiers with max 123,528 owned bytes. Existing tests verify exact original joints, transform/pose and animation owner, equipment attachment identity, moving cloth positions, original torso vertex prefix, unmodified shared canonical geometries, finite bounds, original saves, two disposal events each transition, no steady-state recreation, prologue/hidden suppression and actual wardrobe replacement. `node tests/equipment-appearance.mjs`, `node tests/saves.mjs`, `node tests/prologue.mjs` passed; JS syntax checks passed.

Outstanding: actual rendered proof and unchanged whole-scene resource acceptance, not inferred from triangle counts. Run `node tests/hero-native-quality.cjs desktop` and `node tests/hero-native-quality.cjs phone` on the exact staged source, and copy the same fixture alone into its exact baseline worktree with the `--baseline` argument. The fixture uses ordinary keyboard/touch movement in actual Halden recovery, visible Settings Low→Medium→High→Low, unobstructed real front/rear player-height views, original mesh/capsule identities, original raw resource limits, and CDP diagnostics without forced GC. Review matched screenshots for perceptible garment/pack and face improvements and compare with existing desktop/mobile requirements; separately use physical hardware when available. No animation pose or rendering object is injected into the native scene. Existing browser binary is unavailable locally; no new hosted job, PR, merge or deployment initiated. No rendered or hardware claim yet.
