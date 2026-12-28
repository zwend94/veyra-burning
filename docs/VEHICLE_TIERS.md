# Vehicle tiers — independent milestone

Owner-approved expansion from core 15 (13 VEH definitions plus Dustrunner/apron runabout) toward 27. The five existing generic traffic-car garage models are separate legacy entries, not counted twice. Start main `e2c1df799c7d4b526ec20dc8da13eec689ebdcf7`. Existing hulls, prices, old garage indices and Format-2 saves unchanged. Civilian 1–12k, professional 12–30k, elite 30–75k for new catalogue selection; historical price exceptions (e.g. Mule, old garage) deliberately retained.

## Checkpoint 1 — implemented Tier II

| Type | Credits | Distinct purpose |
|---|---:|---|
| Vanguard | 22,000 | Armored escort; protection vs racer agility |
| Atlas | 26,000 | 30-unit stock cargo, slow turns, unarmed |
| Phantom | 18,000 | Quick competition racer, thin hull, short boost, unarmed |
| Meridian | 15,500 | Enclosed city commuter, city garage only |
| Viper | 12,500 | Narrow agile single-rider city bike, exposed protection |
| Nomad | 18,000 | Four-wheel survey rover, Kharuun yard, faster on tracks |

Registry inventory audited by actual manifest: 107 registered assets, eight space/vehicle GLBs (cinematic/capital Measured Horizon, relay courier, cargo tug, relief shuttle, monorail, terrace runabout, monitoring skiff). Monorail exhibit is not a controllable aircraft; other registry assets have specific deployed scenery/cinematic/transport roles and do not supply suitable player flight sockets, custom hull paint and control geometry. Reuse existing original procedural Kit/hull/nozzle and ground wheel pipeline; no paid models or copied IP, no new core systems. All Tier II flight hulls use the existing build cache and shared fitting, space hulls sale via listed existing shipyards, city air vehicles stable appended garage indices, rover purchased/boarded/recalled with existing per-planet records and validated Ashwater bays. Zenith shipyard provides shared spacecraft offers; city-only and Kharuun rover ownership remain native exceptions with shared ledger visible in garage.

Verification: `node tests/vehicle-tiers.mjs` passed distinct geometry (988/1328/1168/704/692 triangles), actual purchase and duplicate denial, Format-2 fleet/garage roundtrip, actual Nomad purchase/board/drive/park/dispose/reload and registry map. Existing fleet, hangar, Zenith and rover checks passed during implementation; exact final focused regressions to repeat after Tier III. No actual desktop/mobile flight, new-hull travel, physical-device or complete budget acceptance yet; keep draft. Tier III next (Sovereign, Leviathan, Spectre, Regent, Tempest, Titan). No capital ownership scope, no merge/deploy.

## Checkpoint 2 — Tier III implementation

| Type | Credits | Purpose |
|---|---:|---|
| Sovereign | 68,000 | Broad four-engine long-range escort, more protection and less agility |
| Leviathan | 72,000 | Three-engine modular cargo barge with slow acceleration |
| Spectre | 47,000 | Long, ring-engine sprint racer, low hull and short boost |
| Regent | 56,000 | Long enclosed touring skycar, slow steering and reinforced hull |
| Tempest | 34,500 | Twin-pod sprint bike, reduced turn response and protection |
| Titan | 61,000 | Six-wheel heavy expedition rover, wide turns and durable hull |

All twelve catalogue entries now have distinct original procedural geometry and real production registrations, prices, ownership and native sales paths. Tier III flight triangles: 1528/1372/936/728/724. Actual Titan delivery bay was moved to a collision-validated position (28, 0.92, -34); both rovers are purchased, boarded, driven, parked, unloaded and restored in the real terrain/ground fixtures. Focused tests passed: vehicle-tiers, fleet, hangar, rover, saves. Desktop/mobile/gamepad ordinary input, exact-candidate visual and transition acceptance remain unverified; do not merge without applicable gates. No new engine, no capital ships, no paid tooling.
