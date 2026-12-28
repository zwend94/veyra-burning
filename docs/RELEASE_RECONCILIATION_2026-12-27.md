# Authoritative release and work ownership ledger — 2026-12-27 22:03 CST

This is the current coordination checkpoint for Dot and Claude Code. Refresh main, deployment stamp and open PRs before starting work. Earlier entries below are historical evidence and are not active assignments. GitHub is the source of truth.

## Released baseline

- Main: `eaf475e5c1266a0b762a1ff818479cfca56b5597` (#185). Vercel production READY, public release stamp matches this exact SHA. Private GPT development Site v20 published the same verified fallback revision; do not assume a later branch is served without checking.
- #150 consolidated verified regional stories; obsolete source PRs #136/#142/#143/#147/#144 closed only after source incorporation was established. #177 was recovered and superseded by #185, not merged independently. Diagnostic and evidence-only branches were never release candidates.
- Earlier main releases include #163 Act I/RPG, #155 Braxton golf, #149/#160 five-deck Zenith access and graphical work, #151 Habes reconstruction, #152 Dominion metropolitan models, #154 local relationships/connected city, #156 three owned corvettes/five-world bridge passage, #165 distinctive orbital art, #166 residence storage and orbital discoveries, #168 Habes later campaign, #171 borrowed opening stillblade/Hush, #172 verified GLB cache and #175 Copper Ledger furnishings. These are implemented/merged/deployed slices, not a claim of every roadmap milestone or physical-hardware acceptance.

| Latest player-facing release | Exact evidence and limits |
|---|---|
| [#180](https://github.com/zwend94/veyra-burning/pull/180) Saltwind | Ressa Venn at Halden's Broken Compass, five distinct racers, two laps, 16 sequential checkpoints, single earned reward, retry and return. Natural browser [desktop](https://github.com/zwend94/veyra-burning/actions/runs/52217003745) and [phone](https://github.com/zwend94/veyra-burning/actions/runs/52217494481) passed; touch release guard fixed. |
| [#182](https://github.com/zwend94/veyra-burning/pull/182) Cinder Dock | Original Crooked Lantern courier freighter and two speaking crew; [desktop/phone 2/2](https://github.com/zwend94/veyra-burning/actions/runs/52218157750). |
| [#183](https://github.com/zwend94/veyra-burning/pull/183) Listening Court | Walkable Halden sanctuary, quiet three-chime practice; [desktop/phone 2/2](https://github.com/zwend94/veyra-burning/actions/runs/52218451178). |
| [#176](https://github.com/zwend94/veyra-burning/pull/176) historical prologue | Externally merged at `cd998ec`; prior broad job canceled, exact postmerge [3/3 desktop, portrait, landscape](https://github.com/zwend94/veyra-burning/actions/runs/52219578710) verified full prologue, historical duel and orbital sequence. New intentional loss/ambush amendment **not** in this release. |
| [#185](https://github.com/zwend94/veyra-burning/pull/185) original fleet | 11 original fittings, native Meridian/pickets/Long Patience/Sentinel/Zenith seats, bounded leases; [actual exterior A/B](https://github.com/zwend94/veyra-burning/actions/runs/52219526974) and corrected [cross-orbit lifecycle desktop/phone 2/2](https://github.com/zwend94/veyra-burning/actions/runs/52219875906). Lifecycle phone 256.5MB <260 and desktop 227.9MB <245; no page errors, each old/new four-geometry batch disposed exactly once. Native silhouettes intentionally preserved; not a whole-fleet redesign. [Specification](FLEET_DETAIL.md). |

## Active assignments — exclusive ownership, not deployed

| Dot workstream | Exact checkpoint / current acceptance | Files and coordination boundary |
|---|---|---|
| Capital / Halden spacing | [#187](https://github.com/zwend94/veyra-burning/pull/187), `5b6284a`. Original spacing test passes; stale Listening Court rail count corrected 19→20 by actual route evidence. Strict scene draw calls fall 253→170 phone / 271→188 desktop. Candidate phone heap 272.8MB >260 (baseline 256.5MB); actual gate remains failed, investigate before release. | Owns crowd/shadow changes and minimal shared main seam; coordinate before touching crowd, shadow or main. |
| Act I / Valech visual fidelity | [#188](https://github.com/zwend94/veyra-burning/pull/188), new original detailed skinned Valech asset checkpoint `c2bbb789` (blue skin/amber eyes, 51,662 triangles / 27 cap). Actual render audit pending; release depends on #187. No claim of deployed model. | Owns Valech model/bridge and its asset integration; no franchise replica. |
| Kharuun / cinematic revision | Separate worker, new owner amendment: intentional historical loss to Malek and dramatic original Dominion fleet ambush with Long Patience survivor; implementation and evidence pending. Preserve #176 and #188. | Owns separate battle module and tightly scoped story/prologue changes; no duplication of Valech asset/bridge or shared engine. |
| Living civilizations / optional bar NPC | [#184](https://github.com/zwend94/veyra-burning/pull/184), deterministic mocks and [real fallback 2/2](https://github.com/zwend94/veyra-burning/actions/runs/52219553110). Owner authorizes bounded project usage with $1/month hard cap; no live inference receipt or verified provider cap yet. Held pending #187 required gate. | Owns bar/UI/AI seam; keep fail-closed optional provider and preserve scripted fallback. |
| Planetary art | [#189](https://github.com/zwend94/veyra-burning/pull/189), Elyndra original coastal/volcanic playable vertical slice at `2c7e9b92`; deterministic pass, ordinary desktop/phone rendered acceptance pending via review-only [#190](https://github.com/zwend94/veyra-burning/pull/190). [#191](https://github.com/zwend94/veyra-burning/pull/191) Chandra violet highlands and Unwritten Margin, draft `a2a73038`, deterministic pass; rendered and ordinary-input acceptance pending. Kharuun follows in its separate PR. Overnight check 22:29 CST. | Owns three native planetary modules; preserve Veyra/Habes benchmark, local identities, collisions and native lighting/materials. |
| Release/integration | Dot alone resolves shared integrations and merges eligible verified source. 30-minute coordinator enabled; next 22:05 CST. | Owns release decisions, combined test registrations, deployment and shared main reconciliation. Do not independently merge or restart duplicate automations. |
| Claude Code | Zenith visual overhaul is a possible **separate** assignment, not confirmed or started. Ask owner before taking ownership. | Zenith-specific work can be independent; preserve five decks, ship access, current retail layout, native exhibits, #185 exterior and existing asset budget. Coordinate any edits to shared files listed above. |

## Immediate handoff and separate command center

Claude Code: begin with [current coordination](DEVELOPMENT_COORDINATION.md), [AGENTS](../AGENTS.md), [CLAUDE](../CLAUDE.md), [risk-based QA policy](BROWSER_VERIFICATION.md), [Art Bible](ART_BIBLE.md) and the relevant Zenith/planet spec. Do not restart completed work or duplicate the active worker seams. Check exact latest main, open PR heads and current source tests; coordinate any shared main, crowd/shadow, Valech/bridge, planetary or AI/UI changes with Dot. Keep independently reviewable checkpoints, actual evidence, resource ceilings and Format-2 protection. Only the release coordinator merges. Use original IP and the Habes bespoke regional art benchmark, not franchise replicas.

The separate private command center is at main `5e00c01`; protected Vercel auth/report returned 200, Railway Discord ready with deduplicated notification. #5 backend merged. Optional telemetry endpoints remain disabled until administrative cost controls are established. This is not game deployment evidence and does not authorize new paid infrastructure.

Documentation-only ledger changes are reviewable for Claude Code or attach to a subsequent eligible player-facing release; no standalone game production deployment for this handoff.

---

## Historical staging ledger (not current assignments)

# Consolidated release ledger — historical source staging

Owner authorized eligible merges; no diagnostic-only branches. This candidate combines #140 core, #142 regional stories and #143 Act I/RPG only. Current main is 00b9246 at last observation. #140 mandatory run 52199417052 pending, #142 hosted nine jobs pass 52200030488, #143 10/11 plus exact corrected desktop 52200961471 pass separately. Combined mandatory verification is outstanding. Documentation conflicts preserve both source records, merchant Glassway anchor and regional crowd dialogue preserved alongside RPG stock and Act I cues. Further source integration of #145, #146, #147, #149, verified #144 and #148 is next. Do not merge until actual combined gates pass.

## Consolidation checkpoint 19:41 CST
| Source PR(s) | Exact source | Integration disposition |
|---|---|---|
| #140 (#138/#115, #128, #129, #132, #137, #139 and #141 correction) | 59a31ad0e8db5e25b950491cd6e42d8ffe4f1d2d | Source ancestor; required 52199417052 still in progress. |
| #142 (#114/#122) | a940ca62c287b425f6fbbbc1b3015f1cd6a70360 | Integrated as source parent 0c29c0d; exact regional 9/9. |
| #143 (#131/#136) | 491af5392e2c24112a6c92b788f0c1423c047071 | Integrated as source parent 0c29c0d; 10/11 plus corrected desktop pass; 392 items frozen. |
| #145/#147 | 6f952eed9d399b1090502d71ec0e159545dee845, 9f0852be52a104667d73b5dd87af15250e3bc3f6 | Integrated together; source opening screenshots 4/4; closing deterministic; exact combined pending. |
| #146 | 54d4d4b6f1cd97aa3d80cc64174199bc297ea251 | Mobile objective marker scoped correction integrated; CSS 4 viewports pass; exact runtime pending. |
| #149 | f86b21445713f821b9a761f1b693c34831566b21 | Current Zenith source integrated, local geometry/lease pass; corrected hosted run 52203415155 pending. |
| #148 | d0c2ce21412ea55e32acab47be02eee06c6c1d7d | Source documentation integrated; scoped source CI 52203470018 passed. |
| #144 | 335e9f64bfc9d3ef87cd519d9d26bd96128f98b3 | Deferred awaiting source current hosted 52200313719; prior shader equivalence measured, not a final candidate pass. |
| #112/#118/#119/#120/#121/#123 and audit branches | review evidence only | Excluded deliberately. Only independently verified source corrections may transfer. |
| #122 metropolitan masterplan and Connected Worlds | in #142 | Preserved existing reservations, proposals and seeded geometry; no unapproved geometry relocation. Howden showroom in #137 source; ongoing native exhibitions incomplete. |
| Unfinished opening temporary stillblade/Hush, new orbital art, complete Zenith/capital catalogue, mini golf | no verified source yet | Explicitly deferred per owner release-first instruction; no completed gameplay claim. |
Production remains last verified 00b9246 until exact candidate gates succeed and main/Vercel/Site are synchronized. All source PRs are recoverable. No feature silently dropped. Source merges above auto-merged runtime with manual inspection of main cinematic cue, UI styling, regional merchant/crowd and Act I branches. Final combined tests are required.

### Combined regression reconciliation at 19:43 CST
First exact combined local run `VB_JOBS=4 node tests/suite.cjs --tier=1 node- --json`: 76/77 on source a927156e7300dd5e92595d5844c8ee4f02aad549; node-commerce failed twice because original Veyra-only merchant fixture compared to newly expanded all-world market registry. Corrected assertion preserves exact six original IDs and adds global one-to-one market/merchant registry and all four native world zone identities. Focused `node tests/commerce.mjs` now passed every assertion; no runtime change, no gate weakening. Subsequent combined run required.
#149 fixed central aisle candidate browser both profiles pass, phone full resource pass, desktop strict resource failed heap 256.5MB >245 on standalone main base ([52203415155](https://github.com/zwend94/veyra-burning/actions/runs/52203415155)). The consolidated candidate includes independently verified #115 memory/rig fixes absent from standalone #149; test exact combined desktop/phone before release. Do not excuse genuine heap failure.
Open PR inventory at 19:42: #150, #148, #149, #145, #146, #147, #143, #142, #144, #136, #140, #131, #138, #137, #129, #128, #122, #139, #115, #132, #123, #121, #114, #120, #118, #119, #112; all mapped above. 151 remote branch refs observed; no deletion. Braxton branch at e2c1df7 (existing #126 merge, no minigolf source); connected-exhibitions e4dfa08 and external-asset-library da8261d are exact candidate ancestors. Prior fleet branch be9c0f9 has old equivalents incl earned fitting fix ca2b35b; preserve rather than merge stale history. Modular asset source 29ce06b is patch-equivalent. Other old refs retained for explicit source/canon review; no claims all are eligible. Owner's new planetary art and temporary Hush requests are deferred from release-first work.
