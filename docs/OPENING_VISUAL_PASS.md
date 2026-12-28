# Opening visual pass — Measured Horizon

Owner screenshot showed the low-detail procedural fallback in the first exterior cut. Existing approved Measured Horizon hull GLB is already registered. The first cut now waits briefly for its asset and detailed existing escort leases, without interrupting the skip control or swapping geometry during a shot. Film-local lighting and orbital backdrop adjustments preserve live gameplay rendering. No new assets, costs, missions or production deployment.

Local `node tests/prologue.mjs` passed, including ordinary Kharuun landing/reboarding and film lifecycle. Targeted first-reveal browser screenshot and mobile/desktop evidence remain required; this branch is not release-approved.

### Closing stinger (dependent correction)
The private log following Ashwater receipt creates a fresh film. Its first actual exterior cue now uses the same bounded approved-hull/escort staging, even if the player advances quickly through the first approach before it renders. The staging controller cancels the timer and invalidates pending callbacks on Skip/scene close; late asset leases remain owned by the film and released by its existing disposal path. There is no mid-shot geometry substitution. No new asset or gameplay change.

`node tests/prologue.mjs` passed with a fresh closing film, actual detailed hull and four catalog escort leases mounted on the first approach, bounded missing-asset fallback, immediate Skip cancellation, and existing prologue/save/flight regressions. `node tests/closing-visual.cjs phone` attempted but the local Playwright Chromium/installed Chrome executable was unavailable before page startup. Desktop/phone rendered screenshot evidence is outstanding; the fixture is provided for a supported host. Do not treat deterministic evidence as visual acceptance.
