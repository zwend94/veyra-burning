// Use the one existing asset-profile writer, not a new runtime decoder.
import {readFileSync,writeFileSync} from 'node:fs';
import {make,MATTE} from './asset-profile.mjs';
import {decodeLibraryGLB} from '../js/asset-library.js';
import {Box3,Vector3} from '../js/vendor/three/build/three.module.min.js';
import assert from 'node:assert/strict';
const [input,output]=process.argv.slice(2);
if(!input||!output?.endsWith('.glb'))throw Error('Usage: node tools/encode-external-asset.mjs triangles.json out.glb');
const o=JSON.parse(readFileSync(input,'utf8'));
assert.ok(typeof o.id==='string'&&/^[a-z0-9-]+$/.test(o.id));assert.ok(o.triangles?.length<=6000&&o.triangles.length>0);
const a=make(o.id,{lean:true}),n=a.group(o.id);
const finite=(x)=>Array.isArray(x)&&x.length===3&&x.every(Number.isFinite);
for(const t of o.triangles){assert.ok(Array.isArray(t.p)&&t.p.length===3&&t.p.every(finite)&&finite(t.c)&&t.c.every(x=>x>=0&&x<=1));a.tri(n,t.p,[t.c,t.c,t.c],MATTE);}
const file=a.encode(),model=decodeLibraryGLB(file.buffer.slice(file.byteOffset,file.byteOffset+file.length)),bb=new Box3().setFromObject(model.scene);
assert.ok(model.triangles>0&&model.triangles<=o.sourceTriangles&&model.draws<=3&&Math.abs(bb.min.y)<.002);
console.log(JSON.stringify({id:o.id,bytes:file.length,triangles:model.triangles,draws:model.draws,size:bb.getSize(new Vector3()).toArray(),min:bb.min.toArray(),max:bb.max.toArray()}));
model.dispose();writeFileSync(output,file);
