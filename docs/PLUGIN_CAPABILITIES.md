# Plugin and production capability registry

The mandatory policy is [AGENTS.md](../AGENTS.md#mandatory-plugin-first-workflow), at level 3 of [the free-resource-first policy](../AGENTS.md#free-resource-first-development-policy). This file records actual invocation evidence; [PLUGIN_INVENTORY.md](PLUGIN_INVENTORY.md) is only a discovery snapshot.

## Current reconciliation

No project-specific design or generative-provider configuration is maintained. Free and licensed registries, existing assets, Blender/intake tooling and native geometry take priority. Tool availability is not inferred from a historical audit or a provider name remaining in Git history.

## Project-relevant routes

| Route | Supported use | Verification boundary |
|---|---|---|
| GitHub/`gh` plus local Git | Repository, branch, PR and Actions work | Repository and branch state are source evidence; required protection/merger settings remain owner-controlled |
| GitHub Actions | Required deterministic and browser CI | Inspect exact run and job IDs; never infer pass from a missing or superseded result |
| Playwright/Chromium | Targeted browser debugging and uncovered acceptance | Software rendering is diagnostic unless an explicitly hardware-backed acceptance applies |
| Browser devtools/Inspector | Console, network, layout and DOM inspection | Use only the smallest relevant capture; routine regression stays in CI |
| Blender and existing intake/build tools | Free licensed or original 3D production | Provenance, geometry, budget, collision, lifecycle and placement gates still apply |
| Vercel | Production readiness, exact SHA, alias and logs | Source validation is separate from deployed verification; owner/mandatory-gate authorization remains required |
| Sentry | Existing error-only and production monitoring | Production receipt must match the exact deployed SHA |
| Railway/Supabase | Only if a future backend requirement cannot be met locally or by existing infrastructure | No project need, project provisioning or database change is assumed |

## Invocation record

For each future relevant call, append a dated entry with: UTC, task/branch/source SHA, provider/tool, sanitized arguments, exact result or error, request/output reference, reported cost/credits or `not reported`, verification performed/remaining, and the fallback.

- Never record secrets, signed URLs, account identifiers or unrelated private account contents.
- Reuse current-task evidence; retry only after a relevant state change or bounded recovery.
- A catalog, authentication or read success proves only that capability, not usable output or acceptance.
- No metered generation, paid tier, infrastructure, subscription or deployment is authorized by discovery alone.
- Preserve provider failures and do not silently substitute inferior quality.

- 2027-01-02 00:55 UTC, `codex/development-mcp`: GitHub `get_repo` for `zwend94/veyra-burning` returned repository metadata and push permission. Cost not reported. Repository read verified; no generation, deployment or visual acceptance implied. Local Git/`gh` used for checkout and PR discovery.

## Historical evidence

Prior provider and tooling audits remain in Git history and the immutable [prior capability ledger](https://github.com/zwend94/veyra-burning/blob/4221716448c17f148e049c10d73aaeb015beead0/docs/PLUGIN_CAPABILITIES.md). They do not establish current availability or a project route. Actual source, live Git/host evidence and `QA_REPORT.md` decide current status.
