import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {SPECIES,byZone,WILDLIFE_ZONES,habitatY,withinHabitat,decision,phaseSeed,MAX_ACTIVE,OBSERVE_SECONDS} from '../js/planetary-wildlife-data.js';
import {height as kh,roadDist as kr} from '../js/khland.js';
import {height as hb,roadDistance as hr} from '../js/habes-data.js';
import {height as ch,roadDist as cr} from '../js/chandra-data.js';
import {groundHeight as el} from '../js/elyndra-data.js';
import {hotGround} from '../js/elyndra-geography.js';
import {decodeLibraryGLB} from '../js/asset-library.js';
import {AnimationMixer,Box3,Vector3} from '../js/vendor/three/build/three.module.min.js';
const manifest=JSON.parse(await readFile(new URL('../assets/manifest.json',import.meta.url),'utf8')).assets;
const terrain={kharuun:kh,habes:hb,elyndra:el,chandra:ch};
assert.equal(SPECIES.length,8);assert.equal(new Set(SPECIES.map(s=>s.id)).size,8);
assert.equal(byZone('city').length,0);assert.equal(byZone('space').length,0);
for(const z of WILDLIFE_ZONES)assert.equal(byZone(z).length,2);
assert.ok(MAX_ACTIVE<=3&&OBSERVE_SECONDS>=2);
let triangles=0,bytes=0;
for(const s of SPECIES){
 const f=terrain[s.zone],points=[];
 for(let i=0;i<48;i++){const a=i*2.399963,R=s.radius*.8*Math.sqrt(i/48),x=s.center[0]+Math.cos(a)*R,z=s.center[1]+Math.sin(a)*R;if(withinHabitat(s,x,z,f))points.push([x,z]);}
 assert.ok(points.length>=24,s.id+' enough valid natural habitat '+points.length);
 assert.equal(withinHabitat(s,s.center[0]+s.radius+1,s.center[1],f),false);
 for(const [x,z] of points){
   const y=habitatY(s,f,x,z);assert.ok(Number.isFinite(y));
   if(s.zone==='kharuun')assert.ok(kr(x,z)>12,s.id+' no public track overlap');
   if(s.zone==='habes')assert.ok(hr(x,z)>8,s.id+' no public walkway overlap');
   if(s.zone==='chandra')assert.ok(cr(x,z)>7,s.id+' no public road overlap');
   if(s.zone==='elyndra')assert.ok(!hotGround(x,z),s.id+' no molten hazard');
   if(s.locomotion==='swim')assert.ok(f(x,z)<-3&&y<0);
   else if(s.locomotion!=='fly')assert.ok(Math.abs(y-f(x,z))<1e-8,s.id+' sampled terrain');
 }
 const row=manifest.find(m=>m.id==='fauna-'+s.id);
 assert.ok(row&&row.license==='Apache-2.0'&&row.family==='wildlife'&&row.collision.type==='none');
 const buf=await readFile(new URL('../'+row.path,import.meta.url));assert.equal(createHash('sha256').update(buf).digest('hex'),row.sha256);
 const model=decodeLibraryGLB(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength));assert.ok(model.triangles<2200&&model.draws<=8&&buf.byteLength<60000);
 const dims=new Box3().setFromObject(model.scene).getSize(new Vector3());assert.ok(dims.x>.5&&dims.y>.4&&dims.z>1);
 const clip=model.animations.find(c=>c.name===({walk:'Walk',hop:'Hop',fly:'Fly',swim:'Swim'})[s.locomotion]);assert.ok(clip);
 const mixer=new AnimationMixer(model.scene);mixer.clipAction(clip).play();const animated=model.scene.getObjectByName(clip.tracks[0].name.split('.')[0]);mixer.update(.11);
 assert.ok(animated.quaternion.angleTo(animated.quaternion.clone().identity())>.02,s.id+' articulated motion');
 let freed=0;model.scene.traverse(o=>{if(o.isMesh)o.geometry.addEventListener('dispose',()=>freed++);});
 mixer.stopAllAction();mixer.uncacheRoot(model.scene);model.dispose();model.dispose();assert.equal(freed,model.draws,'each owned geometry disposed exactly once');
 assert.equal(phaseSeed(s.id,1),phaseSeed(s.id,1));assert.notEqual(phaseSeed(s.id,1),phaseSeed(s.id,2));triangles+=model.triangles;bytes+=buf.length;
 if(s.temper==='shy')assert.equal(decision(s,3,true,'wander',12),'flee');
 else if(s.temper==='territorial')assert.equal(decision(s,3,true,'wander',12),'warn');
 console.log('PASS',s.id,points.length+' valid terrain samples',model.draws+' draws',model.triangles+' tris',buf.length+' bytes');
}
assert.ok(bytes<360000&&triangles<12500);
console.log('PASS eight distinct original species across four native planets, habitat clearance and indexed animation '+bytes+' bytes / '+triangles+' triangles; no new Veyra wildlife.');
