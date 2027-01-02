# 8. First two slices, ready to build

Lines below are placeholders that show the shape. A writer should replace them.

## E1: deed kinds from flags that exist today

| Deed ID | Derived from | Concerns | Tone varies by |
| --- | --- | --- | --- |
| `district.freed` | `flags.posts[place]` all three bits | that district | none |
| `district.held` | `flags.turf.held[town]` > 0 | that district | times held |
| `warrant.closed` | `flags.bounty.c[tier]` > 0 | the tier's districts | count only: the outcome is **not** saved today |
| `quest.investigation` | `flags.quests.investigation` = exposed / covered | Ngozi, traders | outcome |
| `quest.escort` | `flags.quests.escort` = market / hungry | Moth, Vessa, Cobb | outcome |
| `quest.rivalry` | `flags.quests.rivalry` = humbled / partner / spared | Cobb, traders | outcome |
| `quest.heist`, `quest.rescue` | `flags.quests` | per quest data | outcome |
| `kindling.ending` | `flags.arc.kin.end` = council / command / accord | Halden | ending |
| `tamsin.names` | `flags.arc.names.end` = stayed / stepped | Tamsin | ending |
| `meridian.fallen` | `flags.won` | everyone | none |
| `water.seals` | `flags.road.end` | Kharuun, Court | ending |
| `pit.cleared` | `flags.arena.cleared[tier]` | Keelside | tier |
| `home.owned` | `flags.homes.own` | that district | none |
| `friend.stage` | `flags.rel[id].v` through `stageOf` | that person | stage |

That is 15 kinds. **Street encounters leave no saved record of the choice made**, so "they saw you keep the wallet" needs a new optional field (R5). Do slice 1 without it.

## E2: twelve approaches on existing encounters

Each adds one choice with a `need` that `checks.js` already understands (`spec`, `skill`, `stand`, `blade`). The current choices and fights stay.

| Encounter | Need | The approach | Who remembers |
| --- | --- | --- | --- |
| `valves` Gas leak | spec hush | Hold the leak shut with the Hush while the valve turns | traders |
| `crates` Spilled cargo | skill pull | Draw the crates back before the crowd does | traders |
| `toll` Gangway toll | stand syndicate 25 | Say who you drink with | syndicate up, traders cool |
| `toll` Gangway toll | spec blade | Cut down the toll post, not the collectors | traders |
| `dice` Crooked dice | skill sense | Feel which die is weighted | the boy's family |
| `customs` Seized luggage | skill sway | Persuade the officer the bags were checked | kindling |
| `checkpoint` | stand dominion 20 | Vouch for the queue | dominion up, kindling cool |
| `debt` Debt collectors | spec gunhand | One shot through the ledger slate | syndicate cool |
| `burst` Steam burst | spec pilot | Call the pressure sequence like an engine check | foundry crew |
| `drones` Wisp swarm | spec gunhand | Drop the lead drone and the rest scatter | residents |
| `escape` Over the wall | spec hush | Turn the pursuers' attention | kindling |
| `runner` Wounded runner | skill mend | Close the wound where they sit | kindling |

Rules: credits are never higher than the existing path; the locked line shows its reason; `powers.js` effects reused or plain text if none fits.

## Acceptance test sketch

- `tests/node-deeds.mjs`: for each row, a flags object produces exactly that deed; an empty and a damaged flags object produce none and never throw.
- Encounter test: with a fresh character every encounter still offers a completable path; with each specialisation the named line unlocks.
