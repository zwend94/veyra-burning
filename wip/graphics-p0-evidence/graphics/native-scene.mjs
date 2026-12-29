import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
const base=pathToFileURL(process.cwd()+'/');
const {imp}=await import(new URL('tests/node-dom.mjs',base));
const {V3}=await imp('core.js');
const {buildScene}=await imp('khscene.js');
const {height}=await imp('khland.js');
const start=performance.now();
const scene=buildScene(), ms=performance.now()-start;
const measured=()=>{const buffers=new Set(), meshes=new Set();let triangles=0;const hash=createHash('sha256');scene.group.traverse(o=>{const g=o.geometry;if(!g||meshes.has(g))return;meshes.add(g);const attrs=[...Object.values(g.attributes),g.index].filter(Boolean);triangles+=(g.index?.count??g.attributes.position?.count??0)/3;
for(const {array} of attrs){buffers.add(array.buffer);hash.update(Buffer.from(array.buffer,array.byteOffset,array.byteLength));}});return {bytes:[...buffers].reduce((s,a)=>s+a.byteLength,0),geometries:meshes.size,triangles,hash:hash.digest('hex'),tiles:scene.ground.count()};};
console.log(JSON.stringify({scene:measured(),buildMs:ms}));
for(const [x,z] of [[1500,300],[1640,545],[1940,565],[1500,300]]){const eye=V3(x,height(x,z)+1.7,z);for(let i=0;i<100;i++)scene.update(1/30,eye,i/30);console.log(JSON.stringify({x,z,...measured()}));}
scene.dispose();
