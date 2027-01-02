// Forge Mini from a terminal.
//   node forge-mini/cli.mjs "/help"
//   node forge-mini/cli.mjs generate "ten dock workers for Halden Terrace" --count 10 --model qwen2.5:1.5b
// generate writes the content package and a measurement report to forge-mini/out/.
import { openForge, REPO } from './node-host.mjs';
import { mkdir, writeFile } from 'node:fs/promises';
const argv = process.argv.slice(2), opt = (k, d) => { const i = argv.indexOf('--' + k); return i < 0 ? d : argv[i + 1]; };
const forge = await openForge();
if (argv[0] !== 'generate') { for (const line of argv) console.log((await forge.run(line)).text); process.exit(0); }
const { createModelAdapter } = await import('./js/adapter.js');
const model = createModelAdapter({ base: opt('base', 'http://127.0.0.1:11434'), model: opt('model', 'qwen2.5:1.5b'), api: opt('api', 'ollama'), ctx: +opt('ctx', 4096) });
const count = +opt('count', 10), instruction = argv[1];
let r; try { r = await forge.run(`/character create "${instruction.replace(/"/g, "'")}" --count ${count} --seed ${+opt('seed', 1)}`, { model, progress: p => process.stderr.write(`${p.step}${p.index ? ' ' + p.index + '/' + p.of : ''}${p.attempt ? ' repair' : ''}\n`) }); }
catch (e) { console.error(`Could not reach the model at ${model.info.base} (${e.cause?.code || e.message}). Is Ollama running, and is ${model.info.model} pulled?`); process.exit(1); }
console.log(r.text);
const out = REPO + 'forge-mini/out/', stamp = new Date().toISOString().replace(/[:.]/g, '-');
await mkdir(out, { recursive: true });
const e = await forge.run('/export Forge Mini: ' + instruction.slice(0, 60));
if (e.result.ok) await writeFile(out + `package-${stamp}.json`, JSON.stringify(e.result.package, null, 1));
await writeFile(out + `report-${stamp}.json`, JSON.stringify(r.report, null, 1));
console.log((await forge.run('/validate')).text);
console.log('wrote', out);
