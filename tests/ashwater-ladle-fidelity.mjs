// Independent actual Kharuun scene builds before/after only the additive
// Last Ladle exterior. Preserve all collision, lamps and other native groups.
import assert from 'node:assert/strict';import {register} from 'node:module';import {createHash} from 'node:crypto';import {spawnSync} from 'node:child_process';import {fileURLToPath} from 'node:url';
import {imp} from './node-dom.mjs';
const baseline=process.argv.includes('--original');
if(baseline)register('data:text/javascript,'+encodeURIComponent("export async function resolve(s,c,next){if(s==='./kharuun-ladle-art.js')return {url:'data:text/javascript,'+encodeURIComponent('export const dressLastLadle=()=>{}'),shortCircuit:true};return next(s,c)}"));
const {buildScene}=await imp('khscene.js');const scene=buildScene();
const h=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const layout=h({boxes:scene.boxes,lamps:scene.lamps});
let root=scene.group,rows=root.children.map((o,i)=>{const h=createHash('sha256');let meshes=0,tris=0,bytes=0;
 o.traverse(m=>{if(!m.geometry)return;meshes++;tris+=(m.geometry.index?.count??m.geometry.attributes.position?.count??0)/3;
  for(const [name,a]of [...Object.entries(m.geometry.attributes),...(m.geometry.index?[['index',m.geometry.index]]:[])]){const b=Buffer.from(a.array.buffer,a.array.byteOffset,a.array.byteLength);h.update(name).update(b);bytes+=b.length;}
 });return {i,type:o.type,meshes,tris,bytes,sha:h.digest('hex')};});
console.log('LADLE_SCENE '+JSON.stringify({layout,rows}));scene.dispose();
if(!baseline){
 const r=spawnSync(process.execPath,[fileURLToPath(import.meta.url),'--original'],{encoding:'utf8'});assert.equal(r.status,0,r.stdout+r.stderr);
 const old=JSON.parse(r.stdout.split('\n').find(x=>x.startsWith('LADLE_SCENE ')).slice('LADLE_SCENE '.length));
 assert.equal(layout,old.layout,'entire native Kharuun collision and lamp identity unchanged');assert.equal(rows.length,old.rows.length);
 const changed=[];let addedTris=0,addedBytes=0;
 for(let i=0;i<rows.length;i++){const a=old.rows[i],b=rows[i];assert.equal(a.type,b.type);assert.equal(a.meshes,b.meshes,'same native draw groups');if(a.sha!==b.sha){changed.push(i);assert.ok(b.tris>a.tris&&b.bytes>=a.bytes);addedTris+=b.tris-a.tris;addedBytes+=b.bytes-a.bytes;}}
 assert.equal(changed.length,3,'only original wall/metal/trim geometry changes');assert.ok(addedTris>0&&addedTris<1000&&addedBytes<100000);
 console.log('LADLE_DELTA '+JSON.stringify({layout,changed,addedTris,addedBytes}));
}
