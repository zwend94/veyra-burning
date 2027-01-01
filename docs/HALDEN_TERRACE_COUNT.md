# Halden Terrace: The Count at the Door

**Status: proposed narrative design. Nothing here is implemented, integrated or verified in the game.**
Implementation waits for approved NPC, commerce and infrastructure interfaces
([#680](https://github.com/zwend94/veyra-burning/issues/680); see [interfaces](#interfaces-needed-before-implementation)).
Every new name, line, identifier and number below is **[proposed]**.

## Premise

The Iron Meridian has burned. The relays are dark and the Dominion's central command has come apart with its flagship, but
its regional garrisons and occupation forces still hold their posts. Some patrols went home, some went quiet, and some asked
Brannik for work (the Act I ending, `js/missions.js`). The district posts stay as Act III content. The water still arrives, because the Meter is the only body
that knows how to allocate it ([STORY Act III](lore/STORY.md)). Allocation follows the roll. Families who came up on
the Sump lift have no line on it, so they have no ration stamps. Somebody on Halden Terrace has been giving them
good ones.

The question is small and local: **who keeps the count on this terrace, and who gets to read it?** The package does not choose
a government for Veyra, take a district, or decide anything that Act III or The City Beneath decides.

Themes and where they live:

| Theme | Carried by |
|---|---|
| Political instability, contested civic authority | Meter counter, Kindling organiser, traders' door list; amber or violet district posts (read only) |
| Displaced civilians | Marrit Oude's family, who came up on the Sump lift |
| Military veterans | Former corporal Ambery, ex-garrison ration clerk, now asking for work |
| Dominion loyalists | Clerk Pardoe, who believes the count is what stops another Dry Year |
| Resistance network | Tamsin, who sees the die as a key to the mains |
| Black market | Dapper Sool's bad forgeries; a buyer for the good die |
| Propaganda | The Meter notice against the chalk reply |

## Source technique map (original catalogue entries only)

`docs/data/galactic-campaign-catalogue.json` has no *Aftermath* entry. The techniques below come from existing original
entries. Only the mechanic is borrowed; no plot, cast or beat is carried over. Each entry's own review still governs it.

| Need in this package | Catalogue entry (`id`, family) | Technique taken |
|---|---|---|
| A counter kept open after hours for people the count does not list | `the-counter-that-stayed` (act of `lost-institutions-route-below-the-number`) | A desk that keeps serving off the register |
| Hired hands identified by shift, not name | `shift-of-borrowed-names` (`lost-institutions`) | Crew known by roster position; a replaced name shows in the record |
| Goods with unclear provenance on a nervous landlord's shelves | `no-quarter-on-paper` (`meridian-squadron`) | Trade that a buyer must check by its marks |
| People shut out of a service while its stores burn | `the-wards-that-waited` (`meridian-squadron`) | Access rationed by an office's own queue |
| Several offices each blaming the next for the same shortfall | `the-partition-of-commons` (`second-republic`) | A public record that each party must answer for its own entry |

Correction of an earlier draft: `charter-after-appointment` is an act-level entry of `ancient-hush-common-ledger-of-roads`,
not a `second-republic` campaign, and is not used here.

## Timing and compatibility

- All missions, choices and outcome lines require `flags.won` (Act I complete). No chapter, step list, checkpoint,
  `G.story` value or Act I choice changes.
- Optional, like other side work: nothing blocks, gates or outranks the story, Convergence, First Watch, the Veyra campaign or
  The City Beneath. It uses the ordinary side-job slot and offer flow and never replaces an active job.
- It never writes `flags.posts`, `flags.veyraCampaign`, `flags.convergence`, `flags.arc`, First Watch flags or
  `flags.quests`.
- No appearance, mention or new knowledge for Ivo Serrat, Mara Tesk, Edrin Valech or the Measured Horizon. The
  [prologue](PROLOGUE_HANDOFF.md) is historical and the present player does not inherit it ([VALECH](lore/VALECH.md)).
- No Hush content, ancestry or revelation.

## Places and people

Existing places only: the Broken Compass (Brannik, Tamsin), Odessa's repair bay, the Sable Clinic, the Job Exchange
(Ledger), Quill Arms, Croy's Corner Store (`s_halden`), Hot Broth and Saltroot by the Crate (Halden shutter shops),
Night Bunks, the Lift Nine service notice and the Halden arrivals desk.

| New person | Who they are | Why they are not a villain |
|---|---|---|
| **Marrit Oude** | Mother of two; her family rode a Sump-lift hauler to the Long Patience, then came back down when the carrier's sleeping space went to the wounded | Wants food without putting her children on a list the Court can read |
| **Wend Ambery** | Former corporal, Halden barracks ration clerk; kept his die when the garrison broke up | Fed people the roll could not see, and knows he had no right to |
| **Clerk Pardoe** | Meter career clerk running a folding counter near the arrivals desk | Has seen what unallocated water does to a district |

Ambery was rostered for Patrol Six on the night of the Broken Compass (chapter 1) and stayed behind with a fever. He
says so once, without accusing anyone: *"My name was crossed out and somebody else's written in. I still have the
roster. I don't know why."*

## Missions

Each is a job module in the existing `createX(helpers)` shape (`jobs`, `deeds`, `npc`, `services`, `offers`). Job
kinds: `terrace_roll`, `terrace_stamps`, `terrace_door`. Step lists are fixed, and choices are read from saved state,
never from closures. No combat.

### 1. A Place on the Roll (`terrace_roll`, offered by Brannik)

1. Brannik: *"There's a family on my back step. Not a complaint. The step's just taken."* (checkpoint)
2. Find Marrit Oude at the Night Bunks. Her family was on the haulers of First Blood (chapter 3): *"You flew outside
   the window. My girl counted your passes. She got to six and fell asleep."*
3. Go with Marrit to Pardoe's counter. Pardoe: *"A line needs a sponsor address. A bunk is not an address. I did not
   write that. I do have to read it to you."* (checkpoint)
4. Marrit shows the stamp she was given. Pardoe turns it over, looks at it too long, and says it is good.

Reward: modest credits, XP. No reputation change.

### 2. Second Stamp (`terrace_stamps`, investigation)

1. Collect three stamps in any order: Hot Broth's till, Saltroot by the Crate, Croy's Corner Store. Each keeper adds
   what they saw. Saved as a three-bit field.
2. Compare them on Ledger's reader at the Job Exchange. Two are Dapper Sool's work: ink run, crooked rim,
   *"collectibles"*. The third is struck from a real die with a garrison serial, and counted twice, the way the
   barracks counted doors. (checkpoint)
3. Name the source: **Sool**, **Pardoe**, or **someone who held a garrison die**. A wrong answer is corrected by
   the evidence (Sool cannot strike a serial; Pardoe's counter die has a Meter mark), with no penalty; ask again.
4. Find Ambery at Odessa's bay. Odessa: *"He asked for work. He strips a seal the right way. That's all I asked him."*
   Ambery admits it and puts the die on the bench. **Choose, or "Not yet":**

Bounty state does not matter: Sool is only described, never required, so this works whether or not his warrant is done.

### 3. Who Keeps the Door (`terrace_door`, offered after the die is decided)

A short return visit. The queue at the counter or the Compass door shows the outcome. Settle Ambery, then the broken
door from chapter 1.

## Job specification (docs only, not implemented)

Step lists are deterministic from the job seed and keep no closure state, so a reload rebuilds them (`js/missions.js` save rule). A job's checkpoint (`cp: true`) is the point a death rewinds to.

| Job | Offered by | Gate | Steps and checkpoints | Saved on completion | Reward |
|---|---|---|---|---|---|
| `terrace_roll` | Brannik (`brannik`) | `won`, no `roll` | 1 Brannik hears the family (cp); 2 find Marrit Oude at the Night Bunks; 3 walk her to Pardoe's counter (cp); 4 Pardoe checks her stamp | `roll: 1` | Modest credits and XP; no standing |
| `terrace_stamps` | Ledger at the Job Exchange | `roll: 1` | 1 collect three stamps in any order (bit field `stamps`, 0..7); 2 compare on Ledger's reader (cp); 3 name the source, re-askable until right (`named`); 4 find Ambery at Odessa's bay and decide (`die`, or "Not yet") | `stamps`, `named`, then `die` | Credits and XP; `die` choice applies its standing once |
| `terrace_door` | Pardoe's counter, after `die` | `die` set | 1 go to the Compass queue (cp); 2 settle Ambery (`ambery`, only after a `vouched` or `reported` answer); 3 settle the broken door (`door`, only after `vouched`) | `ambery`, `door` | Credits; `door: forgiven` pays nothing |

Failure: none beyond the ordinary death rewind. Nothing here requires combat or a fight. A job is refused while another job is active, and a stale callback is dropped when the flag table it was opened against has changed, as `js/first-watch.js` does.

## Decisions and consequences

### The die

| Choice (`die`) | What happens | Persistent consequence |
|---|---|---|
| **Return it to the Meter** (`meter`) | Marrit is asked first whether her family is listed (`list: listed` or `unlisted`). Her answer is kept either way | Listed: they draw stamps; Dominion standing +4. Unlisted: die returned without names; Dominion +2; the Compass pot feeds them |
| **Give it to Tamsin** (`kindling`) | The Kindling strikes stamps for people the roll misses | Kindling +5; Halden food counters ×0.95; Meter posts a forgery warning |
| **Break it; keep a list on the Compass door** (`broken`) | Brannik and the traders sponsor families by name, held by them | Traders +5; Halden food counters ×1.05 while the terrace carries the cost |
| **Sell it** (`sold`) | A Sump buyer pays 600 credits | Syndicate +5; food counters ×1.08 while every stamp is checked twice; Marrit's family stays off the roll and the Compass still feeds them |

Standing uses `addStanding` (Kindling and Dominion already move against each other). Prices use the existing commerce
price hook, limited to its ±15%, for Halden food counters only. No choice removes a shop, service, mission or ending.
Tamsin gets one once-only relationship event on the Kindling or Dominion choice.

### Ambery (`ambery`)

- **Vouch for him** (`vouched`): he stays at Odessa's bay and later offers his severance for Brannik's door.
- **Tell Pardoe** (`reported`): he goes to a hearing at the counter; Odessa says she held his place on the bench.
- **Let Marrit decide**: she vouches after `listed`, `kindling` or `broken`, and reports him after
  `unlisted` or `sold`, when her family still has no stamp. The saved value records her decision, so later lines
  treat it as `vouched` or `reported`.

### The door (`door`, only if vouched)

Brannik accepts the money (`paid`) or tells Ambery to keep it (`forgiven`): *"The door was never the expensive part."*

## Merchant conversations

Short, optional, one-per-visit lines in each keeper's existing chat. Trade is unchanged apart from the price row above.

| Keeper | Before the decision | After (by `die`) |
|---|---|---|
| Brannik | "I've fed people with worse paperwork. Never this many." | meter: "Pardoe counts my bowls now. He's polite about it." · kindling: "Tamsin's stamps. I take them. I take a lot of things." · broken: "Door's full. I've started on the frame." · sold: "Somebody got paid. Wasn't the pot." |
| Croy | "Stamp's a stamp till the reader says otherwise." | meter: "Reader likes them again." · kindling: "Two kinds of good stamp. I keep two drawers." · broken/sold: "I look at every one twice. Sorry. Everyone does." |
| Quill | "Uniforms sell me their badges. Low numbers go first." | any: "Your corporal didn't sell his. Odd, for a man with no pay." |
| Sable | "Clinic doesn't ask for a line. It asks where it hurts." | meter listed: "The little one has a number now. She's still got a cough." · otherwise: "Still no number. Still a cough." |
| Odessa | "Anyone who can count fasteners can work here." | vouched: "He counts them twice. I've stopped arguing." · reported: "Bench is still his. I said so." |
| Ledger | "Vacancy: sponsor. Duties: exist at an address." | any: "Listing updated. Status: contested." |

## Faction encounters

- **The queue** (during `terrace_door`). Two former troopers hold the line for Pardoe: *"Order is shelter. It rained on
  us too."* Talk only: ask what they were paid, or stand in the queue with the family. No fight, no patrol response.
- **Tamsin at the booth** (before the die): *"A stamp die is a mains key with a smaller handle."* After `meter`:
  *"Listed. I hope the Court reads slowly."* After `kindling`: *"Now we're an office. I hate it already."*
- **Pardoe** (after `kindling`/`broken`): *"I will report a die in unauthorised use. I will also report that the
  people using it appear to be hungry. Both are accurate."*
- **Sump buyer** (only if the player asks about selling): no named new faction; the money is offered and nothing else.

## Public broadcasts

The opening already has propaganda: the **Court address** plays on Halden until `flags.won`
(`ADDRESS` in `js/lines.js`, scheduled by `js/main.js`), then stops, and an existing ambient line says the old Court
speaker is now wired to the service desk. The package answers that silence: whoever keeps the count gets the speaker.
The Court address itself is unchanged.

New rows for the existing ambient story list (`js/ambient-stories.js`), Halden only, conditioned on saved state. Quiet
dwell, combat and caption rules already apply.

| Id | Speaker | Line | When |
|---|---|---|---|
| `terrace-meter` | Meter counter · Notice | "Allocation follows the roll. Bring your line, or bring someone who has one." | `won`, no `die` |
| `terrace-chalk` | Chalk on the lift housing | "Count us or don't. We're still drinking." | `won`, no `die` |
| `terrace-listed` | Halden arrivals desk | "Roll amendments are posted at the counter. Check the spelling of your own name." | `die: meter` |
| `terrace-warning` | Meter counter · Notice | "Stamps struck outside a Meter counter will be examined. Please keep them dry." | `die: kindling` |
| `terrace-door` | The Broken Compass · Door | "Sponsors wanted. Write small. There's a lot of us." | `die: broken` |
| `terrace-sool` | Across the terrace | "Dapper Sool says the market's ruined. Somebody's been selling good ones." | `die: sold` |
| `terrace-speaker` | The old Court speaker | "Citizens of Halden Terrace. This is still on. Somebody please tell us how to turn it down." | `die` set |

## Environmental storytelling

Needs the infrastructure interface; no collision beyond registered providers, no new assets required.

- A patched panel on the Compass door (the chapter 1 damage), chalked **DOOR: PAID BY** with the space left blank
  until `door` is set.
- A folding counter and a short queue beside the arrivals desk; queue length follows the `die` outcome.
- A small notice board at Night Bunks: *STAMPS ACCEPTED* with the last word struck through, then restored.
- The Compass door list (`broken`), and a violet collar badge Ambery leaves on Odessa's bench (`vouched`).
- Halden post colours stay owned by liberation. Lines may note the barracks is amber (`flags.posts.halden & 4`),
  never change it.

## Opening-campaign echoes (optional, read only)

Two ambient lines between chapter 2 and Act I's end, so the later story has roots: *"Brannik's door is leaning on
something. Lean somewhere else."* and *"Lift families are sleeping under the cable. Mind your feet."* The ambient list
currently receives flags only, so these need the story index passed in: one read-only argument. Skip them if that is
not approved. They add no mission, marker, flag or radio call.

## Reuse map and saved state

| Need | Existing system |
|---|---|
| Offers, steps, checkpoints, resume | side-job modules like `js/quests.js`; `missions.js` merge |
| Dialogue and choices | `converse`, `choose`, job `services` |
| Standing, relationship, notes | `addStanding`, `relations.nudge`, `journal.note`/`unlock` |
| Rewards once | `commerce.grant(reward, onceKey)`, keys `terrace:*` |
| Prices | `commerce.priceHooks` |
| Broadcasts | `ambient-stories.js` |
| Persistence | Format 2, optional `flags.terraceCount` via `saves.registerSavedTable` |

```js
flags.terraceCount = { v: 1, roll, stamps /* 0..7 */, named, die, list, ambery, door }
```

The cleaner drops damaged or out-of-order fields: `named` needs all three stamps; `die` needs `named`; `list` only
with `die: 'meter'`; `ambery` needs `die`; `door` needs `ambery: 'vouched'`. No save format change. Saves without the
table load unchanged; builds without the module keep it untouched.

## Interfaces needed before implementation

| Interface | Smallest shape needed | Owner today |
|---|---|---|
| NPC | Place a named, conditional character at a registered Halden spot with an existing look, with removal on zone or save change, and talk options, without editing `js/districts.js` | none approved |
| Commerce | A per-counter conversation hook for existing shutter and corner-store keepers; confirmation that a `priceHooks` entry scoped to Halden food counters is supported | commerce worker ([#680](https://github.com/zwend94/veyra-burning/issues/680)) |
| Infrastructure | Mount points for a door panel, counter, queue and notice boards; a working route from Halden spawn to them | [#682](https://github.com/zwend94/veyra-burning/pull/682) draft; route fix with lead |
| Integration | One merge line in `js/missions.js`, suite and CI registration | integration lead |

## Implementation order and acceptance

1. State and cleaner with a Node test: every choice order, damaged data, once-only rewards and standing.
2. The three jobs using existing NPCs and counters as stand-ins where needed; no shared-file edits outside the lead.
3. New people, environment and broadcasts as interfaces land.

Accept when, on the integrated build: fresh and Act I saves show nothing new before `won`; each job resumes from each
checkpoint after reload; every `die`/`ambery`/`door` path persists across save, reload and zone change with no repeated
reward; skipping the package leaves the story, Convergence, First Watch, Act III and existing side jobs as they are
(run `tests/saves.mjs`, `first-watch.mjs`, `prologue.mjs`, `veyra-campaign.mjs`, `convergence.mjs`,
`campaign-persistence.mjs`); and touch and desktop can finish every path.

## Verification evidence (design revision, not implementation)

- `node --check --input-type=module < js/missions.js`: passes after the Act I ending text change.
- `node tests/veyra-campaign.mjs`, `node tests/saves.mjs`, `node tests/campaign-persistence.mjs`: exit 0 on `c435e38`.
- `node tests/suite.cjs --tier=1 node-shop-portal node-commerce node-factions node-crisis node-civilian-depth node-saves node-veyra-campaign node-convergence`: 9/9 pass on #687 head `a697dd79`, the parent of this stack.
- Browser regression and Halden budgets are delegated to GitHub Actions. Required PR checks for #687 await owner approval (#680 audit).
- Not verified: any Halden mission, NPC, merchant or broadcast described above; none is implemented.

## Questions and resolutions for the integrator

1. **Name collision (resolved in this PR, coordinating with commerce/#684).** `js/shop-portal.js` previously used `Mara` and `Ivo` in its Halden keeper pool beside prologue's Mara Tesk and Ivo Serrat (and Habes's Ivo Dask); replaced with original names `Kora` and `Tavin`.
2. **Home district labels (resolved in this PR, coordinating with lead).** `js/missions.js` (`NPC`), `js/journal.js` (`CODEX`), and `docs/lore/CHARACTERS.md` now align `quill` and `sable` to `'halden'`, matching their live placement in `js/districts.js`, `js/merchants.js`, `js/crisis.js`, and `js/civilian-routines.js`.
3. **Patrols and Act III posts (resolved by owner decision).** Dominion posts stay as Act III content. Act I's ending text (`js/missions.js`, chapter 7's `Veyra Unbound` choice) now says central command fractured while regional garrisons and occupation forces still hold their posts. Text only: missions, progression, saves and the Act I campaign are unchanged. `js/veyra-campaign.js` still requires clearing posts in six districts after `flags.won`.
4. **Roadmap / Aftermath catalogue fit.** `docs/data/galactic-campaign-catalogue.json` has no *Aftermath* reference entry. The technique table above lists the original entries used. This remains a district side package and activates no catalogue campaign.
