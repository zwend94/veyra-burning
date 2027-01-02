# Codex continuation prompts

Three assignments, ready to paste. Use them in order. **Prompts 1 and 2 have an authorisation gate: stop there if the owner has not said yes.** Background: [handoff](GALACTIC_CREATIVE_HANDOFF.md), [register](GALACTIC_IMPLEMENTATION_REGISTER.md).

"Codex's strongest available coding model" is deliberate: choose it at the time, and record the choice in the PR conversation, not in files.

## Prompt 1: base-game dialogue pass

Register item R1. Milestones 5 and 9.

```text
TASK: Dialogue and staging pass on five shipped prologue scenes of Veyra Burning.
Repository: zwend94/veyra-burning.

MODEL: Codex's strongest available coding model. EFFORT: medium.
AUTONOMY: Work alone to a draft PR. Do not merge, deploy or start subagents.

GATE, check first. Stop and report if any answer is no:
1. The owner has approved this pass and lifted the development freeze.
2. Dot confirms Sonnet is not editing js/prologue*.js.
3. PR #371 is merged, or the owner accepts working from its branch text.

START: latest origin/main, new branch fix/prologue-dialogue-pass. Record its SHA in the PR.

READ: CLAUDE.md; docs/GALACTIC_CREATIVE_HANDOFF.md; the Uncounted Run section of
docs/MISSION_CONVERSION_LEDGER.md; requiredModifications for the same rows in
docs/data/mission-conversion.json; docs/lore/CANON.md; js/prologue.js,
js/prologue-state.js, js/prologue-bridge.js.

DO, one commit each, in this order:
1. prologue:briefing  One private line for Mara before launch.
2. prologue:battle    Radio lines only. The shuttle's crew talk through the fight.
3. prologue:defend    Two lines before the fight and two after. The raider is a local
                      whose well is on the page.
4. prologue:confront  Lord Malek is courteous. Stay inside his approved canon.
5. prologue:landing   A few lamps that go dark on approach, existing emissive
                      materials only. Drop it if it costs a draw call over budget.
The ledger gives the intent, not the lines. Writing them is the work: spoken, concrete,
under 25 words each. Show all new lines in the PR body for owner review.

DO NOT TOUCH: every row marked Preserve; prologue:debrief; IDs, checkpoints, rewards,
timings, borrowed-kit rules, saves, controls. Say nothing new about the Hush or the war.

TEST: syntax check on changed files; node tests/prologue.mjs; node tests/saves.mjs;
node tools/ci-plan.cjs origin/main HEAD, then let GitHub Actions run what it selects.
Look at the landing once on desktop and once at phone size.

CHECKPOINT: push after each scene. Every 15 minutes note the SHA, what is done and the
next action in the PR.

ACCEPT WHEN: the five scenes read as the ledger intends; every line is captioned; the
prologue takes no longer to finish; quit and resume work at each checkpoint; a save from
before the change still loads; tests and required checks pass; affected docs are updated
in the same PR.

STOP IF: a line needs new canon, a test needs loosening, another worker owns the file, or
a scene needs more than words and existing materials.
```

## Prompt 2: Lantern Section

Register items R3 and R4. A new flagship, not a base-game milestone.

```text
TASK: Build the Lantern Section slice, "Six Lights", from its frozen specification.
Repository: zwend94/veyra-burning.

MODEL: Codex's strongest available coding model. EFFORT: high.
AUTONOMY: Work alone inside the files you own. Do not merge, deploy, activate a pack or
start subagents.

GATE, check first. Without all four, do not write code. Report and stop:
G1  The owner has lifted the freeze AND chosen this slice, in the owner's own words.
G2  Dot has said where an unreleased slice may be started from.
G3  Dot has answered the galacticPacks question for js/saves.js.
--  Dot confirms base-game obligations are not displaced and Sonnet has not started it.
G4 (storm cost on a phone) can wait until step 08 is dressed.

START: latest origin/main after PR #371 merges, else its branch if Dot agrees. New branch
feature/lantern-section. Record the SHA in the PR.

READ: CLAUDE.md; AGENTS.md plugin preflight; docs/GALACTIC_CREATIVE_HANDOFF.md;
docs/LANTERN_SECTION_SPEC.md in full. It is the only authority on steps, IDs, numbers,
state, dialogue and acceptance. Then only the source files it links.

YOU OWN: js/lantern-section.js, js/lantern-section-script.js, tests/lantern-section.mjs,
tests/lantern-section.cjs. Shared files (missions, main, saves, suite) belong to Dot:
propose the smallest change and wait.

SEQUENCE, one checkpoint each, as in the specification's build order:
1. Lamp and rhythm. Acceptance tests 2 and 6.
2. Ferry that follows lamps, in grey boxes. Test 3.
   STOP HERE and show it. If it is not fun, say so and go no further.
3. Steps 08 and 09 in grey boxes with two wingmen. Test 4.
4. Steps 01 and 02.
5. State and resume. Tests 1 and 5.
6. Steps 03 to 07 and 10, with words.
7. Discoveries, dressing, sound, budgets. G4 before the storm.

TEST: the specification's logic and play tests; existing prologue, saves, Convergence and
galactic-expansions tests; budgets under the existing ceilings; GitHub Actions for the
selected suites. Check steps 01, 04, 08 and 09 by eye, with sound off and with reduced
motion. Tests 13 and 14 need real people. Never report them as passed without them.

CHECKPOINT: push at every numbered piece, and at least every 15 minutes note the SHA,
tests run, blockers and next action in the PR.

ACCEPT WHEN: tests 1 to 12 pass, 13 and 14 are listed as waiting for people, the pack is
off by default, and base saves are unchanged with it off.

STOP IF: a gate closes, a coordinate cannot clear the live registries, a budget ceiling
would have to move, a step ID or the step count would have to change, or the
specification contradicts the source. Ask on the PR; do not redesign.
```

## Prompt 3: design remediation

Register items R5, R6 and the remediation backlog. Documents only, so no freeze gate applies, but the owner still decides when it runs.

```text
TASK: Finish the design of Shift of Borrowed Names, then The Terms of Listening.
Documents only. Repository: zwend94/veyra-burning.

MODEL: Codex's strongest available writing and reasoning model. EFFORT: high for the
design, low for checks.
AUTONOMY: Work alone to a draft PR. One independent reviewer is allowed at the end.
No runtime files, merge, deployment or new catalogue file.

START: latest origin/main after PR #371 merges, else that branch if Dot agrees. New
branch docs/slice-b-c-specs. Record the SHA in the PR.

READ: CLAUDE.md; docs/GALACTIC_CREATIVE_HANDOFF.md; the two gap lists and the backlog in
docs/GALACTIC_IMPLEMENTATION_REGISTER.md; slices B and C in docs/GALACTIC_FLAGSHIPS.md;
docs/LANTERN_SECTION_SPEC.md as the model to follow; docs/lore/CANON.md and
docs/lore/THE_HUSH.md; js/prologue-state.js and js/companions.js for what is possible.

SEQUENCE:
1. Close all nine Shift gaps in one specification page. Stop for owner review.
2. Close all seven Terms gaps the same way. Stop again.
3. Backlog items 1 and 4 to 10, one flagship at a time, only as asked. Edit its entry in
   docs/data/galactic-campaign-catalogue.json. Leave the smaller acts until their parent
   is chosen.
The backlog's suggestions are unreviewed. Keep what works and record what you drop.

RULES: mark anything undecided as undecided. Never explain the Drowning. The Certain are
people with a habit, not mind control. No story, name or scene from a published work. Vary
play: no more than one fight in any four set pieces, and one lamp, meal or door device per
campaign. Do not alter Lantern Section step IDs.

TEST: node tests/galactic-campaign-catalogue.mjs; node tests/galactic-expansions.mjs;
node tools/check-doc-links.cjs origin/main HEAD; check that git diff touches nothing in js/.

CHECKPOINT: push each closed gap group, at least every 15 minutes, with SHA and next
action in the PR.

ACCEPT WHEN: each page has entry, exit, failure, recovery, IDs, state, ownership, limits,
alternate ways and testable acceptance for every beat; the register's classes are updated;
one reviewer who wrote none of it has rescored the changed entries on the same rubric.
Report the scores as they fall, even below target. They are opinions, not play results.

STOP IF: the owner refuses the Drowning setting (Shift) or the Certain (Terms), or a gap
can only be closed by changing canon.
```
