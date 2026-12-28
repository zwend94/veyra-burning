# Convergence integration checkpoint

Owner authorizes Convergence as the first major campaign after prologue/tutorial, followed by independent planetary campaigns. This supersedes older design-only gates. No merge, deployment or spending authorization.

## Shared interface and ownership

Integration branch `feature/convergence-integration` starts from verified main `bf82afb9803658935fe76e16863dfe955eaa7bfb`, including #252. Retains Claude narrative commits `ed2afdb` and `5941e94` unchanged. Narrative owns `js/convergence*.js`, `tests/convergence*` and [campaign contract](CONVERGENCE.md). Integration owns infrastructure, shared registration, routing, persistence and `tests/campaign-persistence.mjs`. Do not duplicate narrative work.

Accept the eight stable `KINDS`, optional `flags.convergence` v1 record and `readConvergence`, `openKinds`, `convergenceStatus`, `leads` interfaces in Claude's contract. Integration adds the save sanitizer; future narrative save registration must reconcile this existing import/table/clean call instead of adding duplicates.

Routing decision: fresh players finish the essential tutorial (`story >= 1`) then Convergence takes campaign priority. Veyra chapter 2 waits; free travel/exploration/services remain available. Existing advanced saves must retain local progress, choices and current jobs. Implement routing only with registered playable Convergence jobs, so a content dependency cannot leave the player with no campaign. Preserve the ordinary single job runner, cp recovery and roaming job HUD. Full cross-world/local campaign handoff and grandfathering policy still need executable coverage.

## Implemented and tested

- Format-2 optional state validation in `saves.js`; malformed records removed locally, valid records copied through Claude's sanitizer.
- Registered `node-campaign-persistence` covers absent/damaged state, all chapter round-trips, terminal decision, stale-session protection and backup restoration. Does not establish actual gameplay reward or death behavior.
- `node tests/campaign-persistence.mjs`: six groups pass.
- `node tests/saves.mjs`: exit 0; log `/workspace/scratch/convergence-saves.log`.
- `git diff --check`: clean.
- No new assets/audio, licensing intake or runtime geometry. Zenith coverage: persistence is a shared save API; isolated state fixtures exercise it without writing to player slots. Narrative native travel/canon activity requires separate acceptance.

## Remaining work

Narrative branch at `5941e94` publishes state/contract only, no playable jobs yet. Integrate subsequent Claude content; register all eight missions, gate fresh campaign routing without trapping advanced saves, prioritize roaming objectives on all five worlds and keep local free exploration. Verify normal desktop/mobile progression, branching, save/load, defeat recovery, exactly-once rewards and all unchanged performance gates. Neither playable slice nor release acceptance is claimed.

## Invocation and temporary-file ledger

2026-12-28 UTC: Cloud runtime skill and `environment_status({})` read; initial offline/starting, wait returned ready. GitHub plugin `fetch_file` for main HANDOFF succeeded. `search_prs(query=repo:zwend94/veyra-burning convergence, per_page=20)` rejected invalid arguments; corrected documented schema (`repository_full_name`, `query=convergence`, `topn=10`) succeeded. HTTPS clone and remote branch inspection confirmed main and narrative SHA. All costs not reported. No production calls or paid jobs.

Temporary files outside repo: `/workspace/scratch/convergence-edit.py` applied save edits then failed locating the suite registration; registration fixed separately and resulting diff inspected. `/workspace/scratch/convergence-saves.log` retains existing save-suite output. No temporary files ship in the game.
