# The Convergence: implemented campaign and shared contract

Owner directive 2026-12-28 (UTC): implementation is approved, and The Convergence is the **first major campaign** after the prologue and the essential tutorial. The independent planetary campaigns follow it. This supersedes the "design only / after the five local campaigns" gate in [Galactic campaigns](GALACTIC_CAMPAIGNS.md#campaign-6--the-convergence-design-only); that section's politics, clauses, five resolutions and revelation limits remain the design source.

Branch `feature/convergence-narrative`, base main `bf82afb`. Status and evidence: [bottom of this page](#status-and-evidence).

## Ownership

| Area | Owner |
|---|---|
| `js/convergence*.js`, `tests/convergence*`, this page: story, missions, dialogue, characters | Convergence narrative worker (Claude) |
| Campaign routing (which campaign holds the player first), shared systems, persistence infrastructure, progression, end-to-end QA | GPT-6 Astra |
| Shared files touched here: `js/missions.js` (one registration block and hooks), `js/saves.js` (one table and one clean call), `tests/suite.cjs` (test registration) | Additive lines only; Astra may move them |

## Stable identifiers

Save data stores these. Never rename or reorder them; add new ones at the end.

| Job kind | Act | Title | Opens when |
|---|---|---|---|
| `cv_arrivals` | I | The Ship That Arrived | tutorial done: `G.story >= 1` |
| `cv_kharuun` | II | Water, Signed For | `cv_arrivals` done |
| `cv_elyndra` | II | The Kept Observation | `cv_kharuun` done, any order with the next two |
| `cv_chandra` | II | A Head Count | `cv_kharuun` done |
| `cv_habes` | II | The Courtesy of the House | `cv_kharuun` done |
| `cv_margin` | III | The Patient Margin | all four worlds done |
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
           oversight: rotating|house },
  resolution: charter|tables|service|stewards|open | null }
```

Absent, damaged or unknown values read as undecided. `resolution` is only valid once `cv_lane` is in `done`. Nothing in this campaign writes to a local campaign's flags (`kharuun`, `elyndra`, `chandra`, `habes*`, `veyraCampaign`, `ug`, `courtStudy`, `fracturedRoutes`).

## Interface for Astra

From `js/convergence-state.js` (pure; no engine imports):

| Export | Meaning |
|---|---|
| `KINDS` | the eight identifiers in order |
| `cleanConvergence(raw)` | validated copy, or `null` when there is nothing to keep |
| `readConvergence(flags)` | never null; safe to call from any screen |
| `openKinds(flags, story)` | job kinds that can start now |
| `convergenceStatus(flags, story)` | `locked`, `available`, `active` or `complete` |
| `leads(flags)` | after completion: one `{ world, who, line }` per independent campaign |

Requests to Astra: (1) decide whether Veyra chapter 2 ("Meet Brannik") should wait, or stay as a parallel story marker, while `convergenceStatus` is `available` or `active`. This branch does **not** gate it, so old saves and existing campaign tests are unaffected. (2) Local planet campaigns keep their own HUD unless a roaming job is running; no change is needed there. (3) End-to-end QA of the route from a new game.

## Rules kept

- No purchase, property, faction, companion, Hush power or fleet is required. Each is at most an optional extra line or shortcut, always beside a free one.
- No permanent stat, power or ship is granted; rewards are credits, experience and existing consumables, each paid once.
- The Hush is never explained. At most a character notices something and does not know what it was.
- New names and institutions (the *Patient Margin*, the Settling House, Comptroller Sohl, Lio Varrow, Wick Tamble, Ines Cade, Captain Brume) are **[proposed]** canon until the owner approves the PR.
