# The Convergence: implemented campaign and shared contract

The 2026-12-29 owner galactic expansion directive authorizes the [dormant campaign conversion assessment](GALACTIC_EXPANSIONS.md). Current in-game routing, conditions, outcomes and saved state continue to follow this implemented contract until a separately approved activation.

The [current owner directive](OWNER_SUPERSESSION_2027-01-01.md) makes The Convergence a separate later campaign after Liberation of Veyra, with *The Last of the Jedi* as thematic inspiration for future original narrative development. Its prior first-offer guidance (authorized December 28) and exact implementation/evidence below are historical compatibility facts, not the new opening policy. Default Open World permits independently playing its released content; optional progression sequencing must preserve existing saves and IDs.

Merged to main in PR #254 (`5943ffb`) from branch `feature/convergence-narrative`. It contains the persistence work of PR #253 (checkpoint `1426946`), whose separate contract note is folded into this page. One worker now owns both workstreams. Status and evidence: [bottom of this page](#status-and-evidence).

## Book I of the Long Lane

The Convergence retains its existing Book I identity in [the saga](GALACTIC_SAGA.md) for saved-content compatibility, not the player-facing opening order. One conflict: five worlds each closed the file on the *New Hope*'s people (212, then 213) so as not to have to decide about them. The pilot's stake: the pilot carried the sealed satchel of receipts from Halden to Mas Eyesley, and the carrier's mark on the back of the clearing copy is theirs. It is found in Act I, Odessa and Solo name it, and at the end Wedge writes under it that the same hand brought the ship in.

| Chapter | What it is about, and where it points |
|---|---|
| `cv_arrivals` | The missing ship, Kip, and the pilot's own mark; a public or private route to the ports, then Ashwater |
| `cv_kharuun` | Ashwater signed for water it lacked; the pod and the families; the three other ports, any order |
| `cv_elyndra` | A record written from certainty; Iva Rael and her lamps; a tape that kept running through twelve seconds of something that made no sound; the other ports, then the mist |
| `cv_chandra` | Passengers counted into a vote; the three who live on it |
| `cv_habes` | A welcome nobody attended; the man paid to turn people back; the Lantern Drift |
| `cv_margin` | Corrin Rael's three moved lamps and the dark Ferry lane (`lamp`); the ship; the thirty sick (`rescue`); Marrable is one salvors' rumour |
| `cv_table` | Terms; Marshal Sceld, without a vote, offers beds and asks about the spool (`sceld`); Solo reopens the voyage until midnight |
| `cv_lane` | The crossing, the name for what was agreed, the letters, and a last page about the lanes, which Lantern Section follows |

Threads left for later books are listed in [the saga](GALACTIC_SAGA.md#threads-planted-and-paid). Nothing here names what made the silence.

## Stable identifiers

Save data stores these. Never rename or reorder them; add new ones at the end.

| Job kind | Act | Title | Opens when |
|---|---|---|---|
| `cv_arrivals` | I | The Ship That Arrived | tutorial done: `G.story >= 1` |
| `cv_kharuun` | II | Water, Signed For | `cv_arrivals` done; Warden Roun uses the shared open Ashwater standing point |
| `cv_elyndra` | II | The Kept Observation | `cv_kharuun` done, any order with the next two |
| `cv_chandra` | II | A Head Count | `cv_kharuun` done |
| `cv_habes` | II | The Courtesy of the House | `cv_kharuun` done |
| `cv_margin` | III | The New Hope | all four worlds done |
| `cv_table` | IV | Terms at the Table | `cv_margin` done |
| `cv_lane` | V | The Next Departure | `cv_table` done |

All are ordinary jobs in the `missions.js` runner with `roams: true`, so they work in every zone, use the existing single job slot, and are saved as kind, seed and checkpoint. The number of steps in a job is part of the save contract.

## State: `flags.convergence` (optional, format 2)

```text
{ v: 1,
  heard: bool,                                  // Odessa's call has been made
  done: [job kinds above, each at most once],
  picks: { witness: public|limited|hidden, route: hearing|joint,
           kharuun: families|cistern,  elyndra: open|sealed,
           chandra: count|voices,      habes: crest|plain,
           varrow: spared|driven,      rescue: berth|hold,
           passage: standing|temporary, custody: copies|local,
           oversight: rotating|house,
           lamp: relit|thanked,        sceld: thanked|refused },  // optional, appended for Book I
  tableClosed: true,                            // optional: all three chosen terms finalized at Zenith
  reliefGift: true,                             // optional: New Hope medkit already donated
  first: true,                                  // legacy automatic marker or deliberate acceptance; actual engagement governs guidance
  aside: { job kind: step },                    // only while a chapter is set aside
  resolution: charter|tables|service|stewards|open | null }
```

`lamp` (in the come-alongside step of `cv_margin`) and `sceld` (in the last step of `cv_table`) are saved before their aftermath and are not asked again after a reload. An older finished save lacks both; no signature, ending, escort or line requires them. Each has a contact memory (`sg-corrin`, `sg-iva`, `sg-sceld`, shared with the saga), a letter and a journal note.

Absent, damaged or unknown values read as undecided. `resolution` is only valid once `cv_lane` is in `done`. Nothing in this campaign writes to a local campaign's flags (`kharuun`, `elyndra`, `chandra`, `habes*`, `veyraCampaign`, `ug`, `courtStudy`, `fracturedRoutes`).

## Routing: it leads, it does not lock

**Current bounded opening transition (#704):** tutorial completion grants starting credits as before, but points to Brannik at the Broken Compass and Tamsin’s resistance invitation. The Convergence remains independently available through Odessa after the tutorial; an ordinary accepted chapter now records deliberate guidance. Existing Format-2 `first` and `heard` flags are retained, but alone do not interrupt the opening: existing running chapters, completed chapters, recorded choices, set-aside checkpoints and other actual engagement preserve the former guidance. No released content is locked by this change.

**Historical implemented routing:** the December 28 first-offer decision used guidance and only internal chapter prerequisites. The following table records existing compatibility behavior awaiting modular reconciliation; do not use it to impose the new opening order. The current default Open World policy preserves released content while optional progression mode may sequence approved access.

| Moment | What happens |
|---|---|
| The tutorial chapter ends (`G.story` 0 to 1) | `lead(flags)` sets `convergence.first`. The objective is Odessa's workshop, and she calls on the radio |
| While `guides(flags)` is true (first, and `cv_lane` not done) | The Convergence holds the main objective, including between chapters. Everything else is open: Veyra chapter 2 (Brannik keeps a secondary marker), the Hush chapters, Odessa's journey and every local campaign |
| The player goes to Brannik instead | Chapter 2 begins there and then, and takes the objective. The Convergence waits at Odessa's |
| Between chapters | A dialog asks where to go next, once per finished chapter (and once after loading). On another planet its own campaign keeps the HUD |
| A chapter is dropped at a job board | It is set aside with its checkpoint (`convergence.aside`), the job slot is free, and Odessa resumes it at the same step |
| `cv_lane` done | Odessa offers five leads, and chapter 2 takes the main objective |
| A save from before this campaign, past the tutorial | Never gets `first`. Odessa offers the Convergence beside its own campaign |

`js/convergence-state.js` is pure and safe to import anywhere: `KINDS`, `cleanConvergence`, `readConvergence`, `openKinds`, `convergenceStatus`, `lead`, `hasProgress`, `guides`, `setAside`, `leads`. No local campaign module imports it. A saved chapter that is already finished is not resumed, so its reward cannot be paid twice.

## Rules kept

- No purchase, property, faction, companion, Hush power or fleet is required. Each is at most an optional extra line or shortcut, always beside a free one.
- No permanent stat, power or ship is granted; rewards are credits, experience and existing consumables, each paid once.
- The Hush is never explained. At most a character notices something and does not know what it was.
- Its people are kept as contacts (`flags.rel`, existing system) and each remembers a decision once. After the ending, five to eight letters say what each decision came to.
- **Approved canon** (owner, 2026-12-28), recorded in [CANON](lore/CANON.md): the *New Hope*, Mas Eyesley, Wedge Antlers, Comptroller Solo, Landar Gargorian, Kip Vaylen, Captain Kierten Lore, Hal Horne, Jayna Blolo, Andorstra Thumb and Maulgus Dark. Internal ids keep their first spelling (`cv_margin`, `cv_settling`, `cv-ines`, `cv-varrow` and so on) because saves store them.
- **Dialogue (rewritten 28 December 2026).** All words are in `js/convergence-script.js`; its header says how each main character thinks and talks. A page is `[speaker, line, reply, when]`. `reply` is one button, or a list of `[player's words, that speaker's answer, closing button]`, which rejoins the same path, so it never changes a decision, a reward or a step. `when` shows a line only in a playthrough where it is true, using values the save already holds (`fits` in `js/convergence-state.js`); nothing new is saved. `tests/convergence.mjs` checks that every condition is valid and reachable, that nobody mentions an answer before it is given, and that no two replies share an answer. Keep decision wording in step with `tests/convergence.cjs`.
- **Maelin Tor (a Jedi) and Caldreth (a Sith)** are optional travellers at the table, by owner decision; the limits are in `CONTRACT.md` and `docs/lore/CANON.md`. Emptying `TABLE.visitors` removes them and nothing else.

## Refugee-aid opening and Ashwater checkpoint

The existing first two chapters now state the refugee evacuation, missing passengers, evidence route, and Ashwater family's water needs in the dialogue and objectives. The original ship, characters, chapter IDs, route choices, five endings, rewards, freely accessible local campaigns and established Hush boundaries remain unchanged. The two Ashwater choices still affect the same contact relationships and later signatories. Once the aid decision has been recorded and saved, continuing reads its original response instead of replacing the saved allocation: this extends the existing Act I response-checkpoint guard to `kharuun` without changing the Format-2 contract or number of mission steps.

## Opening investigation and chapter cohesion

The opening now directs the pilot from the missing refugee convoy and Kip’s absence through the three physical arrival records, the tender’s dated evidence and the two existing institutional routes. Wedge provides the public salvage bulletin before the orbit objective: its emergency beacon gives the tender’s location independently of her named, sealed or withheld testimony. The recorder names Ashwater as the next recorded stop, not the ship’s present location. The same seven Act I steps, map marker, encounter and rewards apply to every witness choice. Anwe and Quellan acknowledge the actual public, sealed or withheld witness decision in their next conversation; prior saves with no recorded witness still advance. The journal distinguishes the recorder’s historical evidence from the passengers’ current status and points to the next concrete lead. All eight chapter summaries and key objectives connect the investigation, rescue, terms and eventual return. No chapter, saved choice, step order, rewards, faction gate, contact identity or Hush revelation changed. Native/callback/Format-2 tests cover all six witness/route combinations and the legacy path. Focused software Chromium dialogue witnesses completed the public hearing and sealed joint routes from seeded Act I checkpoints using the actual Use key and visible choices, with the original chapter completed and saved choices retained. `node tests/convergence-witness.cjs limited` uses the verified west standing point at Quellan (east is the clinic wall); all three witness cases are selectable. This is not an unseeded full campaign or physical-device pass.

## Halden arrival tally — PT034

At the final Halden meeting, Wedge's optional passenger-count answer now respects the recorded New Hope relief choice. With thirty evacuees already on Chandra, the original 190-person tally comprises 160 here and thirty there rather than claiming 190 disembarked from the remaining 183 aboard. Holding everyone retains the original answer; older records without a decision use the existing fallback. The other question, all five ending options, original three checkpoints, rewards, and persistent relationships are untouched. Native callback and Format-2 round-trip checks cover both decisions and legacy fallback. Ordinary rendered/full campaign and physical-device acceptance remain outstanding for this text slice.

## New Hope relief persistence — 2026-12-29

Act III now saves the existing optional one-medkit donation and its +3 mercy effect before the acknowledgement. Declining or lacking a medkit leaves both rescue choices available. The committed berth/hold response resumes on Continue instead of opening a second vote; relationship, inventory, chapter rewards and all five existing endings remain unchanged. The new optional `reliefGift` field is cleaned as true-only; older saves remain valid and an unrecorded historical gift cannot be inferred. Native actual-callback/Format 2 evidence in QA; ordinary browser and physical-device verification pending.

## Zenith finalized terms — 2026-12-29

The original three-clause sitting permits unlimited reconsideration before closure. Closing now records a validated optional `tableClosed` receipt before acknowledging the signed world count and explicitly directing the pilot to Comptroller Solo. Continue at the existing table checkpoint resumes that acknowledgment rather than asking for a second agreement. Stale round/session callbacks cannot revise committed clauses; all original ending paths remain valid. No retrospective inference for older saves, reward or campaign lock. Actual native callback/Format 2 verification in QA; ordinary browser/physical evidence pending.

## Status and evidence

Book I rewrite: `convergence.mjs`, `saga.mjs`, `convergence.cjs` (both routes) and `convergence-recover.cjs` pass in software rendering. The input-driven `convergence-play.cjs` runs below predate the rewrite and were not repeated; nor was `convergence-witness.cjs`.

2026-12-28, software rendering, this branch. "Input" means keys, mouse or thumbs, the map's own buttons and visible dialogue buttons only.

| Check | Result |
|---|---|
| `convergence-play.cjs phone b` | **Pass.** One uninterrupted game by touch, 844 × 390: tutorial (254 s of game time), then all eight chapters (1251 s), 0 deaths, every fork answered the second way, ending *Unratified, but Open*. Veyra chapter 2 then opened and Continue restored the record |
| `convergence-play.cjs` (desktop) | **Pass, in segments.** One save from a new game to *The Common Passage Charter*, 0 deaths, exported and imported unchanged between runs. The stops were faults in the test pilot's landing and dialogue handling, fixed as they were found, not in the game |
| `convergence-play.cjs from=... until=cv_lane`, desktop and phone | **Pass.** Final landing, Kip, the naming and the letters on the finished code, then chapter 2 |
| The same after the locks were removed and the names approved | **Pass**, real saves carried unchanged between runs. Phone: a new game, then all eight chapters to *The Renewed Stewardship* (187 s + 1064 s, 0 deaths). Desktop: a new game to *The Bounded Service Compact*, 0 deaths, resumed once after the test pilot kept pressing Land on uneven ground. *Five Local Tables* chosen at the finale of an earlier desktop save. With the two runs above, **all five endings** have been reached by input |
| `convergence.cjs`, both routes | **Pass.** All chapters by direct placement, reload mid-chapter, no other campaign's flags changed, no Hush granted |
| `convergence-recover.cjs` | **Pass.** Death in a fight, loss of the *New Hope*, a dialogue closed half way, a finished chapter in a save, a chapter set aside and resumed, Kharuun's own campaign open to a new player, an older save untouched |
| `convergence.mjs`, `campaign-persistence.mjs`, `onboarding.mjs` | **Pass.** 3072 combinations of answers, five endings reachable, never a dead end |

Neighbouring checks run here and passed: phone and desktop budgets (limits unchanged), `saves.cjs`, `kharuun.cjs`, `elyndra.cjs`, `habes-browser.cjs`, `planet-travel.cjs`, `onboarding.cjs`, `opening-choice.cjs`, `journey.cjs` and `campaign.cjs 2`. `chandra.cjs phone` **fails** ("Hear today's petition" is left behind on departure), and fails the same way on main `bf82afb`, so it predates this branch and is not fixed here. `economy.cjs` likewise fails on both at the same line (67, a Buy button that stays disabled). Both are left to the CI repair work.

`onboarding.mjs` and `act1-full.cjs` were changed because the objective after chapter 1 is now the Convergence. `onboarding.mjs` also checks that chapter 2 stays open, starts when the player goes to Brannik, and takes the objective after the finale. `act1-full.cjs` records the Convergence as over at that point and says so in its output; the full fresh-save run passes with it (exit 0).

The pilot flies and aims better than most people, so difficulty is **not** established: the Act III fight took it 27 s and the final crossing 81 s with the hull intact at the end.

**Not covered:** physical phones and hardware GPUs (all runs use software rendering and synthetic touch events), unfamiliar human players, and controller input.

**Zenith coverage:** Act IV is played natively in the Zenith arrival hall, so no separate fixture is needed. **Assets:** none added. People, ships and materials are existing ones; the reading stands and the table are small shared shapes built in `js/convergence.js`. No plugin output, purchase or paid service was used.

**Files outside the repository:** screenshots and exported saves go to `tests/shots/` (ignored by git); session logs and probe scripts sit in the session scratchpad and are not needed by anything here.
