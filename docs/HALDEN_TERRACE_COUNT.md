# Halden Terrace: The Count at the Door

**Status: recovered design / unassigned future local jobs. Not implemented or playable.** The previous proposal assumed an Act I aftermath. That timing and epilogue revision are superseded by the [January 1 owner directive](OWNER_SUPERSESSION_2027-01-01.md): Veyra is the opening operational center, Rogue/Wraith Squadron-inspired originals lead the opening campaign, and The Convergence follows later. This package does not set the campaign chronology, require an old ending, rewrite dialogue, or unlock anything.

The original detailed cast, dialogue, outcome table, interface proposals and historical evidence remain in [the preserved #687 design](https://github.com/zwend94/veyra-burning/blob/a697dd79/docs/HALDEN_TERRACE_COUNT.md) and [#694's original head](https://github.com/zwend94/veyra-burning/blob/1ab5a6b860ace011c0be995c294a7f817356018e/docs/HALDEN_TERRACE_COUNT.md). They are research/design inputs, not approved canon or gameplay requirements.

## Reusable local premise

Families displaced by a disruption struggle to access Halden ration services. A clerk, an unofficial stamp maker, traders, and a family each have a different reason to care about whose records count. This is a small civilian investigation and resource-access story; it can fit occupied Veyra during the new opening or a subsequent reconstruction chapter **only once the narrative lead selects a compatible trigger**. All proposed names and roles are provisional. Reuse real Halden locations and existing characters where compatible with the revised cast, not their historical names or identities as binding canon.

Potential existing interaction anchors: Broken Compass, Brannik, Night Bunks, Job Exchange, Ledger, Hot Broth, Saltroot by the Crate, Croy's Corner Store, Odessa's repair bay and the Halden arrivals desk. The provisional family, stamp maker, and local clerk can be authored through the existing NPC contract. Confirm placement, access, naming and applicable campaign state from actual current source before registering any of them.

## Three independent future job slices

All names, IDs, gates, flags, rewards, and dialogue concepts are **proposed**. Use ordinary job slots, deterministic steps from the job seed, genuine interactions, and native death/reload checkpoints rather than synthetic quest completion.

| Job | Offer and prerequisite | Interactive steps (CP = checkpoint) | Proposed persistent result | Reward shape |
|---|---|---|---|---|
| A Place on the Roll (`terrace_roll`) | Compatible local intake/cantina offer once the approved campaign content gate allows the package | 1 Hear the family's need (CP); 2 find the family at a real lodging; 3 escort them to a working service counter (CP); 4 let the clerk examine the stamp | `roll` | Modest credits/XP, no automatic faction standing |
| Second Stamp (`terrace_stamps`) | Job Exchange or compatible investigative NPC once `roll` is complete | 1 Collect three evidence marks in any order, bit field `stamps` 0..7; 2 compare them at a reader (CP); 3 deduce the source, re-askable if wrong (`named`); 4 locate the stamp maker and decide the die's future, or defer the decision | `stamps`, `named`, then `die`; optional `list` | Credits/XP; a chosen, approved consequence applies once |
| Who Keeps the Door (`terrace_door`) | Counter or local contact only after the die is resolved | 1 Return to a public service queue (CP); 2 settle the stamp maker's accountability; 3 if appropriate, resolve a separate local repair obligation | `ambery`, then `door` if applicable (historical design field names retained for comparison only) | Modest credits; forgiveness need not pay a reward |

No offer is required to be present yet. The narrative/architecture coordinator must choose the content gate and assign a stable mission registration before implementation. Never use `flags.won`, a hardcoded old act number, a fixed old chapter event, or an epilogue rewrite just to activate the package. No new save keys or state tables are added by this document.

### Outcomes and persistence contract

The meaningful tradeoff is access to provisions versus disclosure and responsibility. The player can propose returning the die to a legitimate authority, using it for eligible displaced families, destroying it and arranging an accountable community solution, or disposing of it for personal benefit. These are fictional civic dialogue outcomes, not an implementation of forgery or real-world wrongdoing. Map final factions, prices and rewards only after canon and balance review; no global polity change, forced occupation outcome, or automatic campaign unlock.

- Respect informed family consent about listing their identity. Preserve the selected outcome and allow a later visit to acknowledge it.
- Reuse ordinary job failure/retry, single active job, stale callback rejection and once-only reward handling.
- Proposed versioned optional state: `roll`, `stamps`, `named`, `die`, `list`, `ambery`, `door`. A cleaner must reject damaged/out-of-order state: source named only after all evidence, decision only after source named, family listing only when the applicable disposition was chosen, and later repair only after an applicable accountability result. Existing Format-2 saves without this table must behave identically.
- If the narrative lead approves a local price/standing/relationship effect, use existing bounded commerce and faction hooks and once-only receipt authority. Never add a parallel economy or write other campaign state. No prices, rewards, faction standing or relationship changes are approved by this register.
- Use truthful conditional dialogue, public notices and environmental details based on the result only when verified and approved; avoid changing shared liberation post ownership or disturbing current merchant and NPC work.

## Existing original catalogue techniques

The historical #694 research mapped mechanics (not story or copied dialogue) to current [original galactic catalogue entries](data/galactic-campaign-catalogue.json). These are optional reusable design patterns, not a choice of campaign or order:

| Need | Existing original catalogue entry | Reusable pattern |
|---|---|---|
| Off-register service | `the-counter-that-stayed` (act of `lost-institutions-route-below-the-number`) | A desk keeps serving people absent from a register |
| Shift roles | `shift-of-borrowed-names` (lost-institutions) | A replaced roster identity leaves a trace |
| Trade investigation | `no-quarter-on-paper` (meridian-squadron) | Check markings and provenance before trusting stock |
| Service allocation | `the-wards-that-waited` (meridian-squadron) | Access managed through a queue, not just an exposition scene |
| Accountability | `the-partition-of-commons` (second-republic) | Separate offices answer for their own records |

The original correction remains: `charter-after-appointment` is an ancient-hush act entry, not a second-republic campaign, and is not required here. Use the chosen future campaign's actual approved canon and modular registration; do not force these catalogue families into the opening.

## Implementation gate and acceptance

This is a reusable future-job specification, not a plan to immediately activate the design. Verify existing functional Halden services and navigation in actual source first. Coordinate the narrative trigger, current cast, environment mount points and commerce/ambient file boundaries with their owners before implementation. Reuse [mission and save contracts](../CONTRACT.md), existing native job, dialogue, shop, faction, persistence and map mechanisms; do not require a parallel mission engine.

Before marking a future slice implemented: exercise ordinary fresh/old-save progression at its approved content gate, all deterministic checkpoint resumes/retries, wrong and correct evidence answers, deferred choice, every permitted result, once-only rewards/standing, service interactions, save/reload/zone exit, desktop/touch input, and an unaffected campaign/commerce regression. No changes to story order, shared file ownership, or required tests are authorized here.

**Recovery evidence:** #694 originally had a text-only old Act I epilogue change and proposed job table. The historical syntax/campaign/save test results applied to that old runtime revision, not to any new local job. The current reconciliation retains only the design in this document and leaves current main mission source unchanged. No gameplay, browser or physical-device pass is claimed.
