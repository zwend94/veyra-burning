# Production asset backlog
Owned by the asset production workstream; consumers retain existing gameplay, collision, and fallback. No new asset is required for a gameplay checkpoint until its integration owner confirms the fit. All assets original, Apache-2.0, metres +Y/+Z, and stable registry IDs.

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
