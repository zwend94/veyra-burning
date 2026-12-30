# Gameplay depth and immersion design

Design only, written 2026-12-29 (Chicago) against main `b9b74d3`. Nothing here is implemented, tested or authorised. Ownership: this folder only.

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
