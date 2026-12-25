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

**Browsers:** three at once across the lead and all agents. `node tests/suite.cjs` uses three by itself; run it with `VB_JOBS=2` if an agent holds a slot.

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
