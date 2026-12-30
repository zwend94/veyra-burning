// Triangles by recipe line: node wip/forge-2026-12-30/cost.mjs ID 1|2
import {createMesh} from '../../tools/forge/mesh.mjs';
import {GENERATORS} from '../../tools/forge/index.mjs';
import {PROFILES} from '../../tools/forge/profiles.mjs';
const [id,tier]=process.argv.slice(2);const k=createMesh(+tier>1?{}:{minCut:GENERATORS[id].minCut??.05,coarse:true});const cost={};
const f=k.faces.push.bind(k.faces);k.faces.push=x=>{const s=new Error().stack.split('\n').filter(l=>/forge\/(?!mesh|index)/.test(l)).map(l=>l.match(/(\w+\.mjs:\d+)/)?.[1]);const key=s.at(-1);cost[key]=(cost[key]??0)+x.p.length-2;return f(x);};
Error.stackTraceLimit=30;
GENERATORS[id].build(k,PROFILES[GENERATORS[id].profile],+tier);
console.log(id,'tier',tier,'triangles',k.faces.reduce((n,x)=>n+x.p.length-2,0));
console.log(Object.entries(cost).sort((a,b)=>b[1]-a[1]).slice(0,30).map(e=>e.join(' ')).join('\n'));
