# Asset placement and utilization ledger

Production scope: #105 hub and #109 exhibits, plus #102/#106 asset batches now registered in main (107 manifest records). The matrix is a source audit, not a rendered acceptance claim. Source references distinguish gameplay anchors, reserved/conditional plan references, and actual exhibit mounts. Before future asset PRs close, add a native consumer, a bounded Zenith exhibit or an explicit exception to this ledger. Zenith scale exhibits are representations, not new gameplay systems or collision geometry. Native placement remains a subsequent integration checkpoint.

Status: **Mounted** = source consumer, with deterministic verification as appropriate (not universal rendered evidence); **Partial** = optional/fallback or plan reference requiring placement confirmation; **Exhibit** = newly mounted in Grand Concourse with one local lease; **Pending** = no mounted consumer in current tree; **Exception** = retained legacy prototype; **Material** = texture row, outside GLB scope. Rows for independent batch dependencies are explicitly pending, not claims of integration.

| Registry ID | State | Source / next intended use |
|---|---|---|
| `valechtunic` | Exception | Canonical visual successor valech-command; legacy prototype only. |
| `line-officer` | Exception | Canonical visual successor officer-quill; legacy prototype only. |
| `measured-horizon` | Partial | Prologue fallback, retained for load resilience. prologue-bridge.js |
| `exchange-storefront` | Mounted | glassway-neighborhood.js (source consumer; rendered verification outstanding) |
| `relay-courier` | Exhibit | Grand Concourse — zenith-exhibits.js; Native reuse assessed separately. |
| `terrace-runabout` | Partial | Main source: js/metro.js; verify actual mount on combined tree. |
| `kharuun-wind-ledge` | Mounted | khdressing.js (source consumer; rendered verification outstanding) |
| `witness-terminal` | Mounted | elyndra.js, kharuun-orbit-survey.js (source consumer; rendered verification outstanding) |
| `valech-command` | Mounted | prologue-bridge.js (source consumer; rendered verification outstanding) |
| `officer-quill` | Mounted | prologue-bridge.js (source consumer; rendered verification outstanding) |
| `receipt-returns` | Mounted | kharuun-orbit-survey.js, prologue-bridge.js (source consumer; rendered verification outstanding) |
| `measured-horizon-capital` | Mounted | prologue-bridge.js (source consumer; rendered verification outstanding) |
| `tower-podium` | Partial | Plan reference; actual native fitting remains to confirm.  |
| `tower-shaft-warm` | Exhibit | Grand Concourse — zenith-exhibits.js; Native reuse assessed separately. |
| `tower-shaft-glass` | Partial | Plan reference; actual native fitting remains to confirm.  |
| `tower-crown` | Partial | Plan reference; actual native fitting remains to confirm.  |
| `tower-far` | Exhibit | Grand Concourse — zenith-exhibits.js; Native reuse assessed separately. |
| `road-deck` | Exhibit | Grand Concourse — zenith-exhibits.js; Native reuse assessed separately. |
| `road-junction` | Exhibit | Grand Concourse — zenith-exhibits.js; Native reuse assessed separately. |
| `road-pylon` | Partial | Main source: js/metro-landmarks.js; verify actual mount on combined tree. |
| `transit-stop` | Partial | Plan reference; actual native fitting remains to confirm.  |
| `street-tree` | Partial | Main source: js/chandra-data.js, js/metro-plan.js, js/metro.js; verify actual mount on combined tree. |
| `ruin-arch` | Mounted | khdressing.js (source consumer; rendered verification outstanding) |
| `ruin-wall` | Mounted | khdressing.js (source consumer; rendered verification outstanding) |
| `ruin-column` | Mounted | khdressing.js (source consumer; rendered verification outstanding) |
| `ruin-stela` | Mounted | khdressing.js (source consumer; rendered verification outstanding) |
| `kharuun-windpump` | Mounted | khdressing.js (source consumer; rendered verification outstanding) |
| `kharuun-cistern` | Mounted | khdressing.js (source consumer; rendered verification outstanding) |
| `redscar-spire` | Mounted | khdressing.js (source consumer; rendered verification outstanding) |
| `glass-outcrop` | Mounted | khdressing.js (source consumer; rendered verification outstanding) |
| `station-hub` | Mounted | orbit-dressing.js (source consumer; rendered verification outstanding) |
| `station-ring` | Mounted | orbit-dressing.js (source consumer; rendered verification outstanding) |
| `docking-arm` | Mounted | orbit-dressing.js (source consumer; rendered verification outstanding) |
| `hangar-bay` | Mounted | orbit-dressing.js (source consumer; rendered verification outstanding) |
| `cargo-tug` | Mounted | khdressing.js, orbit-dressing.js (source consumer; rendered verification outstanding) |
| `relief-shuttle` | Mounted | khdressing.js, orbit-dressing.js (source consumer; rendered verification outstanding) |
| `dockhand` | Mounted | khdressing.js (source consumer; rendered verification outstanding) |
| `market-vendor` | Mounted | khdressing.js (source consumer; rendered verification outstanding) |
| `tavern-bar` | Mounted | khdressing.js, zenith-commercial.js (source consumer; rendered verification outstanding) |
| `table-set` | Mounted | chandra-data.js, khdressing.js, zenith-commercial.js (source consumer; rendered verification outstanding) |
| `corridor-section` | Exhibit | Grand Concourse — zenith-exhibits.js; Native reuse assessed separately. |
| `bulkhead-door` | Partial | Main source: js/metro-plan.js, js/metro.js; verify actual mount on combined tree. |
| `deck-lamp` | Mounted | khdressing.js, zenith-commercial.js (source consumer; rendered verification outstanding) |
| `facade-bay` | Partial | Plan reference; actual native fitting remains to confirm.  |
| `facade-bay-shop` | Partial | Plan reference; actual native fitting remains to confirm.  |
| `storefront-provisions` | Partial | Plan reference; actual native fitting remains to confirm.  |
| `skywalk-span` | Partial | Plan reference; actual native fitting remains to confirm.  |
| `kharuun-hab` | Mounted | khdressing.js (source consumer; rendered verification outstanding) |
| `kharuun-condenser` | Mounted | khdressing.js (source consumer; rendered verification outstanding) |
| `kharuun-stall` | Mounted | khdressing.js (source consumer; rendered verification outstanding) |
| `kharuun-scrub` | Mounted | khdressing.js (source consumer; rendered verification outstanding) |
| `horizon-bridge` | Mounted | prologue-bridge.js (source consumer; rendered verification outstanding) |
| `bridge-dressing` | Mounted | prologue-bridge.js (source consumer; rendered verification outstanding) |
| `command-console` | Mounted | chandra-data.js (source consumer; rendered verification outstanding) |
| `station-helm` | Partial | Main source: js/zenith-commercial.js; verify actual mount on combined tree. |
| `station-twin` | Partial | Main source: js/zenith-commercial.js; verify actual mount on combined tree. |
| `station-compact` | Mounted | zenith-commercial.js (source consumer; rendered verification outstanding) |
| `holo-table` | Mounted | chandra-data.js, zenith-commercial.js (source consumer; rendered verification outstanding) |
| `command-chair` | Mounted | zenith-commercial.js (source consumer; rendered verification outstanding) |
| `cargo-crate` | Mounted | khdressing.js, zenith-commercial.js (source consumer; rendered verification outstanding) |
| `pump-skid` | Mounted | elyndra.js, kharuun-orbit-survey.js, khdressing.js (source consumer; rendered verification outstanding) |
| `dominion-assembly-front` | Exhibit | Grand Concourse — zenith-exhibits.js; Legacy full facade cannot fit authored aperture; scale exhibit only. |
| `dominion-assembly-chamber` | Exhibit | Grand Concourse — zenith-exhibits.js; Native reuse assessed separately. |
| `dominion-admin-block` | Partial | Main source: js/metro-landmarks.js; verify actual mount on combined tree. |
| `dominion-envoy-residence` | Partial | Main source: js/metro-landmarks.js; verify actual mount on combined tree. |
| `civic-monument` | Partial | Main source: js/chandra-data.js, js/metro-landmarks.js; verify actual mount on combined tree. |
| `civic-plaza-pool` | Partial | Main source: js/chandra-data.js; verify actual mount on combined tree. |
| `listener-gate` | Exhibit | Grand Concourse — zenith-exhibits.js; Legacy full arch cannot fit authored aperture; scale exhibit only. |
| `listener-tower` | Partial | Main source: js/chandra-data.js, js/metro-landmarks.js; verify actual mount on combined tree. |
| `listener-hall` | Exhibit | Grand Concourse — zenith-exhibits.js; Native reuse assessed separately. |
| `listener-archive` | Partial | Main source: js/chandra-data.js, js/metro-landmarks.js; verify actual mount on combined tree. |
| `listener-cell` | Exhibit | Grand Concourse — zenith-exhibits.js; Native reuse assessed separately. |
| `listener-practice` | Exhibit | Grand Concourse — zenith-exhibits.js; Native reuse assessed separately. |
| `listener-chime` | Partial | Main source: js/chandra-data.js, js/metro-landmarks.js; verify actual mount on combined tree. |
| `monorail-span` | Exhibit | Grand Concourse — zenith-exhibits.js; Native reuse assessed separately. |
| `monorail-car` | Exhibit | Grand Concourse — zenith-exhibits.js; Native reuse assessed separately. |
| `skyport-pad` | Exhibit | Grand Concourse — zenith-exhibits.js; Native reuse assessed separately. |
| `transit-lift` | Exhibit | Grand Concourse — zenith-exhibits.js; Native reuse assessed separately. |
| `residence-stack` | Partial | Main source: js/chandra-data.js; verify actual mount on combined tree. |
| `market-arcade` | Exhibit | Grand Concourse — zenith-exhibits.js; Native reuse assessed separately. |
| `dominion-assembly-portal-fit` | Pending | Dominion exact-fit portal (no collider replacement). Registered via #102/#106; native consumer still pending. |
| `listener-portal-fit` | Pending | Tacet exact-fit portal. Registered via #102/#106; native consumer still pending. |
| `dominion-standard-fit` | Pending | Dominion authored standard. Registered via #102/#106; native consumer still pending. |
| `zenith-hub-lift-door` | Pending | Hub lift elevation dressing; preserve existing lifts. Registered via #102/#106; native consumer still pending. |
| `zenith-hub-observatory-console` | Pending | Grand Concourse desk dressing. Registered via #102/#106; native consumer still pending. |
| `zenith-hub-maintenance-console` | Pending | Undercurrent desk dressing. Registered via #102/#106; native consumer still pending. |
| `kharuun-field-surveyor` | Pending | Kharuun surveyor NPC opt-in rig. Registered via #102/#106; native consumer still pending. |
| `glass-expanse-salvage` | Pending | Glass Expanse exterior salvage decoration. Registered via #102/#106; native consumer still pending. |
| `redscar-wash-gauge` | Pending | Redscar wash-gauge kiosk. Registered via #102/#106; native consumer still pending. |
| `irongrave-verifier-desk` | Pending | Irongrave verifier desk. Registered via #102/#106; native consumer still pending. |
| `elyndra-field-canopy` | Pending | Elyndra field study park. Registered via #102/#106; native consumer still pending. |
| `chandra-garden-arcade` | Pending | Chandra public garden arcade. Registered via #102/#106; native consumer still pending. |
| `habes-reception-terrace` | Pending | Habes estate reception terrace. Registered via #102/#106; native consumer still pending. |
| `elyndra-monitoring-skiff` | Pending | Elyndra orbit peaceful survey traffic. Registered via #102/#106; native consumer still pending. |
| `zenith-retail-counter` | Mounted | elyndra.js, habes-data.js, zenith-commercial.js (source consumer; rendered verification outstanding) |
| `zenith-restaurant-bar` | Mounted | zenith-commercial.js (source consumer; rendered verification outstanding) |
| `zenith-dining-booth` | Mounted | habes-data.js, zenith-commercial.js (source consumer; rendered verification outstanding) |
| `zenith-berth-suite` | Mounted | habes-data.js, zenith-commercial.js (source consumer; rendered verification outstanding) |
| `zenith-game-console` | Mounted | zenith-commercial.js (source consumer; rendered verification outstanding) |
| `zenith-gallery-gate` | Mounted | zenith-commercial.js (source consumer; rendered verification outstanding) |
| `zenith-concourse-barrier` | Mounted | zenith-commercial.js (source consumer; rendered verification outstanding) |
| `metro-sidewalk-service` | Pending | No production consumer found; assess native fit and subsequent gallery. |
| `metro-transit-platform` | Mounted | elyndra.js (source consumer; rendered verification outstanding) |
| `metro-corner-storefront` | Exhibit | Grand Concourse — zenith-exhibits.js; Native reuse assessed separately. |
| `metro-civic-colonnade` | Mounted | chandra.js (source consumer; rendered verification outstanding) |
| `relay-brushed-panels` | Material | Texture registry; not a GLB placement. |
| `kharuun-packed-sand` | Material | Texture registry; not a GLB placement. |

## Acceptance and expansion

Grand exhibits are on the upper deck side walls behind an uninterrupted aisle, with a 3.6 m collision plinth, scale bounded to 2.8 m, shared existing sign atlas, and one selected lease inside 7 m. No new persistent state or network activity is introduced. The normal four-slot commercial pool resumes away from the exhibits; no whole gallery is resident. A model failure retains its plinth and label. The fitted asset batches are now registered and deterministically validated in the same tree; their native consumer work is still pending where marked. Keep the 12 draw cap for commercial model dressing and existing library byte/triangle/lease caps. Test all added asset bounds and explicit release behavior using `node tests/zenith.mjs`. Actual browser/mobile visual acceptance remains outstanding.
