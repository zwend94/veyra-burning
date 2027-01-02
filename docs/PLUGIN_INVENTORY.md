# Session plugin and tooling inventory

This is a discovery snapshot, not proof of authentication, persistent availability or provider output. Rediscover relevant live tools each session and record actual checks in [PLUGIN_CAPABILITIES.md](PLUGIN_CAPABILITIES.md).

## Repository-validated tooling

| Tool or route | Actual project utility | Status in this repository |
|---|---|---|
| Git and GitHub CLI/plugin | Branch, PR, commit, status and Actions operations | Available through the shell in this session; preserve the scoped branch/PR workflow |
| GitHub Actions and Playwright | Deterministic checks and routine browser regression | Authoritative CI route; no duplicate local suite for routine PRs |
| Chromium/Playwright | Targeted browser debugging, screenshots and uncovered fixtures | Existing test tooling; use risk-based scope only |
| Browser devtools/Inspector-style inspection | Console, network, DOM and rendering diagnostics | Existing browser tooling; do not add a duplicate project instrumentation layer |
| Node.js and repository scripts | Syntax, deterministic tests, link checks and static fixtures | Primary local verification route |
| Blender, meshoptimizer, glTF Validator and the free asset tools | 3D production, optimization and validation | Existing validated pipelines; use only after registry reuse/free-source checks |
| Sentry | Error monitoring for an exact hosted release | Project integration documented under [SENTRY_RUNTIME.md](SENTRY_RUNTIME.md); production receipt is separate from source/config |
| Vercel | Production deployment, alias and exact release verification | Static production config exists; hosted status must be read separately from source evidence |

## Not part of this project's recommended workflow

Project-specific design and generative-provider routing is not configured. No project configuration or inventory entry should assume availability or paid/free credit. Existing assets, native geometry, Blender/intake pipelines and repository-native tooling remain the reuse-first implementation routes.

## Reconciliation rules

- Rediscover relevant tools and skills instead of relying on this table.
- Test authentication and utility only when the task needs the provider.
- Record UTC, sanitized arguments, exact result/error, cost/credits, verification performed and remaining limits.
- Do not provision infrastructure or submit paid/generation jobs without explicit owner authorization.
- Remove obsolete provider names and routes from project-specific configuration rather than retaining them as dormant recommendations.

The complete prior machine-readable discovery snapshot remains preserved in [Git history](https://github.com/zwend94/veyra-burning/blob/4221716448c17f148e049c10d73aaeb015beead0/docs/PLUGIN_INVENTORY.md); it is historical evidence only, not current availability.
