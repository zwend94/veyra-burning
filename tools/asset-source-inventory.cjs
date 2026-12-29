// Source inventory supplements the authoritative manifest and placement ledger.
// Run from the repository root: node tools/asset-source-inventory.cjs > inventory.json
// Source references and procedural candidates are search results, not proof of
// actual runtime use or a complete inventory of unexported/generated geometry.
const fs = require('fs');
const path = require('path');
const manifest = JSON.parse(fs.readFileSync('assets/manifest.json', 'utf8'));
const ledger = fs.readFileSync('docs/ASSET_UTILIZATION.md', 'utf8');
const sources = fs.readdirSync('js').filter(name => name.endsWith('.js'));
const contents = new Map(sources.map(name => [name, fs.readFileSync(path.join('js', name), 'utf8')]));
const rows = ledger.split('\n');
const assets = manifest.assets.map(asset => {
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
    unknown: ['reviewed planetary and faction compatibility', 'reusable components', 'supported material variations', 'narrative restrictions', 'runtime quality and disposal'],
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
const proceduralCandidates = [];
for (const [file, source] of contents) {
  for (const match of source.matchAll(/export\s+(?:async\s+)?function\s+((?:build|make|create)[A-Z]\w*)\s*\(/g)) {
    proceduralCandidates.push({id: `js/${file}#${match[1]}`, source: `js/${file}`, symbol: match[1], categoryHint: candidateCategory(file), classification: 'unreviewed candidate'});
  }
}
console.log(JSON.stringify({manifestVersion: manifest.version, coverage: 'Manifest complete; procedural exports and literal references are incomplete search candidates.', assets, proceduralCandidates}, null, 2));
