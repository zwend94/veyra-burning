import { imp } from '/home/claude/veyra-burning/tests/node-dom.mjs';
import {readFile} from 'node:fs/promises';
globalThis.fetch=async u=>{u=new URL(u);u.search='';return new Response(await readFile(u))};
const A=await imp('asset-library.js'),F=await imp('metropolitan-plan.js'),{THREE,V3}=await imp('core.js');
const p1=v=>v.toFixed(2), cat={};
const done=new Set();
for(const p of F.RISE.props){const k=p.id+p.ry;const l=await A.acquireAsset(p.id);l.scene.position.set(...p.at);l.scene.rotation.y=p.ry;l.scene.updateMatrixWorld(true);
 // bounding under 1.8m
 const b=new THREE.Box3(),v=new THREE.Vector3();l.scene.traverse(o=>{if(o.isMesh){const a=o.geometry.attributes.position;for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld);if(v.y<31.9)b.expandByPoint(v)}}});
 const n=[];F.fabricNear(p.at[0],p.at[2],.3,n);const c=n.filter(q=>q.y0<=30&&q.y1>30.4);
 if(!done.has(k)){done.add(k);console.log(p.id,'vis x',p1(b.min.x),p1(b.max.x),'z',p1(b.min.z),p1(b.max.z),'| col',c.map(q=>['x',p1(q.x0),p1(q.x1),'z',p1(q.z0),p1(q.z1),'y1',p1(q.y1)].join(' ')).join(' ; '))}l.release();}
console.log('arcade walls');for(const b of F.fabricBoxes)if(b.z1>-1246&&b.z0<-1239&&b.x1>-1140&&b.x0<-1000&&b.y1>29)console.log(Object.entries(b).map(([k,v])=>k+v).join(' '));
console.log('signs near port');for(const s of F.RISE.signs)if(s.z>-1246)console.log(JSON.stringify(s));
const pc=F.RISE.pieces.filter(q=>q.z>-1240&&!q.solid&&q.y-q.h/2<31.8&&q.y+q.h/2>30.5);console.log('nonsolid lowpieces',pc.length,pc.slice(0,8).map(q=>[q.x,q.y,q.z,q.w,q.h,q.d].map(p1).join()));
console.log('pieces ivory/z-1240..',F.RISE.pieces.filter(q=>q.z<-1239&&q.z>-1242&&q.y<32&&!q.solid&&q.x>-1140).map(q=>[q.x,q.y,q.z,q.w,q.h,q.d].map(p1).join()).join(' | '));
