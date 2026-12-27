# Central asset-library checkpoint

**Current registry and production:** actual manifest contains 93 entries at audit start. #64, #65, #70, #77, #79, #89 and #88 asset milestones are merged; #94 and #78 mount registered assets near-only. The new assigned production pipeline will supply original optimized civilization architecture, Zenith and Kharuun modules, characters and civilian craft through the existing manifest/workbench and license rules. Track actual count in [manifest](../assets/manifest.json), not historical batch counts.


Separate owner-authorized `feature/asset-library` branch, started at verified main `df426cf`, reconciled onto latest main `f148f45` with PR #62’s Valech bible. No production scene, save, input code, world geometry, vendor file, service worker, or other worker branch changed. The standalone [asset workbench](../asset-showroom.html) lets you walk through four actual asset sets, compare blockout against models, and use keyboard or touch. It never reads campaign saves. This supplies the visual asset dependency of Phase I, milestone 5 and milestone 6; it does not mark any campaign or graphical milestone accepted.

## First usable batch

- **Command:** original *provisional* crested Valech, service jacket and patched cuff; an animated relief officer; Measured Horizon relief-command flagship; walkable relay bridge with recessed workstations, warm service lights, unobstructed forward viewing aperture between structural mullions, rear doorway and witness terminal. **No franchise appearance, heraldry, ship silhouette, soundtrack or audio was used.** The model is a lightweight stylized candidate, not final cinematic character art.
- **Other sets:** modular Exchange storefront bays, civilian runabout, orbital relay courier, Kharuun wind-cut rock and sand. Two professionally authored CC0 diffuse maps from [ambientCG](https://ambientcg.com/view?id=MetalPlates016B) and [Poly Haven](https://polyhaven.com/a/sand_01), downsampled from official 1K sources to 256 px WebP, used in the bridge aisle and desert walking area. No purchases or accounts.
- **Library:** [manifest](../assets/manifest.json) records paths, byte counts, source and derived SHA-256, licences, bounds, tri/draw counts, optimization and intended use. [Credits](../assets/CREDITS.md) carries file-level terms. The original visual system remains intact when these assets are not loaded.

## Pickup contracts

Y-up, metres, floor-level origin for characters/interiors, +Z character/storefront orientation and -Z ship orientation. The original standard GLBs are portable and single-contained. This project's loader is deliberately not a generic third-party GLB importer: accepts only bounded embedded-buffer indexed triangles, up to three vertex-color materials, float or normalized 16-bit vertex colour, optional normals (none means flat shading), and supported transforms/animation. No remote references, skins, compressed meshes, morphs or embedded textures. The two WebP color maps are loaded separately. The library service fetches on demand, shares cached geometry across simultaneous instances and disposes it on last release; the showrooms swap and recycle sets. Consumers own game collision, ship specs, nav, LOD distances and animation mixers.

```js
import { acquireAsset } from './asset-library.js';
const asset = await acquireAsset('horizon-bridge'); // catch to retain existing geometry
scene.add(asset.scene);
// On exit: stop/uncache your mixer if any, then:
asset.release();
```

| Consumer | Stable IDs / coordination |
|---|---|
| Prologue PR #60 | `valechtunic`, `line-officer` (`Walk` and `Consult`), `measured-horizon` (173 m bounding length), `horizon-bridge` (20 × 16 m floor, viewing forward to -Z, open +Z doorway). Exact paths confirmed with prologue worker; procedural fallback remains until a separate integrated PR can be tested. |
| Narrative / campaign | Provisional civilian-relief silhouette follows requested low uneven mineral crests, ochre-brown skin, dark eyes and matte work clothes; `witness-terminal` has no installed mission effects. No fictional faction ownership or lore changes in assets. |
| Fleet | `relay-courier`, `witness-terminal`; optionally bridge details after integration. Asset factory returns a Three.js Group on the current r170. |
| Urban | `exchange-storefront`, `terrace-runabout`, `line-officer` as geometry/animation reference, not new collisions, traffic, placements or character canon. |
| Planets | `kharuun-wind-ledge`, `kharuun-packed-sand`. Preserve original palette and mission geometry. Elyndra stays out of scope for its future milestone. |

## License triage and later batches

[Quaternius](https://quaternius.com/packs/modularscifimegakit.html) offers an explicitly CC0 sample that may suit gridded corridors; verify exact free archive and its provenance before use. [Poly Haven](https://polyhaven.com/license) and [ambientCG](https://docs.ambientcg.com/license/) are preferred for standalone remappable assets. Kenney and OpenGameArt discovery were blocked on requested pages; no bypass. [Sketchfab](https://sketchfab.com/developers/download-api/guidelines) is per-model attribution/licence and may be gated. Do not add [Fab Standard](https://www.fab.com/eula) or [CGTrader Royalty Free](https://help.cgtrader.com/hc/en-us/articles/360015124437-Royalty-Free-License) raw models to the public repo because they restrict standalone redistribution. [Mixamo](https://helpx.adobe.com/creative-cloud/faq/mixamo-faq.html) requires an Adobe ID; game use guidance is not raw animation redistribution permission. No uploads, payments, account use or implied premium purchase approvals.

Highest-value later work: professionally authored original rig/face and animation retargeting for Valech, parametric crew variants, modular hangar furniture, Listener resonator and Hush interaction props, Kharuun settlement kit, far-traffic instancing, and optionally original non-musical environmental audio (mechanical air/relay/cloth cues). Do not buy assets without approval; any paid art brief should require commercial redistribution in the public source, proof of authorship and agreed WebGL budgets. Earlier commissioned original art is preferred to franchise-adjacent storefronts and lots of generic inventory.

## Acceptance and recovery

Observed: all 11 files and 544,004 payload bytes validated; 9 original GLBs and 2 separately credited WebPs. Bridge uses 314,638 compressed asset bytes, 7,200 model triangles and 16 model draws before scene overhead. Fleet 108,732 / 1,860 / 6, Exchange 168,412 / 4,524 / 12, Kharuun 88,050 / 1,220 / 6. These are Node geometry/storage checks, not GPU metrics. A matched Blender CPU still of the blockout and authored room verified model composition and showed the forward window and crew silhouettes. It is **offline GLB evidence**, not a gameplay screenshot or mobile-performance pass. The hardware browser test attempted launch but Chromium and its Chrome fallback were absent (no browser installed or downloaded); desktop/mobile screenshots remain pending.

`node tools/build-asset-library.mjs && node tools/update-asset-manifest.mjs` rebuilds originals and refreshes hashes. External compressed maps are retained and their official sources and source hashes are recorded. The isolated workbench has a geometry-only per-visible-set ceiling of 350 KiB, 10k model triangles, and 24 draws before environment overhead; its capture test caps the actual scene at 15k triangles/36 draws. Main budget values are unchanged.

1. `node tests/asset-library.mjs` checks real GLB structures, exact bounds, motion, all payload sizes and hashes, malformed documents, blocked remote buffers, actual refcount disposal, scene budgets and walking/collision.
2. Serve by `python3 -m http.server 8080` then open `/asset-showroom.html` (query `?scene=bridge&mode=before` selects blockout). W/A/S/D, arrows or touch buttons to walk, drag to look, and switch sets or before/after. Verify storefront scale, shaded windows, matte cloth, dialogue-scale appearance and hard edges. Browser test: `VB_HARDWARE=1 node tests/asset-showroom.cjs`. It records matching desktop/mobile screenshots and resets browser per viewport. Real iPhone/iPad play, browser resource counts, screenshot inspection and live hardware performance remain pending.
3. For a later main-scene integration, inspect same-pose baseline and candidate street/bridge/flight images at all quality levels, test collision/controls/free travel and call `VB_HARDWARE=1 node tests/budget.cjs phone` and `VB_HARDWARE=1 node tests/budget.cjs desktop` without changing ceilings. Retain procedural fallbacks and change main-game credits only in the integrated PR. Exit/cancel unloads the showroom GLBs; deleting the isolated page removes this demo without changing gameplay.

This PR is an asset and isolated composition checkpoint, not release approval or any automatic dependency merge.

## Phase 2: reusable asset families (branch `feature/asset-fidelity-phase-2`)

Workbench only. No gameplay, save, collision or live-prologue code changed; the prologue still draws its procedural bridge. The one shared file the live game uses, `js/asset-library.js`, only accepts more than before.

### Pipeline

1. **Shape.** Props with bevelled or swept forms start as Claude 3D Builds (Partdown) designs: `tools/cad/generate.py` writes `tools/cad/designs/`, one part per colour role. Ship shells, architecture and settlement pieces use `tools/asset-shapes.mjs`, because single faces cost two triangles and a solid modeller cannot make them.
2. **Export.** 3D Builds exports STEP, STL, 3MF and DXF, **not GLB**, and STL carries no colour. One STL per role is committed under `tools/cad/stl/`. Rebuilding those STL files needs the 3D Builds kernel, which is not in this repository; everything after them runs with Node alone.
3. **Convert.** `tools/build-cad-assets.mjs` turns millimetres, Z up into metres, Y up, colours each role, bakes a height shade and adds screen readouts and the hologram.
4. **Register.** `tools/asset-registry.mjs` holds id, path and use; the manifest adds bytes, hash, bounds, collision box and level of detail.

```
node tools/build-asset-library.mjs && node tools/build-cad-assets.mjs && node tools/build-bridge-assets.mjs && node tools/build-kit-assets.mjs && node tools/update-asset-manifest.mjs
```

`tools/asset-profile.mjs` is the one GLB writer. The nine earlier models kept their bytes when it was split out; `horizon-bridge` is now built by `tools/build-bridge-assets.mjs`.

### Models

| Family | Id | Triangles | Bytes | Source |
|---|---|---|---|---|
| architecture | `facade-bay` | 344 | 11,316 | shape kit |
| architecture | `facade-bay-shop` | 406 | 12,588 | shape kit |
| architecture | `skywalk-span` | 384 | 11,188 | shape kit |
| architecture | `storefront-provisions` | 174 | 7,612 | shape kit |
| consoles | `command-console` | 1,004 | 40,172 | 3D Builds |
| consoles | `holo-table` | 766 | 20,172 | 3D Builds |
| consoles | `station-compact` | 252 | 12,404 | 3D Builds |
| consoles | `station-helm` | 294 | 13,964 | 3D Builds |
| consoles | `station-twin` | 318 | 14,752 | 3D Builds |
| furniture | `cargo-crate` | 156 | 8,220 | 3D Builds |
| furniture | `command-chair` | 260 | 11,740 | 3D Builds |
| industrial | `pump-skid` | 556 | 20,620 | 3D Builds |
| kharuun | `kharuun-condenser` | 370 | 10,872 | shape kit |
| kharuun | `kharuun-hab` | 192 | 6,612 | shape kit |
| kharuun | `kharuun-scrub` | 356 | 9,672 | shape kit |
| kharuun | `kharuun-stall` | 545 | 12,980 | shape kit |
| lighting | `deck-lamp` | 176 | 6,168 | shape kit |
| spacecraft-interiors | `bridge-dressing` | 2,322 | 53,484 | shape kit |
| spacecraft-interiors | `bulkhead-door` | 214 | 12,036 | shape kit |
| spacecraft-interiors | `corridor-section` | 284 | 10,192 | shape kit |
| spacecraft-interiors | `horizon-bridge` | 950 | 29,980 | shape kit |

**Conventions.** Metres, +Y up, fronts +Z (the bridge shell views toward -Z), origin on the floor at the middle. `skywalk-span` has its deck top at y=0. No UVs or textures. Each manifest collision box is the model's bounds; shells, the corridor, the door, the span and the scrub have `none`, so their consumer builds its own. The only level-of-detail pair is the hero `command-console` and the three stations.

**Animation.** `bulkhead-door` has a `Cycle` clip that moves two leaf nodes.

### Budgets

Every set stays inside the existing workbench ceilings (10,000 model triangles, 24 draws, 350 KiB). The bridge: 9,272 triangles, 20 draws, 303,266 bytes; before it was 7,200, 16 and 314,638. The two characters are 5,904 of those triangles, which is why the furnishings are one baked file.

### Valech's flagship, bridge and cast

Ids, clips, placements and what gameplay has to do to use them: [asset integration](ASSET_INTEGRATION.md). `valech-command` and `officer-quill` are rigid jointed figures (`tools/build-cast-assets.mjs`), about 4,200 triangles each; they do not use skinning. `measured-horizon-capital` is the close-range flagship and carries no weapon geometry. `tests/asset-library.mjs` casts rays along the prologue's own camera shots, read from `js/prologue-bridge.js`, and fails if the bridge models block Valech, the officer or the two returns.

### City, Kharuun, orbital and interior kits

Written directly with the shape kit: `tools/build-city-assets.mjs`, `build-kharuun-assets.mjs`, `build-orbital-assets.mjs` and `build-interior-assets.mjs`. Rebuild everything with each `tools/build-*.mjs` and then `tools/update-asset-manifest.mjs`. Ids and placement are in [asset integration](ASSET_INTEGRATION.md). The workbench sets show one or a few of each module; frame cost of a whole district is unmeasured.

### Characters from outside (investigated, nothing downloaded)

The profile rejects skinned meshes, and CAD solids have no skeleton, so no character changed. Candidates read on 2026-12-27: Quaternius [Universal Base Characters](https://quaternius.com/packs/universalbasecharacters.html) (CC0, humanoid rig, glTF, the page says about 13,000 triangles on average) and [Universal Animation Library](https://quaternius.com/packs/universalanimationlibrary.html) (CC0, part of it free). Using them needs skin support in the loader, a triangle reduction, and a check against the Valech bible; verify the free archive and its licence file before adding anything.

### Not verified

- A physical phone or GPU: every capture here is software WebGL, so there is no frame-time figure.
- Integration into the live game, including a camera-safe swap of the prologue bridge.
