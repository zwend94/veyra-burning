// Source inventory supplements the authoritative manifest and placement ledger.
// Run from the repository root: node tools/asset-source-inventory.cjs > inventory.json
// Source references and procedural candidates are search results, not proof of
// actual runtime use or a complete inventory of unexported/generated geometry.
const fs = require('fs');
const path = require('path');
const ledger = fs.readFileSync('docs/ASSET_UTILIZATION.md', 'utf8');
const sources = fs.readdirSync('js').filter(name => name.endsWith('.js'));
const contents = new Map(sources.map(name => [name, fs.readFileSync(path.join('js', name), 'utf8')]));
const rows = ledger.split('\n');
async function main() {
  const manifest = (await import('./asset-manifests.mjs')).readManifests();
  const {assetVariants}=await import('../js/asset-library.js');
  const {SPECIES}=await import('../js/planetary-wildlife-data.js');
  const variants=assetVariants();
  const assets = manifest.assets.map(asset => {
    const recipes=variants.filter(recipe=>recipe.assetId===asset.id);
    const species=SPECIES.find(row=>'fauna-'+row.id===asset.id);
    const row = rows.find(line => line.startsWith(`| \`${asset.id}\` |`));
    const cells = row ? row.split('|').map(cell => cell.trim()) : [];
    const references = sources.filter(name => {
      const source = contents.get(name);
      return ["'", '"', '`'].some(quote => source.includes(`${quote}${asset.id}${quote}`));
    });
    return {
      id: asset.id,
      source: {path: asset.path, generator: asset.source || null, sourceUrl: asset.sourceUrl || null, creator: asset.creator || null, license: asset.license || null, attribution: asset.attribution || null, sha256: asset.sha256 || null},
      classification: {format: asset.format, family: asset.family || null, fidelity: asset.lod || null, intendedUse: asset.use || null},
      resources: {bytes: asset.bytes ?? null, triangles: asset.triangles ?? null, draws: asset.draws ?? null, dimensionsM: asset.dimensionsM || null, textureSize: asset.width && asset.height ? [asset.width, asset.height] : null, optimization: asset.optimization || null},
      dependencies: {collision: asset.collision || null, animations: asset.animations ?? null, bones: asset.bones ?? null},
      integration: {manifestStatus: asset.status || null, ledgerStatus: cells[2] || null, ledgerDescription: cells[3] || null, literalSourceReferences: references.map(name => `js/${name}`)},
      reuse: {variants:recipes.map(recipe=>recipe.id), regionalProfiles:[...new Set(recipes.map(recipe=>recipe.planet))]},
      habitat: species ? {planet:species.zone, location:species.habitat, center:species.center, count:species.count, locomotion:species.locomotion} : null,
      unknown: ['reviewed planetary and faction compatibility', 'reusable components', 'narrative restrictions', 'runtime quality and disposal'],
    };
  });
  // This heuristic labels candidates by source file. The underlying function may
  // generate something else and factories without exported function syntax are absent.
  function candidateCategory(file) {
    if (/ship|capital|fleet|orbit/.test(file)) return 'spacecraft or orbital';
    if (/vehicle|car|rover|traffic/.test(file)) return 'vehicle or traffic';
    if (/people|person|crowd|cast|character/.test(file)) return 'character or equipment';
    if (/wildlife|creature|animal/.test(file)) return 'wildlife';
    if (/building|district|city|metro|interior|dressing|world|terrain|planet/.test(file)) return 'architecture or environment';
    return 'unclassified';
  }
  // Reviewed source signatures: do not inflate the asset catalogue by counting
  // controllers or whole-world scenes as independent reusable models. These are
  // manual source classifications, not rendered or activation proof.
  const reviewed = {
    'js/asset-library.js#createAssetLibrary':['lease controller','Reference-counted acquisition and disposal; not a visual asset.'],
    'js/metro.js#buildMetroPlaces':['native environment assembly','Constructs registered districts and activates shared metropolitan root; actual source models remain manifest IDs.'],
    'js/districts.js#buildDistrict':['native environment assembly','Authored district builder couples scene geometry, collision, routes, merchant and portal metadata.'],
    'js/chandra-scene.js#buildChandraScene':['native environment assembly','Terrain, civic geometry and owned materials; preserve world coordinates and lifecycle.'],
    'js/chandra-seven-scene.js#createSevenScene':['native environment assembly','Sevenbridge scene owns streamed native geometry; not a reusable isolated kit.'],
    'js/elyndra-scene.js#buildElyndraScene':['native environment assembly','Terrain, sky, settlement, collision and fallback lifetime.'],
    'js/elyndra-reef-village-scene.js#buildReefVillage':['native environment subassembly','Native reef architecture contributes boxes to the owning environment; not standalone geometry metadata.'],
    'js/elyndra-runtime.js#createElyndraDressing':['lease controller','Near-only prop placement and fallback restoration; models remain manifest identifiers.'],
    'js/habes-scene.js#buildHabesScene':['native environment assembly','Habes native geography, civic geometry and private material lifetime.'],
    'js/habes-runtime.js#createHabesDressing':['lease controller','Bounded proximity loading, fallback visibility and lease release.'],
    'js/khscene.js#buildScene':['native environment assembly','Kharuun terrain, owned materials, settlement and collision batch.'],
    'js/corrowmere-scene.js#createCorrowmereScene':['native environment assembly','Authored island routes, geometry and scene lifetime.'],
    'js/corrowmere.js#createCorrowmere':['gameplay and scene controller','Local Corrowmere progression and scene orchestration; not a standalone model.'],
  };
  const proceduralCandidates = [];
  for (const [file, source] of contents) {
    for (const match of source.matchAll(/export\s+(?:async\s+)?function\s+((?:build|make|create)[A-Z]\w*)\s*\(/g)) {
      const id=`js/${file}#${match[1]}`, review=reviewed[id];
      proceduralCandidates.push({id, source: `js/${file}`, symbol: match[1], categoryHint: candidateCategory(file),
        classification:review?.[0]||'unreviewed candidate', reviewed:!!review, reviewEvidence:review?.[1]||null});
    }
  }
  const declared = [];
  function declare(file, factory, category, keys) {
    for (const key of keys) {
      declared.push({id:`js/${file}#${factory}/${key}`, source:`js/${file}`, factory, key, category, provenance:'Veyra Burning contributors / Apache-2.0', verification:'source declaration'});
    }
  }
  for (const file of ['ships.js','vehicle-tier-models.js']) {
    declare(file,'buildShip','spacecraft',Array.from(contents.get(file).matchAll(/^\s*build\.(\w+)\s*=/gm), match=>match[1]));
  }
  const capitalTable=contents.get('capitals.js').match(/const BUILD = \{ ([\w, ]+) \};/);
  if (!capitalTable) throw new Error('Capital builder table changed; review procedural inventory extraction');
  declare('capitals.js','buildCapital','capital ship',capitalTable[1].split(', '));
  const looks=contents.get('people.js').split('export const LOOKS = {')[1]?.split('\n};')[0];
  if (!looks) throw new Error('Character appearance table changed; review procedural inventory extraction');
  declare('people.js','makePerson','character appearance',Array.from(looks.matchAll(/^\s*['"]?([\w-]+)['"]?: base\(/gm),match=>match[1]));
  console.log(JSON.stringify({manifestVersion: manifest.version, coverage: 'Manifest complete; procedural exports and literal references are incomplete search candidates.', assets, variants, declaredProceduralAssets:declared, proceduralCandidates}, null, 2));
}
main().catch(error=>{console.error(error);process.exitCode=1;});
