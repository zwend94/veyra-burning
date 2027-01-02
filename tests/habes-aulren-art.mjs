import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {imp} from './node-dom.mjs';

const {THREE,G,V3}=await imp('core.js');
const {buildHabesScene}=await imp('habes-scene.js');
const root=new URL('../js/',import.meta.url);
const source=readFileSync(new URL('habes-scene.js',root),'utf8')
 .replace('dressAulrenGardenBoard(K,hx,hz);',`for(let j=0;j<4;j++)for(let i=0;i<4;i++)box(hx+3.1+i*.6,1.01,hz+1.1+j*.6,.52,.06,.52,(i+j)%2?C.jade:C.stone,false);`)
 .replace('dressAulrenGreenhouseRoof(K,hx,hz);','')
 .replace(/from\s+['"]\.\/([^'"]+)['"]/g,(_full,path)=>'from '+JSON.stringify(new URL(path,root).href));
const original=await import('data:text/javascript,'+encodeURIComponent(source));

function resources(scene){
 const out={draws:0,triangles:0,bytes:0};
 scene.group.traverse(({geometry,isMesh})=>{
  if(!isMesh)return;
  out.draws++;
  out.triangles+=(geometry.index?.count??geometry.attributes.position.count)/3;
  for(const attr of Object.values(geometry.attributes))out.bytes+=attr.array.byteLength;
  out.bytes+=geometry.index?.array.byteLength??0;
 });
 return out;
}

G.quality=0;
const before=original.buildHabesScene(),after=buildHabesScene();
try{
 const old=resources(before),now=resources(after);
 assert.equal(now.draws,old.draws,'same native draw batches');
 assert.equal(now.triangles,old.triangles-16,'roof detail fits within the original board triangle count');
 assert.ok(now.bytes<=old.bytes,'native geometry buffers do not grow');
 assert.deepEqual(after.boxes,before.boxes,'all original colliders, including the strategy table and roof');
 before.group.updateMatrixWorld(true);
 after.group.updateMatrixWorld(true);
 const ray=new THREE.Raycaster(V3(),V3(0,-1,0),0,1);
 const surface=(scene,x,z,y=1.5)=>{
  ray.ray.origin.set(x,y,z);
  return ray.intersectObject(scene.group,true)[0]?.point.y;
 };
 for(let row=0;row<4;row++)for(let column=0;column<4;column++){
  const x=-433+3.1+column*.6,z=-236+1.1+row*.6;
  assert.ok(Math.abs(surface(before,x,z)-1.04)<1e-5,'original raised tile');
  assert.ok(Math.abs(surface(after,x,z)-.983)<1e-5,'inlay faces up on the original table');
 }
 for(const side of [-1,1])for(const offset of [-6.2,-2.1,2.1,6.2]){
  const x=-433+offset,z=-236+side*9.025;
  const rise=surface(after,x,z,7)-surface(before,x,z,7);
  assert.ok(rise>.04&&rise<.07,'roof panel clears and follows the original slope');
 }
 console.log('Aulren Terrace '+JSON.stringify({before:old,after:now,colliders:after.boxes.length}));
}finally{
 before.dispose();
 after.dispose();
}
