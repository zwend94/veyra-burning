# Two Veyran attack corvettes — browser activation

Exact tested game tree: `87768b0c8eacca3d6d3e61fce20b78e114ec9bb1` (local `0d4396c149d73a8a0e16790c1724ce3679df19d3`, recovery remote `581cdcc54c17f78a77b259fcb6abdaddc3853a63`).

Software Chromium 158.0.8127.0, Low quality, desktop 960×540 or touch landscape 844×390. Fixture stages an earned Cinder checkpoint, credits/inventory and an explicitly synthetic hostile range target; ordinary controls purchase and fit both ships, activate one, board/skip/dock, use locker, walk to crew and the hull-specific service, take a visibly occupied captain's chair, aim/select/fire, steer, release helm, Continue and depart. Touch taps and throttle are actual; walking uses the keyboard route pilot and a final guided walk. Not a natural fresh campaign or a physical-device measurement. Existing memory, draw, triangle, geometry and texture ceilings held unchanged.

Wardstone touch: PASS exit 0; hangar/helm/Continue 56/83/69 draws and 439/477/437k triangles, sampled JavaScript heap 179.3 MiB, no page errors. Other three exact reconstructed-tree profiles are pending. Prior candidate 196e132 passed three profiles before the environment loss, but not asserted as source-identical. Scope covers two of the fifty requested offensive hulls; not full fleet catalogue completion or final art acceptance.
