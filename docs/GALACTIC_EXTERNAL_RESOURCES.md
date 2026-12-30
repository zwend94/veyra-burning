# Galactic external resource integration

The [external resource registry](data/external-resources.json) records the package, pinned source revision or item version, rights, compatibility, disposition, evidence, owner and dated history for each review. The current catalogue has 57 entries, including 7 approved scopes, 25 architecture references, 20 pending decisions and 5 rejections. The [asset intake specification](EXTERNAL_ASSET_LIBRARY.md), [native integration guide](ASSET_INTEGRATION.md) and [asset credits](../assets/CREDITS.md) retain authority for acquiring, placing and crediting files. The galactic registry links to those records by stable ID and checks their consistency. Its optional authoring adapter has no game runtime, page or service worker imports.

## Intake and approval

| Stage | Evidence or required action |
|---|---|
| Discovery | Record the creator, release or commit, repository, documentation, candidate scope and responsible worker. Use public, authorized sources without purchases or new infrastructure. |
| Evaluation | Inventory native behavior first. Compare alternatives and estimate implementation and ownership costs. Record browser, Three r170, mobile, performance, memory, security and transitive dependency implications. |
| License verification | Retrieve terms for the exact distribution, item and sidecars. Confirm commercial use, attribution and redistribution for the application. Record evidence individually for source code, data, models, textures, clips and audio inside a distribution. |
| Compatibility prototype | Use a staging directory outside the checkout and a fixed, representative fixture. Check native and external outputs, resource costs, failure cases and reproducibility. Avoid remote or ongoing runtime services. |
| Integration decision | Select one disposition in the registry. Record benefit, native overlap and reason. Preserve rejected records even if a later version gets a separate review. |
| Isolated implementation | Pin the reviewed release or source digest. Put implementation in an isolated feature branch with an explicit scope. Reuse the normal native registry, cache, scene disposal and asset fallback. |
| Testing | Run deterministic, conversion, load/failure and scope-specific browser tests. Use Zenith when the fixture needs a neutral comparison setting. Preserve performance and hardware gates. |
| Documentation | Record applicable license and notices, asset credits, fixture, verification level, limitations and maintenance owner. |
| Approval | Record owner or release authority and scope. Conditional rights require explicit compliance evidence. Release follows the standard review gates and pack activation controls. |

The machine catalogue uses `approved`, `reference`, `pending` and `rejected`. It tracks `disposition`, `stage`, `integrationStatus`, `verificationStatus` and `securityReviewStatus` independently. Scope applies to the recorded version and source. Approval for one asset, package version, or use does not extend to a related item. The existing scoped status recognizes repository approvals already present on the baseline. An integrated candidate requires an explicit approver, integration verification, security approval, an evidence-backed license, and scoped decision. The validator checks the record. Release authority still reviews the evidence.

**Approved existing scopes.** Three.js r170 and CI Playwright 1.55.1, the two KayKit validation props, one ambientCG relay texture, one Poly Haven Kharuun texture, and the MakeHuman base already credited for the Valech model. Each scope lists the items or exact tooling version covered.

**Approved new scope.** On 2026-12-30 the owner approved 71 MakeHuman data files from the MPFB 2.0.18 package for the Lord Malek, Carnivorous and Odessa figures. The [file list](asset-fidelity/characters/makehuman-inputs.json) pins each digest. The [official MPFB v2.0.18 source and bundled-asset license split](https://github.com/makehumancommunity/mpfb2/blob/d0a32e57a7f915cb2f2b95410e2117648c7bbb7e/LICENSE.md) confirms that these mesh, target, rig and weight data fall within CC0, not the GPL add-on program logic. Other files and characters need their own approval.

**Approved Poly Haven props, 2026-12-30.** The owner authorized assets from free resources. Twelve CC0 models were taken in for Footings props, each with its quality tiers; the [lock file](../tools/intake/polyhaven-lock.json) pins every source file and the [intake record](../tools/intake/README.md) describes the conversion. The game makes no Poly Haven request. A further model needs its own pinned entry and origin row. Tiers of one model may share a source payload; two different assets may not.

**Rejected candidates.** Space Engineers archived desktop code and commercial restrictions, PyPRT’s separately licensed runtime and rules plus Python requirements, Behavior3JS maintenance and overlap, and the redundant Phaser engine and Colyseus server stack. Reason and source evidence live in each record. OpenMW, OpenRA, Cataclysm-DDA, Pioneer and Endless Sky remain architecture references.

**Pending candidates.** Inkjs was prototyped and retained for a later authoring adapter decision. Khronos glTF Validator was prototyped and has an opt-in offline adapter. None of these pending items is approved for production. Asset-source status identifies a promising source. Verify the selected item or pack and any separately licensed component before acquisition.

## Asset provenance and conversion

The five existing external or mixed-source outputs, and the twelve character files built from the approved MakeHuman data, are linked in `assetOrigins`. Source hashes and output hashes remain in the [asset manifest](../assets/manifest.json). The checker validates the exact licensed source role, manifest linkage, stable output ID, file evidence and digests, and identifies reused payloads. Generate attribution from these links for review before publishing credits. The existing Valech source is a mixed-license legacy item with a pinned upstream commit and final output digest. Per-input MakeHuman hashes are absent from the historical build evidence. This exception is explicit and scoped to that existing output.

1. Search for an existing native asset ID or matching original source hash before acquiring. Record creator, pack, version, asset identifier, source and license URLs, archive member when applicable, source digest, and a record for every sidecar. Use the [existing staged fetch and conversion tools](EXTERNAL_ASSET_LIBRARY.md) for individually approved static CC0 models. Avoid bulk downloads and arbitrary mirrors.
2. Normalize metres, +Y, facing, ground origin, indexed geometry and geometry bounds in the native profile. Match the original culture or manufacturer styling and verify silhouettes, material response and use at normal viewpoint. Normalize color space and materials, use atlas or vertex color where appropriate, and optimize independently licensed textures within current runtime limits.
3. Select current loader profile and animation clips, validate rig and retargeting offline when required, and record the collision owner and native placement rule. Check actual traversability. Author appropriate LOD or mobile variants under stable IDs when needed and measure draw count, triangles, package bytes, heap and disposal with native equivalents. The native manifest and placement rules govern.
4. Review visual quality in the consumer and, when appropriate, an isolated Zenith exhibit. Validate real desktop and physical-phone budgets and first/repeat loads before requesting integration. Keep existing procedural fallbacks, bounded asset leases and scene teardown. An isolated showroom does not grant permanent placement.

```bash
node tools/galactic-resource-check.mjs
node tools/galactic-resource-check.mjs --credits
node tests/galactic-resources.mjs
```

## Build-versus-reuse decisions

| Area | Native comparison | Decision and next evidence |
|---|---|---|
| Dialogue and quests | Existing Convergence and companion paths hold typed outcomes, conditionals and versioned save fragments. | Keep native runtime contracts. Inkjs offers authoring features. Test writer effort, external ID mapping and undo/recovery against an original multi-scene quest first. Yarn Spinner, SugarCube, QuestJS and XState remain references or pending. |
| Space and economics | The five world registrations, existing local flight, market facts and scoped events already provide game integration points. | Extend native registration, routing and event data. Pioneer and Endless Sky inform scalable organization. Spacekit’s published npm package pins Three r135. Veyra uses r170. SimJS informed discrete-event analysis. |
| NPC navigation | Civilian and companion systems already own state, schedules, pathing and scene boundaries. | Keep native as baseline. Consider an offline Recast WASM bake only for a dense site with measured route and resource improvements. Yuka is a design reference. |
| Environment and art | Native deterministic terrain and authored location styles retain artistic control. | Consider FastNoiseLite, WFC or mapgen4 as offline authoring studies when a concrete planetary thumbnail, watershed or settlement needs them. Compare output seed reproducibility and authoring effort. |
| Asset geometry and loading | Compact indexed GLBs, native decode, versioned URLs and bounded leases are in use. | Add optional Khronos diagnostics for authoring. Evaluate offline meshoptimizer or glTF Transform after identifying a conversion bottleneck. Test Three BVH only on a measured hit-testing bottleneck and account for creation and disposal costs. |
| Testing and budgets | Existing native deterministic suite and pinned Playwright workflow. | Reuse the current harness. Assess fast-check, Ajv, dependency-cruiser, axe-core or Lighthouse against a specific coverage or measurement gap. |

### Isolated prototype evidence

Testing ran in Node 24.22.3. Exact packages were installed in a staging folder with `--ignore-scripts --no-audit --no-fund --save-exact`. Game sources and lockfiles have no new dependency. npm metadata reported no nested runtime dependencies for the two exact packages. The prototype security scope was local fixtures and pinned distributions. A full dependency security review and physical-device runs remain open.

- **inkjs 2.4.1.** Compiled an original ferry-clerk story with a two-choice branch to a shared knot. Choices set a `confidence` variable to `2` or `-1` before a conditional acknowledgment. For both branches, selecting, saving, instantiating a new story and loading state yielded the same companion response and value as a native two-entry result table with a saved choice index. Ink saves measured 466–468 bytes in the original comparison versus 7 bytes for the equivalent native choice state in this fixture. Compiled Ink JSON measured 781 bytes versus 111 bytes of native table JSON. The resolved runtime entry measured 128,258 bytes uncompressed and 31,560 bytes gzip. These figures describe one small fixture. Authoring throughput, heap consumption and mobile behavior were unmeasured. [Package](https://www.npmjs.com/package/inkjs/v/2.4.1).
- **Khronos glTF Validator 2.0.0-dev.3.10.** The native decoder loaded the existing cargo prop at 128 triangles/1 draw, solar prop at 118/1 and dockhand at 4,284/9. The validator reported zero errors or warnings for all three. The dockhand had one informational `UNUSED_OBJECT`. Both approaches rejected the altered document version and a truncated binary. Validator issue codes were `PATTERN_MISMATCH` and `GLB_UNEXPECTED_END_OF_CHUNK_DATA`. One cold process run recorded 0.78–16.18 ms for native decode and 7.99–40.01 ms for standards validation on the valid samples, covering different work. The adapter runs only on demand during authoring. [Package](https://www.npmjs.com/package/gltf-validator/v/2.0.0-dev.3.10).

To reproduce the optional glTF checks, install the exact version in an external directory using the flags above, review its license and NOTICES, then pass its local module and registered asset identifiers. The checker loads local bytes and exposes no sidecar or remote fetch callback.

```bash
node tools/galactic-resource-check.mjs --gltf-validator /path/to/node_modules/gltf-validator/module.mjs external-kaykit-cargo-a external-kaykit-solarpanel dockhand
```

### Source and tool evidence

On 2026-12-29 UTC, the lead verified project access using the GitHub repository connector and inspected open PRs with `gh`. Worker D used read-only `gh api` GitHub metadata, code and license endpoints to collect pinned upstream sources, HTTPS public publisher and creator pages for terms and references, and `npm view` for current npm package metadata. Poly Haven, ambientCG, Quaternius, Adobe FAQ, Freesound, NASA and the referenced Khronos and W3C public pages responded successfully. Direct Kenney, CMU motion capture, and Blender site paths returned HTTP 403. Creator-operated Kenney itch.io and the Khronos index provided narrower secondary evidence for Kenney. The catalogue records unresolved item rights and terms where source evidence was incomplete. Tool costs were not reported, and no subscriptions, generated media or new services were requested.
