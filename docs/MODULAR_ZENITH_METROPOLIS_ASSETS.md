# Zenith and metropolitan modular visual kit

Merged supply checkpoint #79; subsequent Zenith/metro consumers use existing registered IDs. The historical independent asset branch below is not an active assignment.

Owner-directed centralized asset supply. Separate feature branch; no campaign, collision engine, road topology, or station geometry changes. Base: main `efb7078` after PR #77's registry extension and finite loader budgets merged, plus the owner’s changelog-only update. Existing `exchange-storefront`, `tavern-bar`, `table-set`, `holo-table`, `transit-stop`, `street-tree`, `market-vendor` and `dockhand` remain valid, particularly as fallback or distant variants. These original models are distinct luxury/metro variants; character rigs and navigation systems are reused rather than duplicated.

## Stable identifiers and placement
Units are metres, floor origin y=0, +Z customer-facing. Bounds (not just width) are in manifest; station and city workers snap the floor origin to their actual floor. Collision type none is intentional: avoid sealing walkable apertures by creating an AABB across a complete asset. All visual models are static, no textures, and use a maximum of three existing material groups.

| Asset ID | Dimensions x×y×z (m) | Tris | Draws | Bytes |
|---|---:|---:|---:|---:|
| `zenith-retail-counter` | 9 × 4 × 3.01 | 810 | 3 | 16536 |
| `zenith-restaurant-bar` | 5.635 × 2.82 × 2.62 | 1148 | 3 | 21704 |
| `zenith-dining-booth` | 4 × 2.5 × 2.22 | 654 | 3 | 13896 |
| `zenith-berth-suite` | 7.025 × 2.5 × 5 | 804 | 3 | 16368 |
| `zenith-game-console` | 2.5 × 2 × 1.6 | 488 | 3 | 11476 |
| `zenith-gallery-gate` | 8 × 5 × 1.609 | 412 | 3 | 9604 |
| `zenith-concourse-barrier` | 8 × 3 × 0.5 | 948 | 3 | 18924 |
| `metro-sidewalk-service` | 4.37 × 1.75 × 1.515 | 632 | 3 | 13656 |
| `metro-transit-platform` | 12 × 4.19 × 5.02 | 678 | 3 | 14276 |
| `metro-corner-storefront` | 8.028 × 5 × 8.032 | 284 | 3 | 7852 |
| `metro-civic-colonnade` | 12 × 5.76 × 3.739 | 644 | 3 | 13624 |

### Integration contract
- Zenith retail: orient +Z toward customer promenade; pier/wall footprints and two counter rectangles only. Centre counter passage and rear display aisle remain open.
- Restaurant: curved counter is segmented; use individual collision pieces, shelf rectangle and free service approach. Booth has open +Z access; collide benches and table only.
- Premium berth: visual furnishings, not a complete room; collide bed, wardrobe, vanity and couch separately. Preserve access to property, lodging and save interactions.
- Game console: reuse existing minigame UI, rules and fictional credit handling; the GLB is only a visual display with a single interaction location.
- Gallery: central aperture is open; piers centered x=±3.46, each 1.08 m wide. Collision on piers, not entry opening. Keep station portal, elevator and transit authority unchanged.
- Barrier: repeat every 8 m along X, visual only; preserve actual guardrail physics.
- Sidewalk kit: keep existing walkway widths and actual collision; service button sits at ~1 m, tactile pips are cosmetic.
- Transit platform: repeat 12 m along X; model floor is visual. Preserve surveyed deck and slope/collision, place accessible platform on existing support, do not block pedestrian crossing.
- Corner store: +Z and +X entrances, rear and left walls are visual. Preserve actual approved building/road footprints.
- Civic colonnade: repeat 12 m along X, separate pillar footprints; no collision across open arcade.

Use the shared loader and retain the current fallback until asynchronous loading resolves. Limit to near objects, batch repeated module meshes with existing instancing, release the lease on unloading, and never dispose shared geometry/materials separately.

```js
import {acquireAsset} from './asset-library.js';
// Keep fallback visible until a successful acquisition. Own the generation
// token and collision elsewhere. Never attach a late lease to an old scene.
const lease = await acquireAsset('zenith-retail-counter').catch(()=>null);
if (lease && sceneStillActive()) {
  lease.scene.position.set(x, floorY, z);
  lease.scene.rotation.y = yaw;
  group.add(lease.scene);
  fallback.visible=false;
  rememberCleanup(()=>{group.remove(lease.scene);lease.release();});
} else lease?.release();
```

## Demonstration and handoff
The existing walkable showroom has three additional independent scenes, with actual asset loader, collision, keyboard/touch movement and before/after procedural proxies:
- `asset-showroom.html?scene=zenithRetail` (retail, bar, booth and gateway)
- `asset-showroom.html?scene=zenithLeisure` (suite, game console, barrier)
- `asset-showroom.html?scene=metroAmenities` (corner shop, civic arcade, transit and services)

These demonstration environments are not claims that shops, lodging, games or roads are activated in the main campaign. The Zenith and metropolitan workers can opt in using the stable identifiers on the next compatible base; keep their separate geometry and gameplay authoritative. No further duplicate asset acquisitions necessary for these functions.

Regenerate: `node tools/build-zenith-metropolis-assets.mjs && node tools/update-asset-manifest.mjs`. Authored with project compact GLB writer, no external asset source or new dependency. Source/licence listed in manifest and credits. See QA_REPORT.md for deterministic acceptance and remaining browser/hardware verification. Browser acceptance: `node tests/asset-showroom.cjs`; real GPU: `VB_HARDWARE=1 node tests/asset-showroom.cjs`, followed by unaffected existing `node tests/budget.cjs phone` and `node tests/budget.cjs desktop` after campaign integrations. Capture all three new sets in portrait and desktop and compare before/after; verify no page errors, fallback leaks, clipping or poor text/controls. Browser and physical visual acceptance are outstanding.
