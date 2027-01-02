// Actual original Pelagic settlement build, same collision/rooms and far
// silhouette, with the five old wedge-leaf placements as control.
import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {createHash} from 'node:crypto';import {imp} from './node-dom.mjs';
const {THREE,Kit}=await imp('core.js'),{buildReefVillage}=await imp('elyndra-reef-village-scene.js'),{dressReefPlanter}=await imp('elyndra-planter-art.js');
const root=new URL('../js/',import.meta.url);
const source=readFileSync(new URL('elyndra-reef-village-scene.js',root),'utf8').replace("dressReefPlanter(k,x,Y,z,1919+x*17+z*7);",`for(let i=0;i<7;i++){const a=i*2.39996,r=.22+(i%3)*.39;
   k.wedge(x+Math.cos(a)*r,Y+.94+(i%2)*.3,z+Math.sin(a)*r,.66,.21,1.62,.25,.68,i%2?C.plant:0x8daa6c,{ry:a,rx:-.50,flat:true});}`).replace(/from\s+['"]\.\/([^'"]+)['"]/g,(_m,p)=>'from '+JSON.stringify(new URL(p,root).href));
const old=await import('data:text/javascript,'+encodeURIComponent(source));
const mat=new THREE.MeshStandardMaterial({vertexColors:true}),boxes=[],oldBoxes=[];
const before=old.buildReefVillage(mat,oldBoxes),after=buildReefVillage(mat,boxes);
function inspect(root){const h=createHash('sha256');let tris=0,bytes=0,draws=0;root.traverse(m=>{if(!m.geometry)return;draws++;tris+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3;for(const [name,a]of [...Object.entries(m.geometry.attributes),...(m.geometry.index?[['index',m.geometry.index]]:[])]){const b=Buffer.from(a.array.buffer,a.array.byteOffset,a.array.byteLength);h.update(name).update(b);bytes+=b.length;}});return{tris,bytes,draws,sha:h.digest('hex')};}
const a=inspect(before.detail),b=inspect(after.detail);assert.equal(a.draws,b.draws);assert.ok(b.tris>a.tris&&b.tris<=a.tris+3000);assert.deepEqual(oldBoxes,boxes,'same native collision and original walkable rooms');
assert.deepEqual(inspect(before.far),inspect(after.far),'unchanged far silhouette and resource cost');
for(const camera of [{x:364,z:226},{x:900,z:226},{x:1600,z:226}]){before.update(camera);after.update(camera);assert.equal(before.detail.visible,after.detail.visible);assert.equal(before.far.visible,after.far.visible);}
const k=new Kit();dressReefPlanter(k,358,21,217,1919+358*17+217*7);for(const {p} of k.l)for(let i=0;i<p.length;i+=18){assert.deepEqual(Array.from(p.slice(i,i+9)),Array.from([p[i+9],p[i+10],p[i+11],p[i+15],p[i+16],p[i+17],p[i+12],p[i+13],p[i+14]]),'each original leaf triangle has the exact opposite winding for the existing FrontSide batch');}
const g=k.litGeo();g.computeBoundingBox();const bounds=g.boundingBox,p=g.attributes.position,c=g.attributes.color;
assert.ok(bounds.min.x>=358-1.55&&bounds.max.x<=358+1.55&&bounds.min.z>=216&&bounds.max.z<=218,'all actual foliage fits the original planter footprint');
assert.ok(bounds.min.y>=21.59&&bounds.max.y<=22.79,'existing planter base and bounded blade height');assert.ok(g.attributes.position.count/3>84,'true leaf geometry instead of seven wedge boxes');
const colors=new Set();for(let i=0;i<c.count;i++)colors.add([c.getX(i),c.getY(i),c.getZ(i)].join('|'));assert.ok(colors.size>5,'existing regional colour ramp represented');
console.log('PELAGIC_PLANTERS '+JSON.stringify({before:a,after:b,deltaTris:b.tris-a.tris,deltaBytes:b.bytes-a.bytes,far:inspect(after.far),boxes:boxes.length,plantTris:p.count/3,plantColors:colors.size,plantBounds:[bounds.min.toArray(),bounds.max.toArray()]}));
g.dispose();for(const v of [before,after])v.group.traverse(m=>m.geometry?.dispose());mat.dispose();
