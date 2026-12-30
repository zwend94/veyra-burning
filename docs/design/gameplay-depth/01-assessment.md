# 1. Gameplay depth assessment

Source read at main `b9b74d3`. "Source" below means read in code, not played.

## Short answer

Veyra Burning is not short of systems. It is short of **connections between them**, and of anything that keeps changing **outside Veyra's city** once a job is done.

## What already exists (source)

| Area | What ships | Where |
| --- | --- | --- |
| Character | Level 30, four trees (blade, Hush, gunhand, pilot), specialisations, three techniques plus a hybrid, gear with rarities and six signature pieces | `js/rpg.js`, `js/signatures.js` |
| People | Relationship score and stages per contact; gifts, favours, friend-only stock and perks; contacts on all five worlds | `js/relations.js`, `js/bonds.js` |
| Company | Three on-foot companions plus a wing companion | `js/companions.js` |
| Factions | Four factions, four ranks, two memberships at most, hostility, amends | `js/factions.js` |
| Money | Trade goods, price drift and memory, eight market events, cargo risk, customs, pirates | `js/economy.js` |
| Shared price bridge | `priceHooks` lets friends, local work, side stories, sky battles and held districts move prices, clamped to ±15% | `js/commerce.js:116-117` |
| Emergent | 26 street encounter types, nine named bounty warrants, breakers' pit, district defence | `js/encounters.js`, `js/bounties.js`, `js/arena.js`, `js/territory.js` |
| Repeatables | Concord round, water round, reef tending, daily standing run, time trials with ghosts, pod race | `js/local-work.js`, `js/orbital-activities.js`, `js/trials.js` |
| Ownership | Safehouses with stash, wardrobe and trophy wall; ships, paint and modules; vehicles | `js/safehouse.js`, `js/hangar.js` |
| Discovery | Journal, codex, achievements, echoes, crates, roof tags | `js/journal.js`, `js/finds.js` |

## Where depth is lost

| # | Finding | Evidence | Player effect |
| --- | --- | --- | --- |
| A1 | The emergent layer lives on Veyra. Random events come from `missions.js`, which returns early in any zone that owns a local campaign; street encounters, warrants, the pit, district defence and the find survey are also scoped to the city. Other worlds have authored repeat work (water round, reef tending, standing run, wildlife), not surprises on the ground. | `missions.js` `update` (`localCampaignFor`), `newEvent`, `arena.js:51`, `territory.js:259`, `finds.js:152` | Off Veyra, nothing unplanned happens on the ground. In the other worlds' orbits, see the possible defect in [04](04-enhancements.md). |
| A2 | Warrants cycle a fixed roster of three per tier (`ROSTER[i][closed % length]`). | `js/bounties.js` | The fourth visit to a slot is the first target again. |
| A3 | Relationships change prices and favours. Encounters and warrants read faction standing at most, not who you know. | `encounters.js:11`, `bonds.js`, `commerce.js` | Friends rarely change what happens to you. |
| A4 | Homes hold things and show trophies, but nothing comes to the player there. | `js/safehouse.js` | Property is storage, not an investment. |
| A7 | Street encounters offer Calm, Fury, pay and fight choices, but none open because of your build. Skill, specialisation and standing checks exist and are used by warrants. | `js/encounters.js` (no `Checks`), `js/bounties.js`, `js/checks.js` | A Hush adept and a gunhand meet the street the same way. |
| A5 | XP and credits are the main reward of repeat work. | `XP.job`, `local-work.js` `PAR` | Rewards raise numbers more often than they open options. |
| A6 | A player's past choices are recorded in many separate flags (`flags.quests`, `flags.arc`, `flags.rel`, per-world records), with no shared list of "things the world can mention". | `quests.js`, `kindling.js`, `relations.js` | Consequences stay inside the story that made them. |

A6 is inferred from the module layout. Nobody has measured how often players notice a consequence.

## Already specified or owned elsewhere (not re-proposed)

- Expansion campaigns, companion leanings, shipboard scenes, refuge building, place clock: `docs/GALACTIC_CREATIVE_DIRECTION.md` ("What the game can already do"). Enhancements here work in the **base game** and are sized so the programme can reuse them.
- Civilian reactions, laws and reputation consequences: PT016. Meaningful activities in existing areas: PT017. Weather: PT006. Traffic: PT023, PT030, PT055. Dot and the playtest programme own these.
- Faction and Kindling design: `docs/LIVING_RPG.md`.

## Limits

No playtest was run by this design pass. Independent first-time-player QA was running separately and its findings had not been read when this was written.
