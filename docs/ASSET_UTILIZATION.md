# Asset placement and utilization ledger

## Halden Terrace visual gold-standard checkpoint

- **Native procedural kit (`js/halden-kit.js`):** Three tessellated joint-inset landing deck constructions (`civic`, `service`, `transit`), three-variant street lamps, benches, vending/service units, kiosks, and market stalls, natural `LEAVES` botanical planters/bushes/doorway pots, overhead utility spans, and the brass-and-stone Orrery-Beacon (`CENTRE.halden`). Preserves all original colliders, pads, spots, NPCs, and layout RNG streams (`R`/`R2`).
- **Near-only architecture (`js/district-facades.js` `STYLES.halden`, `js/wall-fittings.js` `PLACES.halden`):** Layered port towers with battered plinths, stepped pilasters, cantilevered upper galleries, utility risers, rooftop penthouses/stacks, and the 7 existing CC0 Poly Haven wall fittings (`wall-aircon`, `wall-duct`, `wall-pipe`, `wall-shutter`, `wall-shutter-small`, `wall-cabinet`, `wall-lamp`) within `CAP`/`FIT` budgets and 2 draw calls.
- **Streamed registered GLB mounts (`js/halden-visuals.js`):** 12 clear-footprint placements (`transit-stop`, `metro-sidewalk-service`, `pump-skid`, `cargo-crate`, `deck-lamp`, `table-set`) on Ultra only (`quality === 3`), camera-near 48 m enter/56 m exit hysteresis, merged by material name into `<= 3` draw calls and released on leaving range, zone, or lowering quality; pending loads cancel without stale mounts. Provenance: existing `assets/manifest.json` and `assets/CREDITS.md` (Apache-2.0 / CC0).

## Elyndra landing pads: diversity checkpoint

Six `REGIONS` in `js/elyndra-data.js` shared one flat blue square and cross. `js/elyndra-pad-family.js` now assigns each settlement one of three deck constructions by role, and `js/elyndra-pad-kit.js` builds them: **civic** concentric stone rings with an inlaid teal band (Crownwater); **service** plated steel with grated drains, concrete aprons and amber touchdown brackets (Shattered Coast, Drowned Archive); **survey** pinwheel timber planking round a stone touchdown plate (Verdant Reach, Skyroot Highlands, Silent Basin). Each deck is one tessellated surface with recessed joints, so no flat layers are stacked. Every deck fills the original 34 m square, and its support collider, position and landing height are unchanged.

`PAD_FITTINGS` in `js/elyndra-asset-catalog.js` places existing registry models at the deck edges, clear of the ship, terminal, kiosk and plaza: deck lamps and a pump skid everywhere, then planters and a café table (civic), a second skid and freight crates (service), or a sample bench and case (survey). They use the existing surface leases and have colliders. `js/elyndra-look.js` adds an optional `surf` attribute so the shared masonry seams skip surfaces that draw their own joints.

Matched Low views, main left and candidate right: [desktop 960×540](evidence/asset-variants/elyndra-pads/desktop.jpg) and [phone viewport 844×390](evidence/asset-variants/elyndra-pads/phone.jpg). Fifteen fixed cameras per viewport, at eye height and elevated, across all six settlements; software rendering, staged with `spawnAt`.

| Measure over the 15 views, main → candidate | Desktop | Phone viewport |
|---|---|---|
| Draws, highest view | 108 → 129 | 108 → 129 |
| Triangles, highest view | 145,032 → 158,824 | 149,489 → 155,135 |
| Heap samples, MiB (garbage collection not forced) | 131.9–175.7 → 132.5–190.4 | 131.1–198.3 → 132.5–189.6 |

Heap ranges overlap and are not a controlled comparison. The exact Drowned Archive region triangle assertion moved from 64,942 to 67,742; the region budget is unchanged. `tests/elyndra.mjs` also checks that each deck covers its square exactly once, and that every fitting is supported and clear of the ship and walking routes. In software-rendered Chromium with game input, all six pads passed a seven-point edge walk, boarding the Kestrel, lift-off, landing, and disembarking on desktop; one pad of each construction passed the same route by touch. Physical devices, frame rate, night and weather, higher quality tiers and the far-to-near transition remain unverified.

The source inventory (`node tools/asset-source-inventory.cjs`) reports 506 manifest rows, 76 material/geometry recipes, 78 declared procedural entries and 215 factory candidates; it explicitly does not prove runtime placement or visual uniqueness. Priority remains capital interiors (coordinate with [#662](https://github.com/zwend94/veyra-burning/pull/662)), other planetary pads and stations, buildings/interiors, vehicles/props, then clothing/equipment. Those families and all other accessible places have not yet been fully audited or accepted; material-only and quality-tier recipes do not establish distinct silhouettes.

## Regional variants and spacecraft fittings

The [source inventory command](../tools/asset-source-inventory.cjs) combines manifest entries, placement ledger evidence and literal source references. It emits procedural factory candidates with review status. A source reference alone does not establish a native mount.

[Regional variants](../js/regional-asset-variants.js) select authored material slots through the existing loader. Placement code keeps its source ID, transform, collision and animation, and bounds loading through the existing leases. The current native consumers include the Veyra orbital waystation and service craft, Chandra civic orbit, Habes public interiors, Elyndra orbital monitoring and surface props, the Kharuun Witness route and surface equipment, and Veyra metro anchors.

Kharuun’s three cast recipes target the metallic hips primitive used for equipment hardware, leaving skin and the animation hierarchy as authored. The Chandra research console substitutes a surveyed smaller model on low and medium quality after checking identical bounds and collision, static animation status, and resource ceilings.

Integration reconciliation: authored quality tiers now retain their chosen geometry and canonical regional finishes together; no change to collision or animation. The current inventory command reports 150 manifest entries, 32 regional definitions, 76 named procedural declarations and 144 unreviewed factory candidates. Actual focused asset-library, asset-places, Elyndra, Habes, Zenith and spacecraft display tests passed on the reconciled source. The original software WebGL captures remain historical evidence; new ordinary-input visuals and physical-device review are pending.

Kharuun native extension: 18 additional definitions apply dry clay/iron to frontier housing and markets, maintained ceramic/brass to green civic fixtures, weathered copper or green identification bands to civilian orbital service assets, and role-specific materials to three frontier activity fixtures. 34 Kharuun surface placements (up from 13), all 14 orbital scenery rows and four Copper Ledger fixtures mounted and released with the actual GLB resolver. Copper retains 10 draws, 1,353 triangles and 51,452 resident asset bytes. The [matched visual capture runner](../tests/kharuun-asset-variant-visual.cjs) is prepared but the local Chromium executable is absent (`/usr/lib/chromium/chromium`); no new matched images or actual mobile hardware evidence are claimed. Across worlds the definition count is now 50, not yet the planned 60.

**Kharuun frontier service locations.** Existing bespoke salvage tray, wash gauge and verifier desk are now physically beside their corresponding original functional venues, not decorative at unrelated spots. Glass Expanse [498,-390] → [482,-373], 26.40m → 8.60m from sorting register; Redscar [1165,-142] → [1163,-212], 68.26m → 4.47m from wash notice; Irongrave [590,405] → [557,386], 42.49m → 5m from Cato's ledger inquiry. Existing desertService, waterService and copperAssembly finishes unchanged; exact original model footprints now provide low colliders only at the relocated props. Actual surveyed level terrain and native building/other prop footprints clear. Each is visible within 45m, one native service fixture at a time: 120/144/120 triangles, 3 draws each, 4,876/5,276/4,908 source bytes. Ordinary foot access to each existing shelter/NPC and original register/notice/inquiry callbacks are verified, including actual inquiry decision persisted by format-2 recovery, unchanged broader three remedies, side quests and reward protections, unchanged old-site collision and full lease/geometry/material/collision eviction. No new model, material, gameplay logic or graphical render claim.


The [spacecraft fitting inventory](../js/spacecraft-components.js) uses registered asset IDs. Six configurations mount on unnamed host models in Zenith’s Grand Concourse and stream one display on approach. The demonstrations use existing procedural base hulls and one released lease per fitting. Their exhibition status is separate from native placements.

**Chandra surface regional finishes.** Twelve additional recipes distinguish public ceramic/bronze architecture and markets from weathered field instruments and the aged archaeological stela. The original Listener sanctuary models, vegetation, emissions, geometry and authored collision stay unchanged. Actual native tests verify 7 civic installations across Votive, Orchard and Lakecrest (including the original fixed colonnade) and 10 existing ceramic/northern/western prop placements, with shared geometry, isolated per-lease materials, region and distance eviction, fallback on failed loads, and departure cancellation. Existing walking, local campaign, property, commerce and save/recovery checks remain intact. 44 definitions on this independent slice, 72 when the Kharuun and Veyra sibling slices also integrate; no new rendered or physical-device evidence claimed.

The Chandra booth camera fixture records matched software WebGL images at [desktop baseline](evidence/asset-variants/chandra-civic-desktop-base.png), [desktop variant](evidence/asset-variants/chandra-civic-desktop-variant.png), [phone baseline](evidence/asset-variants/chandra-civic-phone-base.png) and [phone variant](evidence/asset-variants/chandra-civic-phone-variant.png). The same mount reports three draws and 654 triangles in every view. This fixture exercises model rendering at two viewport sizes. Physical-device and ordinary-input visual acceptance are pending.


Production scope: #105 hub and #109 exhibits, plus #102/#106 batches registered in main (107 manifest records) and #111 native placements. The matrix is a source audit, not a rendered acceptance claim. Source references distinguish gameplay anchors, reserved/conditional plan references, and actual exhibit mounts. Before future asset PRs close, add a native consumer, a bounded Zenith exhibit or an explicit exception to this ledger. Zenith scale exhibits are representations, not new gameplay systems or collision geometry. Native placement remains a subsequent integration checkpoint.

**Recovered historical native quality candidates (not active tiers).** Four exact Apache-2.0 GLBs are recovered from immutable source checkpoints [vendor 72f16784](https://github.com/zwend94/veyra-burning/commit/72f1678418f36e29c60c94a78143f9adb7ae11cc) and [witness 29560861](https://github.com/zwend94/veyra-burning/commit/2956086102b354d12b28ad3939376dda7079891b). The base catalogue has 256 entries and existing character shard 14, each within the unchanged 256 per-file limit. No automatic model quality substitution or new placement. Actual compact decoder, exact hashes, canonical dimensions/collision/animation, explicit leases and disposal pass; the current Copper four-model room remains 1353/1601/1845/1845 triangles over L/M/H/U, 10 draws, below 2000/12. New witness detail would exceed the current room cap at High; vendor remains unselected until scoped metro/character admission and actual visual evidence. Current existing hero/metro/placement tests remain intact. These are catalogued exceptions, not shipped player-facing fidelity improvements.

Status: **Mounted** = source consumer, with deterministic verification as appropriate (not universal rendered evidence); **Partial** = optional/fallback or plan reference requiring placement confirmation; **Exhibit** = mounted in a Zenith gallery with one local lease; **Pending** = no mounted consumer in current tree; **Exception** = retained legacy prototype; **Material** = texture row, outside GLB scope. Conditional source references are explicitly distinguished from verified exhibit mounts.

| Registry ID | State | Source / next intended use |
|---|---|---|
| `civilian-porter` | Mounted | Irongrave freight alcove (504,410); bounded 24m near-only Work; scenic only. Animated lease, unchanged role/collision; 4,264 triangles / 9 draws. #487. |
| `civilian-porter-medium` | Mounted | Irongrave freight alcove (504,410); bounded 24m near-only Work; scenic only. Native verified Medium tier, 4,300 triangles / 9 draws; same collision. |
| `civilian-porter-high` | Mounted | Irongrave freight alcove (504,410); bounded 24m near-only Work; scenic only. Native verified High/Ultra tier, 5,220 triangles / 9 draws; same collision. |
| `civilian-elder` | Mounted | Ashwater existing unnamed market figure (-12,16), same Idle, location and collider; scenic only. Animated lease, unchanged role/collision; 4,340 triangles / 9 draws. #487. |
| `civilian-elder-medium` | Mounted | Ashwater existing unnamed market figure (-12,16), same Idle, location and collider; scenic only. Native verified Medium tier, 4,436 triangles / 9 draws; same collision. |
| `civilian-elder-high` | Mounted | Ashwater existing unnamed market figure (-12,16), same Idle, location and collider; scenic only. Native verified High/Ultra tier, 5,248 triangles / 9 draws; same collision. |
| `civilian-mechanic` | Mounted | Ashwater existing pump-side worker (-45,-13), same Idle, location and collider; scenic only. Animated lease, unchanged role/collision; 4,448 triangles / 9 draws. #487. |
| `civilian-mechanic-medium` | Mounted | Ashwater existing pump-side worker (-45,-13), same Idle, location and collider; scenic only. Native verified Medium tier, 4,520 triangles / 9 draws; same collision. |
| `civilian-mechanic-high` | Mounted | Ashwater existing pump-side worker (-45,-13), same Idle, location and collider; scenic only. Native verified High/Ultra tier, 5,380 triangles / 9 draws; same collision. |
| `civilian-scholar` | Mounted | Highwater public record (1971,548); bounded 24m near-only Consult; scenic only. Animated lease, unchanged role/collision; 4,184 triangles / 9 draws. #487. |
| `civilian-scholar-medium` | Mounted | Highwater public record (1971,548); bounded 24m near-only Consult; scenic only. Native verified Medium tier, 4,280 triangles / 9 draws; same collision. |
| `civilian-scholar-high` | Mounted | Highwater public record (1971,548); bounded 24m near-only Consult; scenic only. Native verified High/Ultra tier, 5,068 triangles / 9 draws; same collision. |
| `civic-skycab` | Mounted | Veyra port gate square, cab rank, js/metropolitan-plan.js. Base model on Medium setting; Low uses procedural fallback. |
| `civic-skycab-medium` | Mounted | Same Veyra port-to-market native placement; High/Ultra select this approved Medium-detail lease, 1,508 triangles / 3 draws. Existing bounds, budget and fallback retained. |
| `civic-skycab-high` | Exception | Registered, not selected by native Veyra port-to-market tier policy; approved High/Ultra uses Medium-detail model. No mounted or rendered High-asset claim. |
| `freight-hauler` | Mounted | Veyra port-to-market street: parked on the Tariff House forecourt, js/metropolitan-plan.js and js/metropolitan-fabric.js. Base model on Medium setting; Low uses procedural fallback. |
| `freight-hauler-medium` | Mounted | Same Veyra port-to-market native placement; High/Ultra select this approved Medium-detail lease, 1,864 triangles / 3 draws. Existing bounds, budget and fallback retained. |
| `freight-hauler-high` | Exception | Registered, not selected by native Veyra port-to-market tier policy; approved High/Ultra uses Medium-detail model. No mounted or rendered High-asset claim. |
| `crew-bus` | Mounted | Veyra port-to-market street: parked on the Tariff House forecourt, js/metropolitan-plan.js and js/metropolitan-fabric.js. Base model on Medium setting; Low uses procedural fallback. |
| `crew-bus-medium` | Mounted | Same Veyra port-to-market native placement; High/Ultra select this approved Medium-detail lease, 2,560 triangles / 3 draws. Existing bounds, budget and fallback retained. |
| `crew-bus-high` | Exception | Registered, not selected by native Veyra port-to-market tier policy; approved High/Ultra uses Medium-detail model. No mounted or rendered High-asset claim. |
| `kharuun-front-dwelling` | Exception | Unplaced by design: built for the redesigned architecture to place; see the frontage kit note. |
| `kharuun-front-dwelling-medium` | Exception | Registered quality variant; canonical placement still unplaced by design. No native usage claimed. |
| `kharuun-front-dwelling-high` | Exception | Registered quality variant; canonical placement still unplaced by design. No native usage claimed. |
| `kharuun-front-water` | Mounted | Redscar existing road-crew wash shelter (1154,-214.28); scale .7, original public aisle and roof/collision preserved. Wall-backed native lease, 42m range / 24m detail, scaled canonical collision; 1,104 triangles / 3 draws. #474. |
| `kharuun-front-water-medium` | Mounted | Redscar existing road-crew wash shelter (1154,-214.28); scale .7, original public aisle and roof/collision preserved. Native verified Medium tier, 2,132 triangles / 3 draws; same collision. |
| `kharuun-front-water-high` | Mounted | Redscar existing road-crew wash shelter (1154,-214.28); scale .7, original public aisle and roof/collision preserved. Native verified High/Ultra tier, 2,798 triangles / 3 draws; same collision. |
| `kharuun-front-salvage` | Mounted | Glass Expanse existing sorting-shelter rear wall; facing real public aisle (487,-362.805). Scale .8, existing shelter/merchant unchanged. Wall-backed native lease, 42m range / 24m detail, scaled canonical collision; 600 triangles / 3 draws. #474. |
| `kharuun-front-salvage-medium` | Mounted | Glass Expanse existing sorting-shelter rear wall; facing real public aisle (487,-362.805). Scale .8, existing shelter/merchant unchanged. Native verified Medium tier, 1,062 triangles / 3 draws; same collision. |
| `kharuun-front-salvage-high` | Mounted | Glass Expanse existing sorting-shelter rear wall; facing real public aisle (487,-362.805). Scale .8, existing shelter/merchant unchanged. Native verified High/Ultra tier, 1,834 triangles / 3 draws; same collision. |
| `kharuun-front-spice` | Exception | Unplaced by design: built for the redesigned architecture to place; see the frontage kit note. |
| `kharuun-front-spice-medium` | Exception | Registered quality variant; canonical placement still unplaced by design. No native usage claimed. |
| `kharuun-front-spice-high` | Exception | Registered quality variant; canonical placement still unplaced by design. No native usage claimed. |
| `frontage-residence` | Exception | Unplaced by design: built for the redesigned architecture to place; see the frontage kit note. |
| `frontage-residence-medium` | Exception | Registered quality variant; canonical placement still unplaced by design. No native usage claimed. |
| `frontage-residence-high` | Exception | Registered quality variant; canonical placement still unplaced by design. No native usage claimed. |
| `frontage-grocer` | Mounted | Veyra port-to-market street: the Underrise arcade under Market Rise, one instanced set, js/metropolitan-plan.js and js/metropolitan-fabric.js. Base model on Medium setting; Low uses procedural fallback. |
| `frontage-grocer-medium` | Mounted | Same Veyra port-to-market native placement; High/Ultra select this approved Medium-detail lease, 1,906 triangles / 3 draws. Existing bounds, budget and fallback retained. |
| `frontage-grocer-high` | Exception | Registered, not selected by native Veyra port-to-market tier policy; approved High/Ultra uses Medium-detail model. No mounted or rendered High-asset claim. |
| `frontage-provisions` | Mounted | Existing Veyra Glassway Provisions real counter backing, js/compact-frontage.js; native optional far base at Medium/High, original Low skin, unchanged collision and merchant. 896 triangles / 3 draws. |
| `frontage-provisions-medium` | Mounted | Native near-field Medium at same surveyed counter backing; ordinary software quality switching verified, prior stress fallback remains unresolved. 1,952 triangles / 3 draws. |
| `frontage-provisions-high` | Mounted | Native near-field High/Ultra at same surveyed counter backing; ordinary software quality switching verified. 3,639 triangles / 3 draws. |
| `frontage-teahouse` | Mounted | Veyra port-to-market street: the Underrise arcade under Market Rise, one instanced set, js/metropolitan-plan.js and js/metropolitan-fabric.js. Base model on Medium setting; Low uses procedural fallback. |
| `frontage-teahouse-medium` | Mounted | Same Veyra port-to-market native placement; High/Ultra select this approved Medium-detail lease, 1,747 triangles / 3 draws. Existing bounds, budget and fallback retained. |
| `frontage-teahouse-high` | Exception | Registered, not selected by native Veyra port-to-market tier policy; approved High/Ultra uses Medium-detail model. No mounted or rendered High-asset claim. |
| `frontage-repair` | Mounted | Veyra port-to-market street: the Underrise arcade under Market Rise, one instanced set, js/metropolitan-plan.js and js/metropolitan-fabric.js. Base model on Medium setting; Low uses procedural fallback. |
| `frontage-repair-medium` | Mounted | Same Veyra port-to-market native placement; High/Ultra select this approved Medium-detail lease, 1,318 triangles / 3 draws. Existing bounds, budget and fallback retained. |
| `frontage-repair-high` | Exception | Registered, not selected by native Veyra port-to-market tier policy; approved High/Ultra uses Medium-detail model. No mounted or rendered High-asset claim. |
| `frontage-clothier` | Mounted | Veyra port-to-market street: the Underrise arcade under Market Rise, one instanced set, js/metropolitan-plan.js and js/metropolitan-fabric.js. Base model on Medium setting; Low uses procedural fallback. |
| `frontage-clothier-medium` | Mounted | Same Veyra port-to-market native placement; High/Ultra select this approved Medium-detail lease, 1,936 triangles / 3 draws. Existing bounds, budget and fallback retained. |
| `frontage-clothier-high` | Exception | Registered, not selected by native Veyra port-to-market tier policy; approved High/Ultra uses Medium-detail model. No mounted or rendered High-asset claim. |
| `room-teahouse` | Mounted | Parallax Station existing civic service concourse; left alcove facing main aisle; permanent original furniture/wall collision and near-only tiers. Original 1,143 triangles / 3 draws. |
| `room-teahouse-medium` | Mounted | Native near-field compatible Medium at same original room envelope, 1,855 triangles / 3 draws. |
| `room-teahouse-high` | Mounted | Native near-field compatible High at same original room envelope, 2,899 triangles / 3 draws. |
| `room-workshop` | Mounted | Commonwater Observatory existing research service chamber; right alcove facing main aisle; preserved survey and dock paths. Original 853 triangles / 3 draws. |
| `room-workshop-medium` | Mounted | Native near-field compatible Medium at same original room envelope, 1,727 triangles / 3 draws. |
| `room-workshop-high` | Mounted | Native near-field compatible High at same original room envelope, 2,792 triangles / 3 draws. |
| `room-quarters` | Mounted | Open Water Observatory existing crew service chamber; left alcove facing main aisle; no new residential rights or services. Original 1,029 triangles / 3 draws. |
| `room-quarters-medium` | Mounted | Native near-field compatible Medium at same original room envelope, 1,920 triangles / 3 draws. |
| `room-quarters-high` | Mounted | Native near-field compatible High at same original room envelope, 2,675 triangles / 3 draws. |
| `valechtunic` | Exception | Canonical visual successor valech-command; legacy prototype only. |
| `line-officer` | Exception | Canonical visual successor officer-quill; legacy prototype only. |
| `measured-horizon` | Partial | Prologue fallback, retained for load resilience. prologue-bridge.js |
| `exchange-storefront` | Mounted | glassway-neighborhood.js (source consumer; rendered verification outstanding) |
| `relay-courier` | Exhibit | Grand Concourse — zenith-exhibits.js; Native reuse assessed separately. |
| `terrace-runabout` | Partial | Main source: js/metro.js; verify actual mount on combined tree. |
| `kharuun-wind-ledge` | Mounted | khdressing.js (source consumer; rendered verification outstanding) |
| `witness-terminal` | Mounted | elyndra.js, kharuun-orbit-survey.js, khdressing.js — Copper Ledger water-witness desk (actual hosted desktop/phone mounts verified #175) |
| `witness-terminal-medium` | Exception | Exact historical Apache-2.0 candidate; no automatic quality substitution. Copper stall High + this Medium reaches 2001 triangles vs 2000 cap. |
| `witness-terminal-high` | Exception | Exact historical Apache-2.0 candidate; no automatic quality substitution. Copper stall High + this High reaches 2289 triangles vs 2000 cap. |
| `valech-command` | Mounted | prologue-bridge.js (source consumer; stands in when valech-hero cannot load) |
| `lord-malek` | Mounted | act1-canon.js MALEK_LOOK through character-models.js: prologue visitor and duel, Act I audience projection; software WebGL verified, physical device pending |
| `lord-malek-medium` | Mounted | Near-field medium quality of lord-malek; same joints, bounds and draw count |
| `lord-malek-high` | Mounted | Near-field high quality of lord-malek; same joints, bounds and draw count |
| `lord-malek-ultra` | Mounted | Near-field ultra quality of lord-malek; same joints, bounds and draw count |
| `carnivorous` | Mounted | player.js heroLook through character-models.js: the player on foot, gear preview and the prologue pilot (recoloured); software WebGL verified, physical device pending |
| `carnivorous-medium` | Mounted | Near-field medium quality of carnivorous; same joints, bounds and draw count |
| `carnivorous-high` | Mounted | Near-field high quality of carnivorous; same joints, bounds and draw count |
| `carnivorous-ultra` | Mounted | Near-field ultra quality of carnivorous; same joints, bounds and draw count |
| `odessa` | Mounted | crowd.js Halden Terrace contact through people.js FIGURES; software WebGL verified, physical device pending |
| `odessa-medium` | Mounted | Near-field medium quality of odessa; same joints, bounds and draw count |
| `odessa-high` | Mounted | Near-field high quality of odessa; same joints, bounds and draw count |
| `odessa-ultra` | Mounted | Near-field ultra quality of odessa; same joints, bounds and draw count |
| `tamsin` | Mounted | crowd.js named contact through people.js FIGURES; software WebGL verified, physical device pending |
| `tamsin-medium` | Mounted | Near-field medium quality of tamsin; same joints, bounds and draw count |
| `tamsin-high` | Mounted | Near-field high quality of tamsin; same joints, bounds and draw count |
| `tamsin-ultra` | Mounted | Near-field ultra quality of tamsin; same joints, bounds and draw count |
| `brannik` | Mounted | crowd.js named contact through people.js FIGURES; software WebGL verified, physical device pending |
| `brannik-medium` | Mounted | Near-field medium quality of brannik; same joints, bounds and draw count |
| `brannik-high` | Mounted | Near-field high quality of brannik; same joints, bounds and draw count |
| `brannik-ultra` | Mounted | Near-field ultra quality of brannik; same joints, bounds and draw count |
| `sable` | Mounted | crowd.js named contact through people.js FIGURES; software WebGL verified, physical device pending |
| `sable-medium` | Mounted | Near-field medium quality of sable; same joints, bounds and draw count |
| `sable-high` | Mounted | Near-field high quality of sable; same joints, bounds and draw count |
| `sable-ultra` | Mounted | Near-field ultra quality of sable; same joints, bounds and draw count |
| `varro` | Mounted | capitals.js bridge station through people.js FIGURES; software WebGL verified, physical device pending |
| `varro-medium` | Mounted | Near-field medium quality of varro; same joints, bounds and draw count |
| `varro-high` | Mounted | Near-field high quality of varro; same joints, bounds and draw count |
| `varro-ultra` | Mounted | Near-field ultra quality of varro; same joints, bounds and draw count |
| `mara` | Mounted | prologue.js relay operator through people.js FIGURES; software WebGL verified, physical device pending |
| `mara-medium` | Mounted | Near-field medium quality of mara; same joints, bounds and draw count |
| `mara-high` | Mounted | Near-field high quality of mara; same joints, bounds and draw count |
| `mara-ultra` | Mounted | Near-field ultra quality of mara; same joints, bounds and draw count |
| `marsh` | Mounted | Canopy Gardens named grower via people.js FIGURES; compiled, browser acceptance pending |
| `marsh-medium` | Mounted | Near-field medium quality of marsh; same joints, bounds and draw count |
| `marsh-high` | Mounted | Near-field high quality of marsh; same joints, bounds and draw count |
| `marsh-ultra` | Mounted | Near-field ultra quality of marsh; same joints, bounds and draw count |
| `townsfolk` | Mounted | crowd.js, every street crowd through crowd-figure.js, distant people and the shadow caster; software WebGL verified, physical device pending |
| `townsfolk-medium` | Mounted | crowd-figure.js, people within 13 to 32 m; same joints, bounds and draw count as townsfolk |
| `townsfolk-high` | Mounted | crowd-figure.js, the nearest people; same joints, bounds and draw count as townsfolk |
| `townsfolk-ultra` | Mounted | crowd-figure.js, the nearest people; same joints, bounds and draw count as townsfolk |
| `folk-kharuun` | Mounted | crowd.js, every Kharuun crowd through crowd-figure.js, distant people and the shadow caster; software WebGL verified, physical device pending |
| `folk-kharuun-medium` | Mounted | crowd-figure.js, people within 13 to 32 m; same joints, bounds and draw count as folk-kharuun |
| `folk-kharuun-high` | Mounted | crowd-figure.js, the nearest people; same joints, bounds and draw count as folk-kharuun |
| `folk-kharuun-ultra` | Mounted | crowd-figure.js, the nearest people; same joints, bounds and draw count as folk-kharuun |
| `folk-elyndra` | Mounted | crowd.js, every Elyndra crowd through crowd-figure.js, distant people and the shadow caster; software WebGL verified, physical device pending |
| `folk-elyndra-medium` | Mounted | crowd-figure.js, people within 13 to 32 m; same joints, bounds and draw count as folk-elyndra |
| `folk-elyndra-high` | Mounted | crowd-figure.js, the nearest people; same joints, bounds and draw count as folk-elyndra |
| `folk-elyndra-ultra` | Mounted | crowd-figure.js, the nearest people; same joints, bounds and draw count as folk-elyndra |
| `folk-chandra` | Mounted | crowd.js, every Chandra crowd through crowd-figure.js, distant people and the shadow caster; software WebGL verified, physical device pending |
| `folk-chandra-medium` | Mounted | crowd-figure.js, people within 13 to 32 m; same joints, bounds and draw count as folk-chandra |
| `folk-chandra-high` | Mounted | crowd-figure.js, the nearest people; same joints, bounds and draw count as folk-chandra |
| `folk-chandra-ultra` | Mounted | crowd-figure.js, the nearest people; same joints, bounds and draw count as folk-chandra |
| `folk-habes` | Mounted | crowd.js, every Habes crowd through crowd-figure.js, distant people and the shadow caster; software WebGL verified, physical device pending |
| `folk-habes-medium` | Mounted | crowd-figure.js, people within 13 to 32 m; same joints, bounds and draw count as folk-habes |
| `folk-habes-high` | Mounted | crowd-figure.js, the nearest people; same joints, bounds and draw count as folk-habes |
| `folk-habes-ultra` | Mounted | crowd-figure.js, the nearest people; same joints, bounds and draw count as folk-habes |
| `valech-hero` | Mounted | prologue-bridge.js opening cinematic; rendered desktop and phone with software WebGL |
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
| `road-pylon` | Partial | js/metro-landmarks.js (Dominion colonnade fit, 2.4×12×2.4 m) and js/regional-asset-variants.js; batch 1 geometry upgrade (138 triangles / 2 draws), unchanged bounds. Actual mount on the combined tree and in-scene captures outstanding. |
| `transit-stop` | Partial | Plan reference; actual native fitting remains to confirm; Anchorage Arrivals Walk and gate square, js/metropolitan-plan.js. |
| `street-tree` | Partial | Native consumers in js/concord-rows.js, js/khdressing.js [1955,614], js/metro-plan.js (Market Rise and Legation roofs) and js/metropolitan-fabric.js; batch 1 geometry upgrade (156 triangles / 1 draw), unchanged bounds. Actual mount on the combined tree and in-scene captures outstanding. |
| `ruin-arch` | Mounted | Actual Forgotten Reach trail native L/M/H (1,312/1,544/1,640 triangles, three draws, 39,540/48,612/53,028B; canonical 15.17×8.55×2m bounds and six-metre aperture unchanged). Authored original upper lintel relief and pier masonry; exact two-pier collision, native quality swaps, far original and lease eviction tested. Browser/physical verification outstanding. |
| `ruin-wall` | Mounted | Actual Forgotten Reach native walls at [754,-719] and [822,-702] in khdressing.js; batch 3 original relief/joinery, 1,828 triangles / 2 draws, unchanged bounds/collision, same GLB at all tiers. Native and matched Low phone/desktop evidence in [prop fidelity](ENVIRONMENT_PROP_FIDELITY.md). |
| `ruin-column` | Mounted | khdressing.js Reach court columns at [771,-612], [798,-612] and [785,-742]; batch 1 geometry upgrade (436 triangles / 3 draws), unchanged bounds and collision. In-scene Low captures outstanding. |
| `ruin-stela` | Mounted | khdressing.js Reach listening stone at [748,-692]; batch 1 geometry upgrade (252 triangles / 2 draws), unchanged bounds and collision. In-scene Low captures outstanding. |
| `kharuun-windpump` | Mounted | Native Ashwater waterworks khdressing.js at -46,-18; original Low with Turn clip and canonical collision. |
| `kharuun-windpump-medium` | Mounted | Native 48m near-field Medium visual, 1,220 triangles and 3 draws; retained Turn animation phase and exact footprint. |
| `kharuun-windpump-high` | Mounted | Native 48m near-field High visual, 1,784 triangles and 3 draws; decorative lattice/trim geometry with exact Turn clip and unchanged collision. |
| `kharuun-cistern` | Mounted | khdressing.js (source consumer; rendered verification outstanding) |
| `redscar-spire` | Mounted | khdressing.js WILD_PLACES at [235,-105.5], [-240.5,-330.5] and [374,-192], range 650; batch 2 stepped, banded and fluted strata, 706 triangles / 1 draw, unchanged box collision. Matched in-scene captures in the prop fidelity record; independent Low review outstanding. |
| `glass-outcrop` | Mounted | khdressing.js at [301.5,50], [-200,-190] and [490,-390]; batch 2 stepped salt crust with faceted crystals, 504 triangles / 2 draws, unchanged box collision. Matched in-scene capture in the prop fidelity record; independent Low review outstanding. |
| `station-hub` | Mounted | orbit-dressing.js (source consumer; rendered verification outstanding); Crown Ledger Yard (native Veyra placement; rendered acceptance pending) |
| `station-ring` | Mounted | orbit-dressing.js (source consumer; rendered verification outstanding) |
| `docking-arm` | Mounted | orbit-dressing.js (source consumer; rendered verification outstanding) |
| `hangar-bay` | Mounted | orbit-dressing.js (source consumer; rendered verification outstanding) |
| `cargo-tug` | Mounted | khdressing.js, orbit-dressing.js (source consumer; rendered verification outstanding); Crown Ledger Yard (native Veyra placement; rendered acceptance pending) |
| `relief-shuttle` | Mounted | khdressing.js, orbit-dressing.js (source consumer; rendered verification outstanding); Crown Ledger Yard (native Veyra placement; rendered acceptance pending) |
| `dockhand` | Mounted | khdressing.js (source consumer; rendered verification outstanding); Crown Ledger Yard (native Veyra placement; rendered acceptance pending) |
| `market-vendor` | Partial | Existing Veyra metro decorative vendor anchors (source consumer); former Ashwater slot now civilian elder, bounded showroom available. Current rendered vendor proof pending. |
| `market-vendor-medium` | Partial | Exact original Apache-2.0 geometry; bounded native Metro two-material replacement at the existing Legation anchor as High fallback; native source verified, separate rendered Medium and physical-device acceptance pending. |
| `market-vendor-high` | Mounted | Exact original Apache-2.0 geometry; bounded native Metro two-material High replacement at the existing Tacet Lamp Stall anchor, ordinary desktop/touch software render and original scene ceilings passed; physical-device acceptance pending. |
| `tavern-bar` | Mounted | khdressing.js, zenith-commercial.js (source consumer; rendered verification outstanding) |
| `table-set` | Mounted | Native Kharuun 5, Chandra 3, Elyndra 3 quality-aware public furniture placements; original Low, existing regional finishes and colliders. Other showroom/metro/Zenith consumers unchanged. |
| `table-set-medium` | Mounted | Authored 12m Medium visual furniture joinery, seat and lamp relief; 785 triangles / 3 draws, same canonical envelope. |
| `table-set-high` | Mounted | Authored 12m High stool and table detail, hanging lamp ribs and dishes; 1,669 triangles / 3 draws, same canonical envelope and original collision. |
| `corridor-section` | Exhibit | Grand Concourse — zenith-exhibits.js; Native reuse assessed separately. |
| `bulkhead-door` | Partial | Main source: js/metro-plan.js, js/metro.js; verify actual mount on combined tree. |
| `deck-lamp` | Mounted | khdressing.js, zenith-commercial.js (source consumer; rendered verification outstanding) |
| `facade-bay` | Partial | Plan reference; actual native fitting remains to confirm.  |
| `facade-bay-shop` | Partial | Plan reference; actual native fitting remains to confirm.  |
| `storefront-provisions` | Partial | Plan reference; actual native fitting remains to confirm.  |
| `skywalk-span` | Partial | Plan reference; actual native fitting remains to confirm.  |
| `kharuun-hab` | Mounted | khdressing.js (source consumer; rendered verification outstanding) |
| `kharuun-condenser` | Mounted | khdressing.js (source consumer; rendered verification outstanding) |
| `kharuun-stall` | Mounted | Ashwater and Copper Ledger public store (original Copper Ledger rendered desktop/phone #175). Authored native L/M/H canopy seams, bracing and trade-counter relief: 545/793/1,037 triangles, two draws, 12,980/17,924/22,664B. Original bounds, full collision, frontier finish, routes and all four Copper fixtures retained; High total 1,845 tris/10 draws/61,136B remains under original limits. Repeated native quality/far fallback and lease eviction tested; no new rendered/hardware claim. |
| `kharuun-scrub` | Mounted | khdressing.js, 7 placements without collision; batch 2 bent two-segment blades, 632 triangles / 1 draw, unchanged footprint ([docs/ENVIRONMENT_PROP_FIDELITY.md](ENVIRONMENT_PROP_FIDELITY.md#batch-2-applied)). Matched in-scene capture in the prop fidelity record; independent Low review outstanding. |
| `horizon-bridge` | Mounted | prologue-bridge.js (source consumer; rendered verification outstanding) |
| `bridge-dressing` | Mounted | prologue-bridge.js (source consumer; rendered verification outstanding) |
| `command-console` | Mounted | Existing civic and scientific sites; Elyndra Skyroot public observation chamber uses two independent, inward-facing reading consoles in clear side alcoves at (36,-1026) and (48,-1026). Existing notice/central aisle preserved, native marine finish and one shared leased geometry source. Drowned Archive's dry public pressure shelter now uses two marine consoles on the original surveyed witness benches at (671,632) and (681,632), original notice, approach, bench collision and protected submerged gallery unchanged. Both actual native models share one 40,172B source (2,008 triangles/6 draws); combined region + existing nearest pump + new fixtures 104,028 tris/30 draws, within original limits; all lease eviction and unchanged callback state verified, rendered evidence pending. |
| `station-helm` | Mounted | Helm station on every owned capital hull (capital-interior.js; desktop and phone software-WebGL rendered, physical device pending); zenith-commercial.js |
| `station-twin` | Partial | Main source: js/zenith-commercial.js; verify actual mount on combined tree. |
| `station-compact` | Mounted | zenith-commercial.js (source consumer; rendered verification outstanding) |
| `holo-table` | Mounted | chandra-data.js, zenith-commercial.js; Braxton’s Footings course preview kiosk (footings.js, lazy 45 m range; visual acceptance outstanding) |
| `command-chair` | Mounted | zenith-commercial.js (source consumer; rendered verification outstanding) |
| `cargo-crate` | Mounted | khdressing.js (including Copper Ledger), zenith-commercial.js (Copper Ledger hosted mounts verified #175) |
| `pump-skid` | Mounted | elyndra.js, kharuun-orbit-survey.js, khdressing.js (including Copper Ledger) (Copper Ledger hosted mounts verified #175) |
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
| `residence-stack` | Mounted | Actual Votive residential exterior (Chandra); native L/M/H 1,604/1,940/2,156 triangles, three draws, 29,868/36,388/40,556 B, original box/scale/region finish. Authored window lintels, stone eaves and balcony framing. Actual four-model High civic group 3,934 tris/11 draws/75,848B; unchanged other civic leases, far canonical, canceled pending fetch and all regional disposal tested. Existing apartment route, purchase, rest and stash pass; new software-rendered/physical evidence pending. |
| `market-arcade` | Mounted | Actual Chandra Ceramic Exchange open three-stall market at (52,24.8); original Low retained; Zenith exhibit unchanged. |
| `market-arcade-medium` | Mounted | Native near-field Medium market (2,896 tris / 3 draws), cabinet relief, shelf fascia, signs and canopy joinery; original footprint and collision. |
| `market-arcade-high` | Mounted | Native near-field High market (4,456 tris / 3 draws), added display jars/shelf fittings and joinery; original accessible footprint and collision. |
| `dominion-assembly-portal-fit` | Mounted | Dominion Quarter exact-fit Assembly entrance: metro-landmarks.js, metro.js (all rotated apertures and real lease/eviction tested); Zenith exhibit. |
| `listener-portal-fit` | Mounted | Tacet gate exact-fit: metro-landmarks.js, metro.js (world aperture and real lease/eviction tested); Zenith exhibit. |
| `dominion-standard-fit` | Mounted | Dominion ceremonial standard: metro-landmarks.js, metro.js (real lease/eviction tested); Zenith exhibit. |
| `zenith-hub-lift-door` | Exhibit | Undercurrent/Meridian gallery, zenith-exhibits.js; native fit pending. |
| `zenith-hub-observatory-console` | Mounted | Grand Concourse observatory desk tabletop fitting, zenith-commercial.js; Zenith exhibit. |
| `zenith-hub-maintenance-console` | Mounted | Undercurrent bench tabletop fitting, zenith-commercial.js; Zenith exhibit. |
| `kharuun-field-surveyor` | Mounted | Redscar animated civilian surveyor (Consult), khdressing.js; Zenith exhibit. |
| `glass-expanse-salvage` | Mounted | Glass Expanse working-edge decoration, khdressing.js; Zenith exhibit. |
| `redscar-wash-gauge` | Mounted | Redscar wash-gauge working edge, khdressing.js; Zenith exhibit. |
| `irongrave-verifier-desk` | Mounted | Irongrave yard working edge, khdressing.js; Zenith exhibit. |
| `elyndra-field-canopy` | Mounted | Native archipelago field observation shelters, ARCHIPELAGO_PROPS; canonical Low, open footprint, existing surveyed pier collision. |
| `elyndra-field-canopy-medium` | Mounted | Authored near-field Medium canopy geometry, marine ribs/column detail; unchanged canonical footprint and 3 draws. |
| `elyndra-field-canopy-high` | Mounted | Authored near-field High marine drainage channels and joinery, unchanged canonical footprint and 3 draws. |
| `chandra-garden-arcade` | Mounted | Original Low native Chandra Ceramic Exchange and Kharuun Highwater Court; Aureate Terrace actual shaded public seating/supply alcove at (1672,574) uses existing oasis ceramic finish and three rear pier collision boxes. 216 triangles/3 draws; original routes and both allocations retained. |
| `chandra-garden-arcade-medium` | Mounted | Five existing 30m near-field ceramic civic arcades; authored curved arches and trim, 944 triangles/3 draws, unchanged canonical bounds and pier collision. |
| `chandra-garden-arcade-high` | Mounted | Five existing native arcades, 2,576 triangles/3 draws, ceramic arch relief and tiled cornice; new spans above 2.35m, original bench/routes and canonical bounds unchanged. |
| `habes-reception-terrace` | Exhibit | Undercurrent/Meridian gallery, zenith-exhibits.js; native fit pending. |
| `elyndra-monitoring-skiff` | Exhibit | Undercurrent/Meridian gallery, zenith-exhibits.js; native fit pending. |
| `zenith-retail-counter` | Mounted | elyndra.js, elyndra-orbit.js (Chart Assembly arrival supply, native saltExposure lease/collision; matched software desktop/touch and actual commerce verified), habes-data.js, zenith-commercial.js (source consumer; rendered verification outstanding) |
| `zenith-restaurant-bar` | Mounted | zenith-commercial.js (source consumer; rendered verification outstanding) |
| `zenith-dining-booth` | Mounted | habes-data.js, zenith-commercial.js (source consumer; rendered verification outstanding) |
| `zenith-berth-suite` | Mounted | habes-data.js, zenith-commercial.js (source consumer; rendered verification outstanding) |
| `zenith-game-console` | Mounted | zenith-commercial.js (source consumer; rendered verification outstanding) |
| `zenith-gallery-gate` | Mounted | zenith-commercial.js (source consumer; rendered verification outstanding) |
| `fleet-bridge-tower` | Mounted | fleet-detail.js on capital hulls and Zenith (desktop/phone software-WebGL rendered; physical device pending) |
| `fleet-sensor-mast` | Mounted | fleet-detail.js on capital hulls and Zenith (desktop/phone software-WebGL rendered; physical device pending); Veyra native fleet near-dressing (actual lease verified; rendered pending) |
| `fleet-dish` | Mounted | fleet-detail.js on capital hulls and Zenith (desktop/phone software-WebGL rendered; physical device pending) |
| `fleet-armour-bay` | Mounted | fleet-detail.js on capital hulls and Zenith (desktop/phone software-WebGL rendered; physical device pending); Veyra native fleet near-dressing (actual lease verified; rendered pending) |
| `fleet-radiator` | Mounted | fleet-detail.js on capital hulls and Zenith (desktop/phone software-WebGL rendered; physical device pending); Crown Ledger Yard (native Veyra placement; rendered acceptance pending); Veyra native fleet near-dressing (actual lease verified; rendered pending) |
| `fleet-drive-cowl` | Mounted | fleet-detail.js on capital hulls and Zenith (desktop/phone software-WebGL rendered; physical device pending) |
| `fleet-gantry` | Mounted | fleet-detail.js on capital hulls and Zenith (desktop/phone software-WebGL rendered; physical device pending); Veyra native fleet near-dressing (actual lease verified; rendered pending) |
| `fleet-dome` | Mounted | fleet-detail.js on capital hulls and Zenith (desktop/phone software-WebGL rendered; physical device pending); Veyra native fleet near-dressing (actual lease verified; rendered pending) |
| `zenith-crown-spire` | Mounted | fleet-detail.js on capital hulls and Zenith (desktop/phone software-WebGL rendered; physical device pending) |
| `zenith-wing` | Mounted | fleet-detail.js on capital hulls and Zenith (desktop/phone software-WebGL rendered; physical device pending) |
| `zenith-keel` | Mounted | fleet-detail.js on capital hulls and Zenith (desktop/phone software-WebGL rendered; physical device pending) |
| `zenith-concourse-barrier` | Mounted | zenith-commercial.js (source consumer; rendered verification outstanding) |
| `metro-sidewalk-service` | Mounted | Dominion Quarter sidewalks (metro-plan.js); also the Undercurrent/Meridian gallery, zenith-exhibits.js; Anchorage Arrivals Walk and gate square, js/metropolitan-plan.js. |
| `metro-transit-platform` | Mounted | elyndra.js; Dominion Quarter tram platforms (metro-plan.js) |
| `metro-corner-storefront` | Mounted | Dominion Quarter corner shelters (metro-plan.js); also the Grand Concourse, zenith-exhibits.js |
| `metro-civic-colonnade` | Mounted | chandra.js; Dominion Quarter arcades (metro-plan.js) |
| `crooked-lantern` | Mounted | Cinder Dock service recess, original native GLB (cinder-crew.js); privately owned stationary courier. |
| `sefna-arel` | Mounted | Cinder Dock mechanic interaction, original native animated GLB (cinder-crew.js). |
| `ilan-oss` | Mounted | Cinder Dock pilot interaction, original native animated GLB (cinder-crew.js). |
| `compact-port-upper` | Partial | Compact Port–Market seam, js/compact-frontage.js (native authored facade; branch-only until actual compact runtime acceptance). Zenith assessment: original architectural scale exhibit or native-only exception pending station coordinator. |
| `compact-market-upper` | Partial | Compact Port–Market seam, js/compact-frontage.js (native authored facade; branch-only until actual compact runtime acceptance). Zenith assessment: original architectural scale exhibit or native-only exception pending station coordinator. |
| `relay-brushed-panels` | Material | Texture registry; not a GLB placement. |
| `material-masonry` | Material | Masonry layer: Ashwater dwelling. |
| `material-leather` | Material | Leather layer: dining booth upholstery. |
| `material-metal` | Material | Metal layer: booth and freighter fittings. |
| `material-industrial` | Material | Industrial layer: Cinder Dock freighter plate. |
| `kharuun-packed-sand` | Material | Texture registry; not a GLB placement. |

| `fauna-saltback` | Mounted | Native planetary wildlife, Kharuun Ashwater scrub (source consumer; rendered acceptance pending). |
| `fauna-sedgecrest` | Mounted | Native planetary wildlife, Kharuun green spring country (source consumer; rendered acceptance pending). |
| `fauna-veilgrazer` | Mounted | Native planetary wildlife, Habes Silverfall foothills (source consumer; rendered acceptance pending). |
| `fauna-ribbonkite` | Mounted | Native planetary wildlife, Habes southern coast (source consumer; rendered acceptance pending). |
| `fauna-glasswake` | Mounted | Native planetary wildlife, Elyndra Shattered Coast (source consumer; rendered acceptance pending). |
| `fauna-cinderfunnel` | Mounted | Native planetary wildlife, Elyndra volcanic terraces (source consumer; rendered acceptance pending). |
| `fauna-slatehopper` | Mounted | Native planetary wildlife, Chandra western woodland (source consumer; rendered acceptance pending). |
| `fauna-ambergait` | Mounted | Native planetary wildlife, Chandra Margin Grove hillside (source consumer; rendered acceptance pending). |
| `fauna-duneraker` | Mounted | Native planetary wildlife, Kharuun southwest Ashwater dunes (source consumer; actual rendered acceptance pending). |
| `fauna-terracesieve` | Mounted | Native planetary wildlife, Habes southern garden hillside (source consumer; actual rendered acceptance pending). |
| `fauna-reefcomb` | Mounted | Native planetary wildlife, Elyndra Shattered eastern reef shelf (source consumer; actual rendered acceptance pending). |
| `fauna-mineralcrawler` | Mounted | Native planetary wildlife, Chandra western mineral woodland (source consumer; actual rendered acceptance pending). |

| `kharuun-hab-medium` | Mounted | Near-field medium quality visual variant via asset-places.js; the original kharuun-hab placement, collision and animation remain canonical. |
| `kharuun-hab-high` | Mounted | Near-field high quality visual variant via asset-places.js; the original kharuun-hab placement, collision and animation remain canonical. |
| `dockhand-medium` | Mounted | Near-field medium quality visual variant via asset-places.js; the original dockhand placement, collision and animation remain canonical. |
| `dockhand-high` | Mounted | Near-field high quality visual variant via asset-places.js; the original dockhand placement, collision and animation remain canonical. |
| `crooked-lantern-medium` | Mounted | Near-field medium quality visual variant via asset-places.js; the original crooked-lantern placement, collision and animation remain canonical. |
| `crooked-lantern-high` | Mounted | Near-field high quality visual variant via asset-places.js; the original crooked-lantern placement, collision and animation remain canonical. |

| `listener-cell-medium` | Mounted | Native Halden and Chandra ceremonial chamber, six stone capital collars and segmented overhead joinery; 1,754 triangles/3 draws, unchanged sacred arrangement. |
| `listener-cell-high` | Mounted | Native Halden and Chandra near-field chamber adds lower overhead alloy collars, 1,874 triangles/3 draws, original 9.808 × 4.1 × 9.808 m bounds. |
| `listener-gate-medium` | Mounted | Near-field medium visual variant via Halden Court native placement; original collision and route remain canonical. |
| `listener-gate-high` | Mounted | Near-field high visual variant via Halden Court native placement; original collision and route remain canonical. |
| `listener-hall-medium` | Mounted | Near-field medium visual variant via Halden Court native placement; original collision and route remain canonical. |
| `listener-hall-high` | Mounted | Near-field high visual variant via Halden Court native placement; original collision and route remain canonical. |
| `zenith-crown-spire-medium` | Mounted | Native Zenith-only near-field Medium crown merged into original two exterior material batches; original collision and route preserved. |
| `zenith-crown-spire-high` | Mounted | Native Zenith-only near-field High crown merged into original two exterior material batches; original collision and route preserved. |
| `cargo-tug-medium` | Mounted | Veyra and Kharuun orbital waystations and lanes: near-field medium detail within 90 m, 3,916 triangles / 3 draws; original `cargo-tug` placement, collision and envelope unchanged. |
| `cargo-tug-high` | Mounted | Veyra and Kharuun orbital waystations and lanes: near-field high detail within 90 m, 10,050 triangles / 3 draws; original `cargo-tug` placement, collision and envelope unchanged. |
| `elyndra-monitoring-skiff-medium` | Mounted | Elyndra archipelago and orbit: near-field medium detail within 45 m, 2,362 triangles / 3 draws; original `elyndra-monitoring-skiff` placement, collision and envelope unchanged. |
| `elyndra-monitoring-skiff-high` | Mounted | Elyndra archipelago and orbit: near-field high detail within 45 m, 5,484 triangles / 3 draws; original `elyndra-monitoring-skiff` placement, collision and envelope unchanged. |
| `docking-arm-medium` | Mounted | Veyra and Kharuun waystations: near-field medium detail within 110 m, 3,370 triangles / 3 draws; original `docking-arm` placement, collision and envelope unchanged. |
| `docking-arm-high` | Mounted | Veyra and Kharuun waystations: near-field high detail within 110 m, 9,208 triangles / 3 draws; original `docking-arm` placement, collision and envelope unchanged. |
| `station-hub-medium` | Mounted | Veyra and Kharuun waystations and the Veyra depot: near-field medium detail within 130 m, 3,394 triangles / 3 draws; original `station-hub` placement, collision and envelope unchanged. |
| `station-hub-high` | Mounted | Veyra and Kharuun waystations and the Veyra depot: near-field high detail within 130 m, 9,230 triangles / 3 draws; original `station-hub` placement, collision and envelope unchanged. |
| `station-ring-medium` | Mounted | Veyra and Kharuun waystations: near-field medium detail within 110 m, 3,332 triangles / 3 draws; original `station-ring` placement, collision and envelope unchanged. |
| `station-ring-high` | Mounted | Veyra and Kharuun waystations: near-field high detail within 110 m, 8,018 triangles / 3 draws; original `station-ring` placement, collision and envelope unchanged. |
| `hangar-bay-medium` | Mounted | Veyra and Kharuun waystations: near-field medium detail within 90 m, 2,518 triangles / 3 draws; original `hangar-bay` placement, collision and envelope unchanged. |
| `hangar-bay-high` | Mounted | Veyra and Kharuun waystations: near-field high detail within 90 m, 6,838 triangles / 3 draws; original `hangar-bay` placement, collision and envelope unchanged. |
| `metro-corner-storefront-medium` | Mounted | Dominion Quarter districts (js/metro.js), only where the district allowance has room; within 34 m, 2,814 triangles / 3 draws; original `metro-corner-storefront` placement, collision and envelope unchanged. |
| `metro-corner-storefront-high` | Partial | Dominion Quarter districts (js/metro.js), wired but not shown: the district allowance has no room at any shop; within 34 m, 9,220 triangles / 3 draws; original `metro-corner-storefront` placement, collision and envelope unchanged. |
| `transit-stop-medium` | Mounted | Dominion Quarter and Chandra, nearest shelter only in the Quarter: near-field medium detail within 24 m, 1,136 triangles / 3 draws; original `transit-stop` placement, collision and envelope unchanged. |
| `transit-stop-high` | Mounted | Dominion Quarter and Chandra, nearest shelter only in the Quarter: near-field high detail within 24 m, 3,590 triangles / 3 draws; original `transit-stop` placement, collision and envelope unchanged. |
| `zenith-dining-booth-medium` | Mounted | Footings public seating and Habes: near-field medium detail within 14 m, 2,446 triangles / 3 draws; original `zenith-dining-booth` placement, collision and envelope unchanged. |
| `zenith-dining-booth-high` | Mounted | Footings public seating and Habes: near-field high detail within 14 m, 5,518 triangles / 3 draws; original `zenith-dining-booth` placement, collision and envelope unchanged. |
| `cargo-crate-medium` | Mounted | Dominion Quarter, Kharuun, Elyndra, Chandra and Veyra orbit: near-field medium detail within 9 m, 992 triangles / 3 draws; original `cargo-crate` placement, collision and envelope unchanged. |
| `cargo-crate-high` | Mounted | Dominion Quarter, Kharuun, Elyndra, Chandra and Veyra orbit: near-field high detail within 9 m, 1,772 triangles / 3 draws; original `cargo-crate` placement, collision and envelope unchanged. |

## Galactic asset kits (documented exception)

The models under `expansions/` are unplaced by design: they wait for worlds and campaigns that the owner has not activated. They have their own manifests and are not in this matrix, the main registry, the public build or a Zenith exhibit. A model that moves to a live world gets a main-registry row and a line here. Owner document: [galactic asset kits](GALACTIC_ASSET_KITS.md).

## Halden frontage kit (documented exception)

Four street bays (`frontage-grocer`, `frontage-teahouse`, `frontage-repair`, `frontage-clothier`), `freight-hauler`, `crew-bus` and `civic-skycab` stand on Veyra's port-to-market street. Their base and Medium files are native-mapped (14 IDs); Low retains procedural fallback, High/Ultra choose Medium, and all seven High files remain registered but unselected. #474's accepted wall-backed Kharuun frontage is exactly (`kharuun-front-water`, `kharuun-front-salvage`), not the rejected earlier standalone four-front experiment; #487's four ambient civilian role families are native placements, not additional interactive NPCs. Three original room families and six tier files now furnish Parallax, Commonwater and Open Water Observatory; native and ordinary software evidence: [#485](https://github.com/zwend94/veyra-burning/pull/485). The existing functional Glassway Provisions counter uses the `frontage-provisions` family (base at distance, Medium/High near; original Low retained; three mapped IDs, no new shop). `frontage-residence`, `kharuun-front-dwelling` and `kharuun-front-spice` and their tier files remain registered but unplaced (nine explicit Exception IDs). See the [frontage kit](asset-fidelity/frontage/README.md). No added shop, property, or civilian interaction rights are implied by these placements.

## Acceptance and expansion

Thirty-three exhibits are on the Grand Concourse, Undercurrent and Meridian side walls behind an uninterrupted aisle, with a 3.6 m collision plinth, scale bounded to 2.8 m, shared existing sign atlas, and one selected lease inside 7 m. No new persistent state or network activity is introduced. The normal four-slot commercial pool resumes away from the exhibits; no whole gallery is resident. A model failure retains its plinth and label. All 15 previously pending models now have an exhibit or native consumer. The lift frame remains an exhibit because the real lift uses a solid authored enclosure and action interaction, not a walk-through door; mounting an open frame over that collision would be misleading. Native planetary fits and the remaining conditional source claims require further verification. Keep the 12 draw cap for commercial model dressing and existing library byte/triangle/lease caps. Test all added asset bounds and explicit release behavior using `node tests/zenith.mjs`. Actual browser/mobile visual acceptance remains outstanding.

## Native fit checkpoint

Three exact Dominion fittings preserve original authored collision; model streaming is bounded to 140–180m and removes the procedural visuals only after acquiring a lease. Kharuun working-edge models use the existing placement runtime, no new collisions or quest NPCs, and the actual regional geometry is part of clearance tests. Two Zenith native consoles are scaled tabletop overlays above the existing structural counters; no hidden/buried full-size fit. All additions retain near-only leases. Tests: `node tests/metro.mjs`, `node tests/asset-places.mjs`, `node tests/zenith.mjs`. Rendered visual and hardware verification remains outstanding.

Release evidence: independent review #118 reported asset showroom, Metro and Zenith touch pass; desktop Zenith timed out during actual progression through the Grand Concourse, and global measured budgets failed. These are not recorded as successful rendered acceptance. #114 native placement remains a separate unmerged workstream; its evidence belongs in this ledger only after integration.

**Veyra metropolitan native finishes.** Ten additional registered models now apply role-appropriate weathered stone, civic masonry, storefront enamel and utility iron through the existing regional material resolver (42 definitions in this slice; 60 combined with independent Kharuun #303). The native metropolitan fixture verifies 87 authored anchors across 11 actual streaming slots: sidewalk service, civic colonnade, corner storefront, public tables, podium, provisions, Legation residence, colonnade columns, monument, assembly wall bays and administrative building. Every comparison retains the shared source geometry, instance count, canonical collision and unchanged draw/triangle ceilings; isolated variant materials are released on far eviction. Optional facade/skywalk/stop models that the current native budget defers are explicitly excluded rather than credited as improved. Actual software-rendered screenshots and physical-device checks remain outstanding. Inventory source review now classifies 13 known scene/lease controllers and assemblies separately from individual models (131 broad candidates remain unreviewed of 144).

**Listening Court native reuse:** `listener-gate`, `listener-hall`, `listener-tower`, `listener-practice`, `listener-cell`, `listener-archive`, `listener-chime` are used in the directly attached Halden court by bounded `placeAssets` leases. Actual registered fixture loads/clearance/disposal verified in `tests/halden-sanctuary.mjs`; desktop and phone normal walking and nine actual model mounts verified in hosted run 52218451178.

**Footings public food and recreation corner.** Two reclaimed original `zenith-dining-booth` furnishings (paired benches, table, lamps and service ware) serve the existing Mabry hot-bowl stall and Braxton nine-hole mini-golf booth, local [31.5,27] and [31,32], facing inward, with original finishes unchanged. Both exact envelopes clear existing floor/building/NPC/route geometry and all crowd graph links. The component collisions activate only while the world-space leases are mounted, visible within 30m; existing city-departure/golf suspend also releases the public seating. Six additional native model draws, 1,308 triangles, three shared geometry objects and 13,896 source GLB bytes; original built Footings scene remains 11 visible mesh draws / 110,470 triangles before the two optional leases (not whole GPU renderer measurements). The existing dynamic course-preview kiosk mounts separately at 3 draws / 766 triangles; with both seats the exact combined native count is 20 draws / 112,544 triangles. Hosted #348 first failed because the isolated golf runner did not stage assets; declaring its actual manifest/GLB dependency exposed and corrected the measurement race between static geometry and the old preview lease, without changing the rendering budget or runtime. Actual native body routes connect the plaza, both original services and both booth visitor sides, original Mabry service offer/45-health callback and actual Braxton free round open/close remain functional, and distance eviction/suspend remove all leases and collider components. Existing nine-hole scoring, input and save tests pass. No new seating interaction, assets, narrative, gameplay authority or rendered/mobile hardware claim.


**Elyndra native surface reuse.** Four new surface-only recipes cover field canopies, survey terminals, reclaimed salvage and a communal leisure console. The existing coastal, Cinder and archipelago placement stream now uses registered regional leases, including previously approved furniture and Pelagic Terrace fixtures; sacred Listener models remain original. Native tests mount 18 exact existing combined surface rows and 11 individual nearest-fixture choices, with actual shared source geometry, material isolation, bounded distance eviction, fallback restoration, and zero resident asset bytes after release. Orbit uses its unchanged original map. Existing terrain budget, six settlements, charters, commerce, choices, saves, traversal and docking passed. 36 definitions on this independent slice, 76 with all three sibling surface slices integrated; actual software-rendered visual and hardware comparisons remain outstanding.

The scientific spacecraft [desktop](evidence/asset-variants/scientific-spacecraft-desktop.png) and [phone](evidence/asset-variants/scientific-spacecraft-phone.png) captures show the existing Finch beside its assembly with a dome, dish, sensor mast and solar panel. Both models together use 11 draws and 3,858 triangles in the camera fixture.

**Listener chamber authored tiers (Halden / Chandra).** Original licensed Low 1,490 triangles / 25,548 bytes; Medium 1,754 / 29,556; High 1,874 / 31,736. All retain three material draws and the same canonical arrangement: every new decoded vertex lies at or above 2.7 m; no floor, seat, symbol or lore changes. Twenty metre near-field details use existing native quality leases, retaining original Halden scene-authoritative collision and Chandra's six surveyed active pier boxes. Native tests verify both actual registered rows, low/medium/high swaps, original bounds and collider equality, geometry/material release, distance fallback and complete eviction. Halden combined 18,000-triangle/30-draw/400,000-byte cap stays intact even at the chamber when the gate and hall are simultaneously resident; no acceptance threshold changed. Original public quiet intervals, witness choices and northern Reflection Circuit ordinary approaches/progression remain unchanged. Existing browser executable unavailable; no new rendered or physical-device comparison claimed.

**Lakecrest Cultural Court native exhibition furnishing.** The existing 23 × 17m pavilion hosts the Loan Exhibition inspection in *A Seat at the Shore*. Two original chart-display `holo-table` GLBs at [318,-250] and [332,-250], plus two existing ceramic-finished `table-set` visitor discussion furnishings at [318,-244] and [332,-244], serve that existing public purpose. No new model, materials, room geometry, activity logic or plot changes. All four placements were clear of original solid geometry, and their native near lease uses 32m range with existing eviction. Native High: 12 draws, 4,870 triangles, six shared geometry objects, two source GLBs totalling 57,284 bytes, bounded material copies. The original five-metre central public aisle and west approach around the existing rear wall/colonnade are preserved. Actual player-body routes to the host and both viewer sides, two loan decisions via real callbacks and persistent one-time reward, collision, region finish, selected model profiles and distance eviction are verified in `tests/chandra.mjs`. No current browser render or physical-device claim.

**Verdant Reach Conservation Blind.** Existing public tidewing census shelter (22 × 18 m viewing deck) now has two full-width marine-finished observation banks facing inward at [-629.2,16,-419.5] and [-614.8,16,-419.5] and an existing marine witness terminal on the central register counter [-622,17.13,-410]. The original benches, central sightline, flock behavior, plot and field-register callback remain unchanged. Exact source-model footprints were sampled clear of original scene collision, with explicit low bank footprint boxes and no duplicate terminal collision. Native 30m placement leases mount three original fixtures: 792 triangles, eight draws, five shared geometry objects and two source GLBs totalling 18,976 bytes. Native test walks both side viewer approaches and central register from the original access path, reads untouched register text, verifies the original daily census pays once and persists after format-2 save roundtrip, then evicts all bank/terminal leases, owned materials, geometry and bank collision. Existing combined native regional test covers 23 styled surface placements; no new asset, material, quest, room, wildlife or commerce definition. No new browser-rendered or physical-device evidence claimed.

## Odessa's repair bay (Halden Terrace)

Existing registered models, no new files. `js/odessa-workshop.js` copies their triangles into two shared batches and returns the leases, using the base model on Low and Medium detail above it: `field-repair-station`, `command-console`, `cargo-crate`, `workshop-barrel`, `workshop-welding-cart`, `workshop-jerrycan`, `workshop-trolley`, `workshop-tool-chest`, `workshop-stool`, `workshop-rack`, `workshop-generator`, `workshop-radio`, `workshop-crate`, `wall-cabinet`, `wall-aircon`, `wall-lamp`. Positions are `ODESSA_BAY_PROPS`; solids are `js/odessa-bay-data.js`. The rest of the room is native geometry from `js/workshop-kit.js`. Zenith coverage: documented native exception (dressing of one named place; its counters call existing shop and hangar APIs).

## CC0 workshop and waiting-corner props

Twelve Poly Haven CC0 models, simplified by `tools/build-intake-assets.mjs`, stand in the Footings: a repair bench along the Ratchet shack front, stores beside the trade stalls and a seat by the golf kiosk. Each is boxed, clear of every solid and leaves every walking link open (`tests/intake-props.mjs`). Positions are metres from the district centre.

| Asset | Status | Native placement |
|---|---|---|
| `workshop-tool-chest` | Mounted | Footings [-124.6,105.4]; 900 triangles / 2 draws. Also Emberstrand Tide & Ember Station east worktop [-511.8,787.45] and Ashwater outdoor windpump working edge [-49.5,-18], 9m view range at Ashwater. Existing Medium/High variants stream at both native placements and preserve their collision policy. |
| `workshop-tool-chest-medium` | Mounted | Near-field detail of `workshop-tool-chest` at Footings [-124.6,105.4]; 2,299 triangles / 2 draws. |
| `workshop-tool-chest-high` | Mounted | Near-field detail of `workshop-tool-chest` at Footings [-124.6,105.4]; 4,200 triangles / 2 draws. |
| `workshop-generator` | Mounted | Footings [-111.2,105.3], [-19.2,5.4]; 899 triangles / 2 draws. |
| `workshop-generator-medium` | Mounted | Near-field detail of `workshop-generator` at Footings [-111.2,105.3], [-19.2,5.4]; 2,300 triangles / 2 draws. |
| `workshop-generator-high` | Mounted | Near-field detail of `workshop-generator` at Footings [-111.2,105.3], [-19.2,5.4]; 4,199 triangles / 2 draws. |
| `workshop-rack` | Mounted | Footings [-126.4,105.5]; 900 triangles / 2 draws. |
| `workshop-rack-medium` | Mounted | Near-field detail of `workshop-rack` at Footings [-126.4,105.5]; 2,300 triangles / 2 draws. |
| `workshop-rack-high` | Mounted | Near-field detail of `workshop-rack` at Footings [-126.4,105.5]; 4,200 triangles / 2 draws. |
| `workshop-welding-cart` | Mounted | Footings [-112.6,105.4]; 899 triangles / 2 draws. |
| `workshop-welding-cart-medium` | Mounted | Near-field detail of `workshop-welding-cart` at Footings [-112.6,105.4]; 2,300 triangles / 2 draws. |
| `workshop-welding-cart-high` | Mounted | Near-field detail of `workshop-welding-cart` at Footings [-112.6,105.4]; 4,200 triangles / 2 draws. |
| `workshop-trolley` | Mounted | Footings [-114.2,105.2]; 900 triangles / 2 draws. |
| `workshop-trolley-medium` | Mounted | Near-field detail of `workshop-trolley` at Footings [-114.2,105.2]; 2,300 triangles / 2 draws. |
| `workshop-trolley-high` | Mounted | Near-field detail of `workshop-trolley` at Footings [-114.2,105.2]; 4,200 triangles / 2 draws. |
| `workshop-barrel` | Mounted | Footings [-21.9,7.2]; 900 triangles / 2 draws. |
| `workshop-barrel-medium` | Mounted | Near-field detail of `workshop-barrel` at Footings [-21.9,7.2]; 2,300 triangles / 2 draws. |
| `workshop-barrel-high` | Mounted | Near-field detail of `workshop-barrel` at Footings [-21.9,7.2]; 2,682 triangles / 2 draws. |
| `workshop-crate` | Mounted | Footings [-122.2,105.3]; 900 triangles / 1 draws. |
| `workshop-crate-medium` | Mounted | Near-field detail of `workshop-crate` at Footings [-122.2,105.3]; 2,300 triangles / 1 draws. |
| `workshop-crate-high` | Mounted | Near-field detail of `workshop-crate` at Footings [-122.2,105.3]; 4,200 triangles / 1 draws. |
| `workshop-jerrycan` | Mounted | Footings [-110.3,105.4], [23.4,-23.8]; 899 triangles / 2 draws. Also Ashwater outdoor condenser service edge [-44,-29.5], 14m view range. Existing Medium/High variants share the native placement and collider. |
| `workshop-jerrycan-medium` | Mounted | Near-field detail of `workshop-jerrycan` at Footings [-110.3,105.4], [23.4,-23.8]; 2,299 triangles / 2 draws. |
| `workshop-jerrycan-high` | Mounted | Near-field detail of `workshop-jerrycan` at Footings [-110.3,105.4], [23.4,-23.8]; 4,199 triangles / 2 draws. |
| `workshop-stool` | Mounted | Footings [-124.6,104.4]; 899 triangles / 2 draws. |
| `workshop-stool-medium` | Mounted | Near-field detail of `workshop-stool` at Footings [-124.6,104.4]; 2,299 triangles / 2 draws. |
| `workshop-stool-high` | Mounted | Near-field detail of `workshop-stool` at Footings [-124.6,104.4]; 4,200 triangles / 2 draws. |
| `workshop-radio` | Mounted | Footings [-30,38]; 899 triangles / 2 draws. Also Emberstrand Tide & Ember Station west worktop [-530.2,785.55], on calibration mat. Existing Medium/High variants stream at the same native placement. |
| `workshop-radio-medium` | Mounted | Near-field detail of `workshop-radio` at Footings [-30,38]; 2,299 triangles / 2 draws. |
| `workshop-radio-high` | Mounted | Near-field detail of `workshop-radio` at Footings [-30,38]; 4,199 triangles / 2 draws. |
| `quarters-lounge-chair` | Mounted | Footings [21.4,43.6]; 900 triangles / 2 draws. Also Emberstrand Strand Loft spare floor corner [-514.7,822.5], canonical collision, clear access. Existing Medium/High variants stream at the same native placement. |
| `quarters-lounge-chair-medium` | Mounted | Near-field detail of `quarters-lounge-chair` at Footings [21.4,43.6]; 2,300 triangles / 2 draws. |
| `quarters-lounge-chair-high` | Mounted | Near-field detail of `quarters-lounge-chair` at Footings [21.4,43.6]; 4,200 triangles / 2 draws. |
| `quarters-sofa` | Mounted | Footings [20.6,41.4]; 900 triangles / 1 draws. |
| `quarters-sofa-medium` | Mounted | Near-field detail of `quarters-sofa` at Footings [20.6,41.4]; 2,300 triangles / 1 draws. |
| `quarters-sofa-high` | Mounted | Near-field detail of `quarters-sofa` at Footings [20.6,41.4]; 2,728 triangles / 1 draws. |

## Capital ship decks, hulls and orbit counters (documented exception)

Eleven capital hulls (`js/capital-hulls.js`), their rooms (`js/capital-deck.js`) and the register desks, shop counters and exterior equipment of the five civilian orbit stations (`js/orbit-content.js`) are native `Kit` geometry. They reuse the walkable owned-ship hangar, the station hulls and the orbit, merchant and docking registries; no new asset file is added.

Escorts, defenders and enemies (`js/fleet-models.js`) are shells of those same hulls and of the Crown ceremonial ships, repainted; fighters are the existing small craft. The distant Karrow Belt (`js/belt-lod.js`) is a coarse copy of its own rocks. No asset file is added.

### Free-resource justification: capital fittings

Level 1 (reuse of native systems) for everything with an existing owner, level 5 (native geometry) for the fittings. The station exteriors reuse the tender and lighter docks. Their working equipment uses the same batched Kit and streaming scope as the counters, keeping the authored dock and approach clear. The modular Space Kit pieces do not supply these station-specific forms on the existing dock footprint. Nothing was downloaded.

| Considered | Licence evidence | Why not used |
|---|---|---|
| Registered `cargo-crate`, `-medium`, `-high` | `assets/manifest.json`, Apache-2.0 | 3 draws each; a hold or warehouse needs many crates of differing size, while deck crates merge into the hull's own buffers |
| Registered `street-tree` | `assets/manifest.json`, Apache-2.0 | a Halden street tree; one draw and an asset lease per plant against beds that otherwise add no draws |
| Registered `chandra-garden-arcade` | `assets/manifest.json`, Apache-2.0 | a Chandra civic structure, not a shipboard planter |
| [Kenney Space Kit](https://opengameart.org/content/space-kit-remade) | CC0 stated on that page; the licence inside the archive was not checked | modular station and vehicle pieces; the rooms need furniture built to authored collision and walking lanes, in each hull's own palette |
| [Quaternius Ultimate Modular Sci-Fi](https://quaternius.com/packs/ultimatemodularscifi.html) | CC0 on the creator's pack page | environment props needing conversion and a lease per type; same collision and palette reasons |
| [Poly Haven planter box](https://polyhaven.com/a/planter_box_01) and [medical box](https://polyhaven.com/a/medical_box) | CC0 ([terms](https://polyhaven.com/license)) | textured, worn workshop style that does not match a ship interior, with textures to pay for per model |

A later art pass may replace individual fittings with registered GLBs where the draw and texture budgets allow.

**Capital interiors (2026-12-31).** [capital-interior.js](../js/capital-interior.js) leases `command-console`, `station-twin`, `station-helm`, `command-chair`, `holo-table` and `deck-lamp` for the owned ship's rooms, one lease per model, instanced per room. Level 1 (reuse); the walls, ceilings and floors are level 5 native Kit geometry fitted to each authored deck, and nothing was generated or downloaded.

## Original settlement craft

Modelled in Blender by `tools/blender/craft.py`, built by `tools/build-craft-assets.mjs`.

| Asset | Status | Native placement |
|---|---|---|
| `ashwater-supply-skiff` | Mounted | Ashwater, [-70,6], west of the landing pad; 1,112 triangles / 3 draws. |
| `ashwater-supply-skiff-medium` | Mounted | Near-field detail of `ashwater-supply-skiff` at Ashwater, [-70,6], west of the landing pad; 1,644 triangles / 3 draws. |
| `ashwater-supply-skiff-high` | Mounted | Near-field detail of `ashwater-supply-skiff` at Ashwater, [-70,6], west of the landing pad; 4,404 triangles / 3 draws. |
| `ashwater-sand-hauler` | Mounted | Ashwater, [-24,31]; 1,560 triangles / 3 draws. |
| `ashwater-sand-hauler-medium` | Mounted | Near-field detail of `ashwater-sand-hauler` at Ashwater, [-24,31]; 2,596 triangles / 3 draws. |
| `ashwater-sand-hauler-high` | Mounted | Near-field detail of `ashwater-sand-hauler` at Ashwater, [-24,31]; 8,408 triangles / 3 draws. |
| `ashwater-field-cabin` | Mounted | Ashwater, [-30,-34]; 640 triangles / 3 draws. |
| `ashwater-field-cabin-medium` | Mounted | Near-field detail of `ashwater-field-cabin` at Ashwater, [-30,-34]; 1,544 triangles / 3 draws. |
| `ashwater-field-cabin-high` | Mounted | Near-field detail of `ashwater-field-cabin` at Ashwater, [-30,-34]; 3,952 triangles / 3 draws. |
| `field-repair-station` | Mounted | Footings, [-130,105.4], beside the Ratchet shack; 264 triangles / 3 draws. |
| `field-repair-station-medium` | Mounted | Near-field detail of `field-repair-station` at Footings, [-130,105.4], beside the Ratchet shack; 1,016 triangles / 3 draws. |
| `field-repair-station-high` | Mounted | Near-field detail of `field-repair-station` at Footings, [-130,105.4], beside the Ratchet shack; 3,080 triangles / 3 draws. |

## Original craft for Elyndra, Chandra and Habes

Modelled in `tools/blender/worlds.py`; rows and collision boxes in `js/craft-places.js`.

| Asset | Status | Native placement |
|---|---|---|
| `elyndra-tide-skiff` | Mounted | Crownwater, [-55,26], south-west of the landing pad; 948 triangles / 3 draws. |
| `elyndra-tide-skiff-medium` | Mounted | Near-field detail of `elyndra-tide-skiff` at Crownwater, [-55,26], south-west of the landing pad; 2,184 triangles / 3 draws. |
| `elyndra-tide-skiff-high` | Mounted | Near-field detail of `elyndra-tide-skiff` at Crownwater, [-55,26], south-west of the landing pad; 6,148 triangles / 3 draws. |
| `elyndra-survey-cart` | Mounted | Crownwater, [-34,18]; 1,028 triangles / 3 draws. |
| `elyndra-survey-cart-medium` | Mounted | Near-field detail of `elyndra-survey-cart` at Crownwater, [-34,18]; 2,416 triangles / 3 draws. |
| `elyndra-survey-cart-high` | Mounted | Near-field detail of `elyndra-survey-cart` at Crownwater, [-34,18]; 6,064 triangles / 3 draws. |
| `elyndra-tide-lab` | Mounted | Crownwater working court, [96,50]; 664 triangles / 3 draws. |
| `elyndra-tide-lab-medium` | Mounted | Near-field detail of `elyndra-tide-lab` at Crownwater working court, [96,50]; 1,700 triangles / 3 draws. |
| `elyndra-tide-lab-high` | Mounted | Near-field detail of `elyndra-tide-lab` at Crownwater working court, [96,50]; 5,112 triangles / 3 draws. |
| `elyndra-sample-bench` | Mounted | Crownwater, [102,47], beside the laboratory; 164 triangles / 3 draws. |
| `elyndra-sample-bench-medium` | Mounted | Near-field detail of `elyndra-sample-bench` at Crownwater, [102,47], beside the laboratory; 1,496 triangles / 3 draws. |
| `elyndra-sample-bench-high` | Mounted | Near-field detail of `elyndra-sample-bench` at Crownwater, [102,47], beside the laboratory; 5,656 triangles / 3 draws. |
| `chandra-civic-courier` | Mounted | Votive Forum, [-20,150], beside the landing pad; 976 triangles / 3 draws. |
| `chandra-civic-courier-medium` | Mounted | Near-field detail of `chandra-civic-courier` at Votive Forum, [-20,150], beside the landing pad; 2,662 triangles / 3 draws. |
| `chandra-civic-courier-high` | Mounted | Near-field detail of `chandra-civic-courier` at Votive Forum, [-20,150], beside the landing pad; 7,446 triangles / 3 draws. |
| `chandra-pod-runner` | Mounted | Votive Forum, [-34,110]; 1,080 triangles / 3 draws. |
| `chandra-pod-runner-medium` | Mounted | Near-field detail of `chandra-pod-runner` at Votive Forum, [-34,110]; 2,032 triangles / 3 draws. |
| `chandra-pod-runner-high` | Mounted | Near-field detail of `chandra-pod-runner` at Votive Forum, [-34,110]; 5,032 triangles / 3 draws. |
| `chandra-reading-kiosk` | Mounted | Votive Forum, [-20,8]; 780 triangles / 3 draws. |
| `chandra-reading-kiosk-medium` | Mounted | Near-field detail of `chandra-reading-kiosk` at Votive Forum, [-20,8]; 2,192 triangles / 3 draws. |
| `chandra-reading-kiosk-high` | Mounted | Near-field detail of `chandra-reading-kiosk` at Votive Forum, [-20,8]; 4,896 triangles / 3 draws. |
| `chandra-archive-desk` | Mounted | Votive Forum, [62,-10], before the Hall of Records; 284 triangles / 3 draws. |
| `chandra-archive-desk-medium` | Mounted | Near-field detail of `chandra-archive-desk` at Votive Forum, [62,-10], before the Hall of Records; 1,776 triangles / 3 draws. |
| `chandra-archive-desk-high` | Mounted | Near-field detail of `chandra-archive-desk` at Votive Forum, [62,-10], before the Hall of Records; 5,164 triangles / 3 draws. |
| `habes-court-barge` | Mounted | Tessivar Quay, [414,292]; 1,484 triangles / 3 draws. |
| `habes-court-barge-medium` | Mounted | Near-field detail of `habes-court-barge` at Tessivar Quay, [414,292]; 3,872 triangles / 3 draws. |
| `habes-court-barge-high` | Mounted | Near-field detail of `habes-court-barge` at Tessivar Quay, [414,292]; 8,064 triangles / 3 draws. |
| `habes-court-carriage` | Mounted | Glassmere gardens, [30,78]; 948 triangles / 3 draws. |
| `habes-court-carriage-medium` | Mounted | Near-field detail of `habes-court-carriage` at Glassmere gardens, [30,78]; 2,360 triangles / 3 draws. |
| `habes-court-carriage-high` | Mounted | Near-field detail of `habes-court-carriage` at Glassmere gardens, [30,78]; 7,248 triangles / 3 draws. |
| `habes-tea-pavilion` | Mounted | Silverfall Retreat, [373,-312]; 872 triangles / 3 draws. |
| `habes-tea-pavilion-medium` | Mounted | Near-field detail of `habes-tea-pavilion` at Silverfall Retreat, [373,-312]; 2,212 triangles / 3 draws. |
| `habes-tea-pavilion-high` | Mounted | Near-field detail of `habes-tea-pavilion` at Silverfall Retreat, [373,-312]; 5,112 triangles / 3 draws. |
| `habes-petition-table` | Mounted | Quiet Isle, [-340,340], before the petition lodge; 288 triangles / 3 draws. |
| `habes-petition-table-medium` | Mounted | Near-field detail of `habes-petition-table` at Quiet Isle, [-340,340], before the petition lodge; 1,372 triangles / 3 draws. |
| `habes-petition-table-high` | Mounted | Near-field detail of `habes-petition-table` at Quiet Isle, [-340,340], before the petition lodge; 4,000 triangles / 3 draws. |

## Original craft for the Kharuun districts

Eight original Blender models placed by rows in `js/craft-places.js`, which join
`KHARUUN_PLACES`.

| ID | Status | Native use |
|---|---|---|
| `kharuun-ore-lighter` | Mounted | Irongrave, [532,426], beside the workings; 980 triangles / 3 draws. |
| `kharuun-ore-lighter-medium` | Mounted | Near-field detail of `kharuun-ore-lighter` at Irongrave, [532,426], beside the workings; 2,656 triangles / 3 draws. |
| `kharuun-ore-lighter-high` | Mounted | Near-field detail of `kharuun-ore-lighter` at Irongrave, [532,426], beside the workings; 7,312 triangles / 3 draws. |
| `kharuun-assay-bench` | Mounted | Irongrave, [566,394], under the service shelter; 204 triangles / 3 draws. |
| `kharuun-assay-bench-medium` | Mounted | Near-field detail of `kharuun-assay-bench` at Irongrave, [566,394], under the service shelter; 1,780 triangles / 3 draws. |
| `kharuun-assay-bench-high` | Mounted | Near-field detail of `kharuun-assay-bench` at Irongrave, [566,394], under the service shelter; 5,444 triangles / 3 draws. |
| `kharuun-glass-skimmer` | Mounted | Glass Expanse, [428,-416], by the salvage flats; 716 triangles / 3 draws. |
| `kharuun-glass-skimmer-medium` | Mounted | Near-field detail of `kharuun-glass-skimmer` at Glass Expanse, [428,-416], by the salvage flats; 1,436 triangles / 3 draws. |
| `kharuun-glass-skimmer-high` | Mounted | Near-field detail of `kharuun-glass-skimmer` at Glass Expanse, [428,-416], by the salvage flats; 3,228 triangles / 3 draws. |
| `kharuun-wash-shelter` | Mounted | Redscar Canyon, [1130,-146]; 416 triangles / 3 draws. |
| `kharuun-wash-shelter-medium` | Mounted | Near-field detail of `kharuun-wash-shelter` at Redscar Canyon, [1130,-146]; 1,244 triangles / 3 draws. |
| `kharuun-wash-shelter-high` | Mounted | Near-field detail of `kharuun-wash-shelter` at Redscar Canyon, [1130,-146]; 3,608 triangles / 3 draws. |
| `kharuun-reach-crawler` | Mounted | Forgotten Reach approach, [760,-624]; 888 triangles / 3 draws. |
| `kharuun-reach-crawler-medium` | Mounted | Near-field detail of `kharuun-reach-crawler` at Forgotten Reach approach, [760,-624]; 2,024 triangles / 3 draws. |
| `kharuun-reach-crawler-high` | Mounted | Near-field detail of `kharuun-reach-crawler` at Forgotten Reach approach, [760,-624]; 5,376 triangles / 3 draws. |
| `kharuun-survey-tent` | Mounted | Forgotten Reach approach, [768,-665]; 392 triangles / 3 draws. |
| `kharuun-survey-tent-medium` | Mounted | Near-field detail of `kharuun-survey-tent` at Forgotten Reach approach, [768,-665]; 804 triangles / 3 draws. |
| `kharuun-survey-tent-high` | Mounted | Near-field detail of `kharuun-survey-tent` at Forgotten Reach approach, [768,-665]; 1,804 triangles / 3 draws. |
| `kharuun-court-skiff` | Mounted | Highwater Court, [1891,602], beside the orchard; 992 triangles / 3 draws. |
| `kharuun-court-skiff-medium` | Mounted | Near-field detail of `kharuun-court-skiff` at Highwater Court, [1891,602], beside the orchard; 2,544 triangles / 3 draws. |
| `kharuun-court-skiff-high` | Mounted | Near-field detail of `kharuun-court-skiff` at Highwater Court, [1891,602], beside the orchard; 6,380 triangles / 3 draws. |
| `kharuun-seed-rack` | Mounted | Aureate Terrace, [1628,572]; 184 triangles / 3 draws. |
| `kharuun-seed-rack-medium` | Mounted | Near-field detail of `kharuun-seed-rack` at Aureate Terrace, [1628,572]; 1,528 triangles / 3 draws. |
| `kharuun-seed-rack-high` | Mounted | Near-field detail of `kharuun-seed-rack` at Aureate Terrace, [1628,572]; 4,796 triangles / 3 draws. |

## Free props for the public places

Twelve CC0 Poly Haven models converted by `tools/build-intake-assets.mjs`, placed
by rows in `js/craft-places.js`.

| ID | Status | Native use |
|---|---|---|
| `shore-lantern` | Mounted | Crownwater, [100,54]; 899 triangles / 2 draws. Also Emberstrand Strand Chandlery counter [-556.6,830.4]. Existing Medium/High variants stream at the same native placement. |
| `shore-lantern-medium` | Mounted | Near-field detail of `shore-lantern`: Crownwater, [100,54]; 2,300 triangles / 2 draws. |
| `shore-lantern-high` | Mounted | Near-field detail of `shore-lantern`: Crownwater, [100,54]; 4,200 triangles / 2 draws. |
| `shore-bucket` | Mounted | Crownwater, [103,45]; 900 triangles / 2 draws. |
| `shore-bucket-medium` | Mounted | Near-field detail of `shore-bucket`: Crownwater, [103,45]; 2,300 triangles / 2 draws. |
| `shore-bucket-high` | Mounted | Near-field detail of `shore-bucket`: Crownwater, [103,45]; 4,199 triangles / 2 draws. |
| `shore-basket` | Mounted | Crownwater, [99,46]; 900 triangles / 1 draws. Also Emberstrand Strand Chandlery counter [-551.4,830.4]. Existing Medium/High variants stream at the same native placement. |
| `shore-basket-medium` | Mounted | Near-field detail of `shore-basket`: Crownwater, [99,46]; 2,300 triangles / 1 draws. |
| `shore-basket-high` | Mounted | Near-field detail of `shore-basket`: Crownwater, [99,46]; 3,900 triangles / 1 draws. |
| `court-bench` | Mounted | Votive Forum, [-24,14]; 900 triangles / 2 draws. |
| `court-bench-medium` | Mounted | Near-field detail of `court-bench`: Votive Forum, [-24,14]; 2,300 triangles / 2 draws. |
| `court-bench-high` | Mounted | Near-field detail of `court-bench`: Votive Forum, [-24,14]; 4,200 triangles / 2 draws. |
| `court-planter` | Mounted | Votive Forum, [-15,14]; 900 triangles / 1 draws. |
| `court-planter-medium` | Mounted | Near-field detail of `court-planter`: Votive Forum, [-15,14]; 2,300 triangles / 1 draws. |
| `court-planter-high` | Mounted | Near-field detail of `court-planter`: Votive Forum, [-15,14]; 4,200 triangles / 1 draws. |
| `court-stool` | Mounted | Votive Forum, [59,-10]; 899 triangles / 1 draws. |
| `court-stool-medium` | Mounted | Near-field detail of `court-stool`: Votive Forum, [59,-10]; 2,300 triangles / 1 draws. |
| `court-stool-high` | Mounted | Near-field detail of `court-stool`: Votive Forum, [59,-10]; 4,200 triangles / 1 draws. |
| `house-table` | Mounted | Silverfall Retreat, [367,-312]; 900 triangles / 1 draws. |
| `house-table-medium` | Mounted | Near-field detail of `house-table`: Silverfall Retreat, [367,-312]; 2,300 triangles / 1 draws. |
| `house-table-high` | Mounted | Near-field detail of `house-table`: Silverfall Retreat, [367,-312]; 4,200 triangles / 1 draws. |
| `house-tea-set` | Mounted | On the round table at Silverfall Retreat, [367,-312]; 900 triangles / 2 draws. Also Emberstrand Net Loft Tea House table [-538,823.4], on woven mat. Existing Medium/High variants stream at the same native placement. |
| `house-tea-set-medium` | Mounted | Near-field detail of `house-tea-set`: On the round table at Silverfall Retreat, [367,-312]; 2,300 triangles / 2 draws. |
| `house-tea-set-high` | Mounted | Near-field detail of `house-tea-set`: On the round table at Silverfall Retreat, [367,-312]; 3,900 triangles / 2 draws. |
| `house-vase` | Mounted | Silverfall Retreat, [374,-309]; 898 triangles / 1 draws. Also Emberstrand Strand Loft sideboard [-504.8,829]. Existing Medium/High variants stream at the same native placement. |
| `house-vase-medium` | Mounted | Near-field detail of `house-vase`: Silverfall Retreat, [374,-309]; 2,300 triangles / 1 draws. |
| `house-vase-high` | Mounted | Near-field detail of `house-vase`: Silverfall Retreat, [374,-309]; 3,899 triangles / 1 draws. |
| `basin-cask` | Mounted | Irongrave, [540,428]; 900 triangles / 2 draws. Also Ashwater outdoor cistern storage edge [-49,42], 18m view range. Existing Medium/High variants share the native placement and collider. |
| `basin-cask-medium` | Mounted | Near-field detail of `basin-cask`: Irongrave, [540,428]; 2,299 triangles / 2 draws. |
| `basin-cask-high` | Mounted | Near-field detail of `basin-cask`: Irongrave, [540,428]; 4,200 triangles / 2 draws. |
| `basin-pot` | Mounted | Reach survey camp, [772,-660]; 900 triangles / 2 draws. |
| `basin-pot-medium` | Mounted | Near-field detail of `basin-pot`: Reach survey camp, [772,-660]; 2,300 triangles / 2 draws. |
| `basin-pot-high` | Mounted | Near-field detail of `basin-pot`: Reach survey camp, [772,-660]; 3,760 triangles / 2 draws. |
| `basin-hand-truck` | Mounted | Irongrave service shelter, [558,396]; 899 triangles / 2 draws. Also Ashwater outdoor cargo staging edge [-59.5,20.5], 18m view range. Existing Medium/High variants share the native placement and collider. |
| `basin-hand-truck-medium` | Mounted | Near-field detail of `basin-hand-truck`: Irongrave service shelter, [558,396]; 2,299 triangles / 2 draws. |
| `basin-hand-truck-high` | Mounted | Near-field detail of `basin-hand-truck`: Irongrave service shelter, [558,396]; 4,200 triangles / 2 draws. |

## Kenney vehicles and speeders

CC0 Kenney Car Kit and Space Kit models ([intake recipe](../tools/intake/README.md)), parked at public places by `js/craft-places.js`. Collision comes from each model’s own bounds.

| Asset | Status | Placement |
|---|---|---|
| `ground-courier-van` | Mounted | Courier van, [-20,32]; 698 triangles / 1 draws. |
| `ground-courier-van-medium` | Mounted | Near-field detail of `ground-courier-van`: Courier van, [-20,32]; 1298 triangles / 1 draws. |
| `ground-courier-van-high` | Mounted | Near-field detail of `ground-courier-van`: Courier van, [-20,32]; 2075 triangles / 1 draws. |
| `ground-flatbed` | Mounted | Flatbed truck, [545,440]; 691 triangles / 1 draws. |
| `ground-flatbed-medium` | Mounted | Near-field detail of `ground-flatbed`: Flatbed truck, [545,440]; 1291 triangles / 1 draws. |
| `ground-flatbed-high` | Mounted | Near-field detail of `ground-flatbed`: Flatbed truck, [545,440]; 2467 triangles / 1 draws. |
| `ground-delivery-box` | Mounted | Delivery box truck, [-5,133]; 695 triangles / 1 draws. |
| `ground-delivery-box-medium` | Mounted | Near-field detail of `ground-delivery-box`: Delivery box truck, [-5,133]; 1294 triangles / 1 draws. |
| `ground-delivery-box-high` | Mounted | Near-field detail of `ground-delivery-box`: Delivery box truck, [-5,133]; 2460 triangles / 1 draws. |
| `ground-field-tractor` | Mounted | Field tractor, [62,70]; 698 triangles / 1 draws. |
| `ground-field-tractor-medium` | Mounted | Near-field detail of `ground-field-tractor`: Field tractor, [62,70]; 1298 triangles / 1 draws. |
| `ground-field-tractor-high` | Mounted | Near-field detail of `ground-field-tractor`: Field tractor, [62,70]; 2040 triangles / 1 draws. |
| `ground-refuse-truck` | Mounted | Refuse truck, [1648,565]; 694 triangles / 1 draws. |
| `ground-refuse-truck-medium` | Mounted | Near-field detail of `ground-refuse-truck`: Refuse truck, [1648,565]; 1294 triangles / 1 draws. |
| `ground-refuse-truck-high` | Mounted | Near-field detail of `ground-refuse-truck`: Refuse truck, [1648,565]; 3107 triangles / 1 draws. |
| `ground-street-taxi` | Mounted | Street taxi, [45,90]; 696 triangles / 1 draws. |
| `ground-street-taxi-medium` | Mounted | Near-field detail of `ground-street-taxi`: Street taxi, [45,90]; 1296 triangles / 1 draws. |
| `ground-street-taxi-high` | Mounted | Near-field detail of `ground-street-taxi`: Street taxi, [45,90]; 2066 triangles / 1 draws. |
| `ground-circuit-racer` | Mounted | Circuit racer, [20,95]; 696 triangles / 1 draws. |
| `ground-circuit-racer-medium` | Mounted | Near-field detail of `ground-circuit-racer`: Circuit racer, [20,95]; 1293 triangles / 1 draws. |
| `ground-circuit-racer-high` | Mounted | Near-field detail of `ground-circuit-racer`: Circuit racer, [20,95]; 2059 triangles / 1 draws. |
| `speeder-runabout` | Mounted | Runabout speeder, Chandra [-40,125]; 371 triangles / 2 draws; adapted original CC0 hull, same placement. |
| `speeder-runabout-medium` | Mounted | Native near-field Medium detail of `speeder-runabout`, Chandra [-40,125]; 431 triangles / 2 draws; unchanged placement and collision. |
| `speeder-runabout-high` | Mounted | Native near-field High detail of `speeder-runabout`, Chandra [-40,125]; 591 triangles / 2 draws; unchanged placement and collision. |
| `speeder-wing` | Mounted | Wing speeder, [-48,40]; 261 triangles / 2 draws. |
| `speeder-twin` | Mounted | Twin-boom speeder, [440,-400]; 280 triangles / 2 draws. |
| `speeder-heavy` | Mounted | Heavy speeder, [775,-610]; 314 triangles / 2 draws. |
| `speeder-dart` | Mounted | Dart racer, Habes [399,284]; 417 triangles / 2 draws; adapted original CC0 hull, same placement. |
| `speeder-dart-medium` | Mounted | Native near-field Medium detail of `speeder-dart`, Habes [399,284]; 547 triangles / 2 draws; unchanged placement and collision. |
| `speeder-dart-high` | Mounted | Native near-field High detail of `speeder-dart`, Habes [399,284]; 697 triangles / 2 draws; unchanged placement and collision. |
| `speeder-cargo` | Mounted | Cargo skiff, Kharuun [1874,587]; 390 triangles / 2 draws; adapted original CC0 hull, same placement. |
| `speeder-cargo-medium` | Mounted | Native near-field Medium detail of `speeder-cargo`, Kharuun [1874,587]; 490 triangles / 2 draws; unchanged placement and collision. |
| `speeder-cargo-high` | Mounted | Native near-field High detail of `speeder-cargo`, Kharuun [1874,587]; 630 triangles / 2 draws; unchanged placement and collision. |
| `speeder-freighter` | Mounted | Cargo hopper, [560,430]; 365 triangles / 2 draws. |
| `speeder-miner` | Mounted | Mining skiff, [500,374]; 380 triangles / 2 draws. |

## Forge detail for shared fixtures

Built by `tools/forge/civic.mjs` through `tools/build-forge-assets.mjs`; outline and draw count match the originals.

| Asset | Status | Native placement |
|---|---|---|
| `dominion-envoy-residence-high` | Mounted | Near-field detail of `dominion-envoy-residence` where that model already stands; 5,888 triangles / 3 draws. |
| `dominion-envoy-residence-medium` | Mounted | Near-field detail of `dominion-envoy-residence` where that model already stands; 2,170 triangles / 3 draws. |
| `tavern-bar-high` | Mounted | Near-field detail of `tavern-bar` where that model already stands; 6,982 triangles / 3 draws. |
| `tavern-bar-medium` | Mounted | Near-field detail of `tavern-bar` where that model already stands; 2,494 triangles / 3 draws. |
| `zenith-retail-counter-high` | Mounted | Near-field detail of `zenith-retail-counter` where that model already stands; 6,434 triangles / 3 draws. |
| `zenith-retail-counter-medium` | Mounted | Near-field detail of `zenith-retail-counter` where that model already stands; 2,566 triangles / 3 draws. |

## CC0 building parts on Veyra's near facades

Seven Poly Haven models, copied by `js/wall-fittings.js` into each district's own two meshes, so a copy adds triangles and no draw. How they are built and placed: [fittings](../tools/fittings/README.md).

| Asset | Status | Native placement |
|---|---|---|
| `wall-aircon` | Mounted | Copied into near facades: under windows in the Sump and Glass Market, on Keelside shanties and the Anchorage terminal; 796 triangles / 2 draws. |
| `wall-duct` | Mounted | Copied into near facades: climbing the Sump's tenements and along the Foundry's rolling mill; 118 triangles / 1 draws. |
| `wall-pipe` | Mounted | Copied into near facades: risers up the rolling mill's outer walls; 90 triangles / 2 draws. |
| `wall-shutter` | Mounted | Copied into near facades: closed shops and windows in Glass Market and the Sump; 80 triangles / 1 draws. |
| `wall-shutter-small` | Mounted | Copied into near facades: closed windows in the Sump and on Keelside shanties; 104 triangles / 1 draws. |
| `wall-cabinet` | Mounted | Copied into near facades: against the rolling mill, the Anchorage terminal and both hangars; 332 triangles / 2 draws. |
| `wall-lamp` | Mounted | Copied into near facades: beside doors in the Sump, Foundry office and Anchorage terminal, on the hangars and down the Quiet Ward's yard walls; 344 triangles / 2 draws. |

## Lessons from the unmerged Kenney orchard attempt

Two separate changes on main are not this attempt: #541 (native civic gardens and orchard foliage) and #543 (integrated native scenery and asset work). The Kenney Nature Kit orchard attempt itself was not integrated into main. These notes stand for future intake work.

Each problem met in the unmerged Kenney orchard attempt (PR #557), with its symptom, cause and the check that catches it:

- **Trees never appear, load stalls near 22 s.** Cause: the placement set was declared as `orchardTrees` but its per-frame `update` call named `orchard`, a ReferenceError that stops the frame loop. Check: in matched captures, `gltfOrchardTrees` must be above zero; and the declared name must equal the name in every `update(dt,cam)` call.
- **Ledger draw counts wrong.** Cause: draw figures were written from memory. Check: copy triangles and draws from the manifest of commit `4e8b44a` (`assets/manifest-kenney-nature.json`) for each asset, not from a capture.
- **Teal and orange trees in a violet scene.** Cause: the models were mounted with their native colours. Check: the first matched "after" capture against the "before" capture; recolour on mount (`onMount`) to the scene material.
- **`tools/intake/kenney-docs.mjs` rewrites shared rows when run for a mixed table.** Cause: it regenerates whole sections by position, so running it moved the Poly Haven building-part rows in `assets/CREDITS.md` and re-sorted `docs/data/external-resources.json`. Check: after any run, `git diff` must touch only the vehicle rows. It is now limited to vehicle kits; regenerate by hand otherwise, and revert any unrelated hunk.
- **Heap ceiling failures on views the change does not touch.** Cause: this container measures heap higher than CI, and `origin/main` fails the same views here. Check: run the same budget on the base and on the branch, and report baseline failures and changed-scene failures separately. Unchanged failing views stay failures in the report, not clean passes, and every applicable ceiling still applies.
- **Shell hangs with no output.** Cause: a stray `cat > $TMPDIR/file` with no input and `TMPDIR` unset, so it waited on stdin and the command timed out. Check: write files with the file tool or an absolute scratchpad path, and never run `cat >` without a heredoc.
