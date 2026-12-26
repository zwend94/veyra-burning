# AGENTS.md

For coding agents that do not read `CLAUDE.md` by name. The project rules are the same for every agent and live in one place:

1. `HANDOFF.md`: current state and next step. On a feature branch, read its "Work in progress" section.
2. `CLAUDE.md`: working rules, commands, architecture. Its "Delegation" section and `AGENT_WORKFLOW.md` describe Claude Code subagents; follow their ownership, integration and session-continuity rules with whatever tools you have.

Use the testing tiers and efficiency rules in [AGENT_WORKFLOW.md](AGENT_WORKFLOW.md#testing-tiers) for each task. Use the existing standalone runner and read `tests/shots/summary.json` before opening verbose artifacts. Tier 3 is mandatory before release approval and is not an ordinary development check.

Push only to the work branch. Never push or merge to `main` without the owner's word: it deploys the public site.

## 4B local model entry

Read the "4B local model start" section of `HANDOFF.md`, then only the assigned row in `LOCAL_TASK_QUEUE.md`. Begin with VB-01 if no task is assigned. `LOCAL_MODEL_HANDOFF.md` has the startup and completion prompts and the ownership references. `HANDOFF.md`, `QA_REPORT.md` and `ROADMAP.md` retain their existing authority.
