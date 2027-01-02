# The City Beneath: underground campaign

The City Beneath is part of owner-approved milestone 7. Chapter 1 and Chapters 2–12 are integrated via #63; see [Veyra campaign](VEYRA_CAMPAIGN.md) and [QA](../QA_REPORT.md) for pending full natural-input/browser acceptance. The earlier proposal below is retained as design history where it differs from the acceptance checklist; notably, ambient follower callouts and repeatables are not implemented.

Written 2026-12-24 on `feature/underground-campaign`, from `main` at `f8e15fc`. Original setting and names only (`CONTRACT.md`, originality rules).

## Living testimony and return consequences

The existing chapter 2–12 and Sprat routes now use the saved choices they already maintain: choice of first witness and Sprat's participation, the parley agreement, Annex evidence, Venn's custody, hearing and watch decisions, named or protected testimony, the last lift, and Sprat's optional page. Later speakers acknowledge those records at the relevant native interaction rather than assuming a single route. The existing damper decision presents the same standing or lift-based eligibility and consequences explicitly. The four original return contacts have distinct responses to each existing ending; Sprat's extra acknowledgment only appears after the saved page choice. Protected testimony is not named in contextual return dialogue or the new public record note. The added journal notes use the existing once-applied choice effect and make evidence/custody/testimony/lift decisions readable after Continue.

This is a presentation-and-journal continuation of the native campaign, not another story runner. Chapter 2–12 and `ug_sprat` IDs, step counts, location targets, payout amounts, choice keys, standing/alignment effects, room recovery, endings and all Hush revelation gates are unchanged. The standalone `tests/city-beneath-narrative.mjs` checks authored outcomes, legacy defaults, privacy, JSON-stable return text, same-stage native dialogue callback and once-only journal evidence; the existing `tests/veyra-campaign.mjs` exercises actual mission-runner choices, three ingress/ending routes and Format-2 checkpoints. Native test evidence is not a claim of physical-device play or deployment.

## 1. Premise

People at the bottom of Veyra are going missing, and the ones who go are the ones who *hear*. The Listeners built the city's drains and pump halls as one instrument; a few of the people who still live along it can hear it hum, and the Dominion has learned that those people are the cheapest way to finish what the Silencers started. A research programme, the **Quiet Works**, takes them from the floor one at a time, and uses what it takes from them to run a **damper** under the Sump that would silence the Hush city-wide.

The player begins as a stranger who is handed a few dry satchels and a wall of names, and ends by deciding who owns the floor of Veyra once the damper is stopped, turned or taken over.

The truth, revealed in this order: (1) people are taken; (2) the takers are paid in Dominion scrip; (3) the taken are alive and are being *listened to*; (4) the listening feeds a machine built on the Listener hall's own channels; (5) the hall can be used the other way.

## 2. What exists and what is proposed

| Area | Exists today (reused as is) | Proposed |
|---|---|---|
| Places | The Silt (`silt.js`), Undercroft (`deeps.js`), Footings (`footings.js`), Sumpward Reach, Culvert Cross, Stillwater and the Listener hall (`deeplevels.js`), five lifts and a stair joining them | One new room set (the Annex, ch 5 to 6) under the Sump; nothing else is rebuilt |
| People | Vessa Crome, Odo Tallant, Sprat (Silt); Corvina Lusk, Dob Ferrin (Undercroft); Mabry Fitch, Dessa Korl, Old Corm (Footings); Ambrose Tarrow, Tibbet Marr, Knuckle, Sorrel (Brass Hand); Saffi Corrow, Brine, Gast, Wren (Gutter Choir); Pellam Dusk, Yarrow Pike, Hessel (Cross, Stillwater); Inspector Hale; Odessa | **Dannet Rove** (lamp fitter, taken and escaped; ch 1), **Maren Venn** (Dominion archivist, director of the Quiet Works; from ch 5), **Tace Dray** (Kindling sapper sent down; from ch 2) |
| Factions | `kindling`, `dominion`, `syndicate`, `traders` with standing, prices and dialogue checks (`rpg.js`, `checks.js`) | Each gets access and reactions underground (section 4) |
| Jobs and quests | Sluice shift, Sifting the flats, The name on the tag (Silt); Rising damp, A parcel for Lusk, The shut door (Undercroft); Lights out, The pump head (Footings); A debt in the drain, The Drowned Gallery (deep levels) | Twelve campaign chapters (`ug_*` jobs), seeded and checkpointed like any job |
| Merchants | Vessa, Sprat, Lusk, Mabry, Tibbet, Brine, Pellam | Flag-gated stock lines that change with the player's choices |
| Persistence | `G.flags` saved whole, format 2 | One table, `G.flags.ug`, plus a few top-level booleans merchants read. No format change |

## 3. Four interests

| Faction (existing key) | Who underground | Wants | Offers | Costs the player |
|---|---|---|---|---|
| **The Floor** (`traders`) | Vessa, Tallant, Sprat, Dessa, Corm, Mabry, Yarrow, Pellam | The taking stopped, and a say in what the city does with its own bottom | Cheap goods, shelter, the tally house records, the lifts kept open | Slow, public, loses to money and force |
| **The Syndicate** (`syndicate`): the Brass Hand and the Gutter Choir, with Lusk as broker | Tarrow, Tibbet, Saffi, Brine, Lusk | The drain as their own, paid for the Dominion's secrets, the Choir wants the hall's song, the Hand wants its debts | Muscle, fences, cover from patrols, the best underground stock | Their price is always the next job |
| **The Kindling** (`kindling`) | Odessa up top; Tace Dray below (proposed) | A hidden road under the city and a weapon against the damper | Gear, ships, a way out of the city | Sees the floor as ground to hold |
| **The Dominion** (`dominion`) | Hale up top; Venn below (proposed) | A silent city | Order, amnesty, access to the Annex | Everything the player would have to believe |

## 4. Recurring characters

Existing, reused with the motives the campaign gives them (none of these motives is in the code yet):

- **Vessa Crome**, dredge master. Has run the wheel for twenty years; the dead and the missing both come up in her mud. She starts the campaign. Wants it public and loud.
- **Odo Tallant**, keeper of the tally house. Records every name that passes through, and has been asked to lose pages. He will lose them for a price, or keep them for a reason.
- **Sprat**, sorter, orphan of the drowned tram. Knows every path in the Silt and half of the Footings. **Potential companion** (section 7).
- **Corvina Lusk**, den proprietor. Counts everything twice. Sells silence and information; hates being owed. Neutral between Hand and Choir, until she is made to choose.
- **Dessa Korl**, lamplighter. Her dead lamps are the first sign; she keeps a log of every fuse. Cannot be bought, can be frightened.
- **Ambrose Tarrow** and **Saffi Corrow**. Rivals. Each will blame the other for the taking, and each is half right.
- **Hessel**, who listens at the Stillwater door. An automaton that files what it hears and is the only one who can tell you what the hall says.
- **Inspector Hale**, Dominion. Corrupt in small ways; the campaign shows what he will not sell.

Proposed:

- **Dannet Rove**, lamp fitter in the Footings. Taken in the first week; escaped, or was let go. Hums without knowing. Appears in chapter 1; returns in chapters 3 and 9.
- **Tace Dray**, Kindling sapper. Arrives in chapter 2 with orders to find the damper and a short fuse about civilians.
- **Maren Venn**, archivist of the Quiet Works. Believes the Dominion's silence is mercy. Not a villain in her own mind.

## 5. The twelve chapters

This historical sequence lists each chapter’s core play, decision and persistence. The campaign branch implements all twelve chapters; see the handoff for the exact playable route.

**Act I: The taking**

1. **Names on the Wall** (built). Silt, Footings, Undercroft. Vessa shows three dry satchels with violet-stamped shift chits. Three leads (Tallant's ledger, Dessa's lamp log, Lusk's information). The trail ends at the Ratchets' pump shed, where Dannet Rove is held. *Decision:* who gets the Registry page that Dannet carried: the Kindling, the Syndicate or the Floor. Persists as `ug.holder`.
2. **The Long Drain.** Cross, Stillwater, Sumpward. Hand and Choir each accuse the other. Walk the drain, read both ledgers, find that neither took anyone. Tace Dray arrives. *Decision:* whose territory to cross first (changes the order and what the other faction does).
3. **Ledger of the Low.** Silt tally house. Tallant's pages, Sprat's tags and the lamp logs are laid side by side: every missing person is within earshot of a pump. *Decision:* ask Sprat to come along (companion state set) or keep him out of it.

**Act II: The pressure**

4. **A Seat at the Table.** Undercroft. Lusk hosts a parley: Hand, Choir, Floor, a Kindling envoy. Persuade, threaten or pay. *Decision:* what the drain agrees to; sets which faction can be asked for muscle later.
5. **The Quiet Works.** Sump lift, the Annex. Infiltrate, with a stealth, a bought way in, or a fight. Dannet's information pays off. *Decision:* what to take: the damper schedule, the subjects' list, or the staff roster.
6. **Archivist Venn.** The Annex's reading room. Interview or capture Maren Venn. She is sincere. *Decision:* her fate; the Dominion's reaction depends on it.

**Act III: The Gathering**

(Renamed from "The convergence" on 2026-12-26 by the owner, subject to lore consistency: "The Convergence" is reserved for the overarching campaign (original fourth, now sixth under the [owner scope amendment](ROADMAP_AMENDMENT_2026-12-27_FIVE_WORLDS.md)), `ROADMAP.md`, "Universe scope".)

7. **Hear the Door.** Stillwater and the Listener hall (reuses the push, pull and leap puzzle). Hessel translates what the hall says. *Decision:* what to do with a way of hearing: keep, share, sell.
8. **Ground Truth.** The Footings pillar. The damper's second heart is round the foot of the pillar; the Floor stands or leaves. *Decision:* hold the pillar yourself or give it to a faction.
9. **The Floor Votes.** All five places. The consequences of chapters 1 to 8 arrive at once: Hand and Choir move, Tarrow calls his debts, Vessa calls a meeting, Hale raids. Dannet is asked what he wants.

**Act IV: The reckoning**

10. **Last Lift Down.** Every faction wants the same lift. Hold it, sabotage it or hand it over.
11. **The Bell.** The Listener hall and the damper, one on each side of the same channel. Three ways to finish it (section 6).
12. **Floor and Sky.** Epilogue and ending, according to what the player kept.

## 6. Three endings

Chosen in chapter 11, shaped by who holds the lead since chapter 1 and by standing earned.

| Ending | What it does | Who gains | Who pays |
|---|---|---|---|
| **The Bell** | The hall is sounded; the Hush is loosed city-wide and the damper is dead | Kindling, Listeners' heirs | The Footings floods; the Floor's homes are lost |
| **The Quiet Treaty** | The damper stays but is licensed and limited; a Floor seat is written into Dominion law | Floor, Dominion | The hall is sealed forever; Hessel with it; Dannet is recorded |
| **The Floor Stands** | The lifts are cut, the underground declares itself, the Syndicate runs the border | Syndicate, Floor | The sky is closed to the player; Kindling and Dominion both lose the city's bottom |

## 7. Companion (personal quest implemented; ambient activity proposed)

**Sprat** (existing NPC, Silt sorter). Chapter 3 recruits; chapters 4 to 11 he is present in underground places with a short reaction line per location. Mechanics, to be built with chapter 3: a follower body with pathing on the existing walk graph, a once-per-minute call-out of what he notices (hidden finds, ambushes), and a personal arc (his mother's strongbox from the tag job, which `G.flags.silt.drowned` already records). Chapter 1 stores `ug.sprat` only as a trust level, set by how the player handled the tag job and the chapter's leads.

## 8. Persistent consequences

All in `G.flags.ug`, a table (added to `TABLES` in `js/saves.js`), plus top-level booleans for merchant gating (`ug_holder_*`).

| Key | Meaning | Read by |
|---|---|---|
| `ch` | Chapter reached (1 to 12) | The job offers, the HUD |
| `leads` | `{tallant, dessa, lusk}`: how each lead was won (`asked`, `paid`, `leaned`, `shown`) | NPC dialogue, ch 3 |
| `ratchets` | `fought`, `paid` or `leveraged` | Footings folk lines, standing |
| `holder` | `kindling`, `syndicate` or `floor` | Chapters 2 to 11, merchants |
| `dannet` | Rescued (shown in the Footings) | Ch 3 and 9 |
| `sprat` | Trust 0 to 2 | Ch 3 recruitment |

Observable effects after chapter 1: Vessa's, Lusk's and Tibbet's stock changes with `holder`; Tallant, Lusk and Dessa greet the player by their own lines for the way each lead was won; lifts are held or run according to the Dominion's alarm; and chapter 2 starts from a different place for each holder.

## 9. Optional and repeatable

Proposed, built after the first chapters: the tag wall (every name found adds a clue and a small gift); lamp rounds with Dessa (repeatable job, one lamp per night); drain patrols for the Choir or the Hand (repeatable, standing-weighted); Hessel's recordings (collectables in the five places that unlock lines in chapter 7); a time-limited price war in the Silt market after chapter 4.

## 10. Milestones

| Milestone | Content | State |
|---|---|---|
| M1 | Chapter 1, persistence, tests | Done, on `main` |
| M1b | Underworld atmosphere and wildlife (section 12) | Done |
| M2 | Chapters 2 to 3 and the companion | Branch implementation; hardware playtest pending |
| M3 | Chapters 4 to 6 and the Annex rooms | Branch implementation; hardware playtest pending |
| M4 | Chapters 7 to 9 | Branch implementation; hardware playtest pending |
| M5 | Chapters 10 to 12 and the three endings | Branch implementation; hardware playtest pending |
| M6 | Side activities, balance, phone playtest | Not started |

## 11. How it is built

Existing Chapter 1 stays in `js/underground.js`. `js/veyra-underground.js` registers subsequent off-board chapters with the same seeded job/checkpoint system and `G.api`. `js/veyra-campaign-rooms.js` and the existing interior builder provide the Quiet Works Annex; the city renderer and surface roads are unchanged. Existing Format-2 slots preserve `ug`, the current job and its checkpoint. Each closing settlement changes Vessa’s stock, and the final epilogue can change the supply route or Footings waterline.

## 12. Atmosphere and wildlife (built)

**Sound.** The underworld has no sky, so it has no wind. `audio.js` has a fourth ambient bed, `underworld` (a low pump hum under water seeping through stone, and slow pipe-creak), chosen in `arrive()` and `spawnAt()` for any `under` or `floor` place, plus single drips at random on the stereo field.

**Wild animals** (`js/wildlife.js`, original creatures, kept to the Footings, the Undercroft and the three deep levels; the sealed interiors have none):

| Creature | What it does |
|---|---|
| Lamp-moth | Sixteen pale flyers orbit the lamps of a place and scatter from anyone who walks through them. Harmless; one instanced mesh. |
| Gutter-skitter | Five low scavengers amble along the walk graph and bolt, along whichever link leads furthest from the player, when someone comes within 5.5 m. One instanced mesh. |
| Drain-hound | One or two per place, each at a den at least 26 m from every lift, door and pad. Rests; watches within 15 m; growls within 9 m; charges within 4.8 m or when shot; bites for 9 (a dash or roll dodges it) up to three times, then breaks off and returns. A `beast` entry in `G.ents` (55 hull), so bolts and the blade hit it; 14 xp. Made fresh, at full health, on every visit. |

The Codex has a Creatures page; each entry is unlocked by seeing the animal. Nothing new is saved: animals are rebuilt on entry. Own `rng` per place, so no layout stream moves. A hound is two draw calls.

**Presentation.** A closing banner for chapter 1 names who now holds the page.

**Not done:** the creatures are not yet part of any chapter (a hound in the Reach that Lusk wants cleared would be the first hook); no hound kill drops anything; no animal in the Silt or the Sump itself; no sound from the moths; nothing is lit differently below the Sump beyond what already existed (the sodium haze).
