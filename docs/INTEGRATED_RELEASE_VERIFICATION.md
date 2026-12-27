# Integrated release verification (milestones 1–7)

**Current navigation:** This report describes an earlier milestone 1–7 checkpoint; the later core and Dominion Quarter releases and their precise evidence are in [HANDOFF](../HANDOFF.md), [QA](../QA_REPORT.md) and [release checkpoints](RELEASE_CHECKPOINTS.md). Its incomplete ordinary-input and physical-device checks remain valuable; do not treat historic branch or production SHAs as current.


**Scope:** verification-only checkpoint from merged main `fd85fee2dec93e8414877a4c386df13686932418`. No expansion of campaign, planets, urban geometry, assets, user interface or combat. This branch does not authorize merge or deployment.

The owner merged #57 (Living RPG), #58 (surface links), #62 (Valech narrative), #64 (assets), #61 (fleet and independent orbit), #59 (Exchange Phase I), #60 (prologue), and #63 (Veyra Acts II–III/underground). Current production was verified READY at `fd85fee`, deployment `dpl_GKuDDjgvvBH6SQbGeM9suiJXJACg`. This is deployment evidence, not full gameplay or device acceptance. The owner removed the hardware gate for earlier individual merges, not the testing evidence requirement.

## Coverage and remaining work

| Milestone | Reusable evidence | Outstanding actual browser / device acceptance |
|---|---|---|
| 1 Living RPG | Actual Node faction, relationships, commerce, contracts, job paths; earlier limited browser evidence in QA report. | Complete Kindling from the Quiet Exit/Sump checkpoint then independently from fresh state; all routes and save/reload; main campaign 1–8. |
| 2 Universe | Actual registry, travel and save tests; earlier software-rendered prologue Veyra-to-Kharuun descent passed. | Ordinary gameplay Veyra–Kharuun round trip, both registered orbital lifecycles, independent campaign order, repeated recovery and old-saved-place Continue. |
| 3 Connected World | Node bidirectional surface paths, ground ownership, parking/map persistence; earlier Exchange desktop and emulated touch driving passed. | All six links using normal input, road and pedestrian collision, parking save/reload, physical touch controls and existing mobile/desktop budgets. |
| 4 Exchange Phase I | Earlier software-rendered actual keyboard walk, shop, overlook ascent and return and desktop/emulated-touch runabout tests passed; current merged deterministic geometry and route jobs pass. | Actual hardware visual, street and aerial capture, collision/pacing, campaign access and all device budgets. See [Exchange requirements](URBAN_DENSIFICATION.md#acceptance-on-hardware-ready-checkout). |
| 5 Cinematic prologue | Earlier complete software-rendered desktop prologue, both skip paths, recovery and Continue passed with screenshots. Current merged Node tests cover encounter isolation and registered Kharuun descent trigger. | Phone portrait/landscape and tablet, physical mobile and gamepad, subtitles/framing, approved asset composition, pointer focus and hardware performance across all scenes. See [prologue checklist](PROLOGUE_HANDOFF.md#next-verification). |
| 6 Fleet/orbital | Actual Node distinct orbits, two docking/collision geometries, dispatch/boarding reward recovery, orbital fittings, inventory and save tests. Earlier copied advanced save restored at Dry Measure in Chromium. | Normal launch, local landing/docking/boarding, dispatch turn-in, salvage and independent/faction alternatives, repeated respawns, physical touch and hardware budget. [Fleet integration](FLEET_ORBIT.md). |
| 7 Veyra campaign/underground | Actual Node fixtures for all three mandates × four custody choices, three underground resolutions, safe recovery geometry and old/new save handling; earlier browser copied-slot restore only. | Play the real Acts II–III/underground routes, all Hall and Quiet Works/Annex entrances, encounters, power-puzzles, liberation, companion dialogue, all endings, both Valech intro variations and actual travel after completion. [Campaign manual acceptance](VEYRA_CAMPAIGN.md#verification-on-a-browser-capable-machine). |

The current merged `node tests/suite.cjs --tier=1 node- --json` passed 38/38. The additional combined format-2 fixture tests same-slot advanced story, Valech, underground, Kharuun, planetary parking, fleet and orbital fitting/dispatch data, legacy checkpoint cleanup, idempotency, actual backup restore and separate live prologue slot safety. The subsequent targeted combined runner passed 7/7 (15.414s).

## Exact browser and hardware commands

Use a known hardware WebGL Chromium with its complete executable distribution and a Playwright installation. Preserve thresholds and baselines; retain logs/screenshots named by game revision. Do not reinstall in the current blocked environment.

```sh
# Historical isolated Living RPG evidence if needed: existing checkpoint revision c95b92d.
VB_HARDWARE=1 node tests/kindling.cjs --from-sump --quiet-exit-only
VB_HARDWARE=1 node tests/kindling.cjs --from-sump
VB_HARDWARE=1 node tests/kindling.cjs

# Current combined gameplay.
VB_HARDWARE=1 VB_JOBS=2 node tests/suite.cjs --tier=2 factions planet-travel orbitrespawn orbital hangar saves primary-fire kharuun kharuun2 --json
VB_HARDWARE=1 VB_JOBS=2 node tests/suite.cjs --tier=2 surface- map garage hijack flight footings --json
VB_HARDWARE=1 node tests/urban-walk.cjs
VB_HARDWARE=1 node tests/urban-capture.cjs
VB_HARDWARE=1 VB_JOBS=2 node tests/suite.cjs --tier=2 prologue- opening opening-choice onboarding asset-showroom --json
# Play the manual campaign checklist in docs/VEYRA_CAMPAIGN.md on independent copied slots.

VB_HARDWARE=1 node tests/budget.cjs phone
VB_HARDWARE=1 node tests/budget.cjs desktop
VB_HARDWARE=1 node tests/suite.cjs --tier=3 --json
```

Phone limits: 210 draws, 1,460k triangles, 550 geometries, 85 textures, 260 MB heap. Desktop: 225 draws, 1,460k triangles, 540 geometries, 100 textures, 245 MB heap. Keep default scene quality, no errors or unavailable heap; preserve baseline and no scene increases exceeding the approved 10% bound. True GPU and frame pacing need actual hardware; the Node city cache profile is not a browser heap or performance result.

## Unresolved visual report

A player reports a grenade appearing beneath ground. No tracked grenade-named feature exists; the existing controls label a virtual item “Pulse charge”. Without the named district/mission, platform, object, screenshot or exact player action, the report cannot be reproduced or attributed. It may describe a different ground prop or a visual effect. No related gameplay code was changed and no fix is claimed. Capture the exact scene and a screenshot/video (ideally with coordinates visible in the map); if the symptom is visual only, inspect rendering/geometry without changing combat behavior.

## Environment

Local `/usr/bin/chromium` is a launcher that exits because `/usr/lib/chromium/chromium` is unavailable; configured Playwright Chromium executable and Chrome fallback are absent. No actual GPU or physical phone was available. Production cloud browser loaded the game title but the menu click timed out in input dispatch and a focused Enter recovery timed out before sending input. No further retry or preview-protection change. Actual new browser/gameplay, screenshots, physical mobile and hardware budget gates cannot be completed here. Existing software-rendered evidence remains credited to its exact earlier revisions only.
