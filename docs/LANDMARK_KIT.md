# Metropolitan landmark kit

Original models for Veyra's government quarter, the Listener temple, transport and street-level homes and trade. Built by `node tools/build-landmark-assets.mjs`, then `node tools/update-asset-manifest.mjs`. They are registered and available in the workbench; #78 now places compatible original models in the Dominion Quarter, with survey-authoritative collision and three safe procedural fallback slots. See [Metropolis](METROPOLIS.md#library-models) for placement and remaining fit work.

Metres, origin on the floor, +Z is the approach side. One level of detail each: place near-only and instance repeats. `solid` means the manifest carries a box collision; for the others the consumer collides walls, piers and counters itself.

| Id | Size x × y × z (m) | Triangles | Solid | Use |
|---|---:|---:|---|---|
| `dominion-assembly-front` | 28 × 20.6 × 9.5 | 1292 | no | Legislative complex exterior: stepped approach, open central portal, finned wings. Collide the wings and portal piers, not the whole bounds. |
| `dominion-assembly-chamber` | 22.208 × 7.8 × 22.504 | 3530 | no | Circular chamber: three seat tiers open to +Z, speaker dais, rear piers. Visual room; consumer owns floor and collision. |
| `dominion-admin-block` | 12 × 17.9 × 9.6 | 1064 | yes | Government office slab with fins and violet slots; solid building. |
| `dominion-envoy-residence` | 14 × 8 × 11 | 828 | yes | Two-storey envoy house with colonnade and roof terrace; solid building. |
| `civic-monument` | 6.568 × 10.05 × 6.568 | 790 | yes | Unarmed robed figure holding an open ring on a stepped plinth, for plazas. |
| `civic-plaza-pool` | 13.9 × 2.78 × 13.9 | 790 | yes | Low octagonal pool with stepped centrepiece and four benches. |
| `listener-gate` | 20 × 19.1 × 6 | 2516 | no | Tall pointed arch under concentric hearing rings between two spires; 6 m clear doorway. Collide spires and piers only. |
| `listener-tower` | 11.591 × 35.95 × 11.591 | 2330 | yes | Ringing-stone tower about 36 m with teal slots and an alloy ring crown. |
| `listener-hall` | 14 × 11.095 × 18 | 1356 | no | Three pointed arches, pillar rows and teal floor channels; 18 m long, open ends. |
| `listener-archive` | 9 × 5.85 × 3.75 | 1980 | yes | Tuned stones and alloy rods in niches, with a listening table. The order left no writing. |
| `listener-cell` | 9.808 × 4.1 × 9.808 | 1490 | no | Low dais, six standing stones, an alloy ring overhead and five seats. |
| `listener-practice` | 12 × 3.16 × 12 | 1840 | no | Ringed channels, balance posts and two chime frames for listening drills. |
| `listener-chime` | 1.642 × 2.86 × 1.642 | 670 | yes | Temple ornament: hanging alloy ring on a stone foot. |
| `monorail-span` | 16 × 7.12 × 2.4 | 322 | no | 16 m track with pylon; repeat along X, deck top at 7 m. |
| `monorail-car` | 10.46 × 2.95 × 2.35 | 488 | yes | Civil passenger car, length along X. No movement, seating or collision. |
| `skyport-pad` | 18.596 × 3.95 × 15.693 | 784 | no | 16 m civil landing deck, top at 1.1 m, edge lamps and a service post. |
| `transit-lift` | 5 × 10.3 × 7.5 | 772 | no | Glazed lift shaft and boarding bridge up to an elevated line. No working lift. |
| `residence-stack` | 11 × 16.9 × 8.2 | 1604 | yes | Five storeys of homes with balconies and lit windows; solid building. |
| `market-arcade` | 12 × 4.6 × 4.55 | 1100 | no | Three open stalls under one roof; repeat every 12 m along X. Collide counters and back wall. |

Workbench sets: Government, Assembly, Temple, Sanctum, Transit, Homes. No model contains weapons or gameplay behaviour.
