# Commercial strategy

**Status: proposed, nothing implemented.** Taken from sections 12, 13 and 18 to 20 of the archived modernization plan (`docs/archive/OPEN_WORLD_MODERNIZATION_PLAN.md`), unchanged in substance. There is no payment code, commercial store, product analytics or account/save backend in the game; optional error-only Sentry SDK is integrated, with Production activation still unverified. At the original strategy checkpoint there was no telemetry (a search of `js/`, `index.html` and `sw.js` found no payment or analytics code; the service worker is the only thing that fetches), and the user has not agreed a business model. Every price and projection below is a hypothesis to validate with market research and players.

## Rule of precedence

Player enjoyment before monetization. Introduce monetization only after the core experience has shown enough value, and after the relevant release acceptance checks in `QA_REPORT.md` are cleared. Never reduce the existing free game to sell it back.

## Proposed model

Free introductory access with optional premium purchases and substantial paid expansions.

| Product | Proposed price |
|---|---|
| Cosmetic accessories | $0.99-$2.99 |
| Character appearance packs | $2.99-$7.99 |
| Spacecraft cosmetic packs | $4.99-$9.99 |
| Themed cosmetic collections | $9.99-$19.99 |
| Narrative expansions | $9.99-$24.99 |
| Premium game edition | $19.99-$39.99 |
| Optional supporter edition | $29.99-$49.99 |

**Cosmetics:** ship paint schemes, cockpit decorations, character outfits, armour appearances, engine trails, hangar decorations, personal quarters, interface themes, companion designs. Contents and price are disclosed before purchase. (Paint, patterns and colours already exist in the hangar as in-game purchases with credits; see `fleet.js`.)

**Expansions:** more districts, orbital destinations, narrative campaigns, spacecraft, exploration environments, characters and factions, and substantial optional play. An expansion adds content; it never locks existing functionality.

## Safeguards (required)

Do not build: pay-to-win advantages; randomized paid rewards; hidden pricing; frustration designed to force purchases; manipulative purchase pressure; monetization aimed at vulnerable players; purchases by minors without authorization. Provide transparent pricing, purchase confirmation and spending controls.

## Analytics (only if built)

Privacy-conscious. Measure daily and monthly active users, session length, day 1, 7 and 30 retention, tutorial and mission completion, feature use, voluntary purchase conversion, revenue per active user, satisfaction, refunds and performance-related abandonment. Segment by play preference, platform and device capability, and by feedback players give voluntarily. Never optimize around psychological vulnerability or sensitive personal traits. Use controlled experiments for satisfaction, usability and perceived value. Analytics needs the same notice, deletion and data-export arrangements as cloud sync (`ROADMAP.md`).

## Acceptance

Transparent pricing and evidence that players get value, before anything ships.

## Open questions (found while reconciling)

- The repository is licensed Apache 2.0 (`LICENSE`), which lets anyone copy and sell the code. Whether the commercial plan needs different terms for code or content is undecided; the originality rules in `CONTRACT.md` constrain what can be sold.
- Saves are editable by players, so nothing competitive or paid may trust them (`ROADMAP.md`, cloud sync).
- Purchases need a backend and a payment provider; `ROADMAP.md` records no backend exists.

### Five-world release scope

The [owner amendment](ROADMAP_AMENDMENT_2026-12-27_FIVE_WORLDS.md) expands the starting gameplay universe, not commercial terms. Distinguish a playable local vertical slice from a complete planet, an integrated release from production deployment, and deterministic tests from ordinary browser/physical-device evidence. Commercial launch still requires all local story and travel/ownership continuity, multiple post-Convergence resolutions, accessibility, original IP and licensed assets, performance and release verification per current [roadmap](../ROADMAP.md#master-development-sequence).
