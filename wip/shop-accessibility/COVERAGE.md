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

## Registered commerce location inventory (source, not browser acceptance)

Each row is one merchant registry definition. Anchor means an explicit physical coordinate, not automatically an accessible entrance. Named/special means the existing NPC or custom handler must be checked. Generated stall means its safe placement must be checked in-game. Known historical acceptance is not inferred from these definitions.

| Planet | Zone | Place | Merchant | Access evidence class |
|---|---|---|---|---|
| veyra | space | zenith | Arrival Provisions (`s_zenith_provisions`) | [general, anchor] |
| veyra | space | zenith | Gallery Outfitters (`s_zenith_outfitter`) | [outfitter, anchor] |
| veyra | space | zenith | Tether Salvage Exchange (`s_zenith_salvage`) | [salvage, anchor] |
| veyra | space | zenith | Violet Atelier (`s_zenith_atelier`) | [boutique, anchor] |
| veyra | space | zenith | Spindle Pantry (`s_zenith_market_provisions`) | [food, anchor] |
| veyra | space | zenith | Skyline Clinic (`s_zenith_market_clinic`) | [medical, anchor] |
| veyra | space | zenith | Tether Fabrication (`s_zenith_market_workshop`) | [workshop, anchor] |
| veyra | space | zenith | Orbital Chandlery (`s_zenith_market_chandler`) | [mechanic, anchor] |
| veyra | space | zenith | Horizon Motor Gallery (`s_zenith_market_vehicle`) | [dealer, anchor] |
| veyra | space | zenith | Nocturne Collectibles (`s_zenith_market_collectibles`) | [boutique, anchor] |
| veyra | space | zenith | Horizon Table (`s_zenith_dining`) | [food, anchor] |
| veyra | space | zenith | Undercurrent Provisions (`s_zenith_copper_pantry`) | [food, anchor] |
| veyra | space | zenith | Copperworks Fabrication (`s_zenith_copper_works`) | [workshop, anchor] |
| veyra | space | zenith | Jade Salon (`s_zenith_jade_salon`) | [boutique, anchor] |
| veyra | city | anchorage | Exchange Provisions (`s_exchange_provisions`) | [food, anchor] |
| veyra | city | glass | Glassway Provisions (`s_glassway_provisions`) | [food, anchor] |
| veyra | city | legation | The Still Table (`s_still_table`) | [food, anchor] |
| veyra | city | legation | Envoy Tailoring (`s_envoy_tailor`) | [boutique, anchor] |
| veyra | city | legation | Nine Bells Tea (`s_nine_bells`) | [food, anchor] |
| veyra | city | concord | Count Kiosk (`s_count_kiosk`) | [food, anchor] |
| veyra | city | tacet | Lamp Stall (`s_lamp_stall`) | [food, anchor] |
| veyra | city | halden | Odessa's Repair Bay (`odessa`) | [mechanic, named/special] |
| veyra | city | halden | The Broken Compass (`brannik`) | [food, named/special] |
| veyra | city | halden | Quill Arms (`quill`) | [outfitter, named/special] |
| veyra | city | halden | Sable Clinic (`sable`) | [medical, named/special] |
| veyra | city | halden | Croy's Corner Store (`s_halden`) | [general, generated stall] |
| veyra | city | glass | Ngozi Trading Co (`ngozi`) | [commodity, named/special] |
| veyra | city | glass | Pim's Noodles (`pim`) | [food, named/special] |
| veyra | city | glass | Cassius Motors (`cassius`) | [dealer, named/special] |
| veyra | city | glass | The Gilt Hanger (`s_boutique`) | [boutique, generated stall] |
| veyra | city | canopy | The Glasshouse (`marsh`) | [medical, named/special] |
| veyra | city | canopy | Terrace Provisions (`s_canopy`) | [food, generated stall] |
| veyra | city | sump | Grist's Scrap (`grist`) | [salvage, named/special] |
| veyra | city | sump | Moth's Exchange (`moth`) | [underground, named/special] |
| veyra | city | sump | Penny's Barrow (`s_sump`) | [salvage, generated stall] |
| veyra | city | sumpward | The Choir's Table (`brine`) | [underground, named/special] |
| veyra | city | cross | Pellam's Tea and Lamps (`pellam`) | [food, named/special] |
| veyra | city | stillwater | The Brass Hand Back Table (`tibbet`) | [underground, named/special] |
| veyra | city | silt | Dredge Stores (`vessa`) | [general, named/special] |
| veyra | city | silt | Sprat's Sorting Tin (`sprat`) | [salvage, named/special] |
| veyra | city | deeps | Lusk's Counter (`lusk`) | [underground, named/special] |
| veyra | city | footings | Mabry's Stall (`mabry`) | [food, named/special] |
| veyra | city | keelside | Cobb's Spares (`cobb`) | [mechanic, named/special] |
| veyra | city | keelside | Brisk's Soup Deck (`brisk`) | [food, named/special] |
| veyra | city | foundry | Tapping Floor Workshop (`s_workshop`) | [workshop, generated stall] |
| veyra | city | anchorage | Berth Seven Chandlery (`s_chandler`) | [orbital, generated stall] |
| veyra | city | pier | Lulu's Sweet Booth (`s_pier`) | [food, generated stall] |
| veyra | city | collegium | Long Library Desk (`wenna`) | [artifact, named/special] |
| veyra | city | ward | Visitors' Commissary (`s_ward`) | [general, generated stall] |
| veyra | city | court | Carraway and Daughters (`s_court`) | [boutique, generated stall] |
| veyra | city | hollow | The Offering Bowl (`s_hollow`) | [artifact, generated stall] |
| veyra | city | drift | Orlo's Barge (`orlo`) | [general, named/special] |
| veyra | city | tether | Tether Pad Stores (`vane`) | [orbital, named/special] |
| veyra | city | skein | Skein Rig Stores (`kettle`) | [workshop, named/special] |
| veyra | city | earshot | Static Joss (`s_earshot`) | [underground, generated stall] |
| veyra | space | cinder | Cinder Dock Exchange (`trader`) | [commodity, named/special] |
| veyra | space | cinder | Sallow's Bar (`bar`) | [food, named/special] |
| veyra | space | cinder | Dockmaster's Locker (`hob`) | [mechanic, named/special] |
| veyra | space | patience | Long Patience Stores (`quartermaster`) | [orbital, named/special] |
| veyra | space | crown-ledger | Crown Ledger Chandlery (`crown-ledger-supply`) | [orbital, anchor] |
| kharuun | kharuun | aureate-terrace | Aureate Terrace Provisions (`aureate-terrace-supply`) | [food, anchor] |
| kharuun | kharuun | highwater-court | Highwater Court Provisions (`highwater-court-supply`) | [general, anchor] |
| kharuun | kharuun | glass | Glass Expanse Supply (`glass_supply`) | [salvage, anchor] |
| kharuun | kharuun | redscar | Redscar Canyon Supply (`redscar_supply`) | [salvage, anchor] |
| kharuun | kharuun | irongrave | Irongrave Supply (`irongrave_supply`) | [salvage, anchor] |
| kharuun | kharuun | ashwater | Tarry's Counter (`nim`) | [general, named/special] |
| kharuun | kharuun | reach | The Wind Ledger (`reach_market`) | [salvage, anchor] |
| kharuun | kharuun | wells | Quillon & Daughters (`sera`) | [food, named/special] |
| kharuun | kharuun-orbit | copper-ledger | Copper Ledger Stores (`copper_ledger_stores`) | [orbital, anchor] |
| kharuun | kharuun-orbit | sundial-works | Sundial Supply (`sundial_supply`) | [orbital, anchor] |
| elyndra | elyndra | crownwater | Pelagic Outfitters (`elyndra-pelagic-outfitters`) | [general, anchor] |
| elyndra | elyndra-orbit | open-water-station | Open Water Observatory Supply (`open-water-station-supply`) | [orbital, anchor] |
| elyndra | elyndra-orbit | chart-assembly | Chart Assembly Supply (`chart-assembly-supply`) | [orbital, anchor] |
| elyndra | elyndra | crownwater | Crownwater Stores (`crownwater-stores`) | [general, anchor] |
| elyndra | elyndra | verdant-reach | Verdant Reach Stores (`verdant-reach-stores`) | [general, anchor] |
| elyndra | elyndra | shattered-coast | Shattered Coast Stores (`shattered-coast-stores`) | [salvage, anchor] |
| elyndra | elyndra | skyroot-highlands | Skyroot Highlands Stores (`skyroot-highlands-stores`) | [general, anchor] |
| elyndra | elyndra | silent-basin | Silent Basin Stores (`silent-basin-stores`) | [general, anchor] |
| elyndra | elyndra | drowned-archive | Drowned Archive Stores (`drowned-archive-stores`) | [general, anchor] |
| chandra | chandra | chandra-watershed-hamlet | Watershed Refuge Supplies (`chandra-watershed-provisions`) | [general, anchor] |
| chandra | chandra-orbit | chandra-parallax | Parallax Chandlery (`chandra-parallax-store`) | [orbital, anchor] |
| chandra | chandra | chandra-orchard | Margin Refuge Provisions (`chandra-margin-exchange`) | [general, anchor] |
| chandra | chandra | chandra-votive | Ceramic Exchange (`chandra-ceramics`) | [general, anchor] |
| chandra | chandra | chandra-votive | Garden Museum Shop (`chandra-garden-store`) | [food, anchor] |
| chandra | chandra | chandra-lakecrest | Lakecrest Public Market (`chandra-lakecrest-market`) | [food, anchor] |
| habes | habes | glassmere | Glassmere Atelier (`habes-glassmere-stores`) | [boutique, anchor] |
| habes | habes | tessivar-quay | Tessivar Passenger Stores (`habes-quay-stores`) | [general, anchor] |
| habes | habes | aulren-terrace | Aulren Public Garden Supply (`habes-aulren-garden`) | [general, anchor] |
| habes | habes | quiet-isle | Quiet Isle Resort Stores (`habes-quiet-isle-salon`) | [food, anchor] |
| habes | habes-orbit | marrowlight-exchange | Marrowlight Passenger Stores (`marrowlight-passenger-stores`) | [orbital, anchor] |
| Veyra | city | Glass | Silk and Spice (`s_silk_spice`) | Native geometry + transaction passed |
| Veyra | city | Glass | Prism Salvage (`s_prism_salvage`) | Native geometry + transaction passed |
| Veyra | city | Canopy | Aureline Teas (`s_aureline_teas`) | Native geometry + transaction passed |
| Veyra | city | Sump | The Drip (`s_the_drip`) | Native geometry + transaction passed |

## Source-enumerated remaining decorative commerce loci

These are additional visual commerce structures, not the 90 baseline merchant definitions above. Their source lacks individually linked merchant anchors. Do not treat these counts as a verified universe-wide physical denominator; generated signage/facade elements can belong to one shop and some historical location models remain incomplete.

| Source | Locus | Count | Deficiency |
|---|---|---:|---|
| districts.js LAYOUT + market() | Halden market lots | 25 | 5 lots × 5 open stalls, no direct per-stall consumer; existing generic safe-placed merchants are independent |
| districts.js LAYOUT + market() | Glass Market lots | 36 | 9 × 4 open stalls, same limitation |
| districts.js LAYOUT + market() | Sump market lots | 15 | 3 × 5 open stalls, same limitation |
| districts.js pier() | Pier food stalls | 5 | Native counters and Fried Things / Sweet Ice signs; direct merchant anchors absent |
| districts.js anchorage() | Anchorage awning row | 4 | Native stalls lack individual actual commerce |
| districts.js collegium() | Collegium kiosks | 2 | Native stalls lack individual actual commerce |
| districts.js keelside() | Keelside soup/market row | 2 | Three stalls total; Brisk has existing commerce, two others unlinked |
| districts.js PIM special lot | Pims Noodles flanking counters | 2 | Existing central cook sells; side stalls have no own merchants |
| districts.js tower() + urban.js shopfront() + looks.js | Halden dressed tower storefront clusters | 48 | 12 T lots × four façades. Shutter, signage and side stock displays are rendered; solid full-block tower collider. Actual entry requires an authored doorway and on-demand furnished portal room; no collision or navigation shortcut acceptable. A façade may represent one retail cluster, not each display independently. |
| elyndra-scene.js | Six regional mirrored stalls | 6 | Each region's +17 counter has an existing registry/handle; −17 mirror has no linked independent merchant. Audit use as supplementary service or real local shop. |
| chandra-scene.js | Ceramic Exchange | 3 counters, 1 registered merchant | Verify physical approach and interaction for all three counters; no three-merchant claim. |
| habes-scene.js | Tessivar passenger shop + other regional stores | Existing actual native shelters/interiors | Verify ordinary access against registered coordinates/handles; duplicate decorative structures not yet fully counted. |
| Zenith native commercial/pavilions | 14 actual registry definitions | 14 | Existing distinct anchors and some historic tests; verify all physical entry/service loops on exact main, not merely registry. |

### Hosted acceptance checkpoint
Browser fixture now registered in CI for Silk and Spice: ordinary keyboard / touch-stick entry and exit, keeper conversation, buy, sell, native Continue preserving stock and transaction record. Local Chromium binary was absent; no browser pass claim. The exact selector self-test passed, preserving unknown-impact broad fallback and adding existing resource-budget coverage. Hosted run 52455636698 was queued at checkpoint.

### Pier checkpoint (second native slice)

All five authored Pier open stalls now have individual approach, keeper and outer-approach anchors with no layout/collider/RNG changes. Their native awnings and shelves are retained, with actual inventory/food service and dialogue at each counter: Harbour Hearth, Fried Things Griddle, Fried Things Pantry, Moonlight Picnic, Sweet Ice. The initial approach anchor was inside interaction range; corrected to 4.7 m outside, then verified. The 91 native assertions (all nine counters, real collision travel, buy/sell, cleaned stock record, unload) pass. Registered commerce now totals 99 definitions (Veyra 69, Kharuun 10, Elyndra 9, Chandra 6, Habes 5), not a physical storefront denominator. Nine newly native-verified locations; actual desktop and mobile acceptance remains pending.
