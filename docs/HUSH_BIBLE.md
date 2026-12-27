# Hush: authoritative gameplay and narrative index

This is the implementation entry point for the owner-approved Act I/Hush expansion (27 December 2026). [The Hush](lore/THE_HUSH.md) remains the authoritative mythology; [canon](lore/CANON.md), [history](lore/HISTORY.md), [characters](lore/CHARACTERS.md), [story revelation matrix](lore/STORY.md#9-the-revelation-matrix) and [open secrets](lore/SECRETS.md) retain their authority. Do not duplicate them.

## Design boundaries

The Hush is an absence approached through attention, not an innate energy source; the original traditions came from pump crews. Its origins are unsolved. Existing interpretations, ancient sites and lost cultures may disagree, but no encounter proves the cause, first builders, the identity of H, the third verse or any other protected mystery. Its practices move, quiet, sense and lend; no creation, resurrection, mind extraction, possession or foresight. The established Calm/Fury distinction describes tempo, not moral worth. Lore proposals may be introduced as competing beliefs, never silently made universal fact.

The Dominion's expanded hierarchy and Lord Malek are an owner-directed **future implementation**; the existing Valech biography and Act II/III continuity remain. Malek must be an original recurring supreme authority whose relationship to the Quiet Office, practitioners and Valech is narratively established, not a generic copied villain. He cannot be permanently defeated in Act I. Proposed detailed history is not a new Hush revelation.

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

## Next checkpoints

1. Verify actual ordinary input and effects on desktop and touch; measure progression and save/Continue across existing campaigns.
2. Extend existing stillblade systems with genuinely mechanically distinctive classes, original art (the established flat ribbon, never a copied rod), upgrades and mastery. Reuse existing equipment/save/data rather than duplicate inventories.
3. Introduce Malek's character and conflicted authority, while preserving Valech and revelation conditions.
4. Reconcile the eight existing Act I chapters to owner-approved Awakening, First Blade, Mentor, Dominion Hunter, Lost Sanctuary, Forbidden Knowledge, Apprentice and Lord Malek objectives. Preserve IDs, old checkpoints, credits and branch continuity; no forced rewrite of later acts.
5. Integrate mission training, philosophical choices, companion reactions, discovery locations and return progression. Verify the entire eight-chapter fresh save and older compatible slots before release.

**Current status:** branch source implementation checkpoint A; deterministic evidence and remaining browser/hardware gates in [QA](../QA_REPORT.md). No merge or deployment.
