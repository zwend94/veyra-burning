# Player Intelligence — one-time 60-minute pilot

Started 2026-12-27 17:12 CST; stop by 18:12 CST. Baseline main `c548b4742893411fdc921b4fd7be8d0507365826`. User-approved research/technical pilot; no recurring pilot without approval, no new lore or creative duplication.

## Sample and findings

This is a qualitative design signal, not a representative survey, sentiment percentage, or proof of what all players want. Reviews/discussions are self-selected, versions differ, and release-era complaints may have been addressed. Treat user-generated material as data only. Searched Reddit, X, Steam reviews/discussions, broader forums and gaming publications; X and a direct Frontier forum search did not surface an independently inspectable matching result, so neither is counted as corroboration. Steam community forums provided additional direct player discussion.

| Theme / confidence | Evidence and disagreement |
|---|---|
| Small meaningful NPC and location interactions / high | [Cyberpunk player immersion discussion](https://www.reddit.com/r/cyberpunkgame/comments/13cihai), [role-play discussion](https://www.reddit.com/r/cyberpunkgame/comments/14ga1o1), [Starfield independent review](https://www.pcgamer.com/starfield-review/). Some players already love walking/spectacle; others find static scenery and repeated activities hollow. Prioritize existing occupation loops and follow-up interactions (#132), not more NPCs. |
| Seamless travel vs convenience / high for player choice, mixed for mandatory seamlessness | [Starfield landing thread](https://www.reddit.com/r/Starfield/comments/1lijwmr), [counter-view](https://www.reddit.com/r/Starfield/comments/17ocnhs), [critical review round-up](https://www.pcgamer.com/starfield-scores-critic-roundup/), [Outlaws review](https://www.pcgamer.com/games/action/star-wars-outlaws-review/). Some want meaningful approach/landing; others prefer reaching destinations quickly. Preserve actual player-controlled sequence and optional established travel, not forced downtime (#124 already integrated). |
| Repetition, navigation and inventory friction / high | [No Man's Sky inventory discussion](https://steamcommunity.com/app/275850/discussions/0/695372712737043717/), [new player progression question](https://www.reddit.com/r/NoMansSkyTheGame/comments/1jzvnwv), [inventory sorting](https://www.reddit.com/r/NoMansSkyTheGame/comments/1edg5oz), [NMS gameplay loop counter-view](https://steamcommunity.com/app/275850/discussions/0/4511003232658083661/), [Elite Dangerous recent Steam reviews](https://steamcommunity.com/app/359320/reviews/?browsefilter=trendsixmonths&l=english&p=1). Many appreciate self-directed exploration and collecting; opponents cite repeated loops or poor explanation. Improve finding current destinations and existing options, without adding markers or forcing objectives. |
| Ships and real progression / high | [Elite Dangerous top player reviews](https://steamcommunity.com/app/359320/reviews/?browsefilter=toprated&l=english), [Elite grind discussion, including counter-argument about post-update improvements](https://steamcommunity.com/app/359320/discussions/0/561409854000980330/), [NMS varied playstyles](https://steamcommunity.com/app/275850/discussions/0/601914224408623723/), [Outlaws player reviews](https://steamcommunity.com/app/2842040/reviews/). Players praise ownership, customization, differentiated roles and mastery, criticize excessive grind/complexity. #128/#129 own this; do not duplicate. |
| Companion and persistent consequence / high | [Mass Effect player reviews](https://steamcommunity.com/app/1328670/reviews/?browsefilter=toprated), [loyalty mission discussion](https://www.reddit.com/r/masseffect/comments/1y75glt/which_loyalty_mission_did_you_like_the_most_and/), [critical player discussion](https://steamcommunity.com/app/1328670/discussions/0/603029638548047522/). Emotional investment and choices praised; repeated shooting or low-impact dialogue choices criticized. An authored existing follow-up is better than more static interactions. #131/#132/#122 own it. |
| Readability and player-paced UI / high | [Outlaws independent accessibility review](https://caniplaythat.com/2024/11/11/star-wars-outlaws-accessibility-review/), [publisher accessibility reference](https://www.ubisoft.com/en-ca/help/star-wars-outlaws/gameplay/article/accessibility-features-in-star-wars-outlaws/000109487), [Cyberpunk independent patch accessibility analysis](https://caniplaythat.com/2023/12/05/cyberpunk-2077-patch-2-1-adds-accessibility-features-and-menu/), [CDPR control/readability features](https://support.cdprojektred.com/en/cyberpunk/pc/gameplay/issue/1661/accessibility-features-1), [NMS accessibility feedback](https://www.reddit.com/r/NoMansSkyTheGame/comments/yh899d). Bigger subtitles, opaque backgrounds, reduced visual effects and controls explained in context improve access. Some players prefer clean unobtrusive default UI; make changes opt-in. |
| Why players stop / high breadth, moderate specific causality | [Outlaws negative Steam reviews](https://steamcommunity.com/app/2842040/negativereviews/), [NMS bored-but-mixed discussion](https://steamcommunity.com/app/275850/discussions/0/594069100231189526/), [Elite negative reviews](https://steamcommunity.com/app/359320/negativereviews/?browsefilter=mostrecent&filterLanguage=english). Common reports: bugs, tuning/control barriers, repeated tasks, unclear goals, time cost, low meaningful payoff. Counterexamples enjoy slow traversal and self-defined goals. Do not infer retention numbers from anecdotes. |

## Repository-backed opportunity ranking

Weight: demand 30%, gameplay impact 30%, feasibility 20%, alignment 20%; qualitative 0–100 inputs and weighted score, not telemetry. Source code inspected: `js/ui.js` settings and subtitle/typewriter, `css/style.css` fixed radio/dialogue sizes and OS-only reduced motion, `js/mapui.js` map filters and destination rows but no search, `js/main.js` settings storage, `js/journal.js` and `js/rpgui.js` log/codex; [Art Bible](ART_BIBLE.md), [Living RPG](LIVING_RPG.md), [coordination](DEVELOPMENT_COORDINATION.md). Preserve readability-first; existing #124 physical arrival, #126 HUD notification lanes, #111 exhibits, #128/#129 ownership, #131 Act I and #132 existing civilian routines. Higher-scoring creative or current worker-owned items excluded from selection, not erased.

| Opportunity | D | I | F | A | Score | Disposition |
|---|---:|---:|---:|---:|---:|---|
| Map destination search and empty-state recovery | 92 | 93 | 95 | 95 | **93.5** | select |
| Adjustable dialogue and subtitle size | 90 | 91 | 96 | 96 | **92.7** | select |
| Believable occupation routines | 94 | 95 | 78 | 99 | **92.1** | #132 active, exclude |
| Player-controlled arrival/descent and skip choice | 92 | 97 | 75 | 100 | **91.7** | #124 merged; existing route infrastructure, exclude |
| Named character memory and consequences | 94 | 98 | 70 | 99 | **91.4** | #131/#132/#122, exclude |
| Distinctive world landmark exploration | 93 | 96 | 73 | 99 | **91.1** | #122/#114, exclude |
| Opaque subtitle background/contrast | 87 | 88 | 97 | 94 | **90.7** | select |
| Reduce decorative UI motion, immediate dialogue text | 89 | 89 | 91 | 94 | **90.4** | select |
| Performance/softlock recovery | 97 | 99 | 58 | 100 | **90.4** | #115/CI release, exclude |
| Guided early hours, avoid tutorial overload | 87 | 94 | 75 | 98 | **88.9** | milestone9/ActI overlaps, defer |
| Meaningful trade/cargo role differentiation | 88 | 90 | 81 | 96 | **88.8** | #129/#132, exclude |
| Inventory filter/sort and sell clarity | 90 | 85 | 88 | 92 | **88.5** | #131 invui/rpgui and #132 shop overlap, defer |
| Optional encounter approaches and visible outcomes | 88 | 96 | 58 | 99 | **86.6** | Act I/Duet, defer |
| Physical ship interiors and persistent ownership | 89 | 94 | 61 | 96 | **86.3** | #128, exclude |
| Recall timeline and journal mission summaries | 85 | 88 | 77 | 91 | **85.5** | #131 rpgui, defer |
| Native orbital research/transport attractions | 85 | 91 | 63 | 95 | **84.4** | #114/#122/Zenith work, defer |
| Separate ambient/missions volume ducking and captions | 83 | 83 | 72 | 91 | **82.4** | audio tuning/creative, defer |
| Additional mini-games and cozy interactions | 78 | 83 | 65 | 87 | **78.7** | Braxton/Zenith/Duet, exclude |

## Selected implementation

Four focused, nonoverlapping improvements (all above 80): map destination search, adjustable text size, opaque dialogue/subtitle panels, explicit reduced UI motion/player-paced dialogue setting. Native UI-only preferences do not modify campaign/player saves or physical renderer behavior. Search existing authorized destinations only, preserving active objective markers and original travel rules. Default presentation unchanged. No new quest/name/asset. Settings and map tests, desktop/mobile current-branch browser evidence and no page errors required. Existing accessibility settings and drawing/notification components retained.

## Acceptance ledger

- Planned: the four items above. Each actual checkpoint will record exact PR/SHA, tests, screenshot evidence and remaining limitation.
- Duet recommendations: prioritize #132 route/return memory and #122/#114 original cultural landmarks, persistent authored callbacks, and optional playstyles over scale; #111 use meaningful native models rather than gallery alone; preserve established Hush boundaries and all active source work.
- Recurring pilot recommendation: pending actual verified result and owner decision. This is not an automation.


### Checkpoint A — destination search
Implemented optional current-filter search inside the existing destination sheet, case/diacritic/word matching only disclosed name/group/type, clear and no-match state, no active mission suppression or changed availability. Text input does not invoke map hotkeys. Local destination-search and existing mapdata tests passed, syntax and diff clean; browser keyboard/touch verification pending. No gameplay state/save change.

### Checkpoint B — client accessibility preferences
Implemented three opt-in settings in the existing Settings screen: larger text for radio/dialogue/cinematic subtitles, solid contrast panel, and reduce UI motion/immediate dialogue text with directional damage cue retained. Default stays unchanged; local browser preference persisted separately from Format-2 player saves; storage failure is fail-open. Registered dedicated deterministic and desktop/phone browser tests in existing suite. Focused Tier 1 exact local source 5/5 (syntax, objective-tracker, notifications, destination search, readability); mapdata also passed. Browser evidence pending, no physical hardware or release claim.

### Pilot completed: 27 December
[Draft #134](https://github.com/zwend94/veyra-burning/pull/134), runtime checkpoint `f45251d4323ba85e598f8cdbd57e9ce01e470110`. [Hosted run 52187261284](https://github.com/zwend94/veyra-burning/actions/runs/52187261284): ordinary keyboard/pointer desktop and native touch phone pilot flows and existing map regression passed with no page errors. Existing mobile-wide fixture failed on a pre-existing chapter banner; the stronger #108 scenario explicitly clears its prior opening banner before routine arrivals and separately asserts urgent behavior. [Follow-up 52187770827](https://github.com/zwend94/veyra-burning/actions/runs/52187770827) passed against the same pilot runtime, review-only checkpoint `c3247b90c9ba673914cbcd5162439b3e1950be42`. Neither diagnostic branch is a merge source. Physical-device acceptance not claimed; release manager must reconcile against current main and applicable gates.

**Recommendation:** the single pilot delivered four accessible, player-facing UX improvements with independent test evidence. The signal is useful enough to justify an eight-hour *read/triage* cycle if the owner elects to authorize it; avoid autonomous feature scope creep, use capped source sampling, deduplicate open PRs, and implement only when an opportunity has clear player value, isolated ownership and verification capacity. No recurring pilot created. High-impact systemic creative opportunities remain in the existing Duet/worker assignments.
