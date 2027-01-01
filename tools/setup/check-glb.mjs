// Runs the Khronos validator over GLB files: node tools/setup/check-glb.mjs FILE_OR_FOLDER ...
// Exits 1 on any error or warning. The validator cannot decode meshopt-compressed
// data and says so as information, so the game's own loader tests still apply.
import { createRequire } from 'node:module';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
const require = createRequire(join(resolve(process.env.VEYRA_ASSET_TOOLS ?? '.'), 'package.json'));
const { validateBytes } = require('gltf-validator');
const files = process.argv.slice(2).flatMap(p => statSync(p).isDirectory() ? readdirSync(p, { recursive: true }).filter(f => f.endsWith('.glb')).map(f => join(p, f)) : [p]);
if (!files.length) { console.error('no GLB files given'); process.exit(2); }
let bad = 0; const notes = new Map();
for (const f of files) {
  const { issues } = await validateBytes(new Uint8Array(readFileSync(f)), { uri: f, maxIssues: 50 });
  for (const m of issues.messages) if (m.severity > 1) notes.set(m.code, (notes.get(m.code) ?? 0) + 1);
  if (issues.numErrors + issues.numWarnings) { bad++; console.log('FAIL', f); for (const m of issues.messages.filter(m => m.severity < 2).slice(0, 5)) console.log('   ', m.code, m.pointer ?? '', m.message); }
}
console.log(`${files.length - bad} of ${files.length} files have no errors or warnings`);
for (const [code, n] of notes) console.log(`  note ${code}: ${n}`);
process.exitCode = bad ? 1 : 0;
