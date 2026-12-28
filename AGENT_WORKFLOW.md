# Agent workflow

How work is split between the lead session and subagents, and how context carries between sessions. When to delegate at all, and the limits, are in `CLAUDE.md`, "Delegation". Definitions are in `.claude/agents/`.

## Roles

| Agent | Model | Turns | May change | For |
|---|---|---|---|---|
| `repo-explorer` | Haiku | 12 | nothing | finding code, inventories, logs |
| `documentation-auditor` | Haiku | 15 | nothing | documents against code and each other |
| `asset-researcher` | Haiku | 25 | `assets/` in own worktree (has web access) | finding and downloading licensed assets; technique references |
| `gameplay-engineer` | Sonnet | 40 | own worktree | gameplay implementation and debugging |
| `graphics-engineer` | Sonnet | 40 | own worktree | rendering and modelling |
| `visual-critic` | Sonnet | 20 | nothing | independent look at graphical changes |
| `qa-engineer` | Sonnet | 40 | `tests/`, main checkout | independent test of gameplay changes |
| `performance-auditor` | Sonnet | 20 | nothing | budgets and costs |
| `architecture-reviewer` | Opus | 15 | nothing | escalation only |

Do not pass a model override when spawning, and do not use the built-in `Explore`, `Plan` or `general-purpose` agents for this work: they run on the lead's model.

"Nothing" is enforced by the tool list only for agents without `Bash`. `asset-researcher`, `qa-engineer`, `visual-critic` and `performance-auditor` have it to download or run tests, and their limits on editing are instructions: check `git status` when they finish.

## The brief

Every delegation states:

1. **Objective**: one outcome.
2. **Relevant files**: paths and, if known, lines. Include what you already learned, so it is not read again.
3. **Allowed modifications**: exact files, or none.
4. **Dependencies**: commits, interfaces or other work it relies on.
5. **Acceptance criteria**: checkable.
6. **Maximum scope**: what is out.
7. **Required evidence**: commands, output, screenshots. Say whether it gets a browser slot.
8. **Expected output**: what to return, and how short.

Give agents running at once separate files and separate questions.

## Ownership

Only the lead edits shared files:

- engine modules: `js/{core,main,world,city,space,weather,post,fx,combat,crowd,input,player}.js`;
- shared story and world modules: `js/{missions,districts,journal}.js`;
- `index.html`, `sw.js`, `js/vendor/`;
- the documents, `.claude/`, `tests/baseline.json`.

Any other module, or a new one, can be assigned to one implementing agent at a time. An agent that needs a shared change returns it as a proposed edit. Only the lead reconciles interfaces between modules, merges and deploys. `main` is never touched without the user's approval (`CLAUDE.md`, "Publishing").

## Integration

1. Commit what the agent depends on first: a worktree starts from the lead's `HEAD` and has no uncommitted changes.
2. When an implementer finishes, read its diff, then merge or cherry-pick its commit into the work branch. Reject anything outside the allowed files.
3. Apply proposed shared edits yourself. For a downloaded asset, open its source page and confirm the licence before merging: a Haiku agent read it.
4. Run the syntax check and the jobs that cover the change.
5. For a substantial change, brief `qa-engineer` or `visual-critic` on the integrated result, with the requirement and not the implementer's verdict. Do not edit `js/` while they run tests.
6. Remove the worktree (`git worktree remove`). Integrate before the session ends: a cloud container does not keep worktrees.

**Substantial** means a new or reworked system, mission or screen, a change across several modules or to saved state, or, for graphics, anything that changes how a scene looks beyond one object. A typo, a tuning number or a one-file fix is not.

Mechanical checks (syntax, Node tests, the suite) are run as scripts by whoever is working, never by spawning an agent for them.

Use at most three browsers across the lead and all agents. Browser suites use up to three by default. Set `VB_JOBS=2` if an agent holds a slot.

## Testing tiers

For documentation-only changes, review the diff, links, referenced paths and milestone dependencies. Reuse existing gameplay evidence. Run the tiers below when verifying code or gameplay changes or a release.

- **Tier 1, routine development.** Run `node tests/suite.cjs --tier=1 node-rover --json`, replacing `node-rover` with the relevant Node and deterministic regression job prefixes. Tier 1 always includes syntax. Calling the suite without arguments runs syntax alone.
- **Tier 2, gameplay integration.** Run explicit browser job prefixes, for example `node tests/suite.cjs --tier=2 primary-fire onboarding-phone --json`. Cover the changed systems through input and include desktop and mobile where relevant. Capture screenshots when visual evidence is needed. Leave optional capture switches off otherwise and preserve capture steps that a test uses for verification.
- **Tier 3, release verification.** Run `node tests/suite.cjs --tier=3 --json` against the baseline before release approval. The full suite includes campaign playthroughs, browser coverage and desktop/mobile budgets. For a verified software renderer use `--software-release` (mandatory suite excluding only original absolute-rate live diagnostics, never with `--accept`); separately retain the original live diagnostic tests and exact results. Complete hardware acceptance separately. Run Tier 3 explicitly for release work. Baseline updates require an explicit `--accept` and clean results under the existing protections.
- **Owner release policy, 16:44 CST 2026-12-27.** Mandatory automated: deterministic/asset budgets, no crashes or uncaught exceptions, mission/save/traversal correctness, real-loop input/clock/render progression and pause/resume. SwiftShader absolute FPS/frame times and GPU-emulation pressure are diagnostic evidence, not independent go/no-go. The original `tests/live.cjs` tests are retained unchanged; optional explicit CI diagnostics do not replace the mandatory frame-normalized `live-functional-*` checks. A stopped loop, lost context, blocked input, unreadable frame, failed progression or absent functional evidence is not a mere FPS limitation. Actual accelerated desktop/mobile acceptance is separate; owner-reported physical play on a previously deployed SHA is positive evidence for that build, not a pass on a different candidate. See [browser verification](docs/BROWSER_VERIFICATION.md).
- **Deployment quota policy (owner 18:03 CST).** Vercel Git production integration is main-only, with wildcard deny and exact main allow, plus project-level preview disable. Use GitHub Actions, not Vercel preview builds, for every PR and review branch. Group compatible verified integrations if approaching quota; inspect the actual latest build/alias once, never repeatedly trigger an unchanged SHA. Keep Sentry build stamp and rollback.
- **Preview infrastructure exception.** A Vercel preview rejected because of infrastructure, authentication or quota does not veto an otherwise verified, owner-authorized main merge. Follow the permanent release rule in [CLAUDE.md](CLAUDE.md): verify the exact candidate, record unavailable acceptance evidence, block actual failures and independently check production. This is not permission to skip an explicitly required feature safety/activation check or evade quotas.

The standalone runner works without an agent or CI. A JSON run prints one summary and uses the same exit code as the normal runner. Each valid invocation also saves the compact summary to `tests/shots/summary.json`, including per-job durations and an explicit uncompleted count for setup failures. Read that file first when a command runs unattended; `--json` prints the same summary. Every invocation first removes previous compact and detailed verdicts. A missing summary means no current verdict (including after SIGKILL); never infer a pass from leftover logs or screenshots. Completed summaries are published by atomic rename. Invalid arguments exit 2 before running jobs and print their error with `--json`. The detailed report and attempt logs are in `tests/shots/suite.json` and `tests/shots/logs/`. Screenshots are separate files in `tests/shots/`. Collect evidence before starting another suite in the same checkout, since the next run replaces the summary, detailed report and logs.

## Development efficiency

- Read the files needed for the current change. Start from the handoff and QA evidence and reuse completed investigations.
- Schedule mechanical checks as bounded commands and wait for completion; do not continuously poll long-running tests. Read the summary first and open only the artifacts that explain a specific failure. Separate infrastructure limits from gameplay defects. After two attempts on an unrelated failure, record it and defer it. Never suppress failures or weaken assertions to obtain a pass. Keep all failure classifications intact.
- Work directly unless independent review or parallel ownership is needed. Reserve high reasoning effort for difficult architectural decisions and keep status and documentation concise.
- Plan roughly 60% gameplay, 20% targeted verification, 10% architecture and planning, and 10% integration and documentation. These are planning targets. Prioritize player-visible work in roadmap order, including extensible planetary content, connected districts and ground transportation.

## Escalation

Use `architecture-reviewer` only when one of these holds:

- the save format or other persisted state must change in a way existing saves could feel;
- a decision changes an interface used by three or more modules;
- a defect survived two distinct fix attempts, or the evidence about its cause conflicts.

Bring the evidence and the question. Its answer is advice; the lead decides, and asks the user where the choice is theirs.

## Stopping an agent

Stop it if it leaves its scope, edits a file it was not given, or fails twice without measurable progress. An agent that reaches its turn limit returns partial work: check it, then either finish directly or re-brief with a smaller scope. Do not resume it just to continue the same attempt. A stopped or resumed agent still counts toward the milestone total.

## Session continuity

A session record carries working context between agents and resumed sessions. It points to the documents; it does not replace them.

- **When.** Substantial implementation (as defined under "Integration"), Duet, parallel-agent, QA, architectural and long-running sessions. Skip it for trivial fixes and simple queries.
- **Where.** A compact living artifact when the session environment supports one. If it does not, use the repository documents below and end the session with a concise handoff in its final report. Do not add a permanent file for the record.
- **Contents.** Current branch and starting commit; objective; file ownership (who holds which files, per "Ownership"); acceptance criteria; progress; verification evidence (commands and results, or a pointer to `QA_REPORT.md`); blockers. Facts and pointers only, not copies of other documents.
- **Updates.** At meaningful milestones, before context compaction when practical, and at session completion. Each time, reconcile it with the actual Git state (`git status`, `git log`, branch and `HEAD` against `origin`) and the latest test results. Where they differ, Git and the test output win: correct the record.
- **Handover.** Brief agents from it (item 2 of "The brief") and resume from it, after checking it against Git, so finished investigations are not repeated.
- **Authority.** Source code is authoritative for implementation, `QA_REPORT.md` for test evidence, `HANDOFF.md` for development status and `ROADMAP.md` for planned work. Before a session ends, move lasting facts into the one document that owns them, and do not duplicate them elsewhere.
- **No automatic sync.** Never assume an artifact synchronizes with GitHub or with other sessions. Another session sees only what was pushed or what it is handed. (This record is unrelated to the claude.ai game copy in `CLAUDE.md`, "Publishing".)


Follow the [usage-aware checkpoint protocol](docs/USAGE_CHECKPOINT_PROTOCOL.md): progressively reconcile documentation and QA, commit/push, prepare handoff at 75/85/90/95% consumed; at 95% stop new work. Use the 15-minute meaningful checkpoint fallback when telemetry is unavailable.
