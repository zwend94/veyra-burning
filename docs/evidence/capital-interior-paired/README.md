# Capital interior decoupling — exact paired route evidence

Run [53084219644](https://github.com/zwend94/veyra-burning/actions/runs/53084219644), baseline `19a034d71deb677cdb318c11d4f14a7c2726ca52` / tree `ff867e2bd60c5b8ee4ff5c0871f44155e4ebb698`, candidate `4c3132a9684b570de46046df11795fed47c85e30` / tree `09041135bccaa4870437974a380879da720ad411`. Both used identical fixture SHA256 `80bc8f299d20dbe762f7c441ae12cc0a687b2d5769c1191bca3e7be0fff03787`.

Seeded Low ordinary Format-2 owned Eternity berth in Kharuun orbit, then actual held desktop/touch movement; stores, physical captain chair, all three helm views, moving release, ordinary launch, chart Skip, and physical Dock. Both trees and both profiles completed all ten route stages with no uncaught page errors or resource-limit violations. All four workflow jobs nevertheless **failed** on the same 90-second Quit-to-title navigation timeout; Continue is not verified by this run. A separate exact persisted-slot/fresh-browser recovery witness is pending.

Chromium ANGLE/SwiftShader, not physical hardware. Each stage 60 manual bounded simulation/draw samples after 12 warm-up frames. Times are CPU wall-time observations, not live frame cadence or hardware GPU/FPS. Heap figures are unforced `performance.memory` MiB; CDP used/backing and visible descriptor estimates in JSON are separate, not GPU residency.

## Desktop (1280×800)

Baseline job/artifact `164380742996`/`18379442960`; candidate `164380743028`/`18380510329`.
Unchanged gates: 225 draws, 1,460,000 triangles, 540 geometries, 100 textures, 245 MiB heap.
Measured peak heap 179.29 → 149.73 MiB. Exact paired Skip arrival mouth distance 842.656 m on both, actual Dock prompt and correct resulting berth.

| Stage | Draw calls A→B | Triangles A→B | Geometries A→B | Textures A→B | CPU total P95/P99 ms A→B |
|---|---:|---:|---:|---:|---:|
| arrival | 50→47 | 170,307→171,259 | 30→30 | 10→7 | 5.9/9.4→5.2/8.4 |
| enclosed-stores | 66→39 | 185,844→173,024 | 54→31 | 17→13 | 3.6/5→3.6/4.5 |
| walked-bridge | 58→52 | 187,775→174,075 | 52→48 | 17→13 | 4.4/5.7→4.3/5.3 |
| helm-bridge | 64→64 | 121,879→121,879 | 61→61 | 17→18 | 3.9/4.8→9.5/11.1 |
| helm-outside | 46→46 | 108,421→108,421 | 61→61 | 17→18 | 6.9/7.5→11.3/14.8 |
| helm-overhead | 43→43 | 113,393→113,393 | 31→31 | 16→17 | 7.1/11.1→11/15.5 |
| moving-helm-exit | 74→49 | 128,293→115,725 | 66→45 | 16→12 | 10.9/18.6→7.5/11.2 |
| launched | 46→46 | 115,835→115,835 | 59→58 | 12→12 | 3.9/11.4→12.5/19.8 |
| return-approach | 52→52 | 119,495→119,495 | 51→51 | 12→12 | 4/4.9→12.6/65 |
| returned | 45→34 | 173,278→165,686 | 31→23 | 16→12 | 4.3/6.2→16.8/18.8 |

Ten actual canvas image pairs at measured camera; helm-bridge is byte- and pixel-identical. Image basename, dimensions, both SHA256 hashes, and exact changed-pixel counts are in JSON. The ZIP artifacts retain original images and complete reports. Exterior and returned render timings vary under software contention, including regressions/outliers; no universal speed claim.

## Phone (844×390)

Baseline job/artifact `164380743002`/`18378943930`; candidate `164380742967`/`18379117394`.
Unchanged gates: 210 draws, 1,460,000 triangles, 550 geometries, 85 textures, 260 MiB heap.
Measured peak heap 168.80 → 141.14 MiB. Exact paired Skip arrival mouth distance 838.263 m on both, actual Dock prompt and correct resulting berth.

| Stage | Draw calls A→B | Triangles A→B | Geometries A→B | Textures A→B | CPU total P95/P99 ms A→B |
|---|---:|---:|---:|---:|---:|
| arrival | 51→47 | 171,931→171,259 | 31→37 | 10→12 | 5.9/10.2→5.8/1039.3 |
| enclosed-stores | 67→40 | 188,704→175,884 | 55→32 | 17→13 | 4.8/6.4→2.1/3.2 |
| walked-bridge | 58→52 | 187,775→174,075 | 52→48 | 17→13 | 7.7/17.8→4.9/5.8 |
| helm-bridge | 62→62 | 121,019→121,019 | 59→59 | 17→18 | 6.8/7.5→3.1/3.5 |
| helm-outside | 50→50 | 110,053→110,053 | 58→58 | 17→18 | 5.3/8.8→11/13.5 |
| helm-overhead | 49→49 | 107,857→107,857 | 39→39 | 16→17 | 6.1/10→2.8/3.1 |
| moving-helm-exit | 63→47 | 126,728→115,624 | 55→43 | 16→12 | 10/11.5→3.3/3.4 |
| launched | 21→21 | 25,031→25,031 | 32→32 | 12→11 | 4.4/7→3.3/6.4 |
| return-approach | 29→29 | 79,247→79,247 | 24→24 | 12→12 | 6.4/7→7.3/11 |
| returned | 44→34 | 172,054→165,686 | 30→23 | 16→12 | 5.1/11.7→21.2/27.6 |

Ten actual canvas image pairs at measured camera; helm-bridge is byte- and pixel-identical. Image basename, dimensions, both SHA256 hashes, and exact changed-pixel counts are in JSON. The ZIP artifacts retain original images and complete reports. Exterior and returned render timings vary under software contention, including regressions/outliers; no universal speed claim.

## Durable evidence

`paired-interior-route.json` contains exact per-stage measurements, renderer designation, limits, returned/deck state, chart parity, restored visibility, CDP memory counters, screenshot hashes and precise common workflow failure. Original artifact IDs above are authoritative. No production deployment or physical-device claim is made.
