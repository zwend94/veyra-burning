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
- The models built from 3D Builds sources were designed for this project; their sources and STL exports are under `tools/cad/`. The isolated workbench uses a strict project-profile GLB loader without touching vendor code. A general third-party model loader, if required, is vendored by the lead only.

## Assets

The Relief Shuttle Medium/High/Ultra, Kharuun dwelling Ultra, table set Ultra and dockhand Ultra use original Veyra Burning geometry and original generated shuttle plating. The exact source, hashes and per-tier usage are recorded in the manifest. License Apache-2.0. [Production builder](../tools/build-asset-production.mjs) · [Tier registry](../tools/registry/production-tiers.mjs) · [Vendor decoder notices](../js/vendor/three/asset-loader-licenses/)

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
| `interiors/corridor-section.glb` | Ship corridor section | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-kit-assets.mjs) | 2026-12-27 |
| `interiors/bulkhead-door.glb` | Bulkhead door | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-kit-assets.mjs) | 2026-12-27 |
| `props/deck-lamp.glb` | Deck lamp post | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-kit-assets.mjs) | 2026-12-27 |
| `buildings/facade-bay.glb` | Veyra residential facade bay | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-kit-assets.mjs) | 2026-12-27 |
| `buildings/facade-bay-shop.glb` | Veyra shopfront facade bay | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-kit-assets.mjs) | 2026-12-27 |
| `buildings/storefront-provisions.glb` | Provisions storefront | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-kit-assets.mjs) | 2026-12-27 |
| `buildings/skywalk-span.glb` | Skywalk span | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-kit-assets.mjs) | 2026-12-27 |
| `buildings/kharuun-hab.glb` | Kharuun settlement dwelling | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-kit-assets.mjs) | 2026-12-27 |
| `props/kharuun-condenser.glb` | Kharuun water condenser | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-kit-assets.mjs) | 2026-12-27 |
| `props/kharuun-stall.glb` | Kharuun market stall | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-kit-assets.mjs) | 2026-12-27 |
| `environments/kharuun-scrub.glb` | Kharuun scrub cluster | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-kit-assets.mjs) | 2026-12-27 |
| `interiors/bridge-dressing.glb` | Relay bridge furnishings | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-bridge-assets.mjs) | 2026-12-27 |
| `props/command-console.glb` | Command console | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/cad/designs/command-console/project/main.asm.txt) | 2026-12-27 |
| `props/station-helm.glb` | Helm station | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/cad/designs/station-helm/project/main.asm.txt) | 2026-12-27 |
| `props/station-twin.glb` | Twin-screen station | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/cad/designs/station-twin/project/main.asm.txt) | 2026-12-27 |
| `props/station-compact.glb` | Compact station | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/cad/designs/station-compact/project/main.asm.txt) | 2026-12-27 |
| `props/holo-table.glb` | Holographic command table | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/cad/designs/holo-table/project/main.asm.txt) | 2026-12-27 |
| `props/command-chair.glb` | Command chair | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/cad/designs/command-chair/project/main.asm.txt) | 2026-12-27 |
| `props/cargo-crate.glb` | Cargo crate | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/cad/designs/cargo-crate/project/main.asm.txt) | 2026-12-27 |
| `props/pump-skid.glb` | Pump skid | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/cad/designs/pump-skid/project/main.asm.txt) | 2026-12-27 |
| `characters/valech-command.glb` | Commander Edrin Valech, shipboard | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-cast-assets.mjs) | 2026-12-27 |
| `characters/lord-malek.glb` | Lord Malek — low (skinned) | Veyra Burning contributors; body base, morph targets and rig weights by the MakeHuman team (CC0 1.0) | Apache-2.0 (design); CC0-1.0 (base) | [Blender pipeline](../tools/character/build.py); [MakeHuman data in the official MPFB 2.0.18 package](https://extensions.blender.org/add-ons/mpfb/) (data only, sha256 in the manifest) | 2026-12-30 |
| `characters/lord-malek-medium.glb` | Lord Malek — medium (skinned) | Veyra Burning contributors; body base, morph targets and rig weights by the MakeHuman team (CC0 1.0) | Apache-2.0 (design); CC0-1.0 (base) | [Blender pipeline](../tools/character/build.py); [MakeHuman data in the official MPFB 2.0.18 package](https://extensions.blender.org/add-ons/mpfb/) (data only, sha256 in the manifest) | 2026-12-30 |
| `characters/lord-malek-high.glb` | Lord Malek — high (skinned) | Veyra Burning contributors; body base, morph targets and rig weights by the MakeHuman team (CC0 1.0) | Apache-2.0 (design); CC0-1.0 (base) | [Blender pipeline](../tools/character/build.py); [MakeHuman data in the official MPFB 2.0.18 package](https://extensions.blender.org/add-ons/mpfb/) (data only, sha256 in the manifest) | 2026-12-30 |
| `characters/lord-malek-ultra.glb` | Lord Malek — ultra (skinned) | Veyra Burning contributors; body base, morph targets and rig weights by the MakeHuman team (CC0 1.0) | Apache-2.0 (design); CC0-1.0 (base) | [Blender pipeline](../tools/character/build.py); [MakeHuman data in the official MPFB 2.0.18 package](https://extensions.blender.org/add-ons/mpfb/) (data only, sha256 in the manifest) | 2026-12-30 |
| `characters/carnivorous.glb` | Carnivorous — low (skinned) | Veyra Burning contributors; body base, morph targets and rig weights by the MakeHuman team (CC0 1.0) | Apache-2.0 (design); CC0-1.0 (base) | [Blender pipeline](../tools/character/build.py); [MakeHuman data in the official MPFB 2.0.18 package](https://extensions.blender.org/add-ons/mpfb/) (data only, sha256 in the manifest) | 2026-12-30 |
| `characters/carnivorous-medium.glb` | Carnivorous — medium (skinned) | Veyra Burning contributors; body base, morph targets and rig weights by the MakeHuman team (CC0 1.0) | Apache-2.0 (design); CC0-1.0 (base) | [Blender pipeline](../tools/character/build.py); [MakeHuman data in the official MPFB 2.0.18 package](https://extensions.blender.org/add-ons/mpfb/) (data only, sha256 in the manifest) | 2026-12-30 |
| `characters/carnivorous-high.glb` | Carnivorous — high (skinned) | Veyra Burning contributors; body base, morph targets and rig weights by the MakeHuman team (CC0 1.0) | Apache-2.0 (design); CC0-1.0 (base) | [Blender pipeline](../tools/character/build.py); [MakeHuman data in the official MPFB 2.0.18 package](https://extensions.blender.org/add-ons/mpfb/) (data only, sha256 in the manifest) | 2026-12-30 |
| `characters/carnivorous-ultra.glb` | Carnivorous — ultra (skinned) | Veyra Burning contributors; body base, morph targets and rig weights by the MakeHuman team (CC0 1.0) | Apache-2.0 (design); CC0-1.0 (base) | [Blender pipeline](../tools/character/build.py); [MakeHuman data in the official MPFB 2.0.18 package](https://extensions.blender.org/add-ons/mpfb/) (data only, sha256 in the manifest) | 2026-12-30 |
| `characters/odessa.glb` | Odessa Pell — low (skinned) | Veyra Burning contributors; body base, morph targets and rig weights by the MakeHuman team (CC0 1.0) | Apache-2.0 (design); CC0-1.0 (base) | [Blender pipeline](../tools/character/build.py); [MakeHuman data in the official MPFB 2.0.18 package](https://extensions.blender.org/add-ons/mpfb/) (data only, sha256 in the manifest) | 2026-12-30 |
| `characters/odessa-medium.glb` | Odessa Pell — medium (skinned) | Veyra Burning contributors; body base, morph targets and rig weights by the MakeHuman team (CC0 1.0) | Apache-2.0 (design); CC0-1.0 (base) | [Blender pipeline](../tools/character/build.py); [MakeHuman data in the official MPFB 2.0.18 package](https://extensions.blender.org/add-ons/mpfb/) (data only, sha256 in the manifest) | 2026-12-30 |
| `characters/odessa-high.glb` | Odessa Pell — high (skinned) | Veyra Burning contributors; body base, morph targets and rig weights by the MakeHuman team (CC0 1.0) | Apache-2.0 (design); CC0-1.0 (base) | [Blender pipeline](../tools/character/build.py); [MakeHuman data in the official MPFB 2.0.18 package](https://extensions.blender.org/add-ons/mpfb/) (data only, sha256 in the manifest) | 2026-12-30 |
| `characters/odessa-ultra.glb` | Odessa Pell — ultra (skinned) | Veyra Burning contributors; body base, morph targets and rig weights by the MakeHuman team (CC0 1.0) | Apache-2.0 (design); CC0-1.0 (base) | [Blender pipeline](../tools/character/build.py); [MakeHuman data in the official MPFB 2.0.18 package](https://extensions.blender.org/add-ons/mpfb/) (data only, sha256 in the manifest) | 2026-12-30 |
| `characters/tamsin.glb` | Tamsin — low (skinned) | Veyra Burning contributors; body base, morph targets and rig weights by the MakeHuman team (CC0 1.0) | Apache-2.0 (design); CC0-1.0 (base) | [Blender pipeline](../tools/character/build.py); [MakeHuman data in the official MPFB 2.0.18 package](https://extensions.blender.org/add-ons/mpfb/) (data only, sha256 in the manifest) | 2026-12-30 |
| `characters/tamsin-medium.glb` | Tamsin — medium (skinned) | Veyra Burning contributors; body base, morph targets and rig weights by the MakeHuman team (CC0 1.0) | Apache-2.0 (design); CC0-1.0 (base) | [Blender pipeline](../tools/character/build.py); [MakeHuman data in the official MPFB 2.0.18 package](https://extensions.blender.org/add-ons/mpfb/) (data only, sha256 in the manifest) | 2026-12-30 |
| `characters/tamsin-high.glb` | Tamsin — high (skinned) | Veyra Burning contributors; body base, morph targets and rig weights by the MakeHuman team (CC0 1.0) | Apache-2.0 (design); CC0-1.0 (base) | [Blender pipeline](../tools/character/build.py); [MakeHuman data in the official MPFB 2.0.18 package](https://extensions.blender.org/add-ons/mpfb/) (data only, sha256 in the manifest) | 2026-12-30 |
| `characters/tamsin-ultra.glb` | Tamsin — ultra (skinned) | Veyra Burning contributors; body base, morph targets and rig weights by the MakeHuman team (CC0 1.0) | Apache-2.0 (design); CC0-1.0 (base) | [Blender pipeline](../tools/character/build.py); [MakeHuman data in the official MPFB 2.0.18 package](https://extensions.blender.org/add-ons/mpfb/) (data only, sha256 in the manifest) | 2026-12-30 |
| `characters/brannik.glb` | Brannik — low (skinned) | Veyra Burning contributors; body base, morph targets and rig weights by the MakeHuman team (CC0 1.0) | Apache-2.0 (design); CC0-1.0 (base) | [Blender pipeline](../tools/character/build.py); [MakeHuman data in the official MPFB 2.0.18 package](https://extensions.blender.org/add-ons/mpfb/) (data only, sha256 in the manifest) | 2026-12-30 |
| `characters/brannik-medium.glb` | Brannik — medium (skinned) | Veyra Burning contributors; body base, morph targets and rig weights by the MakeHuman team (CC0 1.0) | Apache-2.0 (design); CC0-1.0 (base) | [Blender pipeline](../tools/character/build.py); [MakeHuman data in the official MPFB 2.0.18 package](https://extensions.blender.org/add-ons/mpfb/) (data only, sha256 in the manifest) | 2026-12-30 |
| `characters/brannik-high.glb` | Brannik — high (skinned) | Veyra Burning contributors; body base, morph targets and rig weights by the MakeHuman team (CC0 1.0) | Apache-2.0 (design); CC0-1.0 (base) | [Blender pipeline](../tools/character/build.py); [MakeHuman data in the official MPFB 2.0.18 package](https://extensions.blender.org/add-ons/mpfb/) (data only, sha256 in the manifest) | 2026-12-30 |
| `characters/brannik-ultra.glb` | Brannik — ultra (skinned) | Veyra Burning contributors; body base, morph targets and rig weights by the MakeHuman team (CC0 1.0) | Apache-2.0 (design); CC0-1.0 (base) | [Blender pipeline](../tools/character/build.py); [MakeHuman data in the official MPFB 2.0.18 package](https://extensions.blender.org/add-ons/mpfb/) (data only, sha256 in the manifest) | 2026-12-30 |
| `characters/sable.glb` | Sable — low (skinned) | Veyra Burning contributors; body base, morph targets and rig weights by the MakeHuman team (CC0 1.0) | Apache-2.0 (design); CC0-1.0 (base) | [Blender pipeline](../tools/character/build.py); [MakeHuman data in the official MPFB 2.0.18 package](https://extensions.blender.org/add-ons/mpfb/) (data only, sha256 in the manifest) | 2026-12-30 |
| `characters/sable-medium.glb` | Sable — medium (skinned) | Veyra Burning contributors; body base, morph targets and rig weights by the MakeHuman team (CC0 1.0) | Apache-2.0 (design); CC0-1.0 (base) | [Blender pipeline](../tools/character/build.py); [MakeHuman data in the official MPFB 2.0.18 package](https://extensions.blender.org/add-ons/mpfb/) (data only, sha256 in the manifest) | 2026-12-30 |
| `characters/sable-high.glb` | Sable — high (skinned) | Veyra Burning contributors; body base, morph targets and rig weights by the MakeHuman team (CC0 1.0) | Apache-2.0 (design); CC0-1.0 (base) | [Blender pipeline](../tools/character/build.py); [MakeHuman data in the official MPFB 2.0.18 package](https://extensions.blender.org/add-ons/mpfb/) (data only, sha256 in the manifest) | 2026-12-30 |
| `characters/sable-ultra.glb` | Sable — ultra (skinned) | Veyra Burning contributors; body base, morph targets and rig weights by the MakeHuman team (CC0 1.0) | Apache-2.0 (design); CC0-1.0 (base) | [Blender pipeline](../tools/character/build.py); [MakeHuman data in the official MPFB 2.0.18 package](https://extensions.blender.org/add-ons/mpfb/) (data only, sha256 in the manifest) | 2026-12-30 |
| `characters/townsfolk.glb` | Townsfolk kit — low (skinned) | Veyra Burning contributors; body base, morph targets and rig weights by the MakeHuman team (CC0 1.0) | Apache-2.0 (design); CC0-1.0 (base) | [Blender pipeline](../tools/character/townsfolk.py); [MakeHuman data in the official MPFB 2.0.18 package](https://extensions.blender.org/add-ons/mpfb/) (data only, sha256 in the manifest) | 2026-12-30 |
| `characters/townsfolk-medium.glb` | Townsfolk kit — medium (skinned) | Veyra Burning contributors; body base, morph targets and rig weights by the MakeHuman team (CC0 1.0) | Apache-2.0 (design); CC0-1.0 (base) | [Blender pipeline](../tools/character/townsfolk.py); [MakeHuman data in the official MPFB 2.0.18 package](https://extensions.blender.org/add-ons/mpfb/) (data only, sha256 in the manifest) | 2026-12-30 |
| `characters/townsfolk-high.glb` | Townsfolk kit — high (skinned) | Veyra Burning contributors; body base, morph targets and rig weights by the MakeHuman team (CC0 1.0) | Apache-2.0 (design); CC0-1.0 (base) | [Blender pipeline](../tools/character/townsfolk.py); [MakeHuman data in the official MPFB 2.0.18 package](https://extensions.blender.org/add-ons/mpfb/) (data only, sha256 in the manifest) | 2026-12-30 |
| `characters/townsfolk-ultra.glb` | Townsfolk kit — ultra (skinned) | Veyra Burning contributors; body base, morph targets and rig weights by the MakeHuman team (CC0 1.0) | Apache-2.0 (design); CC0-1.0 (base) | [Blender pipeline](../tools/character/townsfolk.py); [MakeHuman data in the official MPFB 2.0.18 package](https://extensions.blender.org/add-ons/mpfb/) (data only, sha256 in the manifest) | 2026-12-30 |
| `characters/valech-hero.glb` | Commander Edrin Valech, close-up (skinned) | Veyra Burning contributors; body base, morph targets and rig weights by the MakeHuman team (CC0 1.0) | Apache-2.0 (design); CC0-1.0 (base) | [Build script](../tools/build-valech-hero.mjs); [reproducible skin tint](../tools/retint-valech-hero.mjs); [MakeHuman assets, commit a8bc2d54](https://github.com/makehumancommunity/makehuman/blob/a8bc2d54ff0ac92e78ff71431b1023eda42bf482/LICENSE.ASSETS.md) | 2026-12-28 |
| `characters/officer-quill.glb` | Officer Neri Quill | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-cast-assets.mjs) | 2026-12-27 |
| `props/receipt-returns.glb` | Two returns with copper clips | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-flagship-assets.mjs) | 2026-12-27 |
| `ships/measured-horizon-capital.glb` | Measured Horizon, close range | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-flagship-assets.mjs) | 2026-12-27 |
| `buildings/tower-podium.glb` | Tower podium | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-city-assets.mjs) | 2026-12-27 |
| `buildings/tower-shaft-warm.glb` | Residential tower shaft | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-city-assets.mjs) | 2026-12-27 |
| `buildings/tower-shaft-glass.glb` | Glass office tower shaft | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-city-assets.mjs) | 2026-12-27 |
| `buildings/tower-crown.glb` | Tower crown with roof garden | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-city-assets.mjs) | 2026-12-27 |
| `buildings/tower-far.glb` | Distant tower | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-city-assets.mjs) | 2026-12-27 |
| `environments/road-deck.glb` | Elevated road span | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-city-assets.mjs) | 2026-12-27 |
| `environments/road-junction.glb` | Elevated road junction | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-city-assets.mjs) | 2026-12-27 |
| `environments/road-pylon.glb` | Road support pylon | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-city-assets.mjs) | 2026-12-27 |
| `props/transit-stop.glb` | Transit shelter | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-city-assets.mjs) | 2026-12-27 |
| `environments/street-tree.glb` | Street tree in a planter | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-city-assets.mjs) | 2026-12-27 |
| `environments/ruin-arch.glb` | Reach entry frame | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-kharuun-assets.mjs) | 2026-12-27 |
| `environments/ruin-wall.glb` | Reach broken wall | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-kharuun-assets.mjs) | 2026-12-27 |
| `environments/ruin-column.glb` | Reach ringing column | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-kharuun-assets.mjs) | 2026-12-27 |
| `environments/ruin-stela.glb` | Reach listening stone | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-kharuun-assets.mjs) | 2026-12-27 |
| `props/kharuun-windpump.glb` | Kharuun windpump | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-kharuun-assets.mjs) | 2026-12-27 |
| `props/kharuun-cistern.glb` | Kharuun metered cistern | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-kharuun-assets.mjs) | 2026-12-27 |
| `environments/redscar-spire.glb` | Redscar canyon spire | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-kharuun-assets.mjs) | 2026-12-27 |
| `environments/glass-outcrop.glb` | Glass Expanse outcrop | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-kharuun-assets.mjs) | 2026-12-27 |
| `buildings/station-hub.glb` | Free station hub | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-orbital-assets.mjs) | 2026-12-27 |
| `buildings/station-ring.glb` | Habitat ring segment | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-orbital-assets.mjs) | 2026-12-27 |
| `buildings/docking-arm.glb` | Docking arm | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-orbital-assets.mjs) | 2026-12-27 |
| `interiors/hangar-bay.glb` | Hangar bay module | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-orbital-assets.mjs) | 2026-12-27 |
| `ships/cargo-tug.glb` | Cargo tug | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-orbital-assets.mjs) | 2026-12-27 |
| `ships/relief-shuttle.glb` | Relief shuttle | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-orbital-assets.mjs) | 2026-12-27 |
| `characters/dockhand.glb` | Dockhand | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-cast-assets.mjs) | 2026-12-27 |
| `characters/market-vendor.glb` | Market vendor | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-cast-assets.mjs) | 2026-12-27 |
| `interiors/tavern-bar.glb` | Tavern bar and shelves | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-interior-assets.mjs) | 2026-12-27 |
| `interiors/table-set.glb` | Table, stools and hanging lamp | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-interior-assets.mjs) | 2026-12-27 |
| `manifest.json` | Library provenance, limits and identifiers | Veyra Burning contributors | Apache-2.0 | [Manifest builder](../tools/update-asset-manifest.mjs) | 2026-12-27 |

Original files inherit the [project licence](../LICENSE); model and palette designs are original proposals, not canon or franchise likenesses. Both acquired source maps are independently CC0 with no attribution requirement; credited above voluntarily. The isolated workbench links to these credits and the manifest. Main-game credits remain unchanged until main-game adoption.

<!-- Zenith and metropolitan modular kit; source and exact metadata in manifest. -->
| File | Title | Author | Licence | Source page | Added |
|---|---|---|---|---|---|
| `interiors/zenith-retail-counter.glb` | Zenith luxury shop module | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-zenith-metropolis-assets.mjs) | 2026-12-27 |
| `interiors/zenith-restaurant-bar.glb` | Zenith curved bar | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-zenith-metropolis-assets.mjs) | 2026-12-27 |
| `interiors/zenith-dining-booth.glb` | Zenith dining booth | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-zenith-metropolis-assets.mjs) | 2026-12-27 |
| `interiors/zenith-berth-suite.glb` | Zenith premium suite furnishings | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-zenith-metropolis-assets.mjs) | 2026-12-27 |
| `props/zenith-game-console.glb` | Zenith holographic game table | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-zenith-metropolis-assets.mjs) | 2026-12-27 |
| `buildings/zenith-gallery-gate.glb` | Zenith gallery entrance | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-zenith-metropolis-assets.mjs) | 2026-12-27 |
| `props/zenith-concourse-barrier.glb` | Zenith concourse light barrier | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-zenith-metropolis-assets.mjs) | 2026-12-27 |
| `props/metro-sidewalk-service.glb` | Sidewalk amenity island | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-zenith-metropolis-assets.mjs) | 2026-12-27 |
| `environments/metro-transit-platform.glb` | Transit platform pavilion | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-zenith-metropolis-assets.mjs) | 2026-12-27 |
| `buildings/metro-corner-storefront.glb` | Corner store shell | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-zenith-metropolis-assets.mjs) | 2026-12-27 |
| `buildings/metro-civic-colonnade.glb` | Civic colonnade | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-zenith-metropolis-assets.mjs) | 2026-12-27 |

<!-- Metropolitan landmark kit. -->
| File | Title | Author | Licence | Source page | Added |
|---|---|---|---|---|---|
| `buildings/dominion-assembly-front.glb` | Dominion assembly front | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-landmark-assets.mjs) | 2026-12-27 |
| `interiors/dominion-assembly-chamber.glb` | Dominion assembly chamber | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-landmark-assets.mjs) | 2026-12-27 |
| `buildings/dominion-admin-block.glb` | Dominion administration block | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-landmark-assets.mjs) | 2026-12-27 |
| `buildings/dominion-envoy-residence.glb` | Diplomatic residence | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-landmark-assets.mjs) | 2026-12-27 |
| `environments/civic-monument.glb` | Civic monument | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-landmark-assets.mjs) | 2026-12-27 |
| `environments/civic-plaza-pool.glb` | Plaza pool | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-landmark-assets.mjs) | 2026-12-27 |
| `buildings/listener-gate.glb` | Listener temple gate | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-landmark-assets.mjs) | 2026-12-27 |
| `buildings/listener-tower.glb` | Listener temple tower | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-landmark-assets.mjs) | 2026-12-27 |
| `interiors/listener-hall.glb` | Listener entrance hall | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-landmark-assets.mjs) | 2026-12-27 |
| `interiors/listener-archive.glb` | Listener archive stack | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-landmark-assets.mjs) | 2026-12-27 |
| `interiors/listener-cell.glb` | Listener meditation chamber | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-landmark-assets.mjs) | 2026-12-27 |
| `interiors/listener-practice.glb` | Listener training floor | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-landmark-assets.mjs) | 2026-12-27 |
| `props/listener-chime.glb` | Listener chime stand | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-landmark-assets.mjs) | 2026-12-27 |
| `environments/monorail-span.glb` | Monorail span | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-landmark-assets.mjs) | 2026-12-27 |
| `vehicles/monorail-car.glb` | Monorail passenger car | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-landmark-assets.mjs) | 2026-12-27 |
| `environments/skyport-pad.glb` | Skyport landing pad | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-landmark-assets.mjs) | 2026-12-27 |
| `buildings/transit-lift.glb` | Transit lift entrance | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-landmark-assets.mjs) | 2026-12-27 |
| `buildings/residence-stack.glb` | Residential stack | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-landmark-assets.mjs) | 2026-12-27 |
| `buildings/market-arcade.glb` | Market arcade | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-landmark-assets.mjs) | 2026-12-27 |
| `buildings/dominion-assembly-portal-fit.glb` | Surveyed assembly entrance | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-production-batch-a.mjs) | 2026-12-27 |
| `buildings/listener-portal-fit.glb` | Surveyed Listener portal | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-production-batch-a.mjs) | 2026-12-27 |
| `props/dominion-standard-fit.glb` | Ceremonial standard | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-production-batch-a.mjs) | 2026-12-27 |
| `interiors/zenith-hub-lift-door.glb` | Zenith lift doorway overlay | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-production-batch-a.mjs) | 2026-12-27 |
| `props/zenith-hub-observatory-console.glb` | Zenith observation console | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-production-batch-a.mjs) | 2026-12-27 |
| `props/zenith-hub-maintenance-console.glb` | Zenith maintenance console | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-production-batch-a.mjs) | 2026-12-27 |
| `characters/kharuun-field-surveyor.glb` | Kharuun field surveyor | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-cast-assets.mjs) | 2026-12-27 |
| `props/glass-expanse-salvage.glb` | Glass Expanse salvage pile | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-production-batch-b.mjs) | 2026-12-27 |
| `props/redscar-wash-gauge.glb` | Redscar wash gauge | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-production-batch-b.mjs) | 2026-12-27 |
| `props/irongrave-verifier-desk.glb` | Irongrave verifier desk | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-production-batch-b.mjs) | 2026-12-27 |
| `buildings/elyndra-field-canopy.glb` | Elyndra field canopy | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-production-batch-b.mjs) | 2026-12-27 |
| `buildings/chandra-garden-arcade.glb` | Chandra garden arcade | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-production-batch-b.mjs) | 2026-12-27 |
| `buildings/habes-reception-terrace.glb` | Habes reception terrace | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-production-batch-b.mjs) | 2026-12-27 |
| `ships/elyndra-monitoring-skiff.glb` | Elyndra monitoring skiff | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-production-batch-b.mjs) | 2026-12-27 |
| `ships/fleet-bridge-tower.glb` | Fleet command tower | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-fleet-assets.mjs) | 2026-12-28 |
| `ships/fleet-sensor-mast.glb` | Fleet sensor mast | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-fleet-assets.mjs) | 2026-12-28 |
| `ships/fleet-dish.glb` | Fleet long-range dish | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-fleet-assets.mjs) | 2026-12-28 |
| `ships/fleet-armour-bay.glb` | Fleet armour bay | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-fleet-assets.mjs) | 2026-12-28 |
| `ships/fleet-radiator.glb` | Fleet radiator bank | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-fleet-assets.mjs) | 2026-12-28 |
| `ships/fleet-drive-cowl.glb` | Fleet drive cowl | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-fleet-assets.mjs) | 2026-12-28 |
| `ships/fleet-gantry.glb` | Fleet guidance gantry | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-fleet-assets.mjs) | 2026-12-28 |
| `ships/fleet-dome.glb` | Observation dome | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-fleet-assets.mjs) | 2026-12-28 |
| `ships/zenith-crown-spire.glb` | Zenith crown spire | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-fleet-assets.mjs) | 2026-12-28 |
| `ships/zenith-wing.glb` | Zenith collector wing | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-fleet-assets.mjs) | 2026-12-28 |
| `ships/zenith-keel.glb` | Zenith service keel | Veyra Burning contributors | Apache-2.0 | [Reproducible original geometry](../tools/build-fleet-assets.mjs) | 2026-12-28 |
| `ships/crooked-lantern.glb` | Crooked Lantern courier freighter | Veyra Burning contributors | Apache-2.0 | [Original geometry](../tools/build-cinder-cast.mjs) | 2026-12-28 |
| `characters/sefna-arel.glb` | Sefna Arel, dock mechanic | Veyra Burning contributors | Apache-2.0 | [Original geometry](../tools/build-cinder-cast.mjs) | 2026-12-28 |
| `characters/ilan-oss.glb` | Ilan Oss, courier pilot | Veyra Burning contributors | Apache-2.0 | [Original geometry](../tools/build-cinder-cast.mjs) | 2026-12-28 |

| `buildings/compact-port-upper.glb` | Compact port residential frontage | Veyra Burning contributors | Apache-2.0 | [Original reproducible geometry](../tools/build-compact-metropolis-assets.mjs) | 2026-12-28 |
| `buildings/compact-market-upper.glb` | Compact market ceramic frontage | Veyra Burning contributors | Apache-2.0 | [Original reproducible geometry](../tools/build-compact-metropolis-assets.mjs) | 2026-12-28 |

### Selectively imported external validation models (CC0)
- **Kay Lousberg / KayKit — Space Base Bits 1.0**: cargo_A and solarpanel from original creator repository, pinned commit `6dfbcac9927d06283752c4defd4882cfe0d29666`; [asset pack license](https://github.com/KayKit-Game-Assets/KayKit-Space-Base-Bits-1.0/blob/6dfbcac9927d06283752c4defd4882cfe0d29666/addons/kaykit_space_base_bits/Assets/LICENSE.txt). Original asset blob, binary and palette texture SHA-256 stored per model in the manifest and external registry. CC0 commercial use; creator credit provided voluntarily. Converted to the original Veyra profile, isolated showroom only until native placement acceptance.

### Native wildlife

Eight original organic loft creature GLBs were authored by Veyra Burning contributors in `tools/build-wildlife-assets.mjs`; project Apache-2.0 licence. No imported meshes, textures, franchise anatomy or sounds.

Four follow-up original creature GLBs (Dune raker, Terrace sieve, Reef comb, Mineral shell crawler) are generated by the same deterministic source and project Apache-2.0 licence. No third-party mesh, texture, audio or recognizable franchise design.

**Forge variants.** The Medium and High files for the cargo tug, Elyndra monitoring skiff, docking arm, station hub, habitat ring, hangar bay, corner store shell, transit shelter, Zenith dining booth and cargo crate are original Apache-2.0 project geometry written by `tools/build-forge-assets.mjs`. No external media or generated meshes.

**Authored visual quality variants.** Kharuun dwelling, dockhand and Crooked Lantern Medium/High GLBs are original Apache-2.0 project assets produced from their existing native builders (`--quality-variants`), with unchanged canonical placement/collision and animation contracts. No external media, provider generation or additional license.

**Listener and Zenith quality geometry.** The two Listener landmark and Zenith crown-spire tier pairs are original project Apache-2.0 geometry from the existing `tools/build-landmark-assets.mjs` and `tools/build-fleet-assets.mjs` builders, no imported mesh or texture.

**Recovered held quality candidates.** Original Apache-2.0 contributor geometry only: market-vendor Medium/High from [exact historical generator](https://github.com/zwend94/veyra-burning/blob/72f1678418f36e29c60c94a78143f9adb7ae11cc/tools/build-cast-assets.mjs); witness-terminal Medium/High from [exact historical generator](https://github.com/zwend94/veyra-burning/blob/2956086102b354d12b28ad3939376dda7079891b/tools/build-asset-library.mjs). These exact binaries are catalogued as exceptions, not automatic gameplay quality replacements. No outside mesh, texture, audio or provider generation.

<!-- CC0 props taken in by tools/build-intake-assets.mjs; exact source files and hashes in tools/intake/polyhaven-lock.json. -->
**Poly Haven props (CC0).** Each file is a Blender-simplified copy of the named model with its texture colour sampled into vertices; `-medium` and `-high` files of the same name are its detail tiers. Poly Haven assets are CC0 and need no credit; we credit Poly Haven and the authors anyway.

| File | Title | Author | Licence | Source page | Added |
|---|---|---|---|---|---|
| `props/workshop-tool-chest.glb` | Workshop tool chest | Yann Kervran, John Hutcheson / Poly Haven | CC0-1.0 | [metal_tool_chest](https://polyhaven.com/a/metal_tool_chest) | 2026-12-30 |
| `props/workshop-generator.glb` | Portable generator | James Ray Cock / Poly Haven | CC0-1.0 | [portable_generator](https://polyhaven.com/a/portable_generator) | 2026-12-30 |
| `props/workshop-rack.glb` | Worn storage rack | Luca B / Poly Haven | CC0-1.0 | [worn_metal_rack](https://polyhaven.com/a/worn_metal_rack) | 2026-12-30 |
| `props/workshop-welding-cart.glb` | Welding cart | Georgii Gorbunov / Poly Haven | CC0-1.0 | [portable_welding_cart](https://polyhaven.com/a/portable_welding_cart) | 2026-12-30 |
| `props/workshop-trolley.glb` | Storage trolley | Jule Bielitz / Poly Haven | CC0-1.0 | [industrial_storage_cart](https://polyhaven.com/a/industrial_storage_cart) | 2026-12-30 |
| `props/workshop-barrel.glb` | Steel drum | Jorge Camacho / Poly Haven | CC0-1.0 | [Barrel_01](https://polyhaven.com/a/Barrel_01) | 2026-12-30 |
| `props/workshop-crate.glb` | Weathered stores crate | Jack Mavar / Poly Haven | CC0-1.0 | [old_military_crate](https://polyhaven.com/a/old_military_crate) | 2026-12-30 |
| `props/workshop-jerrycan.glb` | Fuel can | Sean Buckley / Poly Haven | CC0-1.0 | [metal_jerrycan](https://polyhaven.com/a/metal_jerrycan) | 2026-12-30 |
| `props/workshop-stool.glb` | Shop stool | Ulan Cabanilla / Poly Haven | CC0-1.0 | [metal_stool_01](https://polyhaven.com/a/metal_stool_01) | 2026-12-30 |
| `props/workshop-radio.glb` | Field transceiver | Mateusz Sadek / Poly Haven | CC0-1.0 | [vintage_radio_transceiver](https://polyhaven.com/a/vintage_radio_transceiver) | 2026-12-30 |
| `props/quarters-lounge-chair.glb` | Lounge chair | Kuutti Siitonen / Poly Haven | CC0-1.0 | [mid_century_lounge_chair](https://polyhaven.com/a/mid_century_lounge_chair) | 2026-12-30 |
| `props/quarters-sofa.glb` | Two-seat sofa | Kirill Sannikov / Poly Haven | CC0-1.0 | [sofa_02](https://polyhaven.com/a/sofa_02) | 2026-12-30 |

<!-- Original Blender models. -->
| File | Title | Author | Licence | Source page | Added |
|---|---|---|---|---|---|
| `ships/ashwater-supply-skiff.glb` | Ashwater supply skiff (with `-medium` and `-high` tiers) | Veyra Burning contributors | Apache-2.0 | [Original Blender model](../tools/blender/craft.py) | 2026-12-30 |
| `vehicles/ashwater-sand-hauler.glb` | Ashwater sand hauler (with `-medium` and `-high` tiers) | Veyra Burning contributors | Apache-2.0 | [Original Blender model](../tools/blender/craft.py) | 2026-12-30 |
| `buildings/ashwater-field-cabin.glb` | Ashwater field cabin (with `-medium` and `-high` tiers) | Veyra Burning contributors | Apache-2.0 | [Original Blender model](../tools/blender/craft.py) | 2026-12-30 |
| `interiors/field-repair-station.glb` | Field repair station (with `-medium` and `-high` tiers) | Veyra Burning contributors | Apache-2.0 | [Original Blender model](../tools/blender/craft.py) | 2026-12-30 |
