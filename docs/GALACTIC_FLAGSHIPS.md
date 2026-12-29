# Flagship campaigns and vertical slices

Ten campaigns chosen to lead the [expansion programme](GALACTIC_CREATIVE_DIRECTION.md), and three slices specified closely enough to build. **All of it is [proposed].** No code exists for any of these. Full cast, missions, places, decisions and mechanics for each campaign are in the [catalogue data](data/galactic-campaign-catalogue.json) under the ID given here. A slice reorders and shortens its campaign so that it stands alone in one sitting; where the two differ in sequence, the slice governs the first build. This page holds what the data does not: the moment each one is built around, why it leads, and what it needs first.

## The ten

Order is recommended build order. "New" counts mechanics nobody has written yet; see the [mechanics matrix](GALACTIC_CREATIVE_DIRECTION.md#what-the-game-can-already-do).

| # | Campaign | ID | Family | Frame | New |
| ---: | --- | --- | --- | --- | ---: |
| 1 | Lantern Section | `lantern-section` | Meridian Squadron | present | 1 |
| 2 | Shift of Borrowed Names | `shift-of-borrowed-names` | Lost Institutions | memory | 1 |
| 3 | The Terms of Listening | `the-terms-of-listening` | Hush Academy | present | 0 |
| 4 | The Salt Before Names | `the-salt-before-names` | Ancient Hush | memory | 0 |
| 5 | What Help Costs | `what-help-costs` | Ancient Hush | memory | 0 |
| 6 | The Kindest Fleet | `the-beneficiary-list` | Ascendancy Chronicles | present | 1 |
| 7 | The Last Named Seat | `the-last-named-seat` | Ancient Hush | memory | 0 |
| 8 | The Lamp Line | `the-family-on-paper` | Generational Legacy | later | 2 |
| 9 | Houses Outside the Clock | `houses-outside-the-clock` | The Abyss | later | 0 |
| 10 | A Different Medium | `a-different-medium` | Extragalactic Contact | later | 1 |

**1. Lantern Section.** *Ships are wrecking on lanes that were safe last year, and somebody is lighting the lamps that do it.* The moment: a storm, every beacon false, and six rescue craft switching on their own running lights and holding formation as a coastline. Marrable is not a monster. He knows the sea of space better than the people chasing him, he taught the youngest of them to read signals, and the lines did leave his family on a rock. It leads because the game already flies well, and because a rescue wing gives a reason to launch every single night.

**2. Shift of Borrowed Names.** *Four relief hands who know each other by number are the only crew still under the Foundry on the night the lower mains fail.* The moment: opening the lockers of the dead for dry clothes, and reading the names sewn inside. It is short, linear and frightening, and it lets the player stand inside the event the whole setting mourns without being told its cause. The [prologue](../js/prologue.js) already solved the hard part, which is lending a character and a kit without touching the player's save.

**3. The Terms of Listening.** *The tutor who hired you to find a ruined school's vanished teacher was that teacher.* The moment: each companion describes the same person, and the descriptions do not match until one evening at the ship's table, when two of them do. This is the party campaign, the one that proves companions can carry a story. It needs three people aboard and one new way for them to change.

**4. The Salt Before Names.** *Once in a generation the sea leaves for nine days and a drowned city stands in the air. Every door locks from the outside.* The moment: the first morning, walking down the old tideline with the water a white line on the horizon. The rival, Aurel Stane, is better funded and a day ahead. The answer to the city's death is complete, human and terrible, and involves nobody ancient or mystical.

**5. What Help Costs.** *A famous rescuer saved seven houses. You are walking his road a year later.* The moment: a well he dug, with a gate on it. The argument at its centre, that rescue is a way of owning people, is made by someone he rescued, who is very nearly right. The Dry Year gives it a real place in Veyra's history. It is the most demanding writing in the programme and should follow a shipped party campaign.

**6. The Kindest Fleet.** *She has taken nine ports without a battle, and everyone in them thanks her.* The moment: Sceld's fleet arriving exactly when it is needed, and the player being glad. Three campaigns carry her: this one, The Passengers of Dovetail and The Last Berth, with two more for what she leaves behind. She is the best villain in the catalogue because the player will at some point be saved by her.

**7. The Last Named Seat.** *One person takes in all the noise so that others may have quiet. Then someone kind takes it from them.* The moment: playing the hero of the first act as the tyrant of the second, seen through a door. Three holders, sixty years, one room that changes around them. The room is the budget: a single superb set, dressed three times.

**8. The Lamp Line.** *He put out a lamp to stop a fleet and wrecked a liner with it. He was right about the fleet.* The moment: the last lamp, with the same sum to do and Iva's hand on the switch. Nobody in the family is a villain and somebody is lost in every act. It sets up two generations of later stories.

**9. Houses Outside the Clock.** *Eleven weeks after it left, the voyage came home and would not say why everyone was homesick.* The moment: a stranger's table with a place already laid for Beenra, and the food gone cold in a way that suggests a habit. A small cast, strange harbours, almost no fighting.

**10. A Different Medium.** *What is alive is still. What moves is weather. They are tidying up.* The moment: a station coming apart around you, gently, and the only thing that saves you is not moving. By the end thousands of ships have to do it together. It is last because it needs the most new behaviour and the most confidence, and it could be the best thing in the programme.

**Next in line:** Shore Leave for Hire (the heist), The Spare Flight (the comedy that turns), A Guest For Winter (court and siege), Aldritch Cold Store (base-building) and The Kept Company (horror without a villain).

---

## Slice A: Lantern Section, "Six Lights"

The first evening of the campaign. Forty to fifty minutes. Present frame, player's own pilot and ship.

**What it must prove.** Rescue is as tense as combat. Losing somebody matters. The false-beacon trick can be read by an attentive player before a character explains it.

### What the player does

| # | Beat | Built from | Fails when |
| ---: | --- | --- | --- |
| 1 | **Answer a call nobody assigned you.** Leaving Veyra's orbit, a hauler's crew are on open radio, calm, counting their air. Fly to it. Two of the lamps on the way are lit. One is wrong. | `goTo`, `ringSet`, radio lines | Never. Arriving late loses one of the four crew |
| 2 | **Take them off a turning hull.** Match drift, hold within ninety metres below the speed limit while each climbs across. | The hold-and-recover pattern in [orbital-activities.js](../js/orbital-activities.js) | The hull breaks up; those not yet across are lost, and the slice goes on |
| 3 | **Meet Alis Denn.** She came too, in a craft held together by spite. She has a wing of five who failed certification and wants a sixth who turned up without being asked. | `converse`, `choose` | — |
| 4 | **Fly with them.** A short run through a debris lane with Perr Voss calling signals. The lesson is Perr's: a true lamp breathes, a false one is too steady. | `escort`, companion wing pattern used by Deke's finch | — |
| 5 | **Scene in the hangar.** Perr recognises the hand on the false lamp and says so to Rove, not to you. You may ask, or let it lie. | Dialogue screen, optional cinematic cue | — |
| 6 | **Three calls at once.** A ferry with forty aboard. A wrecker crew in trouble on their own bait. A lamp tender drifting. The section can reach two. The player assigns the wing, then flies one personally. | `multiple-leads` as a choice, `kill` or hold-and-recover by route | The third call is lost, by name |
| 7 | **The coast.** Storm. Every beacon false. The ferry's master will follow lights, any lights. The section forms up and lights its own lamps; the player holds one point of the line while the ferry comes in. Marrable's lead craft tests the gap. Shooting at him moves you off your point. | Formation hold with a drift limit; `kill` available and usually wrong | Off point too long: the ferry strikes, checkpoint at the start of 7 |
| 8 | **A voice on the channel.** Marrable compliments the lights. Then he asks for Perr by a childhood name. | Radio | — |

### Decisions that last

- **The wreckers in trouble.** Rescue them: one, Hale Ossery, later warns the section once, and the insurers stop paying the wing. Leave them: their friends remember.
- **Perr's secret.** Press now and Perr is honest and hurt. Wait and Perr tells Alis first, without you there. Never raising it is an answer Perr notices.
- **Who is lost.** The third call is chosen, not scripted. That person's kit stays on its hook in the hangar for the rest of the campaign.

### Voice

> **Hauler:** Control, this is *Merry Constant*. We have about forty minutes of air, or an hour if Dov stops explaining it to us.
>
> **Alis:** You're not on my list.
> **Player:** No.
> **Alis:** Good. The people on my list are still deciding.
>
> **Perr:** Real ones breathe. The keeper trims it, the flame dips, they trim it again. That one's never needed anybody.
>
> **Marrable:** That was handsome. Six little lamps. I'd have come in on them myself.

### Build notes

- **Scene:** Veyra orbit as it stands, plus one pack-owned storm lane in an empty part of the zone. No existing beacon, dock or trial course moves.
- **New behaviour:** `false-beacons` (lamp entities with a trim rhythm; about one module) and a formation-hold test. Everything else exists.
- **New assets:** one hauler wreck state, one lamp model with a breathing emissive, one hangar corner, five looks from the existing people rig. Follow the fal/Magnific assessment in [AGENTS.md](../AGENTS.md#mandatory-plugin-first-workflow) when that work begins.
- **State:** the pack's own record through `createExpansionStateStore` in [galactic-expansions.js](../js/galactic-expansions.js). Suggested fields: stage, crew saved, crew lost (IDs), wreckers, perr. No base flag is written.
- **Budgets:** the current phone and desktop ceilings in [budget.cjs](../tests/budget.cjs). The storm is the risk: use one screen-space layer and existing weather, no per-particle draws, and never more than eight live craft.
- **Accessibility:** the breathing lamp needs a sound and a HUD tick as well as light. The hold ring must read without colour.

### Accepted when

1. A new save with the pack enabled can start, finish, quit and resume at every numbered beat, on touch, keyboard and pad.
2. With the pack disabled, the same save plays the base game unchanged and keeps the record.
3. Beat 7 can be finished without firing.
4. Beats 1, 2 and 6 can each lose somebody, and the hangar shows it.
5. In a hallway test of five people, at least three spot a false lamp before Perr's lesson is repeated. **(Human test. No automated run can stand in for it.)**

---

## Slice B: Shift of Borrowed Names, "The Lockers"

The whole campaign in miniature. Thirty to forty minutes. Memory frame: the player is Nel Orad, relief hand, shift number 31-7.

**What it must prove.** A linear, story-led campaign can be gripping in this engine. Four people can become a family in half an hour. The setting's worst night can be shown without explaining it.

### What the player does

| # | Beat | Built from |
| ---: | --- | --- |
| 1 | **Dormitory.** Four bunks, four numbers. Somebody has scratched a joke under the shelf. The bell is early. | Sealed-room builder used by [veyra-campaign-rooms.js](../js/veyra-campaign-rooms.js) |
| 2 | **Down.** The lift stops between levels. The orders are to recover pumping gear. The water is already warm. | `goTo`, radio |
| 3 | **First door.** Somebody knocks from the other side. It is not equipment. 40-2 says leave it. 31-9 has already put a shoulder to it. | `interact` with a companion holding the other side |
| 4 | **The lockers.** Dry clothes, sewn names. Each of the four takes one. The player picks from three for Nel, and that name is used from now on in every line and subtitle. | `choose`, name token in captions |
| 5 | **The gallery.** Cross above the furnace as the water reaches it. Steam, falling plate, thirty strangers holding a rope. Push props a beam. Pull brings a boat. | Push and Pull traversal, `escape` clock |
| 6 | **Sera's order.** She was sent to bring back machines. Deck Controller Sull is on the speaking tube, dry and reasonable: those pumps serve forty thousand people. She can still call the night a success. | `converse`; opposition is an argument |
| 7 | **The split.** Two routes. Send two of your four with the children. You will not see that route. You will hear it. | `multiple-leads` as audio only |
| 8 | **One door.** Two hundred people on the far side, and a manual brace that needs weight on it. | Hold, with others stepping up |
| 9 | **Morning.** A clerk with a dry coat asks for numbers. | Dialogue, last choice |

### Decisions that last

- **The name.** It appears on a wall in Keelside in the present, if the pack is on. That is all it does.
- **Who goes with the children.** Whoever does lives. Nobody says so.
- **The clerk.** Give the numbers, give the names, or say there were only three of you, so that one can disappear.

### The Hush

Nel has never heard of it. At beat 5 the noise stops, once, for as long as a breath, and a beam that should have fallen has not. Nobody remarks on it but 31-9, who hums afterwards. No power is named, no meter appears. **The cause of the flood is asked aloud twice and answered neither time.** The [revelation matrix](lore/STORY.md#9-the-revelation-matrix) governs.

### Voice

> **31-9:** What does yours say?
> **40-2:** Doesn't matter.
> **31-9:** What does it say, though.
> **40-2:** *(pause)* "Property of Oswin. Hands off."
> **31-9:** Hello, Oswin.
>
> **Sera:** I have eleven pumps on this sheet.
> **Nel:** I have a woman holding a rope with her teeth.
>
> **Clerk:** Number?

### Build notes

- **Scene:** one pack-owned chain of six sealed rooms, stacked, loaded alone. It does not use or alter the live [Foundry](../js/districts.js) district; it borrows its colours and its sign lettering.
- **Memory kit:** follow `memoryKit` in [prologue-state.js](../js/prologue-state.js): checkpoint-derived, never granted, removed on exit. Generalise that gate in one small shared change with its own review, since the prologue depends on it.
- **New behaviour:** `named-crew-loss` for four people and `multiple-leads` as sound. The water is a moving plane and a damage volume, not a simulation.
- **New assets:** rooms, lockers, one boat, crowd in wet clothes from the existing crowd rig. Thirty people is the visible maximum; the two hundred are heard.
- **Budgets:** one room and its neighbour resident at a time. That should sit far below the street scenes that set today's ceilings; measure it, do not assume it.
- **Content care:** drowning, fire and dead workers. No bodies shown close, no children in danger on screen, a plain warning on entry, and skip on every scene.

### Accepted when

1. Entering and leaving never changes the pilot's inventory, level, ship, position, credits or Hush state. Test by comparing the save before and after, field by field, apart from the pack's own record.
2. Quitting inside any beat resumes in the memory, and choosing *leave* returns to the exact place the pilot was standing.
3. A player who never opens the codex can say what happened and that nobody knows why.
4. The chosen name is right in every caption, including the wall in the present.
5. Every beat works on a phone with one thumb free.

---

## Slice C: The Terms of Listening, "The Same Person"

The opening third of the party campaign. Sixty to seventy-five minutes. Present frame.

**What it must prove.** Three companions with opinions of each other are better than one with an opinion of you. An argument can be a set piece. Attention can be the skill being tested.

### Who comes

| Person | Wants | Won't | Leans between |
| --- | --- | --- | --- |
| **Eira Veld**, tutor | To be judged by someone fair | Teach you anything she says is safe when it is not | Telling and hiding |
| **Jori Fael**, ship mechanic, was fourteen at the school | To hear someone say it was not the pupils' fault | Prove loyalty on request | Leaving and staying |
| **Brother Anselm Coe**, cook, ran its kitchen | Forgiveness, but not to ask for it | Lie to a direct question. Nobody has asked one | Comfort and truth |

A fourth, the eel fisher Runi Sandor, joins after the slice. Coe and Runi are new and provisional, and need the usual name review.

### What the player does

| # | Beat | Built from |
| ---: | --- | --- |
| 1 | **The hire.** Eira meets the player at the Collegium tiers in the rain. She pays in advance, too much. | [Collegium](../js/districts.js), `converse` |
| 2 | **Jori, under a ship.** Recruit by finishing a repair together. Jori describes the teacher: *loud, funny, always late.* | `interact`, field-companion loop |
| 3 | **Coe, at a stall in Keelside.** The Certain are also asking after him, politely, four of them. Talk them off, outrun them, or fight. They never raise their voices and do not stop. | `kill` with calm variants, `evasion`, sway |
| 4 | **First night aboard.** Coe cooks. He describes the teacher: *never late in her life.* Jori leaves the table. Follow Jori, stay with Coe, or watch Eira, who has not touched her food. One only. | Shipboard scene |
| 5 | **The coast school, Elyndra.** The party splits to search: each companion notices different things in the same rooms. | `survey-exploration` with companion-specific finds |
| 6 | **The listening floor.** Three people must each keep one bowl quiet while the player crosses. Any companion who is angry with another cannot do it. Fix it, or cross badly. | Hush verbs, `companion-leanings`; the state from beat 4 decides the difficulty |
| 7 | **Asthe.** He is waiting on the far side with tea. He describes the teacher exactly, with love, and looks at nobody while he does. | `converse`; he offers, never threatens |
| 8 | **The storm run home.** Coe says he knows. He asks what the player will do. Then the engine fails. | `starflight`, `timed-escape`, shipboard scene |

### Decisions that last

- **The empty chair in beat 4** decides who trusts the player with what, and which description of the teacher the player holds when Asthe speaks.
- **Coe's question.** Tell Eira you know. Tell Jori. Say nothing and let the job run. All three keep the whole party aboard for the next act and give it a different temperature.
- **The Certain.** One of the four in beat 3 is Jori's old bunkmate. If hurt, that person is Asthe's best argument later.

### Signs the player can find

Eira corrects a school rhyme nobody has recited wrongly. She knows which stair is broken. She pays Coe's stall debt before they are introduced. On a second playthrough these should be embarrassing.

### Voice

> **Jori:** She used to come in through the window. The door was right there.
>
> **Coe:** I set the clocks by her.
>
> **Asthe:** You are carrying four opinions about whether to sit down. Put three of them on the table. There. Isn't that quieter?
>
> **Coe:** I was asked who rang the bell. Nobody has asked me who told me to.

### Build notes

- **`party-of-three` is the main cost.** [companions.js](../js/companions.js) keeps one follower as `crew.who`, with one set of module-level state. The least risky step is one combat follower as now, plus two who are present at camp, aboard and at set points in each place. Prove the slice that way before touching the follower loop. A real three-person party is a separate, reviewed engineering task.
- **`companion-leanings`:** two bounded numbers per companion, in the pack record, beside the existing relationship value. No global approval bar.
- **Shipboard scenes:** the dialogue screen over a fixed cabin view. No walkable ship interior is needed.
- **New assets:** a ship's table, a coast school of four rooms, three bowls, Asthe and his four. Collegium and Keelside are used as they are.
- **Hush limits:** Asthe's calm is a trained person's habit, not mind control. No companion's thoughts are read. The bowls are earshot only.

### Accepted when

1. Each of the three choices in beat 4 changes at least two later lines and one obstacle.
2. No conversation repeats a line already heard in the same save.
3. Beat 3 has a non-violent route whose reward is not worse.
4. A tester who has finished the slice can say what each companion wants without looking.
5. Relationship and leaning values survive reload, rollback and pack removal.

---

## Shared rules for all three

- These are specifications, not permission. Each needs its own owner go-ahead, branch, canon review of names and places, and the release process in the [expansion specification](GALACTIC_EXPANSIONS.md#activation-sequence-and-planetary-factory).
- Nothing in the running game loads an expansion today. A slice first needs an isolated entry, best placed as an explicit-state [Zenith fixture](ZENITH_EXCHANGE.md) that cannot write a normal save.
- The number of steps in a saved job is part of its contract. Fix the beat count before the first test save exists, and grow inside `stages`.
- **Zenith:** Slice A offers a repeatable lamp-reading drill. Slice C offers a bowl exercise. Slice B is a native exception: a memory of a disaster is not an exhibit.
