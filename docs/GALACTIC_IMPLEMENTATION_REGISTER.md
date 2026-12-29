# Galactic implementation register

What can be built, what cannot yet, and why. Read the [handoff](GALACTIC_CREATIVE_HANDOFF.md) first. State as of 2026-12-29.

**Readiness is not permission.** A class says how complete the instructions are. Only the owner authorises a start, and only Dot assigns and integrates. Nothing here completes a gameplay or commercial-readiness milestone.

| Class | Meaning |
| --- | --- |
| READY | Fully specified, nothing unresolved |
| CONDITIONAL | Fully specified, waiting for a named approval or dependency |
| DESIGN REQUIRED | Something a builder needs has not been decided |
| RESEARCH REQUIRED | The evidence is not there |
| DEFERRED | Fine as it is, behind other obligations |
| REJECTED | Dropped, with the reason kept |

**Totals for the packages below: READY 0, CONDITIONAL 4.** No package is READY, because each one still waits for an approval or for an entry point that does not exist.

## Major deliverables

Bucket letters: **A** base-game roadmap, **B** existing campaigns, **C** new flagship, **D** dormant foundations, **E** research and design. Milestone numbers are from the [master sequence](../ROADMAP.md#master-development-sequence).

| ID | Deliverable | Class | Bucket, milestone | Source | Waits for | Next action |
| --- | --- | --- | --- | --- | --- | --- |
| R1 | Uncounted Run dialogue pass: five `enhance` rows | CONDITIONAL | B, 5 and 9 | [Ledger](MISSION_CONVERSION_LEDGER.md#the-uncounted-run) and its [data](data/mission-conversion.json) | Owner yes per row; Dot confirms no overlap with Sonnet | [Prompt 1](GALACTIC_CODEX_PROMPTS.md#prompt-1-base-game-dialogue-pass) |
| R2 | Convergence dialogue pass: five `enhance` rows | CONDITIONAL | B, 12 | [Ledger](MISSION_CONVERSION_LEDGER.md#the-convergence) | As R1, and R1 finished first | After R1, the same way |
| R3 | Lantern Section, slice A | CONDITIONAL | C, none; uses 2 and 6 | [Specification](LANTERN_SECTION_SPEC.md) | Gates G1 to G3 before any code; G4 before step 08 is dressed | [Prompt 2](GALACTIC_CODEX_PROMPTS.md#prompt-2-lantern-section) |
| R4 | Isolated entry for one unreleased pack | CONDITIONAL | D, 2 | [Build order item 2](GALACTIC_CREATIVE_DIRECTION.md#build-order), [expansions](GALACTIC_EXPANSIONS.md#activation-sequence-and-planetary-factory) | Dot decides where it lives; owner lifts the freeze | First piece of R3 |
| R5 | Shift of Borrowed Names, slice B | DESIGN REQUIRED | C, none | [Slice B](GALACTIC_FLAGSHIPS.md#slice-b-shift-of-borrowed-names-the-lockers) | [Gaps below](#shift-of-borrowed-names-gaps); decision D3; shared memory kit | [Prompt 3](GALACTIC_CODEX_PROMPTS.md#prompt-3-design-remediation) |
| R6 | The Terms of Listening, slice C | DESIGN REQUIRED | C, none | [Slice C](GALACTIC_FLAGSHIPS.md#slice-c-the-terms-of-listening-the-same-person) | [Gaps below](#the-terms-of-listening-gaps); decision D4 | Prompt 3, after R5 |
| R7 | The other seven flagships | DESIGN REQUIRED | C, none | [The ten](GALACTIC_FLAGSHIPS.md#the-ten) and the catalogue | See [flagships](#the-ten-flagships) | Leave until a slice has shipped |
| R8 | Remaining 102 mission treatments (112 less R1 and R2) | DEFERRED | B, 7 to 12 | [Ledger](MISSION_CONVERSION_LEDGER.md) | R1 shows the method works. 34 of the 112 rows are `preserve` and need nothing | Owner picks the next campaign |
| R9 | Fifty expansion worlds | DEFERRED | D, 2 | [Fifty worlds](GALACTIC_EXPANSIONS.md#fifty-worlds) | Five-world base game; decisions D2 and D6 | None. Do not build regions |
| R10 | Pack registry, leases and pack state | DEFERRED | D, 2 | [galactic-expansions.js](../js/galactic-expansions.js), already in main and dormant | R4 | None. Do not write a second one |
| R11 | Opponents who return, and companions | DESIGN REQUIRED | E | [Opponents](GALACTIC_CREATIVE_DIRECTION.md#opponents-who-return), [companions](GALACTIC_CREATIVE_DIRECTION.md#companions) | Encounter plans exist only for Marrable, in one slice | Follow each flagship |
| R12 | Mechanics matrix, 39 entries | DEFERRED | E | [Matrix](GALACTIC_CREATIVE_DIRECTION.md#what-the-game-can-already-do) | 27 exist, 8 need extending, 4 are new. New ones are built only with a slice | Refresh when code moves |
| R13 | Design research on named games | RESEARCH REQUIRED | E | [Reference matrix](GALACTIC_REFERENCE_MATRIX.md#design-research) | [What is missing](GALACTIC_CREATIVE_HANDOFF.md#research-and-its-limits) | Only if a design question needs it |
| R14 | Galactic Roadbook | RESEARCH REQUIRED | E | None found | The owner supplies the file, if it exists | None. Attribute nothing to it |

## The ten flagships

Scores are editorial readings of text by an AI reviewer, not play results. Targets were premise 80, adventure 80, character 75, action 75, mystery 70, replay 70. **No flagship meets all six.**

| # | Campaign | Class | Prem | Adv | Mys | Char | Act | Rep | Missing or new, beyond a step list |
| ---: | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 1 | Lantern Section, slice only | CONDITIONAL | 66 | 70 | 62 | 66 | 70 | 40 | Scored before the v1.0 specification, not since. The campaign after the slice is DESIGN REQUIRED |
| 2 | Shift of Borrowed Names | DESIGN REQUIRED | 74 | 72 | 44 | 62 | 56 | 42 | [Gaps](#shift-of-borrowed-names-gaps) |
| 3 | The Terms of Listening | DESIGN REQUIRED | 66 | 62 | 62 | 66 | 44 | 52 | [Gaps](#the-terms-of-listening-gaps) |
| 4 | The Salt Before Names | DESIGN REQUIRED | 78 | 76 | 66 | 59 | 50 | 50 | Nine-day clock has no rules; Stane is thin |
| 5 | What Help Costs | DESIGN REQUIRED | 62 | 54 | 54 | 68 | 32 | 44 | Sholl is never a force in play |
| 6 | The Kindest Fleet | DESIGN REQUIRED | 80 | 68 | 70 | 72 | 44 | 50 | `crowd-evacuation` is new; her motive flattens |
| 7 | The Last Named Seat | DESIGN REQUIRED | 80 | 58 | 68 | 65 | 36 | 48 | One room, little to do |
| 8 | The Lamp Line | DESIGN REQUIRED | 78 | 68 | 56 | 71 | 54 | 50 | `structural-collapse` is new; `false-beacons` waits on R3 |
| 9 | Houses Outside the Clock | DESIGN REQUIRED | 80 | 66 | 76 | 71 | 34 | 48 | Little danger; familiar time gap |
| 10 | A Different Medium | DESIGN REQUIRED | 82 | 74 | 72 | 70 | 48 | 54 | `stillness-detection` is new and may be tedious; decision D5 |

Full design records, cast, places and mechanics for each are in the [catalogue](data/galactic-campaign-catalogue.json) under the ID in [the ten](GALACTIC_FLAGSHIPS.md#the-ten).

## All 273 catalogue entries

Every entry carries `creativeReview.classification` in the [catalogue](data/galactic-campaign-catalogue.json). Read its class here from that field. The rule covers all of them, so no second list is kept.

| Entries | Rule | Class | Count |
| --- | --- | --- | ---: |
| Flagships | `flagshipCampaignIds` | As the table above | 10 |
| Other core campaigns | `standalone-campaign`, `rewrite` or `enhance` | DESIGN REQUIRED | 54 |
| Acts | `independently-testable-act`, `rewrite` or `enhance` | DESIGN REQUIRED, with their parent | 82 |
| Small stories | `side-content` | DEFERRED until the parent ships | 58 |
| Folded entries | `consolidate`; the target is in `consolidatedInto` | REJECTED as separate campaigns. Their content lives in the target | 60 |
| Held entries | `reserve` | DEFERRED | 9 |
| | | **Total** | **273** |

Two acts, `the-quiet-tow` and `six-minutes-apart`, are folded into Lantern Section.

## Rejected approaches

| Approach | Why |
| --- | --- |
| Hearings, permits and paperwork as the default conflict | The brief replaced them. They may appear as texture |
| Healers who quiet a mind or remove a memory | Breaks [the Hush](lore/THE_HUSH.md) |
| Holding formation at a fixed point as the Lantern Section finale | No such order exists in the ship AI, and standing still is dull. The player now leads the ferry with a lamp |
| `civil` ferry under raider attack | `civil` ships are hostile to nobody, so raiders ignore them. Use `kindling` |
| Absolute-speed hold beside a drifting hull | Wrong for a moving target. Use relative velocity |
| A second pack registry, save system or catalogue file | One of each exists |

## Shift of Borrowed Names gaps

**Settled:** nine beats, voice, last choices, Hush limits, content care, room budget and five acceptance criteria, in [slice B](GALACTIC_FLAGSHIPS.md#slice-b-shift-of-borrowed-names-the-lockers). Bring it to the shape of the [Lantern specification](LANTERN_SECTION_SPEC.md) by deciding these:

1. Entry and exit condition, failure and recovery for every beat. Beat 5 names a clock but no length.
2. Permanent step IDs, a fixed step count, and a state record. Only the borrowed kit rule exists.
3. What the player does in the two beats that are mostly talk (6 and 9).
4. How the water works in numbers: steps, warning time, damage.
5. Alternate ways through. Beat 7 has one real choice, the rest have none. Replay stands at 42.
6. A stronger question. Mystery is 44, and the present one is answered by its own wording.
7. Sull on site. He is a voice, so nobody opposes the player in person.
8. File ownership, and how `memoryKit` in [prologue-state.js](../js/prologue-state.js) is shared without risk to the shipped prologue.
9. Rewards. None is specified beyond the name on a wall.

## The Terms of Listening gaps

**Settled:** cast, eight beats, signs, voice, build notes, Hush limits and five acceptance criteria, in [slice C](GALACTIC_FLAGSHIPS.md#slice-c-the-terms-of-listening-the-same-person). Still to decide:

1. Entry, exit, failure and recovery for every beat; step IDs, count and state record.
2. Range, start value and effects of the two leaning numbers for each companion.
3. The bowl exercise as a control: input, timing, what "crossing badly" costs.
4. The party split in beat 5: what each companion finds, and where, on Elyndra.
5. A less guessable centre. Reviewers saw the employer twist coming.
6. Action. It stands at 44, with one fight and one flight.
7. Rewards, file ownership, and performance limits for four rooms with three companions.

## Remediation backlog

In priority order. The suggestions in the last column came from the outgoing director in the final session. **They are unreviewed, unscored and not applied to the catalogue.** Use, change or discard them.

| # | Weakness | Evidence | Suggestion |
| ---: | --- | --- | --- |
| 1 | Core action 42, replay 41 | Reviewer averages | For each flagship, list four set pieces of four different kinds, and two ways through each. No more than one may be a fight |
| 2 | Shift: mystery 44, absent villain | Reviewer | Ask why 40-2 knows which doors lock. He fitted the locks and was told they were for stores. The locker name he takes is his own. Sull comes down in person for the pump cores |
| 3 | Terms: guessable twist | Reviewer | Reveal Eira early. The real question becomes who gave the order to wait. Nobody did; she had left the room, and let them believe in an order because it sounded better |
| 4 | What Help Costs: Sholl absent | Reviewer | Someone a day ahead is breaking what Sholl mended. It is Sholl, who now thinks he robbed them of learning |
| 5 | Kindest Fleet: motive flattens | Reviewer | Every sluice she opened would have failed within the year, except Nella's home, where the survey was wrong. She does not know |
| 6 | Salt: Stane thin, clock idle | Reviewer | He was a child at the last low tide and heard a door nobody opened. Each night the sea takes back the lowest street |
| 7 | Last Named Seat: static | Reviewer | Second generation is a night abduction through wards that hunt by sound; third is a quarry rescue under slipping stone |
| 8 | Houses: familiar, safe | Reviewer | Old Nuri is one of Beenra's children, grown old waiting. Flight bands move at different rates |
| 9 | Different Medium: tedious stillness | Reviewer | Let the player throw noisy decoys, since the Lull tidy whatever moves. Short holds, long drifts |
| 10 | Lamp Line: a sum with no faces | Reviewer | Noem heard the liner too. Name the boats that come home by each lamp. Keep it unlike Lantern Section: reef and tide, no moving lamp |
| 11 | Act mystery fell from 17 to 13 | Reviewer averages | Give an act one unanswered question when its parent is chosen, not before |
| 12 | Lamps in about 52 entries, shared meals 63, doors or hatches 56; 49 of 76 companion notes turn on "if" | Second review | One use of each per release. Rewrite the companion note as something that happens |
| 13 | Kind hosts who keep people drive five campaigns | Second review | Give two of them openly selfish opposition |
| 14 | Three familiar shapes: A Seat Beside the Stove, Three Ways to Close a Yard, A Hangar Without Credit | Second review, open | Change one load-bearing beat in each before any use |
| 15 | Eight coda acts with nothing to do | Second review, open | Fold into the parent's ending |
