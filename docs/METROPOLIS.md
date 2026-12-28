# The Dominion Quarter — metropolitan Phase II

Owner direction (2026-12-27): a dense, continuous, layered Veyra, with the Dominion Quarter as its political and cultural capital. This is the first complete area. The #78 workstream was squash-merged at `8529389` and confirmed READY in production at audit start. Three procedural visual fallbacks and actual rendered/device acceptance remain outstanding; [QA](../QA_REPORT.md) is authoritative.

## Owner metropolitan consolidation direction (2026-12-27)

The four-cell Dominion Quarter remains the elevated fixed civic core. [Metropolitan masterplan](METROPOLITAN_MASTERPLAN.md) proposes contiguous compact principal neighborhoods, a protected functional transport network and continuous Footings lower city. Preserve existing district IDs, campaign, landmarks, saves and approvals; no relocation until individual survey/verification. The previous local built checkpoint below remains actual source geometry, not the final metropolitan arrangement.

## Where it is, and why

There was no district called Dominion Quarter. The Dominion's only district is Sovereign Court (cell −6,−5, height 180), so the quarter is the Court grown into a block of four that touch edge to edge, 640 × 640 m:

| District | Cell | Holds |
|---|---|---|
| Sovereign Court (unchanged) | −6,−5 | Garrison, pads, campaign posts |
| Concord of Measures | −5,−5 | Circular Assembly chamber, Plaza of the Count, ceremonial avenue, ministries |
| The Tacet House | −6,−4 | Listener temple: great hall, towers, archive, meditation cells, training court |
| Legation Terraces | −5,−4 | Envoy residences, luxury blocks, shop street, rooftop garden, motor court |

**The Court was not moved.** Its coordinates are in saves, the campaign, patrols and map data, and moving it would buy nothing. The only change to it is eight openings in its east and south rails so its own streets run on.

**Concord Road** connects Legation to Halden and the older surface network. The existing 2,485 m surveyed road and Halden rail opening are verified by the driving and seeded tower clearance fixture in both directions; browser/device traversal is still outstanding.

## Levels and getting around

| Level | Height | Reached by |
|---|---|---|
| Tally Walk (service street) | 166 | two lifts, or the vehicle ramp |
| Streets | 180 | thirteen drivable streets, shared with the Court |
| Upper walks over the plaza and boulevard | 194 | three lifts |
| Concord Line platforms | 202 | four platform lifts |
| Ministry deck and terrace garden | 242, 204 | one lift each |

The Envoy Skyway climbs from the Legation side to 194 and comes down in Concord. The Concord Line is a ridden tram: board at a platform, get off at any stop. The city's air lanes rise over the block, and pads are kept clear for flight. The runabout can be claimed and recalled at the Anchorage apron or the Legation motor court: it is still one vehicle.

The map keeps its five height layers; the quarter's levels appear as named places with lift directions.

## Life and story

Townsfolk, four named people (Registrar Anwe, Speaker Sarrow, Keeper Ilse, Envoy Quellan), five counters that trade through the existing commerce registry, codex entries and district chatter. No campaign mission, faction rule or save field was changed or added. The meditation cells and training court open only to a character who has heard the Hush (`G.flags.hush`).

**Proposed canon** (not yet owner-approved): the Tacet House as the Listeners’ upper house and its history after the Burning remains a proposal in `lore/VEYRA.md`; runtime descriptions are deliberately neutral. The archive displays tuned stones and alloy rods, not Listener writing. No new Hush revelation.

## How it is built

- `js/metro-plan.js`: the whole layout as data. Collision, meshes, walking routes, the map and the tests read the same list.
- `js/metro.js`: meshes, streaming, lifts, tram, doors, prompts, air cars.
- The skyway and ramp are two more routes in `js/surface-network.js`.

Detail is built one district group a frame within 950 m (700 m at low quality) and disposed beyond it. The far skyline stays.

## Library models

`js/metro-landmarks.js` resolves all eleven named slot IDs to already-registered original model families. Eight are enabled as footprint-fitted near-only instances: structural pylon/column, administration wall bay, civic monument, Listener tower tiers/crown, archive, chime lamps and chime posts. Two additional whole solid building placements use the admin block and envoy residence model within their surveyed envelope. Existing shelter, transit, storefront and tower models continue to use their existing registry IDs. No assets regenerated.

Three deliberately retain surveyed procedural visuals: assembly entrance and Listener gate because the full portal meshes do not match existing walkable apertures, and Dominion standard because the lamp substitute is not an appropriate banner. This is registered, documented fallback, not a claim that these three have approved rendered replacements. A purpose-fit visual or independently verified opening alignment is still required for those three. All collision remains plan-owned, and no route, pad or save coordinates changed. Local model admission is bounded to 45k triangle instances per slot and 45k/90k in medium/high; quality 0 retains procedural geometry; shared asset budgets are unchanged. Actual GPU verification remains outstanding.

The metropolis kit is placed too: `metro-transit-platform` on each tram platform, `metro-sidewalk-service` islands on the Legation and Measure sidewalks, and two `metro-civic-colonnade` arcades with one `metro-corner-storefront` shelter in each new district. These four have their own allowance of 18,000 model triangles, on top of 45,000 (medium) or 90,000 (high) for the rest. Low quality loads no models and shows the plan's plain shapes.

## Before and after

Software-rendered Chromium at 1280 × 720, same camera, HUD hidden, rain off. Left is main, right is this branch.

[Historical capture: Overview; image file not tracked]
[Historical capture: From the direction of Halden; image file not tracked]
[Historical capture: Plaza; image file not tracked]
[Historical capture: Temple; image file not tracked]

Verification and limits: [QA report](../QA_REPORT.md).
