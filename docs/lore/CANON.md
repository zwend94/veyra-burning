# Veyra Burning: the canon index

The entry point to the universe bible. Written 2026-12-25 on `feature/universe-bible` from `main` at `fccc287`. **Proposed, not yet approved**: nothing here is permanent canon until the user says so.

This directory holds what the universe *is*. It does not hold what is built (`HANDOFF.md`), what is planned (`ROADMAP.md`), what passed a test (`QA_REPORT.md`), what shipped (`CHANGELOG.md`), how the code is shaped (`CLAUDE.md`, `CONTRACT.md`), or how a region and its missions are to be constructed (`docs/KHARUUN.md`, `docs/UNDERGROUND_CAMPAIGN.md`). Those documents keep their authority. Where this bible touches them it cites them and does not restate them.

| File | Holds |
|---|---|
| `CANON.md` | This index: labels, the canon ledger, the integration matrix, rules for future narrative work |
| `HISTORY.md` | Seven eras, fifteen events, the dating convention |
| `FACTIONS.md` | Six powers, their contradictions, the relationship matrix |
| `CHARACTERS.md` | Biographies, the cast web, companions |
| `VEYRA.md` | The vertical city: districts, institutions, daily life, culture |
| `KHARUUN.md` | The frontier world: culture, water politics, the Reach |
| `THE_HUSH.md` | What it is, what it is believed to be, its rules and limits |
| `TECHNOLOGY.md` | Skip drive, ships, automatons, heat, communication, medicine |
| `ECONOMY.md` | Credits, scrip, scarcity, the six markets, water as currency |
| `STORY.md` | Three acts, the four campaigns, the revelation matrix |
| `SECRETS.md` | The truths behind the propaganda, and what is never resolved |

## Labels

Every claim in these files carries one. Where a paragraph is unlabelled, it inherits the label of its section.

- **[canon]** — in the shipped code or in an approved document. Cited. Changing it means changing the game.
- **[implied]** — follows necessarily from two or more canon facts. Low risk, still inference.
- **[proposed]** — written here first. The bulk of this bible. Not canon until approved.
- **[disputed]** — characters in the world disagree, deliberately. Both accounts are canon *as accounts*; neither is the fact.
- **[open]** — an intentional mystery. Has no answer written anywhere, including `SECRETS.md`, and must not be given one casually.

## The canon ledger

Contradictions and gaps found in the 2026-12-25 discovery pass, with what this bible does about each.

| Finding | Where | Resolution |
|---|---|---|
| The Burning is never named in any line of dialogue, codex entry or item | discovery pass, all story files | `HISTORY.md` event 13 and `SECRETS.md` §1 give it a cause and three accounts. The title is triple-coded (the fires, the Foundry, the rising) |
| `lines.js` surnames collide with NPC-table given names (Tamsin Ruddock, Cassius Idle, Oriel Vantuk, Quill Harrowbeck, Cobb Larkhorn, Pim Scarlet, Sable Fenwick) | `js/lines.js:5-24` vs `js/missions.js:33-65` | Adopted as those characters' full names. `CHARACTERS.md` uses them. No code change needed |
| "H" calls the player's ship with work; H is defined nowhere | `js/lines.js:398-399` | Kept **[open]**. `CHARACTERS.md` records the two in-world theories, including that H is Hessel. The game must never confirm it |
| Vane, lamp keeper at Tether Spire, has no entry anywhere | `js/missions.js:686` | Promoted: Vane is the surviving Listener the roadmap's companion list asks for. `CHARACTERS.md`. This adds no new character |
| "The Choir" appears as a keystone, a drive, a hymn sheet and a syndicate crew, undefined | `js/catalog.js:53,93`, `js/merchants.js:74` | `FACTIONS.md` §6: the Choir was the lay body of the Listeners. The Gutter Choir keeps the hymns without knowing what they tune |
| The Quiet Ward and the Quiet Works share a word and no link | `js/districts.js:1282`, `js/underground.js:23` | `HISTORY.md` event 11: both are named from the Sovereign Act's own language. The shared word is the point |
| Three deep levels are in `DISTRICTS` with no codex entry | `js/journal.js:81` | `VEYRA.md` supplies text for Sumpward Reach, Culvert Cross and Stillwater, ready to paste into `CODEX` |
| Ngozi stands in the Glass Market; `economy.js` calls her market Canopy Gardens | `HANDOFF.md`, "Problems and doubts" | A code bug, not a canon question. Left to `HANDOFF.md` |
| Price tables set relative price, never production or need | `js/economy.js:9-16` | `ECONOMY.md` gives each market a production and a need consistent with the existing table. No number changes |
| No file states why anything is scarce | discovery pass | `ECONOMY.md` §2: altitude is the scarcity. Water, air and heat are allocated by height |
| Three seedings of a pre-Dominion past exist and nothing uses them | `js/catalog.js:43,52`, `js/missions.js:685` | `HISTORY.md` eras 1-4 are built on exactly these three: Listener alloy, the founding coin, the dark buoy |

## The gameplay integration matrix

What each system should read from the lore, and which file holds it.

| System | Lore it should read | File |
|---|---|---|
| Factions and standing (`rpg.js`, proposed `factions.js`) | What each power wants, what it offers, why ordinary people back it; why Kindling and Dominion standing are opposed | `FACTIONS.md` |
| Progression and skills | Why Calm and Fury are tempo and not morality; why Hush skills lie dormant until the Hush "finds" you | `THE_HUSH.md` |
| Companions and relationships | Five companions with motives that outlive the player; who knows which secret | `CHARACTERS.md`, `STORY.md` |
| Merchants and stock gating | What a merchant will not sell and to whom; what scrip in a till means | `ECONOMY.md`, `FACTIONS.md` |
| Safehouses and headquarters | What a room at each altitude costs socially; the Long Patience as a home that is also a chain of command | `VEYRA.md`, `TECHNOLOGY.md` |
| Exploration, finds, echoes | What an echo is, why the Listeners left no writing, what the masks mean | `THE_HUSH.md`, `SECRETS.md` |
| Boarding and capital ships | Why a dreadnought is a lid and not a fleet; what the Halo is for | `TECHNOLOGY.md` |
| Missions and chapters | Act structure, the four campaigns, what the player may learn when | `STORY.md` |
| Codex and journal | Entries for places and factions that have none | `VEYRA.md`, `FACTIONS.md` |
| Kharuun regions | Why a second planet is politically different, not just drier | `KHARUUN.md` |

## Rules for future narrative work

1. **The code wins.** Where this bible and a shipped line disagree, the line is canon and the bible is corrected. `CONTRACT.md` says the same about architecture.
2. **Reconcile, do not overwrite.** `docs/UNDERGROUND_CAMPAIGN.md` and `docs/KHARUUN.md` are approved designs. This bible supplies their background; it does not restate or revise their chapters.
3. **One fact, one home.** A fact lives in exactly one file here and is cited from the others, as `CLAUDE.md` requires of the project's documents.
4. **Label everything.** A new claim enters as **[proposed]** and is promoted only when it ships in code or the user approves it.
5. **Originality is checked before commit,** against `CONTRACT.md`'s guard rails. Every name in this bible was checked against them: no franchise names, no "Force", no "Jedi", no "droid", no "hyperspace".
6. **Mystery is a resource, not a debt.** An **[open]** item stays open. Answering one in a side job spends something the main campaign needs.
7. **Nobody is a villain in their own account.** A faction that cannot explain itself sympathetically has not been written yet.
8. **The voice is dry, exact and understated.** The codex sets it: "Visiting hours are posted: there are none." Grim material, flat delivery, no adjectives doing work that a fact could do. Write every new entry to sit beside `js/journal.js` without a seam.
