# Gameplay depth and immersion design

Written 2026-12-29 (Chicago). Files 01-08 are the design as first written; the status table below says what was then built on this branch at the owner's request. Nothing is merged or deployed. Test evidence is in [QA_REPORT.md](../../../QA_REPORT.md).

## Built on this branch

| Item | State | Differs from the design |
| --- | --- | --- |
| E1 Deed memory | Built: counters, street lines, journal | No radio mentions. Choices no other record holds are kept in `flags.deeds` |
| E2 Build approaches | Built: 12 on 11 encounters | Nothing changes for a pilot who qualifies for none; otherwise the build's ways are listed after the usual ones |
| E3 Who answers | Built: district fights and sky battles | Helpers thin a section or patch the ship; no extra ally craft |
| E4 Market crises | Built: all eight events | Recorded in `flags.deeds`, no separate table |
| E5 Warrant second life | Partly: outcome saved, note or parcel per target, remarks | No new scenes or counters for targets |
| E6 Friends call | Built: two each for four Veyra contacts, one on each other world | Waits in Contacts; no radio call |
| E7 Home table | Built | Parcels, not visitors |
| E8 Field cases | Not built | Needs written clues from the campaign writers |
| E9 Passengers | Not built | Needs written jobs and route work |
| E10 Other worlds' surprises | Not built | Belongs on the world lifecycle work in PR #424 |

| File | Content |
| --- | --- |
| [01-assessment.md](01-assessment.md) | What the game does today, with source evidence |
| [02-research.md](02-research.md) | What comparable games teach, with sources |
| [03-loops-progression.md](03-loops-progression.md) | Loops, progression and the 5 minute to 50 hour journey |
| [04-enhancements.md](04-enhancements.md) | Ten ranked enhancements |
| [05-scenarios.md](05-scenarios.md) | Player scenarios |
| [06-architecture-requirements.md](06-architecture-requirements.md) | Proposals for Claude Code |
| [08-first-slices.md](08-first-slices.md) | Implementation detail for the first two enhancements |
| [07-dot-backlog.md](07-dot-backlog.md) | Sequenced backlog for Dot |

## Active work checked (2026-12-29, about 6:30 PM Chicago)

- Main had moved to `4def21e`; the changes since `b9b74d3` in `js/` touch Elyndra air traffic, the prologue and ground vehicles, none of the modules cited here.
- PR #424 (Claude Code, modular world lifecycle) changes how zones mount and release. R3 should be designed on it, not beside it.
- PR #426 records gameplay release evidence; no design overlap.
- Independent first-time-player QA had started but published no findings.

**Not duplicated here:** playtest remediation (PT002–PT055), visual assets, campaign writing (including the galactic programme), QA.
