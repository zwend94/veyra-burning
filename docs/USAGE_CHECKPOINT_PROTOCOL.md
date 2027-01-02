# Usage-aware checkpoint protocol

Owner directive, December 27, 2026. Applies to every AI worker, coordinator and release automation. Preserve all existing acceptance, ownership, scope and release restrictions.

## Permanent synchronized non-blocking CI policy

This policy is permanent and applies equally to every AI agent, coordinator, automation, provider and model. There is no provider- or model-specific exception.

- Never remain idle, sleep or repeatedly poll while CI or other required checks are running.
- Continue independent, authorized, productive work while checks run.
- Recheck CI no more frequently than every 15 minutes; use asynchronous status checks or an event notification when available.
- Immediately escalate workflows requiring owner intervention, with exact approval links for the relevant PR, workflow run or approval page and a clear description of the required owner action.
- Resolve documentation-only conflicts before runtime conflicts.
- Integrate eligible PRs sequentially, and only after every applicable mandatory check passes.
- Never bypass or weaken acceptance gates, tests, budgets or evidence requirements.
- End the session when no authorized productive work remains; preserve and hand off recoverable work rather than waiting idle.
- Optimize credits, elapsed time and verified player-facing progress in that order of practical efficiency.

| Consumption | Required action |
|---|---|
| 50% | Observe actual remaining allowance; maintain bounded tasks and normal checkpoints. |
| 75% | Reconcile affected documentation, roadmap status and actual QA; commit and push completed work. |
| 85% | Push the next safe checkpoint, record exact tests, dependencies and next executable task. |
| 90% | Complete only the current bounded correction; prepare an actionable branch/commit/PR handoff with blockers. |
| 95% | Stop initiating new work. Push recoverable changes, finalize QA and handoff, record unfinished acceptance criteria. |
| 100% | Report exhaustion only when actually observed. Await reset or an already authorized handoff; never pay for more allowance without approval. |

When usage telemetry is unavailable, every 15 minutes of active meaningful development commit and push recoverable work and maintain concise checkpoint documentation. Include exact branch/commit/PR, completed versus tested and merged/deployed status, actual commands/results, dependencies, blockers and next executable task. Skip unchanged documentation rather than manufacturing changes. Never terminate a worker with uncommitted work, overwrite others' branches, merge diagnostic-only changes, bypass mandatory gates or disclose credentials.

Actual consumer subscription usage may be accessible through signed-in Settings/Usage or supported CLI status such as Claude Code /usage; API spend and model allowance are distinct. Use only official or worker-reported readings. Do not treat missing numbers as zero or claim that one shared account limit is two separate limits. Report percent **consumed**, source, window and reset time (unknown if unavailable). Keep personal usage records out of the game repository. The private Veyra Command Center owns any reported usage ledger and its Discord notifications: a consolidated 30-minute change-aware briefing in #command-center; 95%/100% imminent alerts can interrupt. #usage is an optional silent investigation channel. No private DMs, duplicate polling, or paid telemetry. The existing integration automation remains the only automated merger.
