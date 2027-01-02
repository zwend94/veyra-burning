> **Archived 2026-12-24.** Sections cut from `ROADMAP.md` because they describe the game as it was when the roadmap was written, not the plan. Where they can be checked, the current state is in `HANDOFF.md`. The statements below are the planner's own: items 1-8 of the gaps are largely answered by work since (character growth, melee and powers, saves, offline play and more), and the "not verified" notes no longer hold: the suite has run in Chromium here since.

## What existed at the start (from reading the code)

- **World:** 5 walkable districts (Halden, Glass Market, Sovereign Court, Canopy Gardens, the Sump) on a streamed endless city; orbit with a station, a carrier, a dreadnought, 2 frigates, 3 relays, a wreck and an asteroid belt; three walkable ship interiors.
- **Play:** on-foot shooting (3 guns sharing heat, dash, boost pack, pulse charge), flight (5 player vehicles, missiles, barrel roll, skip drive), a 0-5 wanted level with line-of-sight hiding, 3 specialist ground enemies.
- **Content:** 8 story chapters ending with the dreadnought's destruction; 11 side-job types; world events (mugging, distress call, skirmish); 22 named characters; shops for 6 upgrade tracks (3 tiers each), 3 ships and paint; trading in 4 goods; diner, dice, medic, bribes.
- **Presentation:** generated music (title, calm, combat), synthesised effects, day/night, rain, a post-processing pass, 3 quality levels with automatic downgrade; keyboard and mouse, gamepad, touch.
- **Tests:** a Playwright suite that plays every chapter through input events and checks pictures and triangle counts against a baseline.

## The biggest gaps

1. **Nothing to do after chapter 8.** The story ends and no new systems open. This is the largest retention problem.
2. **No character growth.** No experience, levels, skills, gear or inventory; upgrades are six linear price ladders.
3. **No melee and no powers.** The requested hero fantasy does not exist yet.
4. **Choices do not matter.** One reputation number, one branch (join now or later), no consequences.
5. **The world is thin between the five districts.** Streamed towers cannot be walked; the deep levels are empty; traffic cannot be hijacked; townsfolk have no routines.
6. **Saving keeps only the chapter number.** A longer game needs mid-chapter saves, slots and versioned migration.
7. **Feel and onboarding:** no difficulty setting, key rebinding, hit-stop, photo mode, achievements or statistics.
8. **Loading depended on a CDN** (fixed in phase 0). With jsDelivr unreachable the game shows its failure screen. No offline play.

## Not verified while planning (historical)

- I could not play the game: the browser in this environment cannot reach jsDelivr, so the page stops at its "could not load" message. Every judgement above comes from the code, not from play.
- The test suite was not run: `playwright` is not installed here.
- `PLAN.md` already listed sound, real-GPU frame rate, a physical gamepad, a phone and side jobs as unchecked. Those are still unchecked; see `QA_REPORT.md`.

Phase 0 fixes the first two so later phases are judged by play, not by reading.
