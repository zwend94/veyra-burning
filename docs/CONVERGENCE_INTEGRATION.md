# Convergence integration checkpoint

Owner authorizes Convergence as the first major campaign after prologue/tutorial, followed by independent planetary campaigns. This supersedes older design-only gates. No merge, deployment or spending authorization.

## Shared interface and ownership

Integration branch `feature/convergence-integration` starts from verified main `bf82afb9803658935fe76e16863dfe955eaa7bfb`, including #252. Retains Claude narrative commits `ed2afdb`, `5941e94` and `70e5ffb` unchanged. Draft integration PR: [#253](https://github.com/zwend94/veyra-burning/pull/253). Narrative owns `js/convergence*.js`, `tests/convergence*` and [campaign contract](CONVERGENCE.md). Integration owns infrastructure, shared registration, routing, persistence and `tests/campaign-persistence.mjs`. Do not duplicate narrative work.

Accept the eight stable `KINDS`, optional `flags.convergence` v1 record and `readConvergence`, `openKinds`, `convergenceStatus`, `leads` interfaces in Claude's contract. Integration adds the save sanitizer; future narrative save registration must reconcile this existing import/table/clean call instead of adding duplicates.

Routing decision: fresh players finish the essential tutorial (`story >= 1`) then Convergence takes campaign priority. Veyra chapter 2 waits; free travel/exploration/services remain available. Existing advanced saves must retain local progress, choices and current jobs. Implement routing only with registered playable Convergence jobs, so a content dependency cannot leave the player with no campaign. Preserve the ordinary single job runner, cp recovery and roaming job HUD. Full cross-world/local campaign handoff and grandfathering policy still need executable coverage.

## Implemented and tested

- Format-2 optional state validation in `saves.js`; malformed records removed locally, valid records copied through Claude's sanitizer.
- Registered `node-campaign-persistence` covers absent/damaged state, all chapter round-trips, terminal decision, stale-session protection and backup restoration. Does not establish actual gameplay reward or death behavior.
- `node tests/campaign-persistence.mjs`: six groups pass.
- `node tests/saves.mjs`: exit 0; log `/workspace/scratch/convergence-saves.log`.
- Scoped Tier 1: syntax, node-saves and node-campaign-persistence **3/3 pass**, 10.761 seconds, no retries or baseline changes. Later dialogue merge syntax pass. All five endings additionally verified directly.
- `node tools/check-doc-links.cjs origin/main HEAD`: seven documents, seven checked references, no missing paths.
- `git diff --check`: clean.
- No new assets/audio, licensing intake or runtime geometry. Zenith coverage: persistence is a shared save API; isolated state fixtures exercise it without writing to player slots. Narrative native travel/canon activity requires separate acceptance.

## Remaining work

Narrative branch at `70e5ffb` publishes state, contract and full five-act dialogue, but no playable jobs yet. Integrate subsequent Claude content; register all eight missions, gate fresh campaign routing without trapping advanced saves, prioritize roaming objectives on all five worlds and keep local free exploration. Verify normal desktop/mobile progression, branching, save/load, defeat recovery, exactly-once rewards and all unchanged performance gates. Neither playable slice nor release acceptance is claimed.

## Invocation and temporary-file ledger

2026-12-28 UTC: Cloud runtime skill and `environment_status({})` read; initial offline/starting, wait returned ready. GitHub plugin `fetch_file` for main HANDOFF succeeded. `search_prs(query=repo:zwend94/veyra-burning convergence, per_page=20)` rejected invalid arguments; corrected documented schema (`repository_full_name`, `query=convergence`, `topn=10`) succeeded. HTTPS clone and remote branch inspection confirmed main and narrative SHA. All costs not reported. No production calls or paid jobs.

Temporary files outside repo: `/workspace/scratch/convergence-edit.py` applied save edits then failed locating the suite registration; registration fixed separately and resulting diff inspected. `/workspace/scratch/convergence-saves.log` retains existing save-suite output. No temporary files ship in the game.

## Routing audit for next integration

`missions.beginStory` starts Veyra chapters and `finishStory` immediately starts the next after saving. Gate both fresh start and saved resume consistently, then restart the unchanged chapter when Convergence resolves. `main.js` already prefers `missions.away()` for local HUD/map objectives; radar separately reads the local marker and needs consistent priority. Do not disable `localCampaignFor(zone).update`: Kharuun, Chandra, Elyndra and Habes combine scenery/NPC updates with story. Gate story interactions/progression inside local controllers, retaining merchants, services, free exploration and older progress. Existing `resumeJob` rebuilds any known job kind without checking campaign completion; inspect completed-job stale snapshots before exactly-once reward acceptance.

Additional temporary logs: `/workspace/scratch/convergence-suite.log` (3/3 focused suite), `convergence-tier1.log` (syntax only: command without node- selector does not select all node jobs), `convergence-all-node.log` (full node-selected suite). GitHub create_pull_request created #253; Codex Tasks create_attachment succeeded. Costs not reported. First pushed checkpoint `422b22e6ddacb9a7ff1f95bc8eedf70bcb0be322` was verified against ls-remote.


## Superseded, 2026-12-28

This checkpoint was merged into `feature/convergence-narrative` (PR #254), where the jobs, routing and playthrough tests now live. Current status: [The Convergence](CONVERGENCE.md#status-and-evidence). The rest of this page is history.
