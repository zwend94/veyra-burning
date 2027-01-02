# Accessible towers, connected districts and The Spires of Dominion

The merged Legation Spires are the **Standing Spire** (Office of Civic Standing, street door west) and the **Vigil Spire** (Directorate of Vigil, street door east, roof landing). A skybridge floor joins them. PR #590 remains the narrative operation owner; the shared tower runtime is reusable by ordinary district buildings.

The draft `feature/connected-worlds-anchorage-tower` converts the existing Anchorage Control Tower shell into a four-floor public vertical district. It binds the tower to the existing compact district mass rather than creating a second shell. Its desktop/touch fixture is an owner-pretest item and is not registered in CI while the service-floor, lounge, rooftop and resource acceptance remains under review.

## Modules

| File | Holds |
| --- | --- |
| `js/tower-plan.js` | Pure data: towers, doors, floor ids, sizes, heights, lift locks. A new tower or floor is a `defineTower` / `defineFloor` entry |
| `js/tower-kit.js` | Shared architecture: shell, glass walls, city panorama, lift and street doors, desks, scanners, gates |
| `js/tower-floors.js`, `js/tower-looks.js` | One builder per floor (ten Spires floors and four Anchorage floors), and their people's clothes |
| `js/towers.js` | Runtime: builds a floor on entry and disposes it on leaving, lifts, street doors, roof |
| `js/anchorage-tower.js` | Permanent public dialogue for the Anchorage Control Tower floors |
| `js/tower-scenes.js` | What jobs import: `addScene`, `floorRoom`, `goFloor`, `openGate`, `isOpen` |
| `js/tower-watch.js` | Stealth: patrolling Dominion troops, sight cones, detection, takedown, alarm |
| `js/tower-ops.js` | Mission steps: `at`, `infiltrate`, `investigate`, `parley`, `rescue`, `trade`, `eliminate`, `defend`, `board`, `clearAway` |
| `js/spires.js` | The operation and the repeatable `spire_shift` job |
| `js/spires-state.js` | Optional Format-2 table `flags.spires`: lift passes, facts, jobs done |

**Do not import `towers.js` or `interiors.js` from anything `missions.js` imports.** `safehouse → liberation → missions` is a cycle, and `interiors.js` reads `safehouse.js` when it loads. Use `tower-scenes.js`. The Node tier catches this; a browser boot may not.

### Adding to the towers

- **A floor:** `defineFloor` in the plan, add its id to a tower's `floors`, add a builder under the same id. The builder gets `(B, T)`: call `T.lift(towerId, x, z, nx, nz)` once for each tower served and register spots with `B.spot`.
- **A new authored tower:** `defineTower`, plus the city shell in `js/metro-plan.js` (`building(..., { shell: true })`, `spireEntrance`).
- **An existing procedural district tower:** add a `DISTRICT_TOWER_BINDINGS` record in `tower-plan.js`; `districts.js` binds its exact live mass, base elevation, entrance and roof when that district is built. Do not create replacement exterior geometry.
- **A campaign on existing floors:** `addScene(floorId, { id, when, build, enter, tick, leave, talk })`. The building is untouched.

Floors hang above the city at y 6000 and up, built one at a time. Their windows draw the surrounding city from the plan at the floor's real height.

## Anchorage Control Tower vertical district

The existing compact Anchorage terminal at `(-1120, 30, -1207.2)` and its 7×7×41.6 m shaft bind to one four-floor runtime registration. Its exterior, terminal collider, coordinates, pads and nearby spacecraft routes are unchanged.

- **Arrival Hall:** street exit, arrivals desk and permanent lift.
- **Exchange:** the existing Berth Seven Chandlery merchant and live contract board.
- **Flight Services:** connected-world chart, freight contracts and control NPC.
- **Aviation Lounge:** seating, existing table activity and lift to the observation terrace.
- **Roof:** the existing 14 m collision crown supports an eligible small craft after shared ordinary landing/support checks, actual hull footprint and live obstruction validation. Original antenna and dome fittings move only to opposite rim corners with local colliders; the lift and safe call station are distinct. Its exact owner-input landing and boarding route remains the pretest gate.

Only one floor mounts at a time. Saving upstairs records the stable `anchorage` district and reload resumes on the original deck, preserving Format-2 state and ordinary merchant transactions. No new save table, asset, economy identity, district coordinate or transport graph is introduced.

## The operation

Envoy Quellan offers it once `G.story ≥ 1` (a ship is needed to leave the roof). Twelve objectives: contact, visitor's standing, registry search, assessor's seal, security hall, Prefect's bridge pass, skybridge, listening floor, holding floor, Warden, rooftop extraction and flight, report. Pays 2,600 credits, 600 more if no alarm was raised, chapter XP, two clean papers and two shield cells. Faction standing depends on what is done with the schedule (expose, sell, rewrite, seize).

Afterwards: all five passes are kept, both towers stay open, Quellan's greeting reflects the ending, and "Spire work" offers one of five seeded jobs built from the same hooks.

### Narrative reference and original adaptation

The owner requested an original Veyra interpretation anchored in Michael Reaves’s [*Jedi Twilight* (Coruscant Nights I)](https://www.penguinrandomhouse.com/books/139649/jedi-twilight-star-wars-legends-coruscant-nights-book-i-by-michael-reaves/), rather than a generic government heist. The published synopsis is the reference (not a full-text comparison). The existing twelve-objective operation carries the causal progression:

| Source narrative role | Veyra implementation |
| --- | --- |
| Hidden survivor and underground investigation | Pell Ambry survived the detention of his mentor; the player accepts a risky independent investigation in his stead without imposing a new player backstory. |
| Slain mentor’s last resistance assignment | Lower-terrace investigator Neris Keel dies before authenticating the witness register; Quellan conveys his final request, and four registry records prove it. |
| Reporter and unsettling family revelation | Ysolde Marr is an undercover correspondent; the private household file and interrogation establish Pell’s missing parent’s connection to the witness network. |
| Imperial pursuit and confrontation | The Directorate of Vigil ties the civic-ration order to erased records; the guarded skybridge, custody, listening floor and Warden embody that pressure. |
| Having to emerge from hiding, protect evidence and survive | Rescue or leave the surviving witness, negotiate or seize the register, board the rooftop craft, escape and report; each ending has saved standing and distinct public dialogue. |

The Dry Night, Ysolde Marr, Pell and Neris, Warden Ilex Drummond and the Directorate are original Veyra roles and names, not imported characters or prose. The Quiet Office is not involved, and the operation never grants or explains Hush powers. Prior story, mission IDs, saved facts and choice order remain stable. A separate narrative owner can link this chapter into the larger saga later without changing the tower implementation.

## Ready to integrate

- Entry from the city, lifts, ten floors, skybridge, roof landing, exit.
- The whole operation on the quiet route with ordinary input, including takedowns, rescue, extraction, a page reload during and after, and completion (`tests/spires.cjs`; [evidence](../QA_REPORT.md#the-spires-of-dominion--pr-590-2026-12-31)).

## Still to do

Against the owner's brief, in the order I would take them.

1. **Anchorage owner pretest:** run the unregistered `tests/anchorage-tower.cjs` in desktop and phone profiles from this PR. The draft software desktop run entered the tower, used commerce, saved/reloaded and opened map/contracts; it stopped at the service-to-lift route. That route and rooftop boarding must pass before CI registration or integration.
1. **Length is unproven and probably short.** The brief asks for 30–45 minutes. No human has played it; the automated run takes about two. Floors are compact and most objectives are one or two interactions, so expect well under 30. Needs a timed human play, then more content per floor (patrol puzzles, side objectives, more conversation).
2. **Phone:** independent landscape touch entry/lifts/contact/pass/exit passed on the pre-rewrite branch; full final narrative touch route and tablet/hardware remain open. The same `spires.cjs phone-smoke` fixture is registered for repeat verification.
3. **Only the quiet route is tested.** Untested: a raised alarm and the fights after it, death and checkpoint rewind, dropping and retaking the job, Mind Sway and credit options, the panel splice, pass-drawer theft, seal theft, the service passage, the companion distraction, and the expose, rewrite and seize endings.
4. **Wanted level after a loud approach.** Killing troops indoors raises it, and street doors refuse at 1 or more. Check that a player can always get out.
5. **Named characters read poorly.** They are placed, but seated behind desks and monitors. They need chairs, standing poses or clearer framing, and idle behaviour.
6. **World consequences:** the returning claimant and standing agent dialogue now reflect the four persistent outcomes. Wider visible signs/crowds remain open.
7. **`spire_shift`:** native tea procurement/delivery verifies an actual shop purchase/inventory consumption; full repeatable-job browser completion remains open.
8. **Companions and equipment** have one interaction each (a distraction, clean papers).
9. **Hosted CI, hardware GPU and physical devices** have not been run or checked by the author.
10. **Zenith coverage:** reasoned exception for now. The towers are native city content with persistent passes; a Zenith fixture would need an isolated `flags.spires` sandbox. `tower-watch.js` is the piece worth exhibiting.
