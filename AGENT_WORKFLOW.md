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
9. **Plugin preflight**: mandatory [task routing](AGENTS.md#mandatory-plugin-first-workflow), the [free-resource-first registry check](AGENTS.md#registries-consult-first-expand-when-useful), relevant tools/skills, current verified evidence and connection failures. Worker discovers its own relevant integrations before implementation and returns actual sanitized invocation/result/cost evidence; do not infer worker authentication from the lead's access.

Give agents running at once separate files and separate questions.

## Ownership

Only the lead edits shared files:

- engine modules: `js/{core,main,world,city,space,weather,post,fx,combat,crowd,input,player}.js`;
- shared story and world modules: `js/{missions,districts,journal}.js`;
- `index.html`, `sw.js`, `js/vendor/`;
- the documents, `.claude/`, `tests/baseline.json`.

Any other module, or a new one, can be assigned to one implementing agent at a time. An agent that needs a shared change returns it as a proposed edit. Only the lead reconciles interfaces between modules, merges and deploys. `main` is never touched without the user's approval (`CLAUDE.md`, "Publishing").

## Model selection and parallel execution

- Start with the smallest role model that can meet the scoped acceptance; the role table below is a selection guide, not a requirement to spawn. Direct work is preferred for a bounded read, edit or test.
- Reserve Opus/high-reasoning escalation for save/protected-state decisions, interfaces spanning three or more modules, or defects that survived distinct fix attempts.
- Do not pass model overrides to workers; use the model resolved for their role. Rebrief a worker after it leaves scope or fails twice rather than continuing the same trace.
- Parallelize only independent files and questions. Keep one implementation owner per module, one lead for shared integration, and no nested delegation.
- Run browser suites in GitHub Actions for routine regression. Locally run only a targeted fixture for debugging or uncovered CI. Do not duplicate CI, compete for browser slots or poll during a run.
- Use existing browser devtools/Inspector-style console, network and layout inspection for a specific rendering or interaction defect. Do not add a second Inspector or analytics pipeline.
- Apply the synchronized permanent policy: optimize credits, elapsed time and verified player-facing progress in that order of practical efficiency, without relaxing acceptance. Reuse handoff evidence and valid exact-tree test results instead of replaying unrelated campaigns.
- Preserve session and historical context: start from live `HEAD`, the active handoff and PR, reconcile `git`/QA over any stale session record, and move lasting facts into the authoritative document. Archives explain history; they do not override current source or gates.

## Integration

1. Commit what the agent depends on first: a worktree starts from the lead's `HEAD` and has no uncommitted changes.
2. When an implementer finishes, read its diff, then merge or cherry-pick its commit into the work branch. Reject anything outside the allowed files.
3. Apply proposed shared edits yourself. For a downloaded asset, open its source page and confirm the licence before merging: a Haiku agent read it.
4. Run the syntax check and the jobs that cover the change.
5. Follow the [risk-based testing policy](docs/BROWSER_VERIFICATION.md#authoritative-risk-based-testing-and-release-policy). Request independent QA or visual review only when the risk, conflicting evidence or acceptance needs justify it; do not duplicate valid tests. Do not edit `js/` while a browser serves that working tree.
6. Remove the worktree (`git worktree remove`). Integrate before the session ends: a cloud container does not keep worktrees.

**Substantial** means a new or reworked system, mission or screen, a change across several modules or to saved state, or, for graphics, anything that changes how a scene looks beyond one object. A typo, a tuning number or a one-file fix is not.

Mechanical checks (syntax, Node tests, the suite) are run as scripts by whoever is working, never by spawning an agent for them.

Use at most three browsers across the lead and all agents. Browser suites use up to three by default. Set `VB_JOBS=2` if an agent holds a slot.

## Testing tiers

The authoritative [risk-based testing and release policy](docs/BROWSER_VERIFICATION.md#authoritative-risk-based-testing-and-release-policy) determines when to run each tier, when evidence can be reused, and when to escalate. These are commands, not universal per-PR replay requirements.

- **Tier 1:** `node tests/suite.cjs --tier=1 node-rover --json`, replacing `node-rover` with affected deterministic prefixes. Syntax is always included. Calling without arguments runs syntax alone.
- **Tier 2:** `node tests/suite.cjs --tier=2 primary-fire onboarding-phone --json` illustrates explicit affected browser fixtures. Include desktop and mobile for shared input/UI/rendering. Capture useful visual evidence, not every screen.
- **Tier 3:** `node tests/suite.cjs --tier=3 --json` for comprehensive/major release and hardware acceptance; use the owner-approved `--software-release` selector only for confirmed software CI. Never `--accept` from failure or software-release. Retain original FPS diagnostics separately. See the [acceptance policy](docs/BROWSER_VERIFICATION.md#owner-acceptance-policy-updated-2026-12-27-2333-cst).
- **Deployment:** [CLAUDE.md](CLAUDE.md#publishing) governs main-only production and authorized bounded Pro previews, infrastructure exceptions and release authorization. [CI/CD](docs/CI_CD.md) describes automated selection and scheduling.

The standalone runner works without an agent or CI. A JSON run prints one summary and uses the same exit code as the normal runner. Each valid invocation also saves the compact summary to `tests/shots/summary.json`, including per-job durations and an explicit uncompleted count for setup failures. Read that file first when a command runs unattended; `--json` prints the same summary. Every invocation first removes previous compact and detailed verdicts. A missing summary means no current verdict (including after SIGKILL); never infer a pass from leftover logs or screenshots. Completed summaries are published by atomic rename. Invalid arguments exit 2 before running jobs and print their error with `--json`. The detailed report and attempt logs are in `tests/shots/suite.json` and `tests/shots/logs/`. Screenshots are separate files in `tests/shots/`. Collect evidence before starting another suite in the same checkout, since the next run replaces the summary, detailed report and logs.

## Development efficiency

### Permanent synchronized non-blocking CI policy

This policy is permanent and applies equally to every AI agent, coordinator, automation, provider and model. There is no provider- or model-specific exception.

- Never remain idle, sleep or repeatedly poll while CI or other required checks are running.
- Continue independent, authorized, productive work while checks run.
- Recheck CI no more frequently than every 15 minutes; use asynchronous status checks or an event notification when available.
- Immediately escalate workflows requiring owner intervention, with exact approval links for the relevant PR, workflow run or approval page and a clear description of the required owner action.
- Route routine documentation-only conflicts to the integration lead. Do not hold otherwise verified implementation solely for shared status/evidence text; preserve all evidence, reconcile it under the documentation synchronization policy and keep every applicable technical gate.
- Integrate eligible PRs sequentially, and only after every applicable mandatory check passes.
- Never bypass or weaken acceptance gates, tests, budgets or evidence requirements.
- End the session when no authorized productive work remains; preserve and hand off recoverable work rather than waiting idle.
- Optimize credits, elapsed time and verified player-facing progress in that order of practical efficiency.

- Read the files needed for the current change. Start from the handoff and QA evidence and reuse completed investigations.
- Schedule mechanical checks as bounded commands, then continue independent authorized productive work rather than waiting idle or polling repeatedly. Follow the permanent policy above. Read the summary first and open only the artifacts that explain a specific failure. Separate infrastructure limits from gameplay defects. After two attempts on an unrelated failure, record it and defer it. Never suppress failures or weaken assertions to obtain a pass. Keep all failure classifications intact.
- Work directly unless independent review or parallel ownership is needed. Reserve high reasoning effort for difficult architectural decisions and keep status and documentation concise.
- Plan roughly 80% implementation, 10% targeted verification, and 10% planning/integration/documentation; these are planning targets, never hard acceptance limits. Prioritize player-visible work in roadmap order, including extensible planetary content, connected districts and ground transportation.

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
- **Authority.** Source code is authoritative for implementation, `QA_REPORT.md` for test evidence, `HANDOFF.md` for development status and `ROADMAP.md` for planned work. Workers report exact evidence, affected documents and handoff in their PR; the integration lead reconciles authoritative records under the shared Documentation synchronization rules in AGENTS.md and CLAUDE.md. Do not duplicate facts or create a separate release hold for routine status edits.
- **No automatic sync.** Never assume an artifact synchronizes with GitHub or with other sessions. Another session sees only what was pushed or what it is handed. (This record is unrelated to the claude.ai game copy in `CLAUDE.md`, "Publishing".)


Follow the [usage-aware checkpoint protocol](docs/USAGE_CHECKPOINT_PROTOCOL.md): progressively reconcile documentation and QA, commit/push, prepare handoff at 75/85/90/95% consumed; at 95% stop new work. Use the 15-minute meaningful checkpoint fallback when telemetry is unavailable.
