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

### Native market checkpoint — 76 formerly decorative open counters

All 76 open awnings now have a real named counter, distinct assortment keyed to its actual existing sign, native interaction/purchase/sale and clean persistent state. Native geometry/RNG and shared story/nav anchors retain prior semantics. A maximum of six extra nearby animated keepers is enforced; each uses a cached shared native figure and only private cloth releases on departure. All 85 new outlets now pass 937 assertions (including exact per-shop SKU purchases and sales, no reaching through entry or in flight, collision traversal and state cleanup; not browser proof). Current merchant definition count 175: Veyra 145, Kharuun 10, Elyndra 9, Chandra 6, Habes 5. The 76 market-lot gaps and five Pier gaps in the baseline table are now native-verified; 48 Halden façade clusters and other remaining locations are explicitly outstanding.

| Native merchant | Location | Existing sign / commercial identity | Specialization | Evidence |
|---|---|---|---|---|
| `s_silk_spice` | glass / shopSilkSpice | Silk and Spice — Sela Renn | boutique | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_prism_salvage` | glass / shopPrismSalvage | Prism Salvage — Daro Vell | salvage | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_aureline_teas` | canopy / shopAurelineTeas | Aureline Teas — Iria Venn | food | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_the_drip` | sump / shopTheDrip | The Drip — Tavi Rook | food | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_pier_hearth` | pier / shopPierHearth | Harbour Hearth — Anni Voss | food | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_pier_fried` | pier / shopPierFried | Fried Things Griddle — Jori Vale | food | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_pier_pantry` | pier / shopPierPantry | Fried Things Pantry — Rin Hale | food | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_pier_picnic` | pier / shopPierPicnic | Moonlight Picnic — Vera Linn | food | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_pier_ice` | pier / shopPierIce | Sweet Ice — Eli Sorn | food | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_halden_2_0` | halden / nativeMarket2_0 | Cells Charged · 3-1 — Nell Voss | salvage | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_halden_2_1` | halden / nativeMarket2_1 | Pell Freight · 3-2 — Joss Voss | salvage | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_halden_2_2` | halden / nativeMarket2_2 | Pell Freight · 3-3 — Meri Voss | salvage | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_halden_2_3` | halden / nativeMarket2_3 | Hot Broth · 3-4 — Edda Voss | food | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_halden_2_4` | halden / nativeMarket2_4 | Night Bunks · 3-5 — Oren Voss | medical | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_halden_9_0` | halden / nativeMarket9_0 | Hot Broth · 10-1 — Iria Vell | food | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_halden_9_1` | halden / nativeMarket9_1 | Rivet Row · 10-2 — Sela Vell | salvage | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_halden_9_2` | halden / nativeMarket9_2 | Steam Wash · 10-3 — Neri Vell | food | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_halden_9_3` | halden / nativeMarket9_3 | Saltroot By The Crate · 10-4 — Pax Vell | food | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_halden_9_4` | halden / nativeMarket9_4 | Stitch & Patch · 10-5 — Jori Vell | boutique | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_halden_10_0` | halden / nativeMarket10_0 | Lantern Oil · 11-1 — Nell Vell | food | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_halden_10_1` | halden / nativeMarket10_1 | Brass Kettle · 11-2 — Joss Vell | food | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_halden_10_2` | halden / nativeMarket10_2 | Cells Charged · 11-3 — Meri Vell | salvage | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_halden_10_3` | halden / nativeMarket10_3 | Keys Cut · 11-4 — Edda Vell | salvage | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_halden_10_4` | halden / nativeMarket10_4 | Night Bunks · 11-5 — Oren Vell | medical | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_halden_16_0` | halden / nativeMarket16_0 | Hot Broth · 17-1 — Anni Hale | food | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_halden_16_1` | halden / nativeMarket16_1 | Keys Cut · 17-2 — Eli Hale | salvage | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_halden_16_2` | halden / nativeMarket16_2 | Second-Hand Helms · 17-3 — Tavi Hale | boutique | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_halden_16_3` | halden / nativeMarket16_3 | Stitch & Patch · 17-4 — Rin Linn | boutique | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_halden_16_4` | halden / nativeMarket16_4 | Hot Broth · 17-5 — Daro Hale | food | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_halden_23_0` | halden / nativeMarket23_0 | Steam Wash · 24-1 — Ivo Linn | food | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_halden_23_1` | halden / nativeMarket23_1 | Stitch & Patch · 24-2 — Lena Linn | boutique | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_halden_23_2` | halden / nativeMarket23_2 | Stitch & Patch · 24-3 — Hale Linn | boutique | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_halden_23_3` | halden / nativeMarket23_3 | Rivet Row · 24-4 — Tess Linn | salvage | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_halden_23_4` | halden / nativeMarket23_4 | Keys Cut · 24-5 — Venn Linn | salvage | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_glass_1_0` | glass / nativeMarket1_0 | Night Pearls · 2-1 — Lena Rook | boutique | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_glass_1_1` | glass / nativeMarket1_1 | Tea & Rumour · 2-2 — Hale Rook | food | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_glass_1_2` | glass / nativeMarket1_2 | Spice By Weight · 2-3 — Tess Rook | food | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_glass_1_3` | glass / nativeMarket1_3 | Fine Lenses · 2-4 — Venn Rook | salvage | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_glass_3_0` | glass / nativeMarket3_0 | Blown Glass · 4-1 — Sela Marrow | boutique | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_glass_3_1` | glass / nativeMarket3_1 | Tea & Rumour · 4-2 — Neri Marrow | food | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_glass_3_2` | glass / nativeMarket3_2 | Silks · 4-3 — Pax Marrow | boutique | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_glass_3_3` | glass / nativeMarket3_3 | Money Changed · 4-4 — Jori Marrow | general | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_glass_5_0` | glass / nativeMarket5_0 | Spice By Weight · 6-1 — Lena Marrow | food | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_glass_5_1` | glass / nativeMarket5_1 | Spice By Weight · 6-2 — Hale Marrow | food | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_glass_5_2` | glass / nativeMarket5_2 | Tea & Rumour · 6-3 — Tess Marrow | food | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_glass_5_3` | glass / nativeMarket5_3 | Blown Glass · 6-4 — Venn Marrow | boutique | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_glass_9_0` | glass / nativeMarket9_0 | Rosewater · 10-1 — Lena Tann | food | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_glass_9_1` | glass / nativeMarket9_1 | Tea & Rumour · 10-2 — Hale Tann | food | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_glass_9_2` | glass / nativeMarket9_2 | Money Changed · 10-3 — Tess Tann | boutique | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_glass_9_3` | glass / nativeMarket9_3 | Night Pearls · 10-4 — Venn Tann | boutique | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_glass_14_0` | glass / nativeMarket14_0 | Tea & Rumour · 15-1 — Eli Oss | food | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_glass_14_1` | glass / nativeMarket14_1 | Spice By Weight · 15-2 — Tavi Oss | food | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_glass_14_2` | glass / nativeMarket14_2 | Tea & Rumour · 15-3 — Rin Oss | food | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_glass_14_3` | glass / nativeMarket14_3 | Spice By Weight · 15-4 — Daro Oss | food | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_glass_15_0` | glass / nativeMarket15_0 | Tea & Rumour · 16-1 — Sela Oss | food | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_glass_15_1` | glass / nativeMarket15_1 | Fine Lenses · 16-2 — Neri Oss | salvage | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_glass_15_2` | glass / nativeMarket15_2 | Blown Glass · 16-3 — Pax Oss | boutique | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_glass_15_3` | glass / nativeMarket15_3 | Spice By Weight · 16-4 — Jori Oss | food | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_glass_18_0` | glass / nativeMarket18_0 | Tea & Rumour · 19-1 — Eli Croy | food | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_glass_18_1` | glass / nativeMarket18_1 | Fine Lenses · 19-2 — Tavi Croy | salvage | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_glass_18_2` | glass / nativeMarket18_2 | Silks · 19-3 — Rin Croy | boutique | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_glass_18_3` | glass / nativeMarket18_3 | Tea & Rumour · 19-4 — Daro Croy | food | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_glass_21_0` | glass / nativeMarket21_0 | Blown Glass · 22-1 — Lena Croy | boutique | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_glass_21_1` | glass / nativeMarket21_1 | Rosewater · 22-2 — Hale Croy | food | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_glass_21_2` | glass / nativeMarket21_2 | Tea & Rumour · 22-3 — Tess Croy | food | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_glass_21_3` | glass / nativeMarket21_3 | Rosewater · 22-4 — Venn Croy | food | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_glass_23_0` | glass / nativeMarket23_0 | Money Changed · 24-1 — Sela Voss | food | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_glass_23_1` | glass / nativeMarket23_1 | Money Changed · 24-2 — Neri Voss | salvage | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_glass_23_2` | glass / nativeMarket23_2 | Tea & Rumour · 24-3 — Pax Voss | food | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_glass_23_3` | glass / nativeMarket23_3 | Fine Lenses · 24-4 — Jori Voss | salvage | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_sump_7_0` | sump / nativeMarket7_0 | No Questions · 8-1 — Tess Vell | food | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_sump_7_1` | sump / nativeMarket7_1 | Spare Parts · 8-2 — Venn Vell | salvage | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_sump_7_2` | sump / nativeMarket7_2 | Pump Repair · 8-3 — Anni Sorn | salvage | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_sump_7_3` | sump / nativeMarket7_3 | Scrap Bought · 8-4 — Eli Linn | salvage | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_sump_7_4` | sump / nativeMarket7_4 | Scrap Bought · 8-5 — Tavi Sorn | salvage | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_sump_13_0` | sump / nativeMarket13_0 | No Questions · 14-1 — Pax Hale | food | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_sump_13_1` | sump / nativeMarket13_1 | Pump Repair · 14-2 — Jori Hale | salvage | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_sump_13_2` | sump / nativeMarket13_2 | Spare Parts · 14-3 — Nell Hale | salvage | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_sump_13_3` | sump / nativeMarket13_3 | Scrap Bought · 14-4 — Joss Hale | salvage | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_sump_13_4` | sump / nativeMarket13_4 | Boiled Eel · 14-5 — Meri Hale | food | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_sump_16_0` | sump / nativeMarket16_0 | No Questions · 17-1 — Rin Rook | food | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_sump_16_1` | sump / nativeMarket16_1 | Pump Repair · 17-2 — Daro Linn | salvage | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_sump_16_2` | sump / nativeMarket16_2 | Boiled Eel · 17-3 — Iria Linn | food | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_sump_16_3` | sump / nativeMarket16_3 | No Questions · 17-4 — Sela Linn | general | Native walk / dialogue / exact purchase & sale / clean state passed |
| `s_market_sump_16_4` | sump / nativeMarket16_4 | Filters Cut · 17-5 — Neri Linn | salvage | Native walk / dialogue / exact purchase & sale / clean state passed |

Representative ordinary-input browser fixture now includes both Silk and Spice and a real generated Glass Market food counter; its original strict save/Continue, purchase, sale and native input assertions remain intact. Hosted CI is required; local executable unavailable.

### Cross-world follow-up — ten additional Veyra stalls and six Elyndra mirrors

The remaining enumerated special Veyra awnings (Anchorage 4, Collegium 2, Keelside 2 exclusive of Brisk, Pim flanks 2) and Elyndra six existing −17 counter mirrors now have individually functioning merchants. No geometry, collider, RNG or world loading changes. Elyndra metadata is a confined `regions()` hunk coordinated with #295; the established +17 commerce remains untouched. Tests mounted the actual native Elyndra scene plus its real terrain and collision providers, walked to each shop, invoked dialogue, bought/sold the exact thematic SKU, cleaned persistent transaction state, exited, and confirmed keeper unloading on inter-world transition. All 1,125 native assertions passed; separately verified exact equality of all 85 previously published store definitions (keeper, price, stock rows, greeting and anchors) against preceding candidate source. Native geometry/figure buffer identity, cloth isolation and disposal suite passed. Registered definitions: Veyra 155, Kharuun 10, Elyndra 15, Chandra 6, Habes 5 = 191; 101 newly native-tested actual counters; no claim of complete physical storefront denominator or browser/production acceptance.

| Merchant | Region/anchor | Keeper | Type | Evidence |
|---|---|---|---|---|
| `s_market_glass_104_0` Blown Glass · 105-1 | glass / nativeMarket104_0 | Joss Tann | boutique | Actual native physical collision + exact commerce + clean persistent record |
| `s_market_glass_104_1` Rosewater · 105-2 | glass / nativeMarket104_1 | Meri Tann | food | Actual native physical collision + exact commerce + clean persistent record |
| `s_market_anchorage_101_0` Berth Tickets · 102-1 | anchorage / nativeMarket101_0 | Iria Renn | food | Actual native physical collision + exact commerce + clean persistent record |
| `s_market_anchorage_101_1` Customs Forms · 102-2 | anchorage / nativeMarket101_1 | Sela Sorn | salvage | Actual native physical collision + exact commerce + clean persistent record |
| `s_market_anchorage_101_2` Last Call Noodles · 102-3 | anchorage / nativeMarket101_2 | Neri Renn | boutique | Actual native physical collision + exact commerce + clean persistent record |
| `s_market_anchorage_101_3` Customs Forms · 102-4 | anchorage / nativeMarket101_3 | Pax Renn | general | Actual native physical collision + exact commerce + clean persistent record |
| `s_market_collegium_102_0` Strong Tea · 103-1 | collegium / nativeMarket102_0 | Nell Renn | food | Actual native physical collision + exact commerce + clean persistent record |
| `s_market_collegium_102_1` Strong Tea · 103-2 | collegium / nativeMarket102_1 | Joss Renn | food | Actual native physical collision + exact commerce + clean persistent record |
| `s_market_keelside_103_0` Rooms In Cabin C · 104-1 | keelside / nativeMarket103_0 | Ivo Renn | food | Actual native physical collision + exact commerce + clean persistent record |
| `s_market_keelside_103_1` Rooms In Cabin C · 104-2 | keelside / nativeMarket103_1 | Lena Renn | salvage | Actual native physical collision + exact commerce + clean persistent record |
| `s_market_elyndra_crownwater_0_0` Crownwater Scientific Supply | crownwater / elyndraMirrorCounter | Eli Voss | general | Actual native physical collision + exact commerce + clean persistent record |
| `s_market_elyndra_verdant-reach_1_0` Verdant Reach Tideway Provisions | verdant-reach / elyndraMirrorCounter | Sela Croy | food | Actual native physical collision + exact commerce + clean persistent record |
| `s_market_elyndra_shattered-coast_2_0` Shattered Coast Reef Salvage | shattered-coast / elyndraMirrorCounter | Joss Croy | salvage | Actual native physical collision + exact commerce + clean persistent record |
| `s_market_elyndra_skyroot-highlands_3_0` Skyroot Highlands Highland Field Clinic | skyroot-highlands / elyndraMirrorCounter | Lena Voss | medical | Actual native physical collision + exact commerce + clean persistent record |
| `s_market_elyndra_silent-basin_4_0` Silent Basin Survey Workwear | silent-basin / elyndraMirrorCounter | Eli Renn | boutique | Actual native physical collision + exact commerce + clean persistent record |
| `s_market_elyndra_drowned-archive_5_0` Drowned Archive Pressure Gallery Supplies | drowned-archive / elyndraMirrorCounter | Sela Hale | general | Actual native physical collision + exact commerce + clean persistent record |

### First true closed-shutter interior — bounded portal prototype

Grease & Gasket, Halden native tower lot 0 face 0, is a working signed exterior shutter entering a furnished native shop using the existing fade, room builder/provider and interior lighting. Other 47 native shutter clusters remain metadata-only and are not counted accessible. All 48 native exterior approach/door collision paths were inspected clear in a local source fixture; this one was verified through the real player interaction chooser and kinematic mover, actual fade in/out, exact scrap purchase/sale, and format-2 save/read preserving safe Halden district recovery and persistent shop state. The room is directly above its authentic shutter in the same streamed city parcel. Only one transient room exists; no new permanent hull geometry, no G.places recovery authority. Actual exit, cancelled fade and forced recovery each remove its two real interaction handles, owned geometry, private sign texture and private cloth; shared figure buffers/materials preserved, stale dialogue and collision queries refused. 28 native assertions passed, including same-streamed-parcel and former-altitude collision release. Existing native interiors + assembled city, strict native figure-buffer identity/disposal, and CI selector tests passed. Dedicated ordinary-input desktop/mobile portal regression fixture registered but not browser-executed locally; exact physical acceptance remains unavailable and is not claimed. This prototype is independent of the 101 previously activated counters and should be integrated before extending the 47 other shutters.


### Native retail shutter coverage — follow-up to #301

The 48 captured Halden decorated tower façades contain 33 retail-capable clusters and 15 specialty-service-only clusters. The original Grease & Gasket remains identical. The other 32 retail doors use the exact original coordinates, one existing transient room, individual stable lot/face merchant IDs, named keepers and themed current-catalogue stock. No additional permanent geometry, actors, save authority or world-collision changes. Food retailers offer consumable food and drink through established commerce; workwear/helm/boot shops sell apparel and fabric; hardware/maintenance stores sell existing utility and material stock. The signage is preserved; clothing alteration, personal cell recharging and a specific lantern-oil SKU are not implemented (retail inventory includes usable existing travel/maintenance supplies only).

Unactivated service clusters (not counted as accessible; no counterfeit generic shop interactions): Night Bunks ×7 (room rental/bed assignment), Pell Freight ×5 (shipping contract service), Keys Cut ×2 (key-cutting service), Steam Wash ×1 (laundry). Pawn & Loan is in the art sign palette but is not among the 48 captured central shutter labels. This batch deliberately does not implement these unrelated missing service mechanics or new items. Rollout after #301: 101 existing open counters plus 33 retail shutter portals = 134 newly activated native outlets cumulatively; this is not a planetary total or a claim of 100% storefront coverage. Every new retail door has a native approach, ordinary interaction chooser, room entry, kinematic walk to merchant, actual buying/selling, exact return and unload, and independent persistent receipt fixture. Actual browser/mobile hardware evidence remains outstanding.

### Real Night Bunks services — seven formerly shuttered premises

All seven Halden Night Bunks shutters now open to a furnished shared lodging room (four collidable bunks with bedding, native receptionist, and a clear central aisle). A player walks to a bunk and explicitly confirms a 45-credit **in-game** overnight rest. This uses the original credit-spend and health-rest APIs, the established safehouse morning/focus/pulse-charge behavior, and the ordinary save snapshot for credits, time and district recovery. It grants no housing ownership, stash, equipment, fast travel, merchant inventory or story unlock; no new save schema. The entry, cancel/insufficient-credit confirmation, payment, actual rest, exact doorway exit, and private room/figure/texture disposal are bounded by the unchanged one-room portal mechanism. The same paid confirmation cannot be reused, and stale dialogue cannot debit after departure.

This advances 40/48 captured Halden tower storefront clusters (33 retail + 7 lodging), and 141 total newly activated native outlets (101 open counters + 40 shutters); not a complete gamewide census. The eight still-unimplemented actual shutter services are Pell Freight ×5, Keys Cut ×2, and Steam Wash ×1. Existing open-market counters bearing service signs remain honest trade counters rather than proof that those services work. Zenith coverage: Crown already offers paid/owned berth/rest systems; this local Halden lodging is the native regional paid-rest entry point and adds no duplicated station fixture. Original licensed/native room-builder materials and existing safehouse bed geometry reused; no external asset generation, paid services, or new assets. Native test uses the real collision walker, player interaction chooser and portal fade; local browser/hardware verification remains unavailable.

### Genuine Pell Freight dispatch — five formerly shuttered offices

The five captured Pell Freight shutters now open into a real furnished dispatch office with solid desk and crate props, named dispatcher and clear physical path. The local receptionist calls the existing Veyra Courier run offer, not a parallel quest or inventory service. The quote names its ordinary pickup and delivery districts and base reward; it can only be accepted at that live desk once, and an already-active job cannot be displaced. No new cargo goods, logistics ownership, payment advance, reward type, save schema or unlocked travel. The seeded job persists its exact ordinary quoted reward and mission state; current courier checkpoint semantics intentionally rewind a save made on the delivery leg to the original pickup. On normal completion the unchanged job engine awards the quote, applicable existing bonus and preexisting bounded scrap salvage (no added dispatch reward). The temporary office unloads on exact doorway exit/forced recovery, using the same one-room lifecycle.

Coverage candidate: 45/48 captured Halden shutters (33 retailers, 7 lodgings, 5 dispatchers); 146 total newly made native-functional outlets across the released baseline plus this candidate, not a gamewide total. Remaining three actual shutter services: Keys Cut ×2 (no ordinary key-cutting contract; Hush keystone crafting is a different gated mechanic), Steam Wash ×1 (no laundry contract/state); explicitly not activated with fake ware. Existing Ledger and Zenith contracts already expose their applicable job/board systems; Pell Freight is a local physical entry to the same job authority, not an additional station-specific quest. Original native room geometry/materials reused, no paid generation or asset intake. Native fixture proves actual local movement and entry/exit, real existing mission acceptance, exact format-2 quote/seed, ordinary resume, one-time payout; mission-engine district arrival is supplied by the fixture, not an ordinary full flight. Optional desktop/mobile actual-input entrance, accept, exit and Continue remains registered, but local Chromium/hardware verification unavailable.

### First non-Halden closed storefront slice: Kettle Row

Two genuine existing Kettle Row corner-store shells in the Concord Rows are now working native retailers. Their original placed storefront assets/fallback shells and solid colliders remain untouched: west at x=-480, native floor 43.1368 m, entrance z=-28.85; east x=-238, native floor 24.7257 m, entrance z=28.85. Original model facing supplies the actual metadata-only doorway approach, retaining the street's existing grade, collision, pathing, asset leases, RNG and transportation. The Bakery and Tea & Provisions have distinct existing-item stock, named native keepers, ordinary merchant buy/sell and persistent transaction state. Both use the bounded on-demand interior mechanism; exit now correctly names Kettle Row, and returns to the exact originating sloped street. Entering the room neither creates a recovery location nor replaces the previous safe recovery district (verified for Kettle Row and previously saved Halden). The central Long Kettle merchant/counter is byte-identical and receives no duplicate transaction. The original asset is registered Apache-2.0 (existing native shell), no new model, external generation or paid asset.

Candidate coverage is 148 newly made native-functional outlets (101 open counters, 45 Halden shutter locations and 2 Kettle Row kiosks). Halden remains 45/48, with Keys Cut ×2 and Steam Wash ×1 unresolved. The other four Concord neighborhoods have eight analogous physical corner-kiosk placements but are not activated or counted here. This is not a complete universe census. Zenith already covers the same ordinary food commerce; these local premises need no duplicate station fixture. Exact native fixture validates physical sloping approach, normal player action, named counter, exact shared transactions/save receipt, return and disposal for both premises, as well as every prior Halden portal. Existing Concord native traversal, original geometry and asset lifecycle test retained. The existing optional browser fixture is unchanged (already covers three separate journeys); Kettle-specific desktop/mobile/browser capture is unavailable locally and not claimed.

### Native Concord corner-store coverage — eight additional real kiosks

All ten preexisting, physically placed Concord Row corner-store shells now have genuine retail entry/exit: the two previously released Kettle Row stores remain identical, and this bounded slice adds two each in Tally Foot, Rivet Yards, Lampwright Row and Paper Mile. Original placement/facing-derived street approaches have native x positions −230/+12, −730/−488, −980/−738 and −1230/−988 and z=−28.85/+28.85, respectively; the existing road provider supplies their native sloping floors. No new exterior meshes, collision, RNG, transit, population or asset lease logic. Named shops now sell distinct existing items: Tally provisions/food, Rivet maintenance supplies/salvage (no standalone repair promise), Lampwright workwear and travel gear, and Paper Mile meals/travel supplies (no invented legal form service). Each has an individual stable registry, keeper and persistent actual purchase/sale receipt. The one-room portal returns to the exact source street and retains the previous safe place; all five original plaza counter inventories and interactions stay unchanged. Original registered model and native materials retained; no new paid asset, framework or duplicate Zenith mechanic.

Cumulative candidate coverage: 156 newly native-functional outlets (101 open counters, 45 Halden shutters, 10 Concord kiosks). This exhausts the ten documented physical Concord corner-shell placements, not all decorative street façades, and is not 100% gamewide coverage. Three actual Halden specialty-service gaps remain (two ordinary key-cutting signs and one laundry sign). Existing native portal fixture tests every doorway/approach, same-room bounded lifecycle, precise keeper/commerce receipts, previous district save recovery and exact return/disposal for all ten, plus the prior Halden shops/lodging/dispatch. The unchanged native Concord test covers original collision, road traversal and asset lease lifecycle. Existing optional desktop/mobile browser fixture is unchanged; additional Concord-specific actual browser/device screenshots are not available locally and are not claimed.

### Chandra Ceramic Exchange — two real lateral market counters

The established open Ceramic Exchange and Rill's original public merchant/repair account remain untouched. Two actual lateral recessed native stalls at (48.1, 0, 27.2) and (55.9, 0, 27.2) now serve provisions and household supplies, with named keepers Tessa Korr and Barel Sorn and separate existing-item stock/receipt profiles. Keeper positions behind the counters are collision-clear at z=23.8. Ordinary public entrance path is (52,56) to (52,41), around the existing center desk via x=44/60 at z=41 then z=27.2, and into the real lateral counter; the same path returns outdoors. No new third central merchant, no alterations to existing Chandra commerce prices, campaign, geometry, terrain, model placement or high/medium/low quality variants. Existing shared proximity-limited native keeper creation/disposal and real commerce state are used; distinct profiles are appended after historical generated markets so all earlier 101 merchant identities and stock remain exact. No external assets or paid service.

Native fixtures exercised ordinary real collision and player action chooser at both lateral stalls, exact purchases/sales, actual separate format-2 receipt persistence and scoped Chandra capital recovery, no remote or stale choice, and both native figures unloaded on planetary departure. Entire preceding 101-counter fixture remains unchanged in outcome. Current native candidate: 158 newly functional outlets cumulatively (103 open counters, 45 Halden shutter locations, 10 Concord kiosks), not a universe-wide 100% coverage claim. The three Halden specialty-service gaps remain unresolved. Existing Chandra native campaign, property, commerce, save and quality-variant checks pass; local browser/hardware verification unavailable and not claimed. Zenith already exposes ordinary commerce, so no duplicate station-only fixture is needed for these regional counters.
