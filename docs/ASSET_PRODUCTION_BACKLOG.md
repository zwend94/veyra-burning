# Production asset backlog
Batches A+B are integrated into the 107-record main registry; native placement #111 remains separate. Owned by the asset production workstream at the checkpoint; consumers retain existing gameplay, collision, and fallback. No new asset is required for a gameplay checkpoint until its integration owner confirms the fit. All assets original, Apache-2.0, metres +Y/+Z, and stable registry IDs.

New or changed items here must meet the [Low minimum fidelity](VISUAL_STANDARDS.md#low-minimum-fidelity-permanent) and its validation rules.

## Batch A — priority requested fittings
| Stable ID | Consumer | Verified envelope | Integration |
|---|---|---|---|
| dominion-assembly-portal-fit | Dominion assembly entrance | 16×16×6 m, 8×8 opening | replace visual slot only; keep piers/lintel, no scale needed |
| listener-portal-fit | Listener gate | 16×18×4 m, 8×9 opening | same, no writing or canon alteration |
| dominion-standard-fit | Dominion standard | 2.4×13×0.7 m | use full visual bounds, keep narrow post collider; consumer must update previous .7m fit |
| zenith-hub-lift-door | Zenith 5-level hub | 4×4.4×0.4 m, 3×4 opening | stationary surround only; no door animation, preserve lift logic/colliders |
| zenith-hub-observatory-console | Zenith Crown | 5.8×1.3×1.8 m | inside 6×1.3×2 authored counter; face +Z |
| zenith-hub-maintenance-console | Zenith Undercurrent | 5.8×1.3×1.8 m | same placement/interface |
Portal openings are verified with actual decoded GLB ray intersections. Original survey remains the collision authority. All six use 3 draws, total 1,968 triangles and ~54 KiB; no model exceeds 13 KiB. The workbench sets portalFits and zenithHubFittings are separately bounded. New models are not yet installed in production gameplay. Consumer branch placement must preserve original procedural fallback and exact aperture/lease handling.

## Next requested batch
Kharuun milestone 8: Glass Expanse compact salvage pile (3–5 m footprint), Redscar wash-gauge kiosk (≤2 m wide), Irongrave verifier desk (≤1.5 m wide). Consumer confirmed no hard dependency. Original region-specific design, collision independent.
Five-world kits: Veyra/Kharuun already have architecture kit; Elyndra coastal curved canopy / research exterior, Chandra ceramic court arcade, Habes jade/ivory reception terrace. Validate with region worker before use. Character rig compatible variant work should retain existing named animation clips and verify motion. Civilian craft/vehicle and orbital structure variants should reuse existing spawn and flight interfaces and remain visual-only. No duplicate assets, franchises, weapons or speculative gameplay systems.

## Batch B — regional props and civilian variants
| Stable ID | Consumer | Dimensions (m) | Profile |
|---|---|---|---|
| glass-expanse-salvage | Glass Expanse | 4.8×1.25×3.6 | 120 tris / 3 draws |
| redscar-wash-gauge | Redscar Canyon | 1.8×1.68×1.35 | 144 / 3 |
| irongrave-verifier-desk | Irongrave | 1.48×1.57×0.88 | 120 / 3 |
| kharuun-field-surveyor | Kharuun survey civilian | .572×1.728×.411 | 4,248 / 9, Idle/Walk/Consult/Work |
| elyndra-field-canopy | Elyndra open field research | 8.04×3.99×5 | 408 / 3 |
| chandra-garden-arcade | Chandra civic garden | 8×4.59×3.95 | 216 / 3 |
| habes-reception-terrace | Habes public reception | 8×5.1×3.515 | 192 / 3 |
| elyndra-monitoring-skiff | Elyndra peaceful research orbit | 7.9×1.35×7.125 | 128 / 3, bow -Z, visual only |

These are optional models, not installed gameplay. Preserve plan collision, near-only mount and disposal; no automatic planet modifications. The Kharuun worker confirmed no hard dependency. Workbench sets kharuunRegionalFittings, civilizationFittings, researchCraft. Next backlog: civilization-specific larger building kits only after region surveys, distinct civilian passenger vehicle and compatible orbital research structure, more animated NPC looks when consuming worker identifies slots. Existing visual models should be reused first. Rendered/mobile acceptance and actual consuming placement remain outstanding.
