# 6. Proposals for Claude Code (architecture owner)

Proposals only. No contract, registry or save format is changed here.

| ID | Need | For | Why it is not local work | Suggested shape |
| --- | --- | --- | --- | --- |
| R1 | A read-only deed query | E1, E5, E7, E10 | Several owners' flags are read in one place | `deeds(flags) -> [{id, subject, place, tone}]`, pure, no writes, Node-testable. Each module may contribute a function, like `priceHooks` |
| R2 | A line-provider hook for greetings and radio | E1 | `civilian-routines.js` and `factions.js` own the current lines | `lineHooks.push(ctx => line \| null)` with a once-per-session filter |
| R3 | World-owned street events | E10 | `missions.update` returns early in local-campaign zones | Let a planet registration supply `events(dt)`, or move the event tick above the return with a per-zone table. Must keep cancellation, `clearZone` and save behaviour |
| R4 | An assist slot in defence and sky fights | E3 | `territory.js` and `orbit-battles.js` own waves and ceilings | `assist(kind, place) -> {warning, skipUnit, ally} \| null`, counted inside current ceilings |
| R5 | Optional save tables | E4, E5, E7, E8 | `saves.js` `TABLES` is shared | Add `crisis`, `cases`, `calls` as optional plain tables; extend `bounty` and `homes` with optional fields. Format stays 2 |
| R6 | A residence "table" slot | E7 | `safehouse.js` owns the room sheet | A registered provider of rows, as `registerResidence` already does for rooms |

PR #424 is changing world mount and release (`js/world-lifecycle.js`); R3 belongs on top of it.

**Order:** R1 first (cheap, unblocks most), then R2 and R5, then R4 and R6. R3 is the only one that needs real design.

**Constraints to carry over:** phone 210 draws / 1460k triangles / 550 geometries / 85 textures / 260 MiB (from the base-game handoff); no parallel quest, dialogue or save engine; original IP and the Hush revelation limits.
