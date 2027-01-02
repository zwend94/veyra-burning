# Galactic creative direction: handoff to Codex

> **2026-12-31 owner directive:** sixteen catalogue campaigns are now being built as playable books of [The Long Lane](GALACTIC_SAGA.md), on existing worlds. For those, that document is the authority on chronology, cast and status; the rest of this one still applies to everything else.

The canonical handoff for the creative direction and galactic expansion work, closed out on 2026-12-29. Codex takes over the creative and implementation backlog, subject to its graphics assignments and the owner's authorisation. This page is enough to start from; no conversation history is needed.

**Nothing here is playable, activated, canon or authorised to build.** No file under `js/` was changed.

## Read in this order

1. [CLAUDE.md](../CLAUDE.md), [AGENTS.md](../AGENTS.md) and the top section of [HANDOFF.md](../HANDOFF.md)
2. This page
3. [Implementation register](GALACTIC_IMPLEMENTATION_REGISTER.md): what is ready, and what is missing
4. [Prompts](GALACTIC_CODEX_PROMPTS.md): three bounded assignments
5. Only for the assignment in hand: [Lantern Section specification](LANTERN_SECTION_SPEC.md), [mission ledger](MISSION_CONVERSION_LEDGER.md) or [flagships](GALACTIC_FLAGSHIPS.md)

Look things up in the [creative direction](GALACTIC_CREATIVE_DIRECTION.md) and the [catalogue data](data/galactic-campaign-catalogue.json). Neither needs reading from end to end.

## Where things stand

- **Branch and PR:** `claude/wizardly-euler-kfgxyx`, draft [#371](https://github.com/zwend94/veyra-burning/pull/371). Not merged. The PR body and the [checkpoint log](GALACTIC_CLOSEOUT_PROGRESS.md) carry the verified SHAs.
- **READY packages: 0. CONDITIONAL: 4** — two dialogue passes on shipped campaigns, Lantern Section, and the isolated entry it needs.
- **Current order:** finishing and stabilising the five-world base remains essential. The [current owner directive](OWNER_SUPERSESSION_2027-01-01.md) sets Liberation of Veyra as the first major campaign after the tutorial; The Convergence is separate later content. Default Open World preserves released-content access, with optional narrative modes. Expansion worlds stay dormant.

## Who owns what

| Who | Owns |
| --- | --- |
| Owner | Every decision below, and permission to start |
| Sonnet | Base-game gameplay completion |
| Dot | Integration, release coordination, shared-file ownership |
| Codex | This backlog, and its existing graphics work |

An earlier instruction gave the Lantern Section build to Sonnet. The closeout instruction gives the implementation backlog to Codex, so the specification now names Codex. Dot should confirm that Sonnet has not started; no branch or PR for it was open at closeout.

## Owner decisions

None of these has been answered. A recommendation from any assistant is not an answer.

| # | Decision | In use meanwhile | Blocks |
| --- | --- | --- | --- |
| D0 | Is the development freeze lifted? It is not written down anywhere in the repository | No implementation | R1 to R4 |
| D1 | Is Lantern Section the first new slice? | Yes | R3 |
| D2 | Are the fifty worlds on top of the five, or fifty in total? | On top of the five | Nothing now. Settles whether five proposals are dropped |
| D3 | May stories happen inside the Drowning if its cause is never given? | Yes | Building R5. Designing it can go on |
| D4 | The Certain, a new Calm-seeking movement | Provisional | Building R6 |
| D5 | The Lull, a non-human presence, and Slack Water | Provisional | A Different Medium |
| D6 | Provisional names of worlds, people and places | Provisional | Release of any pack, not its design. The Lantern Section cast needs this before release |
| D7 | The Galactic Roadbook | Treated as missing. All remote branches, commit messages and file names were searched | Only work that claims to follow it |
| D8 | Later eras, two generations on | Sketched | The Lamp Line, Houses Outside the Clock, A Different Medium |

## Lines that must hold

- **The Hush** never creates, reads or changes minds, sees ahead, or touches the dead. Its verbs are move, quiet, sense and lend. Never say what it is, who built first, what H is, what happened to Hessel, why Silencers turned, or what caused the Drowning. [Canon](lore/CANON.md), [the Hush](lore/THE_HUSH.md).
- **Original work only.** Use the reference matrix for principles, never plots, names or scenes. The [watch list](GALACTIC_CREATIVE_DIRECTION.md#originality) names shapes to avoid.
- **IDs never change**, even when a title does. A saved job's number of steps is part of its contract.
- **Existing saves, controls, campaigns and budgets stay as they are.**

### Violations found and corrected

Kept so that they do not come back. A second review marked all of these as resolved.

| Entry | What was wrong | What it is now |
| --- | --- | --- |
| A Measure of Return and four of its acts | Healers quieted minds and took memories, against the Hush canon | Ordinary persuasion and drugs |
| Applause for the Ground Crew | Too close to a published novel about exhibition duels | A different contest |
| A Seal on Forwarding | Too close to a published novel about deserters | Three civilian mail hands |
| The Anchorage Without a Door | Followed a film's sequence of events | Starts with the house already hosting |
| Use of an Ordinary Key | Too close to a game about a stolen apprentice | A demolition job around a stair |
| Terms of Being Carried | Too close to a television episode | A community vote |
| A Guest For Winter | Shared a novel's marriage frame | The price is a winter key |

**Still open:** A Seat Beside the Stove, Three Ways to Close a Yard and A Hangar Without Credit keep familiar shapes. Do not build them unchanged.

## Scores

One AI reviewer, who wrote none of the entries, read the text before and after revision. **These are editorial opinions, not measurements of play.** They are out of 100, with 90 and above reserved for things proven in play.

| | Before | After | Target | Met |
| --- | ---: | ---: | ---: | --- |
| Premise, core campaigns | 33 | 69 | 80 | No |
| Adventure, core campaigns | 29 | 61 | 80 | No |
| Character, core campaigns | 30 | 60 | 75 | No |
| Action, core campaigns | 13 | 42 | 75 | No |
| Mystery, core campaigns | 24 | 52 | 70 | No |
| Replay, core campaigns | 23 | 41 | 70 | No |
| Mystery, smaller acts | 17 | 13 | — | Fell |

The second improvement round stopped before the catalogue was revised, and nothing was scored again. What it had planned is in the [remediation backlog](GALACTIC_IMPLEMENTATION_REGISTER.md#remediation-backlog), marked as unreviewed.

## Research and its limits

Findings for 28 works, each marked as verified or inferred, are in the [reference matrix](GALACTIC_REFERENCE_MATRIX.md#design-research). The closeout added no new research programme. These notes were gathered just before it and are not in the matrix:

| Lesson | Said by | Source |
| --- | --- | --- |
| Show the goal on entry, then let a winding path pass optional places. Narrow the view just before a vista. Keep the hardest tests optional | A level designer on Jedi: Survivor | [80.lv](https://80.lv/articles/level-design-in-star-wars-jedi-survivor) |
| Return trips through earlier areas were kept, and fast travel was added after player feedback | The game's director, through a preview writer | [Xbox Wire](https://news.xbox.com/en-us/2023/04/03/star-wars-jedi-survivor-respawn-improving-every-aspect/) |
| Escorts work when they are short, the player sets the pace and the objective changes part way | An outside critic | [Game Developer](https://gamedeveloper.com/design/level-design-in-mgsv-blood-runs-deep) |
| Let the player hurry or hold an escort. Avoid endless waves | An outside critic | [Game Developer](https://gamedeveloper.com/design/can-we-fix-escort-mission-game-design-) |
| Plan intensity before building. Put a lull on each side of a big scene | A former design director. The page was read only in part | [Game Developer](https://www.gamedeveloper.com/design/gameplay-fundamentals-revisited-part-2-building-a-pacing-structure) |

Lantern Section uses the escort lessons (inference: that they carry over to flight). **Not available:** the starwars.com look-back interview on Jedi: Survivor refused the request (403). No developer source on flight-escort design was found, and none of these pages deals with replay.

## Things that will save you time

- `civil` ships are hostile to nobody, so raiders ignore them. A ship that must be attacked should be `kindling`.
- Ship AI goes where `e.dest` says. `still` and `steer` in [convergence.js](../js/convergence.js) show how.
- Leaving a zone removes every spawned ship and marks it `removed`. A step has to rebuild itself.
- `missions.js` keeps `run`, `advance` and its step factories private, and nothing loads [galactic-expansions.js](../js/galactic-expansions.js) at boot. That is gate G2.
- Keep new catalogue data inside the existing JSON file. [The validator](../tests/galactic-campaign-catalogue.mjs) checks it, and the change plan then needs no browser jobs.

## Not finished at closeout

- Flagship and act revisions from the second brief: planned, not written into the catalogue
- A new independent review: nothing to review until the above is done
- Slices B and C as full specifications
- Coordinates in the Lantern specification were checked by hand against seven known sites, not against the live registries
