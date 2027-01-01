# Zenith exterior: exact hosted acceptance (2027-01-01)

Original reviewed candidate: `1d6ccf4e5e9c1fc317c6070f7b1b9c685bff9b48` (tree `20e201cc18a25dc8a86302a17ebdb13a27c6e9fe`). Both individual hosted tests finished green on [review-only run 53088220323](https://github.com/zwend94/veyra-burning/actions/runs/53088220323); unrelated live-display jobs failed, so this is not a whole-workflow pass. Hosted screenshots: [desktop artifact 18381430706](https://github.com/zwend94/veyra-burning/actions/runs/53088220323/artifacts/18381430706) and [phone artifact 18380023918](https://github.com/zwend94/veyra-burning/actions/runs/53088220323/artifacts/18380023918) (subject to Actions artifact retention; connector download unavailable). Original authored [matched exterior](before-after.jpg) remains tracked.

| Software browser profile | Bay draws | Bay triangles | Geometries | Textures | JS heap sampled |
|---|---:|---:|---:|---:|---:|
| Desktop 960×540, rear → underside | 178 → 178 | 785,766 → 784,010 | 113 → 105 | 40 → 36 | 179.3 → 179.3 MiB |
| Genuine touch 844×390, rear → underside | 174 → 172 | 785,035 → 783,279 | 109 → 109 | 18 → 18 | 189.8 → 189.8 MiB |

Each profile exercised an explicitly staged owned-craft orbital checkpoint and approach positioning, actual side collision, two real docking activations, ordinary same-craft departure, and stable nine-shell geometry UUIDs. Mobile uses actual CDP touch throttle and Act taps; guided foot routing uses the input-only pilot helper. No page errors. These are headless software samples, not physical-device measurements, a natural campaign playthrough, or proof of a whole-world lifetime memory budget. Exact combined acceptance is required again when the P0 lifecycle baseline is integrated.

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
