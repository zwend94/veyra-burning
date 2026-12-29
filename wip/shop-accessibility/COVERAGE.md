# P0 storefront coverage — incremental working register

Baseline main: `58ffb3da3cac092b66921540008e99bfdd17355c`. Ownership: dedicated storefront worker; coordinator owns #274/#288 and shared CI. No deployment or merge authorized in this worker.

## First functional slice

Existing native hall builders in `js/districts.js` already contain furnished rooms, 6 m open front door, supporting floor, collision walls, and open counter hatch. They had no functional registered merchant or named interaction. Metadata-only anchors attach to the actual district transform (including relocated compact city parcels); no new layout, collider, RNG, or coordinates.

| Planet | District | Store | Actual entry and exit | Native dialogue and transaction | Runtime lifecycle |
|---|---|---|---|---|---|
| Veyra | Glass Market | Silk and Spice | Native kinematic pass | Buy + sell, persistent state cleaned | Shared native figure mounts nearby, unloads on departure |
| Veyra | Glass Market | Prism Salvage | Native kinematic pass | Buy + sell, persistent state cleaned | Same |
| Veyra | Canopy Gardens | Aureline Teas | Native kinematic pass | Buy + sell, persistent state cleaned | Same |
| Veyra | The Sump | The Drip | Native kinematic pass | Buy + sell, persistent state cleaned | Same |

The register, navigation markers and local interface use the existing merchant/commerce registry, not a second economy. Each store exposes distinct stock, prices, keeper greeting, accepted goods and existing food services where relevant. No special gear/progression requested or newly unlocked. No newly downloaded models or licensing requirements. Existing halls remain collision-resident as part of their native district; the new keeper's animation and private cloth geometry release outside its proximity band or on flight/world departure. Shared cached static meshes stay owned by their existing cache.

## Initial registry counts, NOT physical storefront coverage

The native five-world module registrations plus the four hall activations report:

| Registered world | Main definitions | This slice definitions | Physical complete count |
|---|---:|---:|---|
| Veyra (includes orbital and Zenith entries) | 60 | 64 | Unknown; four newly native tested |
| Kharuun | 10 | 10 | Unknown |
| Elyndra | 9 | 9 | Unknown |
| Chandra | 6 | 6 | Unknown |
| Habes | 5 | 5 | Unknown |
| Total | 90 | 94 | Unknown |

Registry entries are not a catalogue of all storefronts: they include kiosks, orbital commerce, existing named merchants, and non-building interfaces. Decorative signed shops absent from the registry are not included. A complete physical inventory must compare environment geometry/signs and merchant handles world by world. The military Quartermaster and civic Hall of Records are not public retail assumptions; inspect their narrative access separately.

Outstanding: inventory native procedural storefronts and signs, regional scene and station access, actual desktop/mobile browser journeys and save/reload, resource budget measurements, shared suite registration with coordinator, and follow-up coverage. No 100% claim. No production claim.

## Verification
`node tests/shop-accessibility.mjs`: 41 native assertions including actual native geometry collision and kinematic travel both ways, keeper mounting, dialogue callback, same commerce engine purchases and sales, persistent transaction record sanitization, rejection outside counter reach and while flying, unload on flight departure. Not a browser or physical-device test. `node tests/commerce.mjs`: existing commerce suite all passed (native baseline). No test modifications to existing gates.
