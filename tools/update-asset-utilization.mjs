// Regenerate read-only runtime projection of the authoritative Markdown ledger.
import {readFile,writeFile} from 'node:fs/promises';
import {EXHIBITS} from '../js/public-exhibition-plan.js';
const root=new URL('../',import.meta.url),ledger=await readFile(new URL('docs/ASSET_UTILIZATION.md',root),'utf8'),rows={};
for(const line of ledger.split('\n')){
 const m=line.match(/^\| `([^`]+)` \| ([^|]+) \| ([^|]+) \|/);
 if(m)rows[m[1]]={status:m[2].trim(),locations:m[3].trim()};
}
for(const id of ['external-kaykit-cargo-a','external-kaykit-solarpanel'])rows[id]??={status:'Exhibit',locations:'Cast & Models cargo and energy display; native placement pending'};
for(const e of EXHIBITS){const row=rows[e.id]??(rows[e.id]={status:'Exhibit',locations:''});row.locations+=(row.locations?'; ':'')+(e.trail?'Halden Concord Road approach exhibit':'Halden public gallery');}
const manifest=JSON.parse(await readFile(new URL('assets/manifest.json',root),'utf8'));
const out=Object.fromEntries(manifest.assets.filter(a=>rows[a.id]).map(a=>[a.id,rows[a.id]]));
await writeFile(new URL('js/asset-utilization.json',root),JSON.stringify(out,null,2)+'\n');
