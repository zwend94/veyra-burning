# Veyra Burning: the canon index

The entry point to the universe bible. Written 2026-12-25 on `feature/universe-bible` from `main` at `fccc287`. **Originally proposed**: individual decisions become canon on owner approval. The Edrin Valech character bible was approved separately by the owner; its future mission proposals are not thereby completed gameplay.

This directory holds what the universe *is*. It does not hold what is built (`HANDOFF.md`), what is planned (`ROADMAP.md`), what passed a test (`QA_REPORT.md`), what shipped (`CHANGELOG.md`), how the code is shaped (`CLAUDE.md`, `CONTRACT.md`), or how a region and its missions are to be constructed (`docs/KHARUUN.md`, `docs/UNDERGROUND_CAMPAIGN.md`). Those documents keep their authority. Where this bible touches them it cites them and does not restate them.

| File | Holds |
|---|---|
| `CANON.md` | This index: labels, the canon ledger, the integration matrix, rules for future narrative work |
| `HISTORY.md` | Seven eras, seventeen events, the dating convention |
| `FACTIONS.md` | Six powers, their contradictions, the relationship matrix |
| `CHARACTERS.md` | Biographies, the cast web, companions |
| [VALECH.md](VALECH.md) | Owner-approved original flagship commander; approved identity and narrative boundaries, with bounded campaign integration and later proposed continuity |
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
| ~~Three deep levels are in `DISTRICTS` with no codex entry~~ | `js/journal.js:81` | **Withdrawn — the finding was false.** Every place has an entry; modules register their own rows (`js/deeplevels.js:57-59`, `js/aloft.js:30-33`, `js/silt.js:23`, `js/deeps.js:24`, `js/footlife.js:17`). The first discovery pass grepped `js/journal.js` only. See `VEYRA.md` §7 |
| Earshot Post is a Dominion listening post, abandoned on paper, visited often, that "still hums at night" — and nothing in the bible or the game uses it | `js/aloft.js:15,33` **[canon]** | Adopted as the fourth Listening Post, still in use by the Quiet Office. The Needle dish on Kharuun becomes the fifth (`KHARUUN.md` §6, `STORY.md` §5). The best Hush hook in the shipped game was sitting 4,750 m above the player |
| Ngozi stands in the Glass Market; `economy.js` calls her market Canopy Gardens | [Archived implementation notes](../archive/HANDOFF_before_consolidation.md#problems-and-doubts-from-reading-not-from-play) | Historical code discrepancy. Confirm in source before treating it as current |
| Price tables set relative price, never production or need | `js/economy.js:9-16` | `ECONOMY.md` gives each market a production and a need consistent with the existing table. No number changes |
| No file states why anything is scarce | discovery pass | `ECONOMY.md` §2: altitude is the scarcity. Water, air and heat are allocated by height |
| Three seedings of a pre-Dominion past exist and nothing uses them | `js/catalog.js:43,52`, `js/missions.js:685` | `HISTORY.md` eras 1-4 are built on exactly these three: Listener alloy, the founding coin, the dark buoy |

## Planets and campaigns (owner direction, 2026-12-26)

The owner's consolidated roadmap amendment (`docs/ROADMAP_AMENDMENT_2026-12-26.md`) sets the shape of the universe; the revised master amendment (`docs/ROADMAP_AMENDMENT_2026-12-27_MASTER.md`) supersedes order and authorizes Phase I and the later prologue, not new canon. It is **owner direction**, not a reason to treat the rest of this bible as approved: everything labelled proposed stays proposed.

- **Three planets to begin with, not a limit:** Veyra (civilization, power, inequality, industry, urban conflict), Kharuun (frontier, scarcity, survival, trade, independence), and a third world provisionally named **Elyndra** (a lush, mountainous ocean world: forests, coasts, islands, elevated settlements, wildlife, ruins, science and exploration, preservation against exploitation). Each has its own orbit and its own independent campaign. More planets, moons, stations and campaigns may follow.
- **Elyndra is [proposed] in every detail.** Its name, and the six region names in the amendment (Crownwater, Verdant Reach, Shattered Coast, Skyroot Highlands, Silent Basin, Drowned Archive), are provisional and must be reconciled with this bible before any design. No history, faction, character or codex text for it exists yet; none is to be written ahead of its step in `ROADMAP.md`, "Master development sequence".
- **The Hush keeps its mysteries.** Elyndra's ancient ruins and "ancient knowledge" may not explain what the Hush is (`THE_HUSH.md`; `SECRETS.md`; the revelation matrix in `STORY.md` §9). What is **[open]** stays open.
- **The Convergence** (provisional title) is a fourth campaign across the three planetary campaigns, begun only once they are substantially complete. It reads their persistent outcomes and must allow different resolutions. A cross-campaign consequence matrix is written first. It is not one of the "four campaigns" that `STORY.md` counts.
- **Each planet's campaign stands alone.** Veyra's Acts II and III stay on Veyra; Kharuun's campaign must be complete without Veyra's. Cross-planet links are allowed as enrichment, not as requirements.

Conflicts with this bible found while reconciling, settled by the owner on 2026-12-26 (`ROADMAP.md`, "Decisions on the amendment's contradictions"): Act II's third hall moves to Veyra and the Forgotten Reach becomes an optional link (`STORY.md` §2, §5); the underground campaign's Act III is renamed "The Gathering"; Elyndra's names stay provisional and their echoes of the Drowning, the vocabulary of quiet and Kharuun's Reach are settled in its narrative design.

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
5. **Originality is checked before commit,** against `CONTRACT.md`'s guard rails. Every name in this bible was checked against them: no franchise names, no "Force", no "Jedi", no "droid", no "hyperspace". The guard rails are a floor, not a clearance — see "Where we are adjacent" below.
6. **Mystery is a resource, not a debt.** An **[open]** item stays open. Answering one in a side job spends something the main campaign needs.
7. **Nobody is a villain in their own account.** A faction that cannot explain itself sympathetically has not been written yet.
8. **The voice is dry, exact and understated.** The codex sets it: "Visiting hours are posted: there are none." Grim material, flat delivery, no adjectives doing work that a fact could do. Write every new entry to sit beside `js/journal.js` without a seam.

## Where we are adjacent

Approving this bible is not approving an originality clearance. `CONTRACT.md`'s guard rails are met on the letter — no franchise names, silhouettes, phrases or sounds — but three adjacencies remain, and whoever signs this should sign it knowing them.

**The Hush's ability list is Force-adjacent, and that comes from the shipped code, not from this bible.** Push, pull, leap, sense through walls, slow time, suggestion, a protective bubble, heal, de-escalate, a remote crush and a chaining arc (`js/rpg.js:106-117`) **[canon]**, plus a bolt-deflecting energy blade and a two-path axis, is recognisably the shape of another franchise's power set with original names on it. What this bible can do, and does, is make the *fiction underneath* genuinely different: an absence rather than an energy, attention rather than will, earshot rather than everywhere, and pump crews rather than an aristocracy of the gifted (`THE_HUSH.md`). What it cannot do is make the ability list stop resembling what it resembles. Treat that as a known, accepted risk, or change abilities — which is a gameplay decision, not a lore one.

**Calm and Fury are coded as morality and written as tempo.** `THE_HUSH.md` §4 argues they are tempo; `js/rpg.js:114-117` gives Calm the healing and the de-escalation and Fury the damage. The fiction is better than the mechanic and currently contradicts it. `THE_HUSH.md` §4 now states this openly and proposes the smallest fix.

**Kharuun's water politics run close to one famous desert novel.** The structural defence is real and is the best idea in the bible — on Veyra the state's power is knowing who you are, on Kharuun it is owning the only thing you drink — but surface detail can undo a structural distinction. One earlier draft had a spice grown on the desert world for the capital's kitchens; it has been removed (`ECONOMY.md` §3). Keep removing that kind of thing: Kharuun's customs should be **bureaucratic and improvised**, not sacramental (`KHARUUN.md` §4).

## Parallel planetary expansion (owner direction, 2026-12-27 UTC)

The owner authorized five initial major planets, including provisional names Chandra and Habes, and parallel implementation ahead of prior milestone order. See [Habes design and implemented local slice](../HABES.md) for the charter monarchy, public witness campaign and exact consequence fields; those names and proposed cross-world relationships remain provisional until canon integration. No new explanation of the Hush is authorized. Existing historical anchors and independent campaign boundaries remain in force.
