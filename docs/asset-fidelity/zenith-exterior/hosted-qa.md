# Zenith exterior: exact hosted acceptance (2027-01-01)

Original reviewed candidate: `1d6ccf4e5e9c1fc317c6070f7b1b9c685bff9b48` (tree `20e201cc18a25dc8a86302a17ebdb13a27c6e9fe`). Both individual hosted tests finished green on [review-only run 53088220323](https://github.com/zwend94/veyra-burning/actions/runs/53088220323); unrelated live-display jobs failed, so this is not a whole-workflow pass. Hosted screenshots: [desktop artifact 18381430706](https://github.com/zwend94/veyra-burning/actions/runs/53088220323/artifacts/18381430706) and [phone artifact 18380023918](https://github.com/zwend94/veyra-burning/actions/runs/53088220323/artifacts/18380023918) (subject to Actions artifact retention; connector download unavailable). Original authored [matched exterior](before-after.jpg) remains tracked.

| Software browser profile | Bay draws | Bay triangles | Geometries | Textures | JS heap sampled |
|---|---:|---:|---:|---:|---:|
| Desktop 960×540, rear → underside | 178 → 178 | 785,766 → 784,010 | 113 → 105 | 40 → 36 | 179.3 → 179.3 MiB |
| Genuine touch 844×390, rear → underside | 174 → 172 | 785,035 → 783,279 | 109 → 109 | 18 → 18 | 189.8 → 189.8 MiB |

Each profile exercised an explicitly staged owned-craft orbital checkpoint and approach positioning, actual side collision, two real docking activations, ordinary same-craft departure, and stable nine-shell geometry UUIDs. Mobile uses actual CDP touch throttle and Act taps; guided foot routing uses the input-only pilot helper. No page errors. These are headless software samples, not physical-device measurements, a natural campaign playthrough, or proof of a whole-world lifetime memory budget. The exact P0 combined browser verification is recorded below; required CI and post-merge smoke remain separate.

Native #643 source passed all prior sweeps plus 104 near-under/low approaches at the same 4m horizontal/2m vertical envelope, solid central stepped keel at five heights, unchanged art 17,348 far / 7,506 near triangles, and existing Zenith/fleet-detail/CI routing. Interior native test retained five decks, 58 coverage entries and released all 178 local leases.

## Exact hosted log excerpts

Job 164393471427:
```text
2027-01-01T04:25:56.4535691Z [command]/usr/bin/git checkout --progress --force 1d6ccf4e5e9c1fc317c6070f7b1b9c685bff9b48
2027-01-01T04:27:16.3543921Z PASS Zenith rear and near-underside docking/departure, genuine desktop input, stable shell identity {"before":{"shellIds":9,"draws":178,"triangles":785766,"geometries":113,"textures":40,"heapMiB":179.3},"after":{"shellIds":9,"draws":178,"triangles":784010,"geometries":105,"textures":36,"heapMiB":179.3}}
2027-01-01T04:27:16.3585033Z ok    no page errors
```

Job 164393471493:
```text
2027-01-01T04:25:51.0931452Z [command]/usr/bin/git checkout --progress --force 1d6ccf4e5e9c1fc317c6070f7b1b9c685bff9b48
2027-01-01T04:26:26.3667466Z PASS Zenith rear and near-underside docking/departure, genuine touch throttle and taps, stable shell identity {"before":{"shellIds":9,"draws":174,"triangles":785035,"geometries":109,"textures":18,"heapMiB":189.8},"after":{"shellIds":9,"draws":172,"triangles":783279,"geometries":109,"textures":18,"heapMiB":189.8}}
2027-01-01T04:26:26.3669438Z ok    no page errors
```


## Reconciled P0 candidate: exact hosted acceptance

Exact candidate `27589f25c3dde1cba5109ab57f7100f037a79833`, tree `2f6c742af83a168f27341905dcb358892902451a`, includes the final P0 lifecycle source and Zenith. Both independent jobs passed on [review-only run 53089084509](https://github.com/zwend94/veyra-burning/actions/runs/53089084509), which completed all eight review jobs successfully; this is not the mandatory Integration/Acceptance workflow. Screenshots: [desktop artifact 18381157476](https://github.com/zwend94/veyra-burning/actions/runs/53089084509/artifacts/18381157476), [phone artifact 18380593751](https://github.com/zwend94/veyra-burning/actions/runs/53089084509/artifacts/18380593751). Artifact retention is independent of this committed log.

| Software browser profile | Bay draws | Bay triangles | Geometries | Textures | JS heap sampled |
|---|---:|---:|---:|---:|---:|
| Desktop 960×540 rear → underside | 180 → 180 | 791,149 → 788,070 | 113 → 105 | 40 → 36 | 179.3 → 179.3 MiB |
| Genuine touch 844×390 rear → underside | 174 → 172 | 780,427 → 778,671 | 109 → 109 | 18 → 18 | 189.8 → 189.8 MiB |

Same nine static shell geometry identities and no page errors on both; real docking and departure, real touch throttle/Act on phone, staged earned orbital checkpoint and guided input-only foot routing remain as above. This is software rendering, not a hardware/frame-rate or fresh-save campaign claim. Required combined CI, sequencing with other independently verified changes, and production smoke remain pending.

Job 164396194146:
```text
2027-01-01T04:34:18.0991969Z [command]/usr/bin/git checkout --progress --force 27589f25c3dde1cba5109ab57f7100f037a79833
2027-01-01T04:35:35.2554045Z PASS Zenith rear and near-underside docking/departure, genuine desktop input, stable shell identity {"before":{"shellIds":9,"draws":180,"triangles":791149,"geometries":113,"textures":40,"heapMiB":179.3},"after":{"shellIds":9,"draws":180,"triangles":788070,"geometries":105,"textures":36,"heapMiB":179.3}}
2027-01-01T04:35:35.2642022Z ok    no page errors
```

Job 164396194114:
```text
2027-01-01T04:34:21.6068558Z [command]/usr/bin/git checkout --progress --force 27589f25c3dde1cba5109ab57f7100f037a79833
2027-01-01T04:35:33.3747330Z PASS Zenith rear and near-underside docking/departure, genuine touch throttle and taps, stable shell identity {"before":{"shellIds":9,"draws":174,"triangles":780427,"geometries":109,"textures":18,"heapMiB":189.8},"after":{"shellIds":9,"draws":172,"triangles":778671,"geometries":109,"textures":18,"heapMiB":189.8}}
2027-01-01T04:35:33.3751232Z ok    no page errors
```
