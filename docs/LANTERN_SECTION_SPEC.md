# Lantern Section, slice A: implementation specification

**Version 1.2, frozen 2026-12-29.** Codex owns the implementation and this page. Class: [CONDITIONAL](GALACTIC_IMPLEMENTATION_REGISTER.md). Changes after this version get a new number and a line in the [change log](#change-log), and never alter a step ID.

This is an authoring document. It activates nothing. Work starts only when the owner lifts the development freeze and the [gates](#gates-before-any-code) are answered. Lantern Section as the first slice is a working assumption until the owner confirms it.

It replaces the beat list in [flagships](GALACTIC_FLAGSHIPS.md#slice-a-lantern-section-six-lights). Where the two differ, this page is right.

## In one minute

Somebody is lighting false lamps on the night lanes, and ships follow them onto the rocks. You answer a distress call nobody gave you, and end the evening as one of six pilots who have to *be* the lane while a ferry comes through a storm.

**The new verb is light.** Your ship carries a lamp. Light it and the ferry comes to you. Darken it and the ferry stops. Everything in the last battle is built on that one control.

**What it must prove:** rescue is as tense as combat; losing a named person matters; an attentive player can tell a false lamp before anybody explains it.

**Length:** 40 to 50 minutes. **Frame:** present, the player's own pilot and ship. **Combat:** present in three steps, never the only way through any of them.

## Gates before any code

| Gate | Who | Question | Recommendation |
| --- | --- | --- | --- |
| G1 | Owner | Is the freeze lifted, and is this the slice? | — |
| G2 | Dot | Where may an unreleased slice be started? `missions.js` keeps `run`, `advance` and the step factories private, and nothing imports [galactic-expansions.js](../js/galactic-expansions.js) at boot | One lazy hook in `missions.js` that receives the finished definition, reachable only from a test page or an accessible pack. No board, map or contact mentions it |
| G3 | Dot | `flags.galacticPacks` is not in `TABLES` in [saves.js](../js/saves.js). Is a damaged value handled? | Add the key there, with a damaged-save test |
| G4 | Codex | Is a storm on top of six craft, one barge and four raiders inside the phone budget? | Measure before step 08 is dressed. The fallback is darkness and wind sound with no new layer |

## Who owns which files

| Path | Owner | Note |
| --- | --- | --- |
| `js/lantern-section.js`, `js/lantern-section-script.js`, `tests/lantern-section.mjs`, `tests/lantern-section.cjs` | Codex | New. Logic, words, tests |
| `js/missions.js`, `js/main.js`, `js/saves.js`, `tests/suite.cjs` | Dot | One hook, one table key, two test registrations |
| `js/post.js`, `js/weather.js`, `js/space.js`, `tests/budget.cjs` | Codex, graphics | Read only for this slice |

Export `createLanternSection(helpers)` returning `{ id, steps(seed), state }`, in the manner of `createDeadWeight`. Reach the engine only through `G.api` and the helpers passed in.

## What already exists

| Need | Use | Warning |
| --- | --- | --- |
| Steps, checkpoints, retry | `step`, `goTo`, `kill`, `stages` in [missions.js](../js/missions.js) | `steps()` must return the same list for the same seed. Ten entries, always. Put variation inside a step with the `fork` pattern in [convergence.js](../js/convergence.js) |
| Wingmen and ferry that go where told | `still` and `steer` in [convergence.js](../js/convergence.js). The ship AI reads `e.dest` every frame | Private today. Copy the two small functions, or ask Dot to export them |
| Hold alongside something that is moving | First stage of [deadweight.js](../js/deadweight.js): distance and *relative* velocity | [orbital-activities.js](../js/orbital-activities.js) tests absolute speed (90 m, 48 m/s), which is wrong for a drifting hull |
| Raiders | `b.ships('scrapper', 'pirate', …, { target })` | They hunt anything hostile within 2,600 m |
| A ship raiders will attack | Faction `kindling`, as Barge Hesper in [aloftjobs.js](../js/aloftjobs.js) | `civil` ships are hostile to nobody. A `civil` ferry is never attacked, and hitting one costs the player heat and standing |
| Radio, dialogue, choices | `G.api.radio`, `converse`, `choose` | A dialogue closed half way must ask again: use the `ask` pattern |
| Pack record | `createExpansionStateStore(registry).transact` | Returns a new flags object or `null`. On `null`, keep playing and do not claim it was saved |

**New code, all of it:** a lamp (three small states), a hull that sheds panels on a clock, and a ferry that follows lamps. Nothing else.

**Existing trap:** leaving the zone removes every spawned ship and marks it `removed`. Each step must rebuild from its own start when that happens, as `kill` does.

## Where

Veyra orbit, zone `space`. Coordinates are provisional and chosen to stay more than 2,600 m from the Veyra capitals, contract sites and carrier battle that were checked by hand, so that no raider wanders off and no carrier joins in. A test must confirm that against the live registries at build time.

| Name | Position | Use |
| --- | --- | --- |
| Last hail | −5200, 1000, −6000 | Where the hauler *was*. The only marker given in step 01 |
| Lamp Ansel | −6300, 1300, −6900 | True |
| Lamp Bray | −7400, 1500, −8100 | False |
| Lamp Corrow | −7500, 1350, −6600 | True |
| *Merry Constant* | −8600, 1600, −5800 | The turning hull |
| Practice lane | −7000, 1900, −10400 to −9000, 2000, −10400 | Step 04, seven lamps, 330 m apart |
| Storm lane | −12000, 1900, −10000 to −8200, 1700, −5400 (the harbour lamp) | Steps 08 and 09, about 6,000 m |

If a point fails the clearance check, move the point and keep the shape. Raise it on the PR; it does not need a new version.

## The lamp

A lamp is a mesh with a brightness, a sound and a place in the scene.

| | True lamp | False lamp |
| --- | --- | --- |
| Rhythm | Bright 3.2 s, dips to a third for 0.5 s, recovers over 0.4 s. Each cycle varies by up to 12%, because a person is trimming it | Bright 3.6 s, dips to a third for 0.5 s, recovers. Never varies |
| Sound within 600 m | Soft burner hum that catches on each dip | The same hum with no catch |
| Close, within 90 m | Soot on one side, a keeper's initials, a cup on a hook | Clean housing, new bolts, no cup |

- The cue must exist three ways: brightness, sound, and a small tick beside the lamp's marker. With sound off or colour removed, the slice is still solvable.
- Reduced motion lowers the depth of the dip and keeps its timing. No full-screen flashing.
- Which practice lamp is false comes from the seed. Lamp Bray is always the false one in step 01.

**The player's lamp** is a toggle on the ordinary Act control, available from step 04. No new binding.

## The ten steps

Every step is a checkpoint. IDs are permanent. Numbers marked † are starting values for tuning and may change without a new version, if the change is reported on the PR.

### 01 `ls-01-hail` Answer a call nobody assigned you

- **Objective:** *Find the Merry Constant*
- **Starts:** the player is flying in `space`. The hauler's crew are on open radio, counting air.
- **Play:** the only marker is the last hail. Beyond it, two lamps are in sight, Ansel and Bray. Ansel leads to Corrow and then the hull. Bray leads away, to an older wreck.
- **If they follow Bray:** two scrappers† wake. The wreck can be searched for a logbook (discovery D1). Fight, or run: they give up beyond 2,000 m.
- **Third way:** ignore the lamps and home on the radio, which gets clearer as you close.
- **Ends:** within 600 m of the hull.
- **Recovery:** cannot fail. Crew aboard are four; arriving after 240 s† costs one, Dov Harl, who gave his air away. Leaving orbit pauses the clock and resumes it on return.

### 02 `ls-02-turning-hull` Take them off

- **Objective:** *Hold alongside while they cross*
- **Play:** match the drift, within 90 m and 15 m/s relative†. Each person takes 7 s† to cross. Interrupted crossings keep their progress.
- **The turn:** after the second person, the hull sheds its plating on your side. The hatch is now on the far side, in the shadow, and you must fly round and find it by its hand lamp.
- **Alternate ways:** hold close and take them one at a time; or shoot the jammed cargo clamp† to stop the spin, which buys time and drops the hauler's cargo (their livelihood, and they say so).
- **Ends:** everyone alive is across, or the hull breaks at 110 s† after the first crossing.
- **Recovery:** the slice goes on with whoever is saved. If nobody is saved, the step restarts once; on the second time the captain, Ines Tarrow, survives in a sealed locker.

### 03 `ls-03-alis` Somebody else came too

- **Objective:** *Answer the tender*
- **Play:** a battered tender has held a light on the far hatch for you. Dialogue, ship to ship. Three replies, one of them silence.
- **Ends:** the player agrees to fly one lane with them, or says no. Saying no ends the slice politely and leaves the offer open at the same place.

### 04 `ls-04-breathing` Learn what a lamp sounds like

- **Objective:** *Find the lamp that nobody is keeping*
- **Play:** seven lamps, one false. Perr calls the first two and then stops, because he wants to know if you can hear it. Mark one with Act.
- **Alternate ways:** listen; watch; or fly close and look for the cup.
- **Wrong answer:** Perr asks what you saw. Two more tries, then he shows you. No penalty except that he teases you later.
- **Ends:** the false lamp is marked. Perr taps out his own rhythm for you, once, and the player's lamp is unlocked.

### 05 `ls-05-cinder` The hand on the lamp

- **Objective:** *Meet the section at Cinder Dock*
- **Play:** on foot, existing dock. Five people, six hooks on a wall. Perr has recognised the workmanship and tells Tova, not you. You are close enough to overhear.
- **Choice `perr`:** `pressed` (ask him now), `waited` (say you are there if he wants), `silent` (say nothing). All three are played out later.
- **Optional:** if you carry the logbook from D1, Mera reads the name in it. Her brother's ship.

### 06 `ls-06-three-calls` Three calls, two answers

- **Objective:** *Choose who goes where*
- **Play:** the section can reach two of three. You assign one to Alis and the wing, and fly one yourself. The third is lost and named.

| Call | What it plays like | Alternate way | Who is lost if nobody goes |
| --- | --- | --- | --- |
| `ferry` *Saltbox Annie*, forty aboard, drifting towards rocks | Lead it out with your lamp. It is slow and it trusts you | Fly inside the rocks to find the short way out | Mate Corin Aldous, who stays at the wheel. The passengers live |
| `wreckers`, on their own bait and under attack by a rival crew | A real fight, four craft†, in two waves, then a pickup | Draw the rivals off, lose them, come back for the crew | Hale Ossery and Pim Rusk |
| `tender` *Wick*, no engine, falling into the Karrow Belt | A race. Match speed and nudge it with your hull | Shed your own cargo to go faster | Lamp-keeper Osk Tarn |

- **Recovery:** the call you fly can be failed once and retried. Failing twice loses it like the third.
- **Rule:** the same step holds all nine assignments, so the list length never changes.

### 07 `ls-07-hook` The quiet

- **Objective:** *Hang up your kit*
- **Play:** no enemies and no timer, two to three minutes. The hook of whoever was lost has their kit on it. One conversation, decided by `perr`. Then the weather bell.
- **Do not cut this step.** Step 08 only works because of it.

### 08 `ls-08-six-lights` Become the lane

- **Objective:** *Take your place in the line*
- **Play:** every beacon on the coast is false. The five others take fixed posts 1,200 m apart, and the harbour lamp is the sixth post. The ferry is the one from step 06, or the *Second Annie* if that one was lost.
- **How the ferry moves:** at up to 32 m/s† towards the nearest *lit* lamp ahead of it within 900 m, and it stops when that lamp goes dark. It can be hurried or held. The player is in charge of its pace.
- **The player fills the gaps.** A post every 1,200 m is too far for a ferry that sees 900. Light your lamp in the middle of the gap, bring it to you, go dark once it can see the next post, and race ahead to the next gap. There are five gaps: four in this step, the last in step 09. You are always either a light or a hole in the lane.
- **Pressure:** two waves, never endless: two scrappers† at the first third, three† at the second. They want the lamps. A wing lamp that takes too much goes dark for 20 s and has to be covered.
- **Alternate ways:** shoot the raiders; or go dark so they lose you, and light up elsewhere; or, if the wreckers were rescued, Hale Ossery calls out the second wave before it comes.
- **Ends:** the ferry reaches the last post, with one gap left.
- **Recovery:** if the ferry is lost or stopped for 60 s† with no lamp in reach, restart at the start of 08.

### 09 `ls-09-seventh-light` There are seven

- **Objective:** *Bring them in*
- **The turn:** a seventh lamp comes on, in perfect step with yours. It *breathes*. Marrable has been listening. The ferry starts to turn towards the rocks.
- **Three ways to win, all complete:**
  1. **Break the pattern.** Blink your lamp in the rhythm Perr taps out for you at the end of step 04. He does that however many tries you needed. The ferry's master knows a person when he sees one. No shooting.
  2. **Put it out.** Cross the gap and shoot the lamp. Fast, and leaves your own place dark: Hira leaves her post to cover it and is hurt.
  3. **Let Perr answer.** Only if `perr` is `pressed` or `waited`. He calls Marrable by the name he used as a boy, and the lamp wavers for five seconds. If `silent`, the player is not offered this. Do nothing for 30 s† and he does it unasked, leaving the line to do it.
- **Recovery:** the ferry strikes if nothing is done in 45 s†. Restart at 09, never at 08.
- **Ends:** the ferry is inside the harbour lamp.

### 10 `ls-10-name` A voice on the channel

- **Objective:** *Listen*
- **Play:** Marrable, unhurried, compliments the lights and asks for Perr. Then hooks, names and a seat. The slice ends on the sixth hook.
- **Writes:** the outcome record below. No credits beyond an ordinary job, no base standing, no base flag.

## Discoveries

Optional, never announced as a list, and each one changes a line later.

| ID | Where | What it changes |
| --- | --- | --- |
| D1 `ls-d-logbook` | The older wreck behind Lamp Bray | Mera learns where her brother died. She welds your hull before step 08, and says why |
| D2 `ls-d-cup` | Any true lamp, close | The keepers leave cups for each other. In step 10 there is one on your hook |
| D3 `ls-d-scratches` | Behind the housing of the false practice lamp | A child's alphabet of lamp signals. Perr's. If you have seen it, `pressed` becomes a kinder conversation |

## People

| Who | Wants | Will not | Sound |
| --- | --- | --- | --- |
| **Alis Denn** | A rescue wing that outlives her | Sign off a pilot who is not fit | Short. Jokes only when it is going badly |
| **Perr Voss** | To be one of them, not one of Marrable's | Fire on a lamp | Precise about lamps, vague about himself |
| **Mera Pacht** | To know if her weld killed her brother | Weld for a wrecker | Talks to metal more politely than to people |
| **Tova Hern** | Everyone counted home | Say a number she has not heard | Numbers, evenly, and then a very bad joke |
| **Hira Peln** | A command that is real | Abandon a line crew | Formal, warm underneath |
| **Niko Vess** | A plan that survives him being wrong | Share a risk he thinks you cannot carry | Percentages |
| **Teague Marrable** | To be answered, once, by the people who did not turn | Lie. He never needs to | Courteous. He praises good work and means it |

Marrable's case must be strong: *the lines left his family on a rock with a working lamp, and nobody turned.* No line may show him enjoying a death. He is a voice in this slice and is never seen.

### Dialogue to use

These lines are approved in tone. Write the rest to match: spoken, concrete, under 25 words, no speeches about light and darkness.

> **Tarrow:** Control, this is *Merry Constant*. We have about forty minutes of air, or an hour if Dov stops explaining it to us.
>
> **Alis:** You're not on my list. **Player:** No. **Alis:** Good. The people on my list are still deciding.
>
> **Perr:** Real ones breathe. Somebody's trimming it. They cough, they trim it again. That one's never needed anybody.
>
> **Tova:** Six out. I count six. I'm going to keep counting six until one of you makes me a liar.
>
> **Ferry master:** I've got a light. I've got two lights. Which of you is the kind one?
>
> **Marrable:** That was handsome. Six little lamps. I'd have come in on them myself.

**Each step needs:** one objective line, one hint for a stuck player after 40 s, and one line for each recovery. **Each lost person needs** a full name, one detail nobody else would mention, and one person who misses them.

## State

Pack `meridian-squadron-lantern-section`, version 1, in the pack's own record. No base flag is written.

```json
{
  "stage": 0,
  "seed": 0,
  "hauler": { "saved": [], "lost": [], "cargoDropped": false },
  "perr": null,
  "calls": { "flown": null, "assigned": null, "lost": null },
  "finds": [],
  "seventh": null,
  "done": false
}
```

- `stage` is the step index, 0 to 9. `perr` is `pressed`, `waited` or `silent`. `seventh` is `pattern`, `shot` or `perr`.
- Keep IDs, never display names. Reject unknown values and restart the step; never reset the record.
- Write at each checkpoint and at each choice, with one `G.api.save()`. Nothing is granted twice after a reload.
- With the pack off, the base game plays unchanged and the record stays where it is.

**Later campaign work reads:** who is lost, `perr`, and whether Hale Ossery lives. The existing Convergence neither reads nor waits for any of it. The old first-offer assignment is superseded: [current owner policy](OWNER_SUPERSESSION_2027-01-01.md) sets Liberation of Veyra as the opening campaign and The Convergence as separate later content; default Open World does not impose a narrative prerequisite.

## Assets

| Need | First choice | If that fails |
| --- | --- | --- |
| *Merry Constant*, *Wick*, ferries | `freighter`, `shuttle`, `barge` from [ships.js](../js/ships.js), with paint | — |
| Section craft | `finch` with a painted band | — |
| Lamp | One small kit mesh, one emissive, instanced | The orbital beacon ring in orbital-activities, recoloured |
| Broken plating | Kit boxes that leave the hull on the clock | Smoke and a sound |
| Hooks and kit | Kit boxes at Cinder Dock | Existing locker dressing |
| Voices | Text and radio treatment | — |

No purchase and no generated model is needed. If one is wanted later, follow [the plugin preflight](../AGENTS.md#mandatory-plugin-first-workflow). Placement and credit rules apply to anything added.

## Limits

- At most 11 live craft near the player at once: five wing, one ferry, three raiders, two spare for ambient traffic. No more than one bar of new full-screen cost for the storm, measured by Codex.
- No per-frame allocation in the lamp or ferry update. Everything is removed on step end, zone change, death and quit.
- Works on touch, keyboard and pad with the controls that exist today.

## Accepted when

**Logic, in Node (`tests/lantern-section.mjs`)**

1. `steps(seed)` gives ten entries with the same IDs for 100 seeds, and for all nine assignments in step 06.
2. The true lamp's rhythm varies and the false one's does not, over 60 simulated seconds.
3. The ferry advances only towards a lit lamp ahead of it within range, stops when it goes dark, and never moves backwards or passes an unlit gap.
4. Each of the three endings of step 09 is reachable from each value of `perr`.
5. State survives a save and load at all ten stages. A damaged record restarts a step and loses nothing else. Another pack's record is untouched byte for byte.
6. Every coordinate above clears registered capitals, sites and battles by 2,600 m.

**Play, in a browser (`tests/lantern-section.cjs`)**

7. The slice can be finished with no shot fired by the player, except where they choose the wreckers' call and stay to fight.
8. Quit and resume at each step, on touch and on keyboard.
9. Leave the zone in 02, 06, 08 and 09, come back, and continue.
10. Lose somebody in 01, 02 and 06 and find the right kit on the right hook in 07.
11. With the pack off, the existing campaign, saves and Convergence tests pass unchanged.
12. Phone and desktop budgets hold in step 08 under the existing ceilings.

**People, not machines**

13. Of five new players, at least three pick out a false lamp before Perr explains it.
14. At least three of five can name somebody who was lost, an hour later.

13 and 14 need humans. No automated run can stand in for them, and no document may claim them until they happen.

## Build order

Small, separately testable pieces. Stop after any of them and something works.

1. Lamp and rhythm, with tests 2 and 6.
2. Ferry that follows lamps, with test 3. **This is the riskiest idea. If it is not fun with grey boxes, stop and say so.**
3. Steps 08 and 09 in grey boxes with two wingmen.
4. Steps 01 and 02.
5. State and resume, tests 1, 4 and 5.
6. Steps 03 to 07 and 10, with words.
7. Discoveries, dressing, sound, budgets.

## Questions while building

Ask on [the creative direction PR](https://github.com/zwend94/veyra-burning/pull/371). The owner answers questions about feel, words, order and stakes that this page leaves open. Dot answers questions about hooks and shared files. Do not solve a blocked gate by editing a shared file.

## Change log

- **1.2** — Two unclear points in step 09 settled: where the player learns Perr's rhythm, and how the third way happens when `perr` is `silent`. No ID or step count changed.
- **1.1** — Ownership only. The owner moved the implementation backlog to Codex. No step, number or line changed.
- **1.0** — First frozen version. Replaces the eight-beat outline. The player now moves the lane instead of holding still, controls the ferry's pace, and has three ways to end step 09.
