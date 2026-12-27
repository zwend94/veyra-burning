# Central asset-library checkpoint

Separate owner-authorized `feature/asset-library` branch, started at verified main `df426cf`, reconciled onto latest main `f148f45` with PR #62’s Valech bible. No production scene, save, input code, world geometry, vendor file, service worker, or other worker branch changed. The standalone [asset workbench](../asset-showroom.html) lets you walk through four actual asset sets, compare blockout against models, and use keyboard or touch. It never reads campaign saves. This supplies the visual asset dependency of Phase I, milestone 5 and milestone 6; it does not mark any campaign or graphical milestone accepted.

## First usable batch

- **Command:** original *provisional* crested Valech, service jacket and patched cuff; an animated relief officer; Measured Horizon relief-command flagship; walkable relay bridge with recessed workstations, warm service lights, unobstructed forward viewing aperture between structural mullions, rear doorway and witness terminal. **No franchise appearance, heraldry, ship silhouette, soundtrack or audio was used.** The model is a lightweight stylized candidate, not final cinematic character art.
- **Other sets:** modular Exchange storefront bays, civilian runabout, orbital relay courier, Kharuun wind-cut rock and sand. Two professionally authored CC0 diffuse maps from [ambientCG](https://ambientcg.com/view?id=MetalPlates016B) and [Poly Haven](https://polyhaven.com/a/sand_01), downsampled from official 1K sources to 256 px WebP, used in the bridge aisle and desert walking area. No purchases or accounts.
- **Library:** [manifest](../assets/manifest.json) records paths, byte counts, source and derived SHA-256, licences, bounds, tri/draw counts, optimization and intended use. [Credits](../assets/CREDITS.md) carries file-level terms. The original visual system remains intact when these assets are not loaded.

## Pickup contracts

Y-up, metres, floor-level origin for characters/interiors, +Z character/storefront orientation and -Z ship orientation. The original standard GLBs are portable and single-contained. This project's loader is deliberately not a generic third-party GLB importer: accepts only bounded embedded-buffer indexed triangles, two vertex-color materials, and supported transforms/animation. No remote references, skins, compressed meshes, morphs or embedded textures. The two WebP color maps are loaded separately. The library service fetches on demand, shares cached geometry across simultaneous instances and disposes it on last release; the showrooms swap and recycle sets. Consumers own game collision, ship specs, nav, LOD distances and animation mixers.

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
