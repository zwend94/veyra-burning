# Player experience audit, 2026-12-24

`main` at `f8e15fc`. No gameplay code changed. Awaiting approval.

## Evidence and limits

- **[O] Observed this session:** one continuous fresh-save run from the title, driven only by input events (`tests/bot.js`, `tests/pilot.js`), with screenshots at objective changes and a log of dialogue, radio and toasts; menu screenshots (title, map, character, pause, a townsperson's dialogue); mission 7 rerun from its start.
- **[T] Test result:** `shop.cjs` passed and `campaign.cjs 7` passed this session. Anything else cited is from `QA_REPORT.md` or `HANDOFF.md`.
- **[I] Inferred** from source, documents or judgement.

Nobody played this. Enjoyment, game feel, responsiveness, audio and difficulty for a human were not measured. The bot reads objective markers, does not read text, and never spends points or shops. Its times are lower bounds, not human times. Touch, gamepad, mission 8 (not rerun), side quests and the deep places were not seen this session.

## The first session

| Point | Bot game time | What happened [O] |
|---|---|---|
| Title | 0 | Strong: large title over a warm, dense skyline, four clear buttons. |
| Start | 0 | Odessa 21 m away, clear objective. A random townsperson held the first "E Talk to" prompt. Tall figures crowded the camera. A banner reads "You are Carnivorous. It is a family name." |
| Flying | 16 s | Dead Weight begins, with device-aware control prompts. |
| 5 min | 300 s | Chapter 3 done or nearly: Dead Weight, the Canopy, a cantina fight (one death), orbit, docking. Level 3. |
| 15 min | 900 s | Chapter 7, about 6,500 cr, level 8 or more. Convoy, three relays, Court heist, shield generators. |
| 19 min | 1150 s | Stopped by the run's time limit inside the Meridian after four deaths, level 9. Mission 7 alone then passed with no deaths [T], so the cause is not settled (game, pilot or carried state). |
| 30 min | not reached | [I] A human is slower and would likely be mid to late story. The story is the whole directed experience; after it come board jobs and side systems. |

## By area

| Area | Assessment |
|---|---|
| First impressions, motivation | [O] Good look and writing voice. The opening job is a delivery for a repair bill. [I] The stakes (Dominion, Kindling) arrive only in chapter 2, and the player is given no personal goal. |
| NPCs, dialogue | [O] Short, funny, distinct voices; some choices show Calm or Fury. Townsfolk offer the same menu (talk, work, give, rob, leave). [I] Choices colour replies and alignment more than events. |
| Missions, pacing | [O] Varied early (catch, shoot, hide, escort), then mostly talk, go, destroy, report. Chapter 3 is fly up, dock, talk (74 s, no opposition). Chapters 2 to 5 took 74 to 115 s each. |
| Combat | [O] Works by input; kills give credit and salvage toasts; a shield-trooper tip appears. [I] No prompt teaches dash, weapons, medkit, blade or cover. Feel and responsiveness: not measured. |
| Flight, exploration | [O] Flight is the most distinctive thing seen; the sky and city read well. A dozen or more distance markers cover early flight. The map lists many districts. [I] The story gives little reason to visit most of them. |
| Commerce, inventory | [T] Buy, sell, stow, reload and compare districts pass. [O] Screens are clear. [O] The story run never needed them; "Hold full" appeared in salvage toasts with no advice on what to do. |
| Progression | [O] Reached level 9 without spending a point or changing anything by hand. The level toast does not say the screen is on `I`. [I] Level changes little (`HANDOFF.md`, structural gap 4). |
| Factions | [O] Four standing bars; toasts such as "The Dominion: wary". [I] Little consequence beyond prices, some checks and customs (`HANDOFF.md`, gap 3). |
| Freedom | [O] Sky-taxi, waypoints, rooms for sale, robbery options exist from early on. [I] Freedom is wide but unsignposted. The job broker, Ledger-9, is never part of a story step. |
| Replayability | [I] Trade, warrants, pit, cards, races and contracts exist, but the story does not introduce them and none changes with level or standing. |
| Why continue | [I] The city, flying, the humour, frequent small rewards. |
| Why quit | [I] Story ends quickly in the same rhythm; rewards do not matter; side content goes unfound; a hard fight or broken quest with nothing pulling the player back. |

## Ten highest-impact deficiencies

Effort: S about one session, M two or three, L more. Cost is a rough guess in Sonnet usage, not a measurement.

| # | Deficiency (basis) | Impact | Effort | Depends on | Est. cost |
|---|---|---|---|---|---|
| 1 | Nothing beyond flight is taught or signposted: foot combat, character screen, medkit, weapon swap, job board, shops [O, I] | High | S | none | $3-5 |
| 2 | Progression has no pull: points and gear are ignorable, level changes little [O, I] | High | M | 1; `HANDOFF.md` queue 5 | $8-12 |
| 3 | Side content is invisible to a story player: no handoff to jobs, quests or places [I] | High | S | 1 | $3-5 |
| 4 | Story is short and settles into one shape; chapter 3 is empty travel [O] | High | L | none; saves store step numbers, so steps cannot simply be inserted | $20-35 |
| 5 | Unproven content and fights: three quests or journey, deep levels, interiors not seen to pass; mission 7 deaths unexplained [O, T] | High if broken | M | none; `HANDOFF.md` queue 1-3 | $8-15 |
| 6 | Weak personal hook in the first minutes [I] | Medium-High | S | none | $2-4 |
| 7 | Faction standing has no felt consequence [I] | Medium | M | 5; `HANDOFF.md` queue 4 | $8-12 |
| 8 | Money has nothing to aim for: about 6,500 cr idle by chapter 7 [O, I] | Medium | M | 2 | $5-8 |
| 9 | Feedback pile-up: chapter banner plus four or five toasts and radio at once; crowded flight markers [O] | Medium | S | none | $2-4 |
| 10 | Little reason to replay or keep playing after the ending [I] | Medium (late) | L | 2, 7 | $15-25 |

## Dead Weight: refine

Keep it. [O] It ran end to end by input with no deaths, in about 100 s of bot time, teaching matching speed, shooting, evasion and leading in turn, with a character who is easy to remember. Replacing or expanding it would spend effort on the part that already works best.

Refinements, all small:
- Show only the objective and nearby markers while it runs.
- Give one line of stakes early (why the Dominion impounding a turnip hauler matters to this pilot).
- Mark the success visibly; credits do not move until Marsh.
- Check the "lost your lights" message, which was already showing when the last leg began, and have a person judge it. Touch opening remains unrun.

## Proposed milestone: "Know what you can do"

Covers 1, 3 and 9, plus the small Dead Weight refinements. It makes the existing game reachable before building more of it.

1. Device-aware prompts in the style of `js/hints.js`, once each, at the moment of need: first fight (aim, dash, weapons), first low health (medkit), first level (`I`, spend a point), first full hold (sell).
2. After chapter 2, an optional nudge and map marker to Ledger-9; after chapter 4, one to a side quest. No new story steps, no save format change; "seen" flags in `G.flags`.
3. Fold chapter-end rewards into one summary and queue other toasts.
4. Declutter markers during the flight lesson.

**Done when:** a new input-only test shows each prompt once and not again after reload; `opening`, `deadweight`, missions 1-2, `saves` and `map` pass; screenshots at desktop and phone size are reviewed; a person plays the first 15 minutes, which is the only real check of whether it helps.

**Estimate:** $4-7, one to two sessions (a guess).

**Graphics branch:** `origin/feature/art-halden` changes `js/city.js`, `js/districts.js`, `js/core.js`, `js/looks.js`, `js/urban.js` and a few lines of `js/main.js`. The milestone should stay out of the first five and merge after it, or keep its `main.js` edits minimal. Nothing on that branch was checked out or changed.

**Next after that:** item 5 (settle the unproven content), then items 2 and 8 together.
