# Hush: authoritative gameplay and narrative index

This is the implementation entry point for the owner-approved Act I/Hush expansion (27 December 2026). [The Hush](lore/THE_HUSH.md) remains the authoritative mythology; [canon](lore/CANON.md), [history](lore/HISTORY.md), [characters](lore/CHARACTERS.md), [story revelation matrix](lore/STORY.md#9-the-revelation-matrix) and [open secrets](lore/SECRETS.md) retain their authority. Do not duplicate them.

## Design boundaries

The Hush is an absence approached through attention, not an innate energy source; the original traditions came from pump crews. Its origins are unsolved. Existing interpretations, ancient sites and lost cultures may disagree, but no encounter proves the cause, first builders, the identity of H, the third verse or any other protected mystery. Its practices move, quiet, sense and lend; no creation, resurrection, mind extraction, possession or foresight. The established Calm/Fury distinction describes tempo, not moral worth. Lore proposals may be introduced as competing beliefs, never silently made universal fact.

The Dominion's expanded hierarchy and Lord Malek are owner-approved and partly implemented in checkpoints D–G; the existing Valech biography and Act II/III continuity remain. Malek must be an original recurring supreme authority whose relationship to the Quiet Office, practitioners and Valech is narratively established, not a generic copied villain. He cannot be permanently defeated in Act I. Proposed detailed history is not a new Hush revelation.

## Checkpoint A: expanded discipline system

Source: `js/hush-disciplines.js`, `js/powers.js`, `js/rpg.js`, `js/player.js`, `js/rpgui.js`. All techniques use existing skill points, prerequisites, alignment dormancy, focus, cycle/cast controls, effects, physics and RPG serialization. No separate leveling, save format, collision engine or controller.

Eleven original usable techniques remain: Push, Pull (also manipulates loose objects), Listener's Leap, Sense, Long Second, Mind Sway, Quiet Shell, Mend, Pacify, Crush and Chain Arc. Deep Breath remains passive. Nine additional actions bring the action-technique catalogue to 20.

| Technique | Purpose | Prerequisite | Focus/rest |
|---|---|---|---|
| Borrowed Stride | Temporary ordinary foot pace, no aim-speed change | Leap, level 4 | 22 / 15 s |
| The Falling Thread | Temporarily checks downward speed, no upward flight or bypass of collision | Leap, level 5 | 25 / 16 s |
| Closed Interval | Calm, one nearby hostile briefly interrupted; boss window bounded | Long Second, level 7 | 28 / 12 s |
| The Impatient Shelter | Fury, temporary exposed damage reduction; distinct from a finite shell | Deep Breath, level 8 | 34 / 18 s |
| Make Room | Fury, bounded non-damaging room-making; no civilian targets, line-clearness and footing rules | Push, level 9 | 36 / 14 s |
| Lend a Breath | Calm, transfers existing hero health to a wounded visible ally, preserves a reserve | Mend, level 8 | 16 / 12 s |
| The Returned Margin | Spends a remaining shell, recovers less focus than recasting takes | Quiet Shell, level 10 | 8 / 18 s |
| Cool the Hand | Quiets existing weapon heat; no ammunition or other resource creation | Deep Breath, level 5 | 23 / 15 s |
| Remember the Step | Recovers an exhausted dodge while grounded and not in another dodge | Leap, level 6 | 18 / 16 s |

Three ranks strengthen each newly added technique. Existing keys T/Z, gamepad and touch Cast/Next continue to select learned active powers; no default activation, no cast before awakening. Temporary effects clear on reset, death, zone or mode changes, and go dormant where alignment no longer applies. No save migration: ranks use the existing bounded RPG parser. This does not yet provide a complete revised Act I training cadence, additional environmental puzzles or a rebuilt mission sequence. The cross-axis pairs address the lore's standing request: protection through Fury, interruption through Calm.

**Zenith coverage:** shared progression is already galaxy-wide; techniques use ordinary runtime play rather than special station mechanics. Combat/instinct restrictions in safe zones remain. Do not bypass those or write test progression to ordinary saves. Test technique effects in the existing explicit-state Halden browser fixture and ordinary mission route, not a new showroom engine.

## Checkpoint B: six original stillblade forms

The present-day Common Frame now appears as forged steel on the Hollow plinth after all three completed Echo conversations; the same model is used in hand and Gear. Legacy saves retain their earned blade and equipped forms; alternate or historical ribbon forms remain unchanged. In the original frame system, existing blade and grip slots continue to hold keystones and interchangeable grip fittings. The optional equipment **frame** adds a mechanical form; frames are physical items in the existing pack, purchase, crafting, storage and persistence systems. They are stocked at the native Sump, Foundry and Collegium merchants and the established Zenith Gallery Outfitters after the blade is earned. Odessa's existing bench offers the five additional frame recipes, with level and story requirements.

| Form | Game identity | Frame visual |
|---|---|---|
| Common Ribbon | Original balanced legacy profile | Existing flat ribbon, unmodified |
| Split Refrain | Four quick cuts; reduced reach and timed guard latitude | Two short ribbons on independently animated hands |
| Counterpoise Staff | Two-directional sweep; slower recovery and reduced pursuit | Extended grip with original opposed flat ribbons |
| Bracket Guard | Forgiving timed guard and broader guard orientation; slower draw, shorter reach | Asymmetric ceramic braces and offset luminous fins |
| Canting Reed | Single-target work and strong timed answer; narrow coverage | Curved instrument handle and narrow swept ribbon |
| Ballast Slab | Weighty short sequence, stronger broad heavy cut, slower recovery and stricter guard | Wide tapered luminous sheet, reinforced chassis |

The shared Blade skill tree still applies; frame practice advances three bounded ranks from actual successful attacks and timed guards (never awarded simply for equipping). Rank benefits are modest and class-specific. The Gear screen exposes the five original amber/teal/material-adjacent palette options, gated by story/level. Violet remains the NPC Silencer identity. Shape changes use the existing procedural character rig/motion and shared ribbon geometry, not external assets or paid generation. Only per-instance dynamic trails are disposed on change; cached shapes are bounded, and no extra character meshes mount until their form is equipped. Native gear merchant/bench use and Zenith outfitter placement satisfy the gameplay integration requirement without a new showroom or unsafe combat in public safe areas. More bespoke downloadable GLB item-exhibition variants are still planned, not claimed.

The equipment frame is stored by the existing Format-2 extension alongside other optional slots; old saves with no frame keep the original Common Ribbon, and no existing gear item or campaign identifier is replaced. Mastery and appearance are bounded fields of existing RPG stats.

## Checkpoint C: fresh-game Act I interleaving

The 27 December owner directive supersedes the earlier optional-lines-only direction for **new games**, not existing save interpretation or revelation boundaries. Actual main mission IDs/step numbers/rewards remain. A new optional `flags.act1` route record uses the existing nested checkpoint runner, sanitizes damaged fields, and is set only on a fresh start at chapter 0; previously saved legacy routes remain playable verbatim.

| Revised chapter | Original chapter | Added playable material |
|---|---|---|
| Awakening | Grease and Gravity | Existing delivery and Ibb choice; listen at Marsh's Glasshouse bowl, the Hush finds the player, then face the brass tongue and actually Push. Existing resources, camera, control and checkpoint. |
| The First Blade | The Broken Compass | Existing recruitment, patrol and Tamsin's route. Main story waits for the **original full** Tollo/Hollow calling, including echoes, blade and return. A single story marker redirects to the calling and suppresses duplicate HUD objective. Existing independent quest rewards are not paid twice. |
| The Mentor | Break Atmosphere | Existing flight, dock and Varro briefing. Listen or act: Tollo's recorded lesson grants one bounded starter skill rank via existing learning (or a skill point if already mastered), remembers relationship and philosophical tempo. |

Further chapters are described in checkpoints D–E below. New first-time tutorial points mobile players to the existing More touch tray. The original progression is retained for saved campaigns; existing legacy automation remains explicitly run as legacy, while revised-route tests cover new substeps and actual input. No Hush origin, ancient builder, Silencer identity or protected secret is disclosed.

## Next checkpoints

1. Verify actual ordinary input and effects on desktop and touch; measure progression and save/Continue across existing campaigns.
2. Verify the six implemented form models, individual animations, input, commerce and mastery in rendered desktop and touch scenes. More bespoke original assets and natural campaign acquisition remain open.
3. Introduce Malek's character and conflicted authority, while preserving Valech and revelation conditions.
4. Reconcile the eight existing Act I chapters to owner-approved Awakening, First Blade, Mentor, Dominion Hunter, Lost Sanctuary, Forbidden Knowledge, Apprentice and Lord Malek objectives. Preserve IDs, old checkpoints, credits and branch continuity; no forced rewrite of later acts.
5. Integrate mission training, philosophical choices, companion reactions, discovery locations and return progression. Verify the entire eight-chapter fresh save and older compatible slots before release.

**Current status:** branch source implementation checkpoints A–E; deterministic evidence and remaining browser/hardware gates in [QA](../QA_REPORT.md). No merge or deployment.

## Checkpoint D: The Dominion Hunter and The Lost Sanctuary

Act I chapter 4 follows the original refugee convoy and Deke debrief with a local, named Examiner Renn duel aboard the existing Long Patience. Departing/despawn cannot advance it. Chapter 5 keeps the three relay objectives and Varro debrief, then returns the player to Tacet House: talk to Ilse, use actual facing/range-gated Push at a training post and Pull at the sounding bowl, and choose custody or sharing of contradictory archive observations. Existing route, rewards, step IDs and save compatibility are retained. [Malek and the Vow](lore/MALEK.md) records the owner-approved leadership amendment, ordinary institutional continuity and protected mysteries. No direct Valech encounter, no answers to the Hush's origins. Named anchor coordinates reuse the existing deck and metro geometry, pending any parent masterplan adjustments.

Verification: exact C hosted [run 52187441319](https://github.com/zwend94/veyra-burning/actions/runs/52187441319) passed legacy and new Hush desktop/gamepad and mobile, both ordinary-input revised Awakening branches with walking, aim, Push and Continue, no page errors. D deterministic route 7/7; focused Tier 1 6/6 (syntax, relations, saves, Veyra campaign, Veyra geometry, Act I route). D rendered encounter and sanctuary acceptance pending.

## Checkpoint E: Forbidden Knowledge, The Apprentice and Lord Malek

| Revised chapter | Existing chapter | Player-facing additions |
|---|---|---|
| Forbidden Knowledge | Black Cargo | Moth offers three distinct custody/learning choices after the original Court codes, pursuit and return. A saved decision affects alignment and relationship; one point goes through the existing prerequisites for Long Second, Mend or Crush, with no forced skill bypass. |
| The Apprentice | Belly of the Beast | Named original practitioner Fen is encountered on the actual Meridian deck after the original guards. At halfway resolve he changes from guarded, slower cadence to more open, quicker cadence; only the first phase is bounded at half resolve. Departing restores the encounter and cannot count as victory. |
| Lord Malek | Meridian Falls | Actual local briefing-table in-engine projection uses the existing procedural rig, original bracket ribbon, bounded materials/resources and cinematic director (subtitles, skip, reduced motion, checkpoint). Three responses are saved independently of cinematic presentation. Original fleet battle and reactor remain; final Varro callback remembers Malek and the earlier witness choice. Malek is not permanently defeated. |

All eight revised chapters are now implemented under the original IDs for fresh games. Exact old saves do not infer new history. Supported narrative routes still require actual original objectives. Mutually exclusive added choices and each local checkpoint are sanitized in Format 2. Unresolved Hush origins, Silencer origin and Valech's first direct Act II encounter remain unchanged. Canon and character authority: [Malek](lore/MALEK.md). At checkpoint E, ordinary-input acceptance was pending; see current final acceptance below rather than treating that historical checkpoint as the present status. Procedural actor and blade models are not externally generated GLBs; original licensed procedural assets are reused where external services were unavailable/unapproved.

Verification: route fixtures 11/11, focused Tier 1 6/6 (syntax, save, Veyra campaign, Veyra geometry, cinematic core, Act I route). New hosted targeted fixture script exercises ordinary walking, NPC interactions, actual cast buttons, both named encounters, Malek's skipped cinematic and independent choice. Actual browser jobs must pass separately before claiming those results.

## Checkpoint F: a first ribbon taught through action

Fresh-route What the Noise Hides retains its original seven calling checkpoints and acquisition/reward. The plinth now offers the existing Common Ribbon frame once when there is space (no forced replacement of an equipped frame, no pack-capacity bypass), then a real ordinary-input drawn light-cut and held-guard practice at the same place. Mastery practice thereafter uses the existing frame and ordinary successful hits. Tollo's natural return conversation offers the existing unlocked amber or teal tone or keeping the current one; his choice is persisted and never changes alignment. The existing salvage encounter, journey and rewards remain. Legacy calling saves keep their unmodified route; the revised tutorial extends only optional saved nested state.

Exact E [hosted run 52188823962](https://github.com/zwend94/veyra-burning/actions/runs/52188823962) demonstrated ordinary NPC mentor and Moth decisions, touch HUD action/skip and consequential Malek choice, projection release, ordinary walking and combat against both original named practitioners with Fen’s second stance, all these steps passed with no page errors. Desktop Malek choice browser step failed on a mouse click to the Next button: `plate panel` intercepted pointer events. This is preserved, not counted as pass; diagnose the actual visible dialog and retest. Sanctuary step still running at this checkpoint. F focused deterministic Tier 1 **5/5**, including route 11/11, forms, save and Veyra campaign. New staged desktop/touch First Blade training and full revised calling browser jobs are registered but not yet executed.

### Checkpoint G — evidence-led presentation and navigation corrections

E ordinary sanctuary route reached Ilse but the direct post marker led the walker into the great hall wall. The new training entry/exit and archive entry are real named doorway points, not teleports: guide the player through already-open passages before displaying the precise cast target; require the proper room, actual focus and aim. The Malek cinematic now closes safely back to ordinary gameplay, then requires explicit normal interaction to make a saved decision, avoiding automatic overlapping pointer restoration. This also separates skipped presentation from actual consent. Actual E screenshots demonstrated the projection was too distant and overlapped its table's bright existing ring; the new projection hovers higher, has a closer authored rail, visibly lit original blade, independently disposed materials and an original short synthesized electronic cue. Malek mentions examiner Valech indirectly in his existing scoped Meter role, without moving the first direct encounter or revealing protected lore. F staged blade test set the calling completed before the fixture ran; corrected only the fixture's starting state. G deterministic 5/5; rendered rechecks pending.

### Checkpoint H — successful targeted rendered acceptance, whole-route test

The exact G evidence run passed all five targeted browser steps after the historical failures: ordinary local Tacet route/casts/decision; desktop and touch blade acquisition, cut, held guard and teal tone; desktop and touch Malek's visible projection, skip and separate choice. Exact F full revised calling passed by ordinary inputs including the original salvage (one recovered death) and the new actual lesson and main story gate. [QA](../QA_REPORT.md) links exact runs and reviewed screenshots. The G touch cases use real touch action controls with keyboard-assisted route walking; H adds actual touchscreen thumbstick and drag input for new local acceptance. Full uninterrupted revised Halden-to-Act-II route and final Continue is a separate opt-in browser test, not assumed from staged fixtures; all original mission and dependency gates remain.

### Checkpoint I–J — current-main reconciliation and durable consequences

The isolated source branch reconciles actual main including the #111 native asset placements; only documentation conflicts needed manual preservation. Integrated I passes all 62 deterministic tests, pure touchscreen local blade/sanctuary/Malek (actual thumbstick and drag) and the 69-scene phone resource gate at the unchanged budget. Full fresh ordinary-input run remains separate. J makes Moth's evidence choice affect existing syndicate/Kindling standing in addition to alignment and trust; refusing or questioning Malek is witnessed by Varro and affects existing Kindling/Dominion standing, while deferral does not. These are one-time consequences under the existing saved choice guard, not a new standing faction. Nine optional cinematic memories use the existing earned-states registry: mutually exclusive Ilse, Moth and Hale recollections and one cross-world Hadda comparison. Hale's cue cannot appear until the actual later Valech hearing has occurred; Hadda's requires both the local Kharuun campaign outcome and witnessed Tacet observations. Legacy saves do not infer them. No protected myth is explained, no reward is emitted. Focused J 7/7; actual later-cue playback still requires browser evidence.


### Current acceptance (00:59 UTC Dec 28, checkpoint X)

The implemented eight-chapter route has passed genuine same-character ordinary input from a fresh Halden start through the final `story=8`, `won=true`, followed by actual Continue preservation, via the N/T/V unmodified earned-save sequence. [Final hosted V](https://github.com/zwend94/veyra-burning/actions/runs/52197985053) verified all authored history flags and no duplicate payout/page errors; [QA report](../QA_REPORT.md) holds exact save hashes, tests and screenshot references. Current main-reconciled deterministic 64/64, 202 static modules, prior 69/69 strict desktop and phone budget scenes, six desktop/touch forms and local touch chapters. Independent uninterrupted fresh driver failed deep-city flight to the Sump after actual Awakening; same mission completed in the saved route. No full end-to-end touch or physical-device performance acceptance, commissioned GLBs, final art polish, merge or production claim. Preserve protected revelations and existing compatible saves. Release coordinator owns exact combined merge gates.

### Prologue memory kit — separate temporary introduction

Ivo’s earlier Kharuun run borrows a standard ribbon and the brief capacity to Push or Pull only after genuine physical ground arrival. The grounded walk/defend/listen checkpoints reconstruct that temporary kit and full focus on retry/Continue; flight, landing before touchdown and films do not expose it. The actual Halden protagonist starts with neither capability. No permanent Hush, blade, inventory, learned skill, mastery or campaign award is granted by the prologue, and Mara’s relay goodbye returns the loaned ribbon. The Act I Awakening and First Blade calling remain the authoritative permanent progression. Native canonical exception to Zenith exhibition: the memory kit is intentionally not a transferable item or replayable sandbox reward.


## Halden Listening Court — public attention practice
The Listening Court is a living public Listener learning site attached to Halden Terrace's surveyed north street (x232). It does not replace the Hollow or Tacet House, reveal their secrets, teach a new technique, or alter the awakening/First Blade route. Keeper Neret and student Sivi offer the repeatable three-chime quiet circuit: physically walk to each chime, interact, stay still until its interval settles, and continue. Movement interrupts only that interval; departing, death or loading cancels it. No currency, XP, alignment, skill, unlock, inventory or save writes. All seven existing Listener GLB types are reused in a bounded deck, nave, courtyard, tower, practice and archive with static collision/procedural fallback. Location-specific sanctuary exercise is a Zenith native exception; public dialogue uses the existing UI.
