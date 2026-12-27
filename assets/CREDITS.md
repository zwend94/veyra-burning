# Asset credits and rules

Every file under `assets/` has a row below. A file without one is not used or released.

## What may be added

- **Licences:** CC0 or public domain preferred. CC BY (3.0 or 4.0), MIT, Apache 2.0 and OFL are allowed. Nothing marked NC, ND or SA, nothing GPL, nothing "free for personal use", and nothing whose licence is not stated on the source page. The game has a commercial plan.
- **Source:** a public page that states the author and the licence, downloadable without an account, payment or accepting terms on the user's behalf. A site that refuses automated requests is left alone.
- **Originality:** the rules in `CONTRACT.md` apply to assets too. Nothing from or imitating a franchise, however it is licensed.
- **Formats:** glTF binary (`.glb`), PNG, JPEG, WebP, OGG, MP3. No scripts, executables or SVG.
- **Size:** as small as the use needs. It must stay inside the budgets in `tests/budget.cjs`.

## Before release

- CC BY, MIT, Apache and OFL require credit or the licence text where players get it: put it on an in-game screen. This file is not deployed.
- The first asset in the main game also makes the line "All models, sound and music are generated in code" in `js/ui.js` untrue: change it then.
- The isolated workbench uses a strict project-profile GLB loader without touching vendor code. A general third-party model loader, if required, is vendored by the lead only.

## Assets

| File | Title | Author | Licence | Source page | Added |
|---|---|---|---|---|---|
| `characters/valech-civilian.glb` | Valech civilian command prototype | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-asset-library.mjs) | 2026-12-27 |
| `characters/line-officer.glb` | Relay watch officer | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-asset-library.mjs) | 2026-12-27 |
| `ships/measured-horizon.glb` | Measured Horizon relief flagship | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-asset-library.mjs) | 2026-12-27 |
| `interiors/horizon-bridge.glb` | Relay command bridge | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-asset-library.mjs) | 2026-12-27 |
| `buildings/exchange-storefront.glb` | Exchange storefront bay | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-asset-library.mjs) | 2026-12-27 |
| `ships/relay-courier.glb` | Relay courier | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-asset-library.mjs) | 2026-12-27 |
| `vehicles/terrace-runabout.glb` | Terrace utility runabout | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-asset-library.mjs) | 2026-12-27 |
| `environments/kharuun-wind-ledge.glb` | Kharuun wind-cut ledge | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-asset-library.mjs) | 2026-12-27 |
| `props/witness-terminal.glb` | Quiet Works witness terminal | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-asset-library.mjs) | 2026-12-27 |
| `textures/relay-brushed-panels.webp` | Metal Plates 016B, downsampled diffuse | Lennart Demes / ambientCG | [CC0-1.0](https://docs.ambientcg.com/license/) | [Metal Plates 016 B](https://ambientcg.com/view?id=MetalPlates016B) | 2026-12-27 |
| `textures/kharuun-packed-sand.webp` | Sand 01, downsampled diffuse | Rob Tuytel / Poly Haven | [CC0-1.0](https://polyhaven.com/license) | [Sand 01](https://polyhaven.com/a/sand_01) | 2026-12-27 |
| `manifest.json` | Library provenance, limits and identifiers | Veyra Burning contributors | Apache-2.0 | [Manifest builder](../tools/update-asset-manifest.mjs) | 2026-12-27 |

Original files inherit the [project licence](../LICENSE); model and palette designs are original proposals, not canon or franchise likenesses. Both acquired source maps are independently CC0 with no attribution requirement; credited above voluntarily. The isolated workbench links to these credits and the manifest. Main-game credits remain unchanged until main-game adoption.
