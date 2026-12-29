import json
from pathlib import Path
ROOT=Path('/workspace/veyra-burning')
DATA=Path('/workspace/scratch/veyra-resources')
rows=json.loads((DATA/'github2.json').read_text())
manifest={a['id']:a for a in json.loads((ROOT/'assets/manifest.json').read_text())['assets']}
out=[]
date='2026-12-29'
license_conditions={
'MIT':('permitted','Preserve copyright and MIT notice.','Reproduce the license in copies or substantial portions.'),
'BSD-2-Clause':('permitted','Preserve copyright, conditions and disclaimer.','Retain notices in source; reproduce them in binary documentation or materials.'),
'BSD-3-Clause':('permitted','Preserve copyright, conditions and disclaimer.','Retain notices in source and binary distributions; no endorsement by named parties.'),
'Apache-2.0':('permitted','Include license, changes and applicable NOTICE.','Retain applicable notices and satisfy Apache-2.0 conditions if redistributed.'),
'GPL-3.0':('conditional','Retain license and copyright if distributing covered material.','Covered distribution brings GPL source obligations; no code or data approved for Veyra.'),
'MPL-2.0':('conditional','Preserve MPL notices.','Covered files redistributed with source obligations; internal tooling only under consideration.'),
'CC-BY-SA-3.0':('conditional','Credit and identify applicable license and modifications.','Covered adaptations carry share-alike conditions; per-file exceptions apply.'),
'CC0-1.0':('permitted','No credit required by CC0; retain source credit and license in the project ledger.','CC0 assets can be redistributed; trademarks, third-party rights and site/API terms require separate checks.'),
'Zlib':('permitted','Preserve notice and indicate altered sources.','Do not misrepresent authorship or remove the notice from source distributions.'),
'AGPL-3.0':('conditional','Retain license and copyright notices.','Separate code license and API terms; obligations apply if modifying/distributing covered software.'),
'Unknown':('unverified','Read the specific item terms before admitting files.','No redistribution approved; permission unverified.'),
}
def item(id,name,category,application,disposition,reason, *,
         key=None,url=None,repo=None,license=None,license_url=None,version=None,deps=None,browser=None,three=None,
         mobile=None,performance=None,memory=None,security=None,transitive=None,overlap=None,maintain=None,docs=None,
         time=None,scope=None,status=None,verification=None,security_status=None,stage=None,evidence=None,
         commercial=None,attribution=None,redistribute=None,maintenance=None,history=None):
    r=rows.get(key or id,{})
    sha=r.get('sha')
    repo=repo or ('https://github.com/'+r['repo'] if sha else None)
    url=url or repo
    snap=(repo+'/tree/'+sha) if sha else None
    lic=license or r.get('spdx') or 'Unknown'
    lc,la,lr=license_conditions.get(lic,license_conditions['Unknown'])
    license_url=license_url or r.get('licenseUrl')
    version=version or sha or f'Website terms checked {date}'
    catalogue='approved' if scope else ('rejected' if disposition=='reject' else ('reference' if disposition=='architectural-reference' else 'pending'))
    status=status or {'approved':'existing-scoped','rejected':'rejected','reference':'reference-only','pending':'none'}[catalogue]
    verification=verification or ('existing-verified' if scope else 'source-reviewed')
    security_status=security_status or ('existing-scoped' if scope else ('reference-only' if catalogue in ('reference','rejected') else 'pending'))
    stage=stage or ('approval' if scope else ('integration-decision' if catalogue!='pending' else 'evaluation'))
    deps=deps or []
    tooling=category in ('testing','accessibility','asset-processing','profiling','schema-validation')
    asset=category in ('asset-source','animation-source','audio-source')
    if maintenance is None:
        if sha:
            maintenance=f"Inspected commit dated {r.get('date','?')[:10]}; "+('repository archived.' if r.get('archived') else 'repository not archived.')
        else:
            maintenance=f'Website reviewed {date}; release cadence unverified.'
    compat={
      'relevance': application,
      'maintenance':maintenance,
      'licenseScope': 'Pinned license evidence or terms captured for the stated use; other versions and mixed files require review.' if license_url else 'No reusable license established for this scope.',
      'browser':browser or ('Authoring or test tooling only.' if tooling else ('Converted outputs only; native loader remains authoritative.' if asset else 'Reference only; no browser runtime dependency approved.')),
      'three':three or ('No game-side Three.js import.' if tooling else ('Existing conversion and native r170 profile gates apply.' if asset else 'No Three.js integration evaluated.')),
      'mobile':mobile or ('No client shipping cost for authoring tools.' if tooling else ('Require rendered desktop and physical-phone evidence for each new asset.' if asset else 'No physical mobile compatibility measured.')),
      'integration':reason,
      'performance':performance or ('No Veyra-equivalent runtime measurement.' if not tooling else 'Test or authoring performance only; game timing unchanged.'),
      'memory':memory or ('Peak memory unmeasured; game process does not load authoring tools.' if tooling else 'Veyra peak memory unmeasured.'),
      'security':security or ('Pin the reviewed distribution; run without network and with trusted local files.' if tooling else ('Validate original item rights, hashes and converted profile before loading.' if asset else 'No foreign runtime imported; audit exact code before reconsidering.')),
      'transitiveBurden':transitive or ('Runtime package graph not required for this reference.' if disposition in ('architectural-reference','reject','asset-source') else 'Exact dependency graph review remains a gate.'),
      'overlap':overlap or ('Native registry plus manifest inventory owns this scope.' if asset else 'Native systems remain first choice for current expansion foundations.'),
      'maintainability':maintain or ('Keep references separate and recheck license if scope changes.' if catalogue!='approved' else 'Preserve native ownership; recheck new versions and source scope.'),
      'versionStability': 'Commit or release below is reproducible; updates require a new review.' if sha or version.startswith(('npm:','three@','Playwright ')) else 'Website policy can change; recheck exact terms and retain item hashes.',
      'documentation':docs or ('Pinned upstream source and license references recorded.' if sha else 'Creator or institution documentation linked.'),
      'timeSaved':time or ('No estimate until a scoped benchmark or art slice exists.' if not scope else 'Existing workflow reuse; incremental saving not timed.'),
    }
    row={
       'id':id,'name':name,'sourceUrl':url,'repositoryUrl':repo,'version':version,
       'category':category,'license':lic,'licenseUrl':license_url,'commercialUse':commercial or lc,
       'attribution':attribution or la,'redistribution':redistribute or lr,'dependencies':deps,
       'compatibility':compat,'intendedApplication':application,'disposition':disposition,'catalogue':catalogue,
       'stage':stage,'integrationStatus':status,'verificationStatus':verification,
       'securityReviewStatus':security_status,'responsibleWorker':'External resource integration (Worker D)',
       'decisionReason':reason,'evidence':list(dict.fromkeys(u for u in ([url,snap,license_url]+(evidence or [])) if u)),
       'history':[{'date':date,'event':history or 'Discovery and license/compatibility triage recorded for the expansion foundation.'}],
    }
    if scope:row['approvalScope']=scope
    out.append(row)

item('ink','Inkle Ink','narrative','Branch authoring, reusable knots, conditions and variables','architectural-reference',
     'Use knot and divert authoring patterns; native campaign state and dialogue remain authoritative.',
     url='https://www.inklestudios.com/ink/',deps=['.NET toolchain for upstream compiler/runtime'],browser='C# implementation; inkjs is the separately reviewed browser port.',
     overlap='Existing mission page conditionals and campaign outcome validation cover launch requirements.')
item('inkjs','inkjs','narrative','Optional dialogue authoring and branch export','adapter',
     'Prototype passed both choices and restored variables; retain native state now. Reopen with authoring UX evidence and an adapter that exports stable quest IDs.',
     version='npm:inkjs@2.4.1',browser='Browser bundle and Node compiler are distributed; isolated prototype used Node.',
     three='Renderer-independent; use the existing dialogue UI.',performance='Isolated runtime entry 128,258 bytes, 31,560 gzip; compiled two-choice fixture 781 bytes versus 111 native choice JSON bytes.',
     memory='Saved Ink state 466–468 bytes versus 7 bytes of native fixture state; heap unmeasured.',transitive='No npm runtime dependencies reported for 2.4.1.',
     overlap='Convergence has native conditional dialogue, validated choices and save state.',
     verification='prototype-verified',security_status='prototype-scoped',stage='compatibility-prototype',
     evidence=['https://www.npmjs.com/package/inkjs/v/2.4.1'])
item('yarn-spinner','Yarn Spinner','narrative','Authoring jumps, typed variables and dialogue choices','architectural-reference',
     'Study dialogue-node and presentation separation. Upstream is a .NET library; do not add a second dialogue engine.',
     deps=['C#/.NET compiler and runtime'],browser='No verified official browser route in this pass.',overlap='Native dialogue arrays and campaign checkpoints.')
item('sugarcube','Twine SugarCube','narrative','Independent writer mockups and conditional exploration','architectural-reference',
     'Its separate story presentation and save ownership would duplicate normal game services; review authoring flow only.',
     browser='Standalone HTML story format.',three='DOM-based presentation separate from the Veyra scene.')
item('questjs','QuestJS','quest-graph','Independent locations, object relationships and choice graph examples','architectural-reference',
     'Study location/action separation; engine and text parser overlap native campaign factories.',
     key='quest-editor',browser='Browser JavaScript interactive fiction.')
item('xstate','XState','quest-graph','Guarded transitions and validated state-machine patterns','future-investigation',
     'Keep campaign and expansion graphs explicit in native contracts. Evaluate a dev-only visualizer if multi-act authoring becomes a bottleneck.',
     browser='Browser packages available; runtime would be an additional dependency.',three='Renderer-independent package.')
item('pioneer','Pioneer Space Sim','space-simulation','Layered galaxy/system/settlement data and original fictional route abstraction','architectural-reference',
     'Native desktop engine and larger simulation architecture are poor browser fits. Compare seeded organization and data boundaries only.',
     license='GPL-3.0',license_url='https://github.com/pioneerspacesim/pioneer/blob/5aa96504b9c5/README.md',
     deps=['Native C++ engine and Lua scripted modules'],browser='No verified browser target; no code/data-adoption decision.')
item('endless-sky','Endless Sky','space-simulation','Data-driven system links, missions and independent content organization','architectural-reference',
     'Review map and mission data boundaries; keep native Veyra routing and economy. Artwork licensing varies by file.',
     deps=['Native C++ engine','Content packs have separately tracked rights'])
item('space-engineers','Space Engineers public source','space-simulation','High-level example of engineering-oriented world design','reject',
     'Archived source and legal scope unsuited to importing code/assets. Do not depend on or redistribute any material.',
     license='Archived source access; no verified permissive commercial grant',license_url='https://github.com/KeenSoftwareHouse/SpaceEngineers/blob/54f2f0f3169c/README.md',
     deps=['VRage / desktop .NET ecosystem'],browser='Archived desktop sources; no verified portable support.',
     commercial='unverified',redistribute='No reuse or redistribution approved for the archived materials.')
item('spacekit','Spacekit','space-visualization','Survey orbital chart composition and astronomical scale transitions','architectural-reference',
     'spacekit.js 0.1.1 pins Three.js 0.135.0 alongside postprocessing. Avoid a second Three instance and scene lifecycle.',
     deps=['three@0.135.0 in npm spacekit.js@0.1.1','postprocessing','julian'],browser='Browser visualization library.',
     three='Published package pins r135 versus vendored r170.',mobile='Use compositional references only; no budget or memory parity verified.')
item('nasa-eyes','NASA Eyes on Exoplanets','space-visualization','Survey views and cross-scale navigation reference','architectural-reference',
     'Study the presentation and data categories for original fictional world authoring.',
     url='https://eyes.nasa.gov/apps/exo/',license='Public demonstration; reuse terms unreviewed',browser='Web demonstration only.')
item('nasa-exoplanet-archive','NASA Exoplanet Archive','dataset','Reference distributions for fictional system authoring','architectural-reference',
     'Use published measurement ranges as research. Individually review catalogue source papers, archive acknowledgement and rights before extract redistribution.',
     url='https://exoplanetarchive.ipac.caltech.edu/',license='Dataset/table and citation dependent',
     license_url='https://exoplanetarchive.ipac.caltech.edu/docs/acknowledge.html',commercial='unverified',
     attribution='Record applicable archive and paper citations.',redistribute='Verify the selected table, input catalogues and per-source conditions before distributing a dataset.',
     browser='Public tables/API via research workflow; no live game call.')
item('redblob-hex','Red Blob Games hex grids','world-generation','Sector adjacency and linked regions UX reference','architectural-reference',
     'Use mathematical grid concepts for authoring only; native coordinates stay authoritative.',
     url='https://www.redblobgames.com/grids/hexagons/',license='Documentation examples; per-component rights unreviewed',browser='Interactive browser demonstration.')
item('fastnoise-lite','FastNoiseLite','environment-generation','Offline candidate for repeatable noise, biome masks and terrain roughness','adapt-permitted-components',
     'Trial a single seed and authored biome against native terrain, measure recipe reproducibility and geometric budgets before adding any files.',
     deps=['Upstream includes standalone language ports; audit the exact selected port'],browser='JS port can be evaluated for offline generation.',three='Independent of Three; generated geometry still uses native asset/scene path.',
     mobile='Proposed offline use; no client cost.',overlap='Native deterministic terrain and planetary compositions.')
item('wave-function-collapse','WaveFunctionCollapse','environment-generation','Constraint-driven settlement block thumbnails and layout studies','architectural-reference',
     'Use adjacency and failure/backtracking techniques offline; bespoke art and traversal checks remain required.',
     license='MIT',deps=['Reference implementation in C#'],browser='Study algorithm; no runtime port approved.',
     evidence=['https://ojs.aaai.org/index.php/AIIDE/article/view/13002'])
item('mapgen4','Red Blob Games mapgen4','environment-generation','Terrain and drainage as offline design references','architectural-reference',
     'Prototype only if native terrain authoring cannot meet a representative watershed goal. No presumption its dependencies fit the target.',
     browser='Interactive web generator.',overlap='Chandra watershed and native procedural world builders.')
item('cityengine-pyprt','Esri PyPRT / CityEngine','environment-generation','Procedural urban massing and rule-driven planning reference','reject',
     'Python bindings and native runtime are not a static browser fit; wrapper license does not establish runtime or rules permissions.',
     key='cityengine',deps=['Python','Esri Procedural Runtime','CGA rule assets with separate terms'],
     browser='Offline Python authoring only; runtime/rule licenses require separate review.',license='Apache-2.0 wrapper; PRT/rules separately licensed',
     commercial='conditional',redistribute='Wrapper and runtime licenses are separate; no component redistribution approved.')
item('rot-js','ROT.js','environment-generation','Offline grid layout and connectivity alternatives','architectural-reference',
     'Inspect grid layout patterns without replacing bespoke city meshes or mission routes.',
     browser='Browser JavaScript library.',three='2D grid abstractions; conversion would be needed.')
item('yuka','Yuka','npc-simulation','Utility scoring, steering and finite state machine patterns','architectural-reference',
     'Keep native NPC navigation/crowds. Upstream commit recency and mobile NPC-count measurements would need review for a real adapter.',
     browser='ES modules available.',three='Math primitives need a Three adapter.',overlap='Native NPC schedules, proximity and crowd budget.')
item('recast-navigation','Recast Navigation','npc-simulation','Offline navmesh authoring and route validation candidate','architectural-reference',
     'Useful navmesh algorithms, but native engine implementation cannot replace existing route builders directly.',
     deps=['C++ toolchain'],browser='Native C++; compare Recast Navigation JS for browser/WASM.')
item('recast-navigation-js','Recast Navigation JS','npc-simulation','Bounded, optional generated navmesh authoring for complex settlements','future-investigation',
     'Evaluate route success, collision consistency, bytes and bake memory on a dense settlement before adopting.',
     deps=['@recast-navigation/core@0.44.0','@recast-navigation/generators@0.44.0','WASM build of native Recast'],
     browser='Browser WASM integration possible. Offline generation preferred.',three='Official examples bridge Three; r170 pass not performed.',
     security='WASM/package hashes and offline generation limits require review.',transitive='Runtime WASM and generators; validate exact version and pack size.',
     evidence=['https://www.npmjs.com/package/recast-navigation/v/0.44.0'])
item('behavior3js','Behavior3JS','npc-simulation','Tree composition for civilian and companion behavior','reject',
     'Long-unmaintained upstream and tree-runtime overlap; no dependency.',
     browser='JavaScript tree runtime.',overlap='Native bounded NPC logic plus event inputs.')
item('simjs','SimJS','economy-simulation','Discrete-event simulator architecture and scheduling reference','architectural-reference',
     'Review event queue concepts. Native world snapshots and sparse event budgets avoid a runtime dependency.',
     url='https://www.npmjs.com/package/simjs/v/2.0.3',repo='https://github.com/btelles/simjs-updated',
     version='npm:simjs@2.0.3',license='MIT',license_url='https://www.npmjs.com/package/simjs/v/2.0.3',
     browser='JavaScript package; exact browser module entry unverified.',overlap='Native economy tables, travel events, civilian schedules.',
     maintenance='npm metadata reported 2.0.3; repository release cadence unverified.')
item('openmw','OpenMW','rpg','Stable records, load order and separated plugin content','architectural-reference',
     'Study modular record and dependency patterns. Native renderer and game data are outside the integration scope.',
     deps=['C++ desktop engine','Existing commercial game data separately licensed'])
item('openra','OpenRA','rpg','Rules separation, scenario manifests and deterministic validation','architectural-reference',
     'Manifest and test architecture reference; C# engine and mixed data do not fit the browser game.',
     deps=['.NET desktop engine','Separate third-party content terms'])
item('cataclysm-dda','Cataclysm: Dark Days Ahead','rpg','Data-driven definitions, NPC activities and economical inactive regions','architectural-reference',
     'Study component and data patterns. The project license has explicitly listed exceptions, and no code, data, narrative or assets are approved.',
     license='CC-BY-SA-3.0',deps=['Native engine','Third-party fonts and assets have separate terms'])
item('colyseus','Colyseus','rpg','Explicit simulation ownership and state sync boundaries','reject',
     'Node rooms and server state solve multiplayer. Existing game and modest event budgets need no new server.',
     deps=['Node.js server','Schema and transport packages'],browser='Client package requires room service for authoritative simulation.')
item('phaser','Phaser','browser-framework','Browser input and lifecycle implementation reference','reject',
     'A second 2D game engine duplicates Veyra input and scene/lifecycle integration.',
     browser='Browser Canvas/WebGL game engine.',three='Separate renderer and event systems.')
item('three-r170','Three.js r170','rendering','Current native Three.js runtime and examples','adopt-directly',
     'Current vendored r170 remains authoritative. New modules need exact peer and disposal checks.',
     version='three@0.170.0 / r170 (beab9e845f9e5ae11d648f55b24a0e910b56a85a)',deps=['Existing browser WebGL stack'],
     browser='Existing game baseline.',three='Exact current renderer.',overlap='Current core.js and asset profile.',
     scope='Existing vendored Three.js r170 only. No upgrades or additional examples approved by this entry.',
     evidence=['https://threejs.org/docs/','https://github.com/mrdoob/three.js/tree/r170/examples'])
item('three-mesh-bvh','three-mesh-bvh','rendering','Candidate for measured collision or raycast hotspots','future-investigation',
     'Peer range includes r170. Require snapshot of native hits, memory and build/disposal cost before any local adoption.',
     deps=['three >= 0.159.0 peer in 0.10.1'],browser='ESM yes; Veyra compatibility unverified.',three='Peer range includes vendored r170.',
     mobile='Measure BVH build time and memory on physical phone.',memory='Measure acceleration structures per active zone and disposal.',
     overlap='Current collision grids and targeted ray tests.',
     evidence=['https://www.npmjs.com/package/three-mesh-bvh/v/0.10.1'])
item('meshoptimizer','meshoptimizer','asset-processing','Offline indexed geometry ordering and stronger LOD candidate','future-investigation',
     'Compare in-place reordering and baked LOD with native compact profile. Runtime EXT_meshopt_compression requires a separate loader decision.',
     deps=['C++ native or JavaScript/WASM distributions'],browser='Try offline only; eventual decoder would need explicit browser gates.',
     three='Native decoder does not consume EXT_meshopt_compression.',
     overlap='Current compact profile welds indexed geometry and supports authored variants.')
item('gltf-transform','glTF Transform','asset-processing','Offline materials, transforms, texture and geometry authoring','future-investigation',
     'The native encoder already fits shipped assets. Prototype a complex offline conversion only after checking output round-trip and CLI dependencies.',
     deps=['@gltf-transform/core@4.5.1 depends on property-graph ^4.1.0','Optional functions/CLI/codec deps vary'],
     three='Generated files must pass native decoder; avoid compressed glTF extensions until supported.',
     transitive='Core has property-graph; complete CLI graph not reviewed.',evidence=['https://gltf-transform.dev/'])
item('gltf-validator','Khronos glTF Validator','asset-processing','Offline standards diagnostics for suspect GLB inputs and approved conversions','adapter',
     'Optional adapter reports standards errors alongside the native profile. Exact npm package prototyped locally; no automatic install or CI dependence.',
     version='npm:gltf-validator@2.0.0-dev.3.10',deps=['Self-contained Dart-compiled JavaScript; license and NOTICES included'],
     performance='Three real files validated without error, plus two controlled corruptions rejected with precise issue codes. Trial timings available in the specification.',
     transitive='No nested npm runtime dependencies for the tested package. Exact distributed third-party NOTICES retained upstream.',
     status='optional-authoring-adapter',verification='prototype-verified',security_status='prototype-scoped',stage='documentation',
     evidence=['https://www.npmjs.com/package/gltf-validator/v/2.0.0-dev.3.10','https://www.khronos.org/gltf/'])
item('gltf-sample-assets','Khronos glTF Sample Assets','asset-source','Technical profile and renderer test fixtures','asset-source',
     'Use only named test files after checking each per-model README, license, and embedded textures. No gallery import.',
     license='Per-model; project README CC-BY-4.0',
     license_url='https://github.com/KhronosGroup/glTF-Sample-Assets/blob/6927e3f72051/README.md',
     commercial='conditional',attribution='Per-model; reproduce all required author/license credits.',
     redistribute='Each selected model must have cleared commercial and redistribution terms.',
     transitive='Textures, binaries and derivatives can carry separately scoped credits.')
item('kenney','Kenney','asset-source','Candidate civilian props, icons and low-poly modular blocks','asset-source',
     'Direct site returned HTTP 403; creator’s itch.io page and Khronos index accessible. Verify original pack and bundled license before acquiring any item.',
     url='https://kenney.itch.io/kenney-game-assets',
     license='Candidate packs commonly CC0; exact pack unverified',commercial='unverified',
     docs='Creator itch.io listing and published Khronos index; no download or stock redistribution assessed.',
     evidence=['https://kenney.nl/assets/space-kit','https://github.com/KhronosGroup/glTF-Sample-Assets/blob/6927e3f72051/README.md'])
item('poly-haven','Poly Haven','asset-source','One established Kharuun texture and future item-level material leads','asset-source',
     'Reuse only the existing approved texture scope. Require item hashes and license evidence for new sources. Asset license is separate from site/API terms.',
     url='https://polyhaven.com/a/sand_01',license='CC0-1.0',license_url='https://polyhaven.com/license',
     version='sand_01 1K diffuse source SHA-256 '+manifest['kharuun-packed-sand']['sourceSha256'],
     scope='Existing kharuun-packed-sand WebP conversion only; no additional assets or API use.',
     performance='Native one-map 256 px WebP adaptation already in asset manifest; independent timings not measured.')
item('poly-haven-api','Poly Haven public API code','dataset','Asset discovery endpoint documentation reference','architectural-reference',
     'Use provider pages and pinned manual intake. Upstream API code and API terms are separate from CC0 downloadable assets.',
     url='https://polyhaven.com/our-api',deps=['Server dependencies unreviewed'])
item('ambientcg','ambientCG','asset-source','One relay deck texture and future item-level material leads','asset-source',
     'Reuse only the current downscaled relay texture scope; evaluate new files with native texture and memory gates.',
     url='https://ambientcg.com/view?id=MetalPlates016B',license='CC0-1.0',license_url='https://docs.ambientcg.com/license/',
     version='MetalPlates016B 1K JPG archive SHA-256 '+manifest['relay-brushed-panels']['sourceArchiveSha256'],
     scope='Existing relay-brushed-panels WebP conversion only; no other ambientCG files approved here.',
     performance='Native single diffuse 256 px pixel allocation; no additional maps or independently measured runtime timing.')
item('quaternius','Quaternius','asset-source','Statically styled settlements, civilian props and character concepts','asset-source',
     'Creator page declares CC0 for the named pack. Verify selected file and free subset, then normalize and review artistic fit. No paid variants or package mirrors.',
     url='https://quaternius.com/packs/modularscifimegakit.html',license='CC0-1.0',
     license_url='https://quaternius.com/packs/modularscifimegakit.html')
item('kaykit','KayKit Space Base Bits 1.0','asset-source','Two existing external validation props','asset-source',
     'Reuse the existing converted static props under the approved isolated workbench scope. Do not auto-import other pack members.',
     license='CC0-1.0',license_url=manifest['external-kaykit-cargo-a']['licenseUrl'],
     scope='Existing external-kaykit-cargo-a and external-kaykit-solarpanel conversions for isolated showroom use. Native placements require separate approval.',
     performance='Native profile: cargo 128 triangles, 1 draw, 7,296 bytes; solar 118 triangles, 1 draw, 7,396 bytes.',
     memory='Compact vertex colors and no external textures in the converted GLBs. Heap unmeasured.')
item('makehuman','MakeHuman asset data','asset-source','Preserve existing Valech base rig and morph provenance','asset-source',
     'The body base, rig and morphs retain source terms. Existing original garments and character design remain scoped separately. Repository program licensing is out of scope.',
     license='CC0-1.0',license_url='https://github.com/makehumancommunity/makehuman/blob/a8bc2d54ff0ac92e78ff71431b1023eda42bf482/LICENSE.ASSETS.md',
     scope='Existing Valech hero base asset and rig already documented in project credits. No program code or new model sources authorized here.',
     docs='Pinned asset license and native CREDITS; see ledger gap for source checksums.')
item('vrm','VRM specification','animation-source','Humanoid rig metadata and retargeting patterns','architectural-reference',
     'Compare the humanoid bone conventions and require model-specific license metadata. Existing procedural character poses and rigid profile are preserved.',
     license='Specification and model-specific terms',commercial='unverified',
     url='https://vrm.dev/en/',browser='Specification reference; VRM runtime not integrated.',
     three='Format via separately versioned Three adapters.',
     evidence=['https://vrm.dev/en/licenses/model-license/'])
item('three-vrm','@pixiv/three-vrm','animation-source','Retargeting prototype candidate for selected humanoid rigs','future-investigation',
     'Published peer includes r170; use an offline rig converter study before proposing an additional runtime.',
     license='MIT',deps=['three >= 0.137 peer','Six @pixiv/three-vrm component packages in 3.7.0'],
     browser='ESM package; full loader path requires separate adaptation.',three='Peer includes r170; native rigid/hero decoder does not consume VRM metadata.',
     transitive='Six scoped component packages; target model/texture and animation rights remain separate.',
     evidence=['https://www.npmjs.com/package/@pixiv/three-vrm/v/3.7.0'])
item('mixamo','Adobe Mixamo','animation-source','Retargetable motion clips for original NPC rigs','future-investigation',
     'Creator FAQ permits royalty-free use in game projects. Confirm current complete account/service terms and exact redistribution boundaries before any acquisition or use.',
     url='https://helpx.adobe.com/creative-cloud/faq/mixamo-faq.html',license='Adobe terms / Mixamo FAQ',license_url='https://helpx.adobe.com/creative-cloud/faq/mixamo-faq.html',
     commercial='conditional',attribution='Apply current Adobe terms and retain evidence of the exact asset grant.',
     redistribute='Game-embedded use may be allowed; raw file or standalone pack redistribution is not cleared here.',
     deps=['Adobe account and offline rig retargeting pipeline'])
item('cmu-mocap','CMU Graphics Lab Motion Capture Database','animation-source','Open motion reference and offline animation evaluation','future-investigation',
     'Creator database returned HTTP 403. Avoid relying on mirrors or treating reader code licensing as motion data clearance.',
     url='https://mocap.cs.cmu.edu/',license='Dataset terms unverified',verification='unverified',stage='discovery')
item('freesound','Freesound','audio-source','Potential individually cleared non-musical ambience or foley','asset-source',
     'License mixes CC0, CC-BY and NC items. Consider only individually cleared non-musical effects in the original audio workflow. No packages or recordings were downloaded.',
     url='https://freesound.org/help/faq/',license='Per-recording CC0, CC-BY, CC-BY-NC or legacy terms',license_url='https://freesound.org/help/faq/',
     commercial='conditional',attribution='Observe exact sample license and credit original recordist as required.',
     redistribute='CC-BY-NC and unresolved legacy terms are incompatible with commercial intake. Performance rights and uploaded source ownership must be checked.',
     overlap='Native sound synthesis and original Sound plugin workflow.')
item('blender','Blender glTF importer/exporter','asset-processing','Offline 3D source conversion, rig retargeting and material normalization','architectural-reference',
     'Use as an offline tool if an authored model cannot be normalized by the existing static converter. Review source-file rights and native decode separately.',
     url='https://docs.blender.org/manual/en/latest/addons/import_export/scene_gltf2.html',
     repo='https://github.com/blender/blender',license='GPL-2.0-or-later (tool)',
     license_url='https://www.blender.org/about/license/',commercial='conditional',
     attribution='Tool obligations apply if redistributing Blender; exported file rights depend on source material.',
     redistribute='No Blender program redistribution proposed; validate each art source and license.',
     verification='unverified',docs='Upstream documentation and license endpoints returned HTTP 403 in this pass; repository describes the GPL program scope.')
item('playwright','Playwright','testing','Existing browser acceptance and screenshots','adopt-directly',
     'Reuse repository suites and fixed CI version. Do not add a parallel harness or change the browser policy.',
     version='Playwright 1.55.1 (current repository CI pin)',
     license_url='https://github.com/microsoft/playwright/blob/v1.55.1/LICENSE',
     deps=['playwright-core','Pinned Chromium installed by existing workflows'],
     scope='Existing CI and browser fixtures at Playwright 1.55.1 only; no new runtime package.',
     browser='Hosted Chromium browser checks, including desktop and phone simulations.',
     overlap='Existing tests/suite.cjs and validation workflow.',
     evidence=['https://playwright.dev/docs/test-snapshots'])
item('fast-check','fast-check','testing','Property-based verification for dependency graphs and save migrations','future-investigation',
     'Add a development-only fixture only if deterministic enumeration misses meaningful generated cases.',
     browser='Supports web and Node but evaluated here as development-only.',overlap='Current Node suite and deterministic synthetic registrations.')
item('ajv','Ajv','schema-validation','JSON Schema validation for multi-language pack authoring','future-investigation',
     'Native authored-manifest checks keep this slice dependency-free; compare Ajv only after cross-tool JSON Schema is needed.',
     browser='Browser bundle exists; proposed usage is development-only.',security='Review dynamic code generation and trust boundaries before using foreign schemas.',
     overlap='Native manifest contracts and offline registry checker.')
item('dependency-cruiser','dependency-cruiser','schema-validation','Enforce manifest and static-module boundaries','future-investigation',
     'Use stable ID graph validation first. Consider a dev-only import-graph check if pack boundaries grow.',
     deps=['Tool dependency graph unreviewed'],overlap='Native validators and focused tests.')
item('axe-core','axe-core','accessibility','Automated DOM accessibility checks for navigation and campaign panels','future-investigation',
     'Potential targeted Playwright checks for DOM affordances. Set aside canvas handling and human input acceptance for normal accessibility review.',
     browser='Script runs against the DOM.',overlap='Current accessibility and physical input acceptance.',
     deps=['Package injected into browser only during tests if approved'])
item('wcag22','W3C WCAG 2.2','accessibility','Reference for keyboard paths, focus, contrast and controls','architectural-reference',
     'Use normative guidance in addition to controls and physical-device verification.',
     url='https://www.w3.org/TR/WCAG22/',license='W3C document license',license_url='https://www.w3.org/Consortium/Legal/2015/doc-license',
     commercial='conditional',attribution='Cite official recommendation.',redistribute='No reproduction proposed; W3C document permissions govern copies.')
item('lighthouse','Lighthouse','profiling','Investigate startup/network cost alongside actual game scope','future-investigation',
     'Possible dev-only metrics for boot assets. Draw/heap/ordinary control tests and device gates still govern game acceptance.',
     deps=['Node/Chrome tooling','Full transitive graph unreviewed'],overlap='Existing perf and heap acceptance in hosted Playwright.')
item('wfc-paper','WaveFunctionCollapse is Constraint Solving in the Wild','environment-generation','Research on constraints and procedural generation failure modes','architectural-reference',
     'Study formulation and failure modes for original offline tools. No article text, code or examples incorporated.',
     url='https://ojs.aaai.org/index.php/AIIDE/article/view/13002',version='DOI 10.1609/aiide.v13i2.13002',license='Publisher article terms; cited only')
item('pathfinding-demo','Red Blob Games A* demonstration','space-simulation','Route graph search and connectivity education','architectural-reference',
     'Use algorithm and interface ideas for original routing. Preserve existing travel contracts and author route geometry independently.',
     url='https://www.redblobgames.com/pathfinding/a-star/introduction.html',license='Documentation examples; per-component rights unreviewed')

origins=[]
for id,resource,kind,credit,scope in [
    ('external-kaykit-cargo-a','kaykit','source-file','Kay Lousberg / KayKit','Existing isolated workbench; native placement pending.'),
    ('external-kaykit-solarpanel','kaykit','source-file','Kay Lousberg / KayKit','Existing isolated workbench; native placement pending.'),
    ('relay-brushed-panels','ambientcg','source-archive','Lennart Demes / ambientCG','Existing bridge showroom texture; current scope only.'),
    ('kharuun-packed-sand','poly-haven','source-file','Rob Tuytel / Poly Haven','Existing Kharuun texture; current scope only.'),
    ('valech-hero','makehuman','mixed-legacy','Veyra Burning contributors; MakeHuman body and rig','Existing native Valech model; Apache-2.0 original design, CC0-1.0 source base.'),
]:
    a=manifest[id]
    row={'assetId':id,'resourceId':resource,'kind':kind,'assetLicense':a['license'],
         'licenseUrl':a.get('licenseUrl') or 'https://github.com/makehumancommunity/makehuman/blob/a8bc2d54ff0ac92e78ff71431b1023eda42bf482/LICENSE.ASSETS.md',
         'credit':credit,'scope':scope}
    if kind=='mixed-legacy':
        row['evidenceGap']='Native manifest pins the upstream commit and the final asset digest. Individual historical MakeHuman input digests are not present.'
    origins.append(row)
(ROOT/'docs/data').mkdir(parents=True,exist_ok=True)
(ROOT/'docs/data/external-resources.json').write_text(json.dumps(
    {'version':1,'resources':sorted(out,key=lambda r:r['id']),'assetOrigins':origins}, indent=2,ensure_ascii=False)+'\n')
