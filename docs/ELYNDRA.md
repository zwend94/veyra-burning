# Elyndra — The Open Charter

**Release status:** #114 parity work remains separate; no environmental or commercial parity claimed. See [current handoff](../HANDOFF.md) and [QA](../QA_REPORT.md).

#91's Unpublished Interval and Kharuun-comparison dialogue have merged; the wider regional and browser/device scope remains outstanding. See [QA](../QA_REPORT.md) and [handoff](../HANDOFF.md).


Milestone 10 was explicitly authorized in parallel by the owner on 2026-12-27. Merged PR #84 implements a playable, compact six-region archipelago and independent four-act campaign. It is an implementation checkpoint, not a declaration of full commercial-scale planetary completeness or device acceptance. Original names and silhouettes; no borrowed franchise order, powers, weapons or historical claims.

## Geography, people and activity

| Region | Physical destination and gameplay |
|---|---|
| Crownwater | Coastal capital, open colonnaded academy, walkable floating offshore observatory, Keeper Sere Iral, merchant counter, Tiderunner yard and furnished residence with shared stash/rest. |
| Verdant Reach | Forest court, low-cost instanced vegetation and tidewing census, Ranger Nevi Sol. |
| Shattered Coast | Working salvage court and loading crane, Broker Tessa Rill verifies the licence. |
| Skyroot Highlands | Elevated mountain settlement, observatory/monastery and highland aqueduct ending in a visible cascade and rain garden, Reader Oren Latt. |
| Silent Basin | Ruin court, anonymous stone remains, Surveyor Dain Tess. The name denotes local survey silence, not the Dominion. |
| Drowned Archive | Coastal landing and a walkable windowed submerged pressure gallery with witness register, Engineer Sova Vey. The name denotes the local ocean, not Veyra's Drowning. No swimming mechanics are claimed. |

Each region has a flat landing pad, locally reachable merchant, public ferry desk (30 credits, parked ship remains where it was), named interlocutor and persistent observation. Reach on your own ship by normal landing, or use the ferry and call the owned ship to a dry pad. Map observations and the Floating Observatory share the same authored coordinates. The Tiderunner uses the existing shared ground registry, drive input, per-planet ownership and parking, and the modeled dry island floor. Unsupported edges/water are rejected; walking into open water returns the player to a safe regional quay. The pressure-gallery corridor is exempt and physically traversable.

## Original philosophical order and narrative

The **Open Measure** trains public witnesses, scientists and archivists in stating uncertainty before stating conclusions. It is independent of the Listeners and makes no claim to being a mystical lineage. The central conflict is whether a community may decline to publish or license observations that would expose vulnerable places. Faculty representing public reproducibility, community custody and limited commercial licences disagree in good faith; no magical powers or Hush origin claims. Terminology of observation is ordinary civic/scientific language. All new history, named characters and cultural details remain proposed until the change ships or is separately approved (canon rule: shipped lines win).

- Act I, *The Terms of Observation*: accept Sere's independent charter at Crownwater, observe protected tidewings at Verdant Reach.
- Act II, *A Licence to Take*: audit the Shattered Coast salvage manifest and compare Skyroot readings.
- Act III, *The Unassigned Stone*: record an unknown ruin in place, follow the physical submerged passage to a second witness record.
- Act IV, *The Right to Refuse*: return to the council at Crownwater. Recommend preservation in place, limited public research licence, or publication of methods with fragile locations sealed. The choice is durable, acknowledged in dialogue, and changes which region's repeatable survey pays an enhanced 100-credit reward (rather than 65). No ending identifies the authors of the old ruins or resolves the Hush.

Separate optional studies in all six regions now require visiting a distinct instrument to record evidence, then returning to the named keeper and selecting an evidence-supported conclusion. The topics are publication consent, census arithmetic, salvage permit identity, aqueduct allocation, anonymous stone provenance, and pressure-register uncertainty. Wrong conclusions never pay, the accepted conclusion persists and pays 160 credits/55 XP once; this raises local service/rank.

Each completed observation pays ordinary shared credits/XP; the concluding charter pays 850 credits, 300 XP and two repair kits once. Post-charter/during earlier completed steps, each region offers one daily repeatable survey. The local Open Measure rank grows from Visitor to Observer, Field Reader, Witness and Charter Keeper. Invite/release a non-combat field companion; follows on dry, clear terrain and does not disturb global combat/relationship logic. The residence lease is 900 credits, remains local and opens shared stash actions and health/rest/save. Global Traders commerce, ship fitting, inventory and persistence are reused. No existing Veyra or Kharuun campaign completion required.

## Orbit and shared architecture

World registered as `elyndra` / `elyndra-orbit`, centre `(15000, -4000, 42000)` and radius 4200. Shared celestial rendering paints a teal ocean globe, green land and pale poles and discovers it from other registered orbits. Normal skip, descent, ascent, dock and saved-place lookup use the existing registry. Open Water Observatory and Chart Assembly use model-derived docking, shared hangars and unique stores. Four maximum local ambient survey/freight craft. Ocean Drift uses the shared orbital operation in peaceful mode (approach/acquire, slow recovery, return; no interception enemies), with two optional survey prospects (`cloud-reading`, `reef-lens`) and a normal recoverable manifest. It is independent of the surface charter. Surface loader mounts geometry, floor provider, local actors and handles only when active; disposes when leaving. One nearby catalog prop (`metro-transit-platform`, `witness-terminal`, `zenith-retail-counter` or `pump-skid`) is acquired under the shared finite budget, released when crossing regions or tearing down. Core merchant and research geometry remains a functional fallback.

Format 2 retained. Optional `flags.elyndra = {step,choice?,surveys,service,latestDay?,dailyMask?,sideRead,sideDone,residence,companion,ground?}`; validated in isolation. `step === 7` and a valid final `choice` identify the completed local charter. No galactic dependency or disclosure is written; future consequence matrix can read final choice without requiring any route. Orbital ops use `flags.orbitalOps['elyndra-orbit']` as elsewhere. Existing scoped `lastZone`/`last` handles restoration.

## Art direction and verification

Pale mineral structures, sea-green trim/observation instruments, legible cyan technology, irregular cut-leaf forest canopy, moving eight-bird tidewing flock, a highland aqueduct/cascade, and steep uplands. These are original low-cost geometric prototypes integrated into functioning areas, not a claim of final art quality. A model pipeline pass for bespoke architecture, plants, wildlife and characters is still needed. Further environmental depth (natural rivers, denser settlements, active underwater swimming, larger capital interiors, wider companion dialogue and deeper economics), richer cultural history, more activities and substantial regional side arcs remain desirable. The first four-act story is playable but compact. Physical screenshots, mobile and desktop hardware budgets, full through-input travel, commerce, campaign, accessibility and orbital verification remain release gates. See QA_REPORT.md's Elyndra entry; the branch is not authorized to merge or deploy.

## Overnight Hour 4 — The Unpublished Interval (draft #91)

After the Open Charter, Sere asks the player to resolve a donor's request for a single confident report. Consult Nevi at Verdant Reach and Sova at Drowned Archive after completing their existing census and pressure field studies; markers direct the player to unread evidence, then the keeper. Return to Sere with both testimonies and choose to publish the method and uncertainty or grant the communities first review. Either choice produces distinct enduring replies at all three sites. Leave or defer without consequence, retain the original charter recommendation, and earn no additional credits or XP. Uses existing field study, ferry, map, dialogue, journal and scoped Format-2 flags (`consultation`, `testimony`, `consultationChoice`); malformed/incomplete testimony is sanitized. No new Hush revelation or core systems. Existing static geometry unchanged. Deterministic callbacks, persistence and marker gates passed; rendered gameplay/device acceptance not performed.

### Hour 9 — earned cross-world precedent (draft #91)

At the final Crownwater charter discussion and later return, Sere offers an optional comparison with the Forgotten Reach hearing only when the player has completed Kharuun Acts I–III with valid evidence and custody. Local, redacted-shared and anonymous licensed records are distinct precedents; the charter remains independently playable and no private record, Hush revelation, state mutation or reward is introduced. See QA for deterministic and outstanding browser checks.
