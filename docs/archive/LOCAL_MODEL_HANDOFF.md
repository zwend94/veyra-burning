# Local model handoff

Start on `codex/veyra-takeover`, the head of draft PR #52. The takeover base was `877e819fc770a7b07f2eb380fe2d9da25a259a1d`. The local verification checkpoint was `d918a7f`. The connector publishes a new commit with the same Git tree, so use the exact current PR head from `git rev-parse origin/codex/veyra-takeover` after fetching. The first published checkpoint was `fc05c5d997ddd9cc416a9584949f45b3a176e522`.

Read `AGENTS.md`, this page and the first open item in `LOCAL_TASK_QUEUE.md`. Use `HANDOFF.md` for status, `QA_REPORT.md` for evidence and `ROADMAP.md` for the approved sequence. `AGENT_WORKFLOW.md` governs ownership and integration. Worktree files and recorded commits determine the actual implementation.

## Current state

- Completed on the review branch. One set of orbital defenses per respawn, recoverable Vantry race and duel after zone exits, a loader that stays visible through title preparation, Hush premise, reachable landscape tip dismissal, and browser regression checks. The map input check now measures actual zoom anchoring and displacement.
- Verified. Orbital respawn fixture, Vantry Node logic, both opening choices through Continue from the Canopy fixture, the chapter-two cantina smoke, and portrait and landscape tip dismissal through Continue. The ordinary screenshot-enabled map run needs a clean rerun. A separate input run passed the corrected pan assertions.
- Partial or blocked. Desktop onboarding still needs a clean board and Settings run. Footings exercised five lift round trips, buying food and the lamp job before timing out later. Full Living RPG input coverage, the Kharuun journey, live frame pacing and desktop heap remain verification gates. The baseline suite was interrupted, and its failed jobs remain failures.
- Outstanding. Follow steps 1–4 in `ROADMAP.md`. After the verification gates, move one existing dispatch path to shared registration across Veyra and Kharuun with format 2 compatibility. Reuse the Dustrunner ground controls for the first owner-approved Footings link and speeder. The owner must settle the corridor and skyline impact and the budget gate. The roadmap retains all planets and orbital environments, independent campaigns and acts, and The Convergence.

## Entry points and commands

- `index.html` loads `js/main.js`. `js/core.js` owns shared state. `js/world.js`, `js/player.js` and `js/combat.js` handle collision, movement and combat. `js/missions.js` coordinates story and job steps. `js/saves.js` owns format 2 and migration. `js/kharuun.js` owns Kharuun's ground scene and campaign. `js/mapdata.js` and `js/mapui.js` own routes and map display. `js/coach.js`, `js/ui.js` and `css/style.css` drive onboarding presentation.
- Serve with `python3 -m http.server 3000`. The game is static with vendored Three.js and no build step. Use Node 22 as documented. Install browser dependencies with `npm i --no-save playwright` and `npx playwright install chromium`.
- Run `node tests/suite.cjs syntax node` and the commands in the assigned task. Select the relevant browser jobs with `node tests/suite.cjs --tier=2 <job-prefix>` for gameplay integration. Use `docs/BROWSER_VERIFICATION.md` for browser checks. Keep the working tree's game source still during direct browser runs. Keep `tests/baseline.json` unless a complete clean run justifies accepting a new baseline.
- For repositories with restricted Git writes, retain a portable bundle with `git bundle create veyra-takeover.bundle codex/veyra-takeover ^877e819`. The connected GitHub integration succeeded for PR #52 when direct Git and the GitHub CLI write API returned HTTP 403.

## Ownership and compatibility

Assign the small model one narrow task and its listed files. Changes to `js/{core,main,world,player,combat,missions,saves}.js`, shared interfaces, save tables, zone registration, campaign gates, the service worker, and performance thresholds go through the lead and the escalation rules in `AGENT_WORKFLOW.md`. Keep planet-specific data in its planet's modules. Preserve zone IDs, saved checkpoint numbers and optional per-planet format 2 state. Follow the revelations in `docs/lore/STORY.md` and the originality rules in `CONTRACT.md`. Preserve existing aircraft and transitions and verify save/reload on both planets before integrating shared movement changes.

## Startup prompt

> Use the current PR head on a dedicated task branch. Read AGENTS.md, LOCAL_MODEL_HANDOFF.md and only the queue item assigned. Inspect its named source and tests. Reproduce first. Edit only the permitted files. Use actual input and name any fixture shortcut. Leave canon, save schema, budget thresholds, and main under the existing ownership rules.

## Completion prompt

> Return the branch, commit, changed files, exact commands and observed results, including timeouts and skipped checks. Describe one player-visible effect and any remaining reproduction. Update QA_REPORT.md and HANDOFF.md through the lead if the task changes their evidence or current status. Commit only the assigned change. Keep the PR in draft and leave merge and deployment to the owner.
