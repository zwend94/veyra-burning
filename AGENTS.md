# AGENTS.md

For coding agents that do not read `CLAUDE.md` by name. The project rules are the same for every agent and live in one place:

1. `HANDOFF.md`: current state and next step. On a feature branch, read its "Work in progress" section.
2. `CLAUDE.md`: working rules, commands, architecture. Its "Delegation" section and `AGENT_WORKFLOW.md` describe Claude Code subagents; follow their ownership, integration and session-continuity rules with whatever tools you have.

Push only to the work branch. Never push or merge to `main` without the owner's word: it deploys the public site.
