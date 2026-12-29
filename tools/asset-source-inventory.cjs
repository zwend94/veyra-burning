// Source inventory supplements the manifest and placement ledger without copying them.
// Usage: node tools/asset-source-inventory.cjs > inventory.json
const fs = require('fs');
const path = require('path');
const manifest = JSON.parse(fs.readFileSync('assets/manifest.json', 'utf8'));
const ledger = fs.readFileSync('docs/ASSET_UTILIZATION.md', 'utf8');
const sources = fs.readdirSync('js').filter(name => name.endsWith('.js'));
const contents = new Map(sources.map(name => [name, fs.readFileSync(path.join('js', name), 'utf8')]));
const assets = manifest.assets.map(asset => {
  const row = ledger.split('\n').find(line => line.startsWith(`| \`${asset.id}\` |`));
  const references = sources.filter(name => contents.get(name).includes(`'${asset.id}'`) || contents.get(name).includes(`"${asset.id}"`));
  return {
    id: asset.id,
    manifest: asset,
    ledger: row || null,
    sourceReferences: references.map(name => `js/${name}`),
    unverified: ['planet and faction compatibility', 'reusable components', 'material variations', 'narrative restrictions', 'runtime quality and disposal'],
  };
});
// Exported factories are candidates for human classification, not proof that a
// function generates an asset. Keep file and symbol so reviewers can trace them.
const proceduralCandidates = [];
for (const [file, source] of contents) {
  for (const match of source.matchAll(/export\s+(?:async\s+)?function\s+((?:build|make|create)[A-Z]\w*)\s*\(/g)) {
    proceduralCandidates.push({id: `js/${file}#${match[1]}`, source: `js/${file}`, symbol: match[1], classification: 'unreviewed candidate'});
  }
}
console.log(JSON.stringify({manifestVersion: manifest.version, assets, proceduralCandidates}, null, 2));
