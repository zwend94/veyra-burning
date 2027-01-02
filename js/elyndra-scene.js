import { buildElyndraPad, elyndraPadFarTone } from './elyndra-pad-kit.js';
// Terrain, livable courts and original landmarks. Bounded batches, only nearby region details visible.
import { G, THREE, Kit, rng } from './core.js';
import {createNaturalSet,fillPatch} from './natural-scatter.js';
import {createMeadow,pavedMask,boxLookup} from './ground-cover.js';
import {buildArchipelagoScene} from './elyndra-archipelago-scene.js';
import {geographicTrail} from './elyndra-archipelago.js';
import {buildHarbour} from './elyndra-harbour-scene.js';
import {QUAY} from './elyndra-harbour-data.js';
import {volcanic,EMBER} from './elyndra-geography.js';
import {elyndraTerrain,elyndraArchitecture,elyndraWater,tickElyndraLook} from './elyndra-look.js';
import {extendElyndraArchitecture,extendElyndraSkyline} from './elyndra-architecture.js';
import {sidePoint} from './elyndra-studies.js';
import {createPlanetSky} from './planet-sky.js';
import { EDGE, REGIONS, groundHeight, padPoint, researchPoint } from './elyndra-data.js';
const color=(h,x,z)=>{
 const off=Math.hypot(Math.max(QUAY.x0-x,0,x-QUAY.x1),Math.max(QUAY.z0-z,0,z-QUAY.z1)); // rock under and around the built quay; the causeway keeps its sand top
 if(off<19&&(h<3.95||off<3.5&&!(x<QUAY.x0&&Math.abs(z-806)<11)))return h<-9?0x1f4352:h<0?0x3b5258:0x5c5458;
 if(h>0&&volcanic(x,z)>.44)return h>90?0x38333e:h>40?0x554049:0x725c58;
 if(h<-19)return 0x21495f;if(h<-10)return 0x347679;if(h<-4)return 0x3eaaa0;if(h<0)return 0x91c8aa;
 if(h<9)return 0xc0c4a3;if(h>125)return 0x9aaba1;
 const t=geographicTrail(x,z);if(t.distance<7.0)return 0x7e8968;
 const verdant=x< -760&&z< -335;if(verdant)return Math.sin(x*.021+z*.025)>0?0x35684e:0x4f805f;
 return Math.sin(x*.016+z*.017)>0?0x487d57:0x52896d;
};
// Every built mesh except the terrain itself and the sea.
function gatherMeshes(group,finePatches,land){const out=[];group.updateMatrixWorld(true);group.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&o!==land&&!finePatches.includes(o)&&!/ocean|cloud|vents/i.test(o.name)&&o.material!==land.material)out.push(o);});return out;}
export function buildElyndraScene(){
 const woods=createNaturalSet('elyndra',{quality:G.quality??2,seed:53,shadow:true,far:900}),group=new THREE.Group(),boxes=[],regions=[],ownMats=new Set(),fallbacks=new Map(),C=new THREE.Color();
 // Tall sea cumulus and a wide clear zenith; the shared dome draws at the far plane, so no clip distance can cut it.
 const sky=createPlanetSky({bounce:{day:0x4f8f8f,night:0x4e4636,nightOnly:true},nightGain:4.6,cloud:[.62,.62,1,.9],
  day:{top:0x2f7fae,hor:0xc3dedd,low:0x4f8f8f,sun:0xfff0d2,lit:0xfdfaf0,shade:0x8fb0bd},
  dusk:{top:0x35507a,hor:0xe9ab7e,low:0x5a5a68,sun:0xff9a5a,lit:0xf7b48e,shade:0x6a5f80},
  night:{top:0x0a1424,hor:0x25363f,low:0x101c22,sun:0xb4c6d4,lit:0x43545c,shade:0x141f29}});group.add(sky.mesh);ownMats.add(sky.mesh.material);
 const terrain=new THREE.PlaneGeometry(EDGE*2.25,EDGE*2.25,200,200);terrain.rotateX(-Math.PI/2);const a=terrain.attributes.position,colors=new Uint16Array(a.count*3);
 // Quay floors and lanes are thin slabs on the level settlement plateaus. Draw the terrain a little below them
 // there (collision keeps the true height), or the two surfaces share a plane and flicker.
 const paved=(x,z,h)=>x>=QUAY.x0&&x<=QUAY.x1&&z>=QUAY.z0&&z<=QUAY.z1&&Math.abs(h-QUAY.y)<.001;
 const drawn=(h,x,z)=>paved(x,z,h)?h-.08:REGIONS.some(r=>Math.abs(h-r.y)<.001)?h-.06:h;
 for(let i=0;i<a.count;i++){const x=a.getX(i),z=a.getZ(i),h=groundHeight(x,z);a.setY(i,drawn(h,x,z));C.setHex(color(h,x,z));colors.set([Math.round(C.r*65535),Math.round(C.g*65535),Math.round(C.b*65535)],i*3);}terrain.setAttribute('color',new THREE.BufferAttribute(colors,3,true));terrain.computeVertexNormals();
 // Analytic smoothed slope normals agree across adjacent coarse/fine
 // boundaries. They affect lighting only: physical terrain heights and
 // generated collision remain exactly the sampled height function.
 const compressNormal=g=>{const n=g.attributes.normal.array,p=g.attributes.position,b=new Int16Array(n.length),v=new THREE.Vector3();
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),newLand=(x>130&&x<650&&z>8&&z<470)||(x<-720&&z<-300)||(x>740&&z>-690&&z<970)||(x<-730&&z>805);
   if(newLand){const w=7,dhx=groundHeight(x+w,z)-groundHeight(x-w,z),dhz=groundHeight(x,z+w)-groundHeight(x,z-w);v.set(-dhx,2*w,-dhz).normalize();}
   else v.fromArray(n,i*3);
   for(let j=0;j<3;j++)b[i*3+j]=Math.round(Math.max(-1,Math.min(1,v.getComponent(j)))*32767);
  }g.setAttribute('normal',new THREE.BufferAttribute(b,3,true));};compressNormal(terrain);
 const tm=elyndraTerrain();ownMats.add(tm);const mineral=elyndraArchitecture();ownMats.add(mineral);
 // Replace only the archive's coarse ground cells with a finer patch so the rendered
 // pressure-gallery entrance and the collision-height function remain aligned.
 const dx=EDGE*2.25/200,origin=-EDGE*2.25/2;
 // The pressure gallery remains first and unchanged. Each added native
 // trail/shore site is a small local fine patch replacing its coarse cells,
 // not an overlapping second terrain. Shared linear seams eliminate cracks.
 const patchSpecs=[
  [650,810,530,670,5,'Pressure gallery'],
  [130,420,110,260,3,'Pelagic crescent shore'],
  [-1090,-800,-660,-470,2,'Verdant headland'],
  [780,1010,-425,-255,3,'Shattered east causeway'],
  [-1000,-730,820,1030,2,'Cinder saddle'],
  [-1290,-1012.5,850,1230,2,'Secondary caldera lava strata'],
  [-680,-475,750,860,3,'Emberstrand causeway']
 ].map(([ax,bx,az,bz,refine,name])=>({x0:Math.floor((ax-origin)/dx),x1:Math.ceil((bx-origin)/dx),z0:Math.floor((az-origin)/dx),z1:Math.ceil((bz-origin)/dx),refine,name}));
 const indices=terrain.index.array,kept=[];
 // The abyssal plain is dead level under opaque sea. Draw each level block of it as one quad: its edge vertices share
 // that height, so no seam opens, and the triangles saved pay for the planting on land.
 const patched=(i,j)=>patchSpecs.some(q=>i>=q.x0&&i<q.x1&&j>=q.z0&&j<q.z1),PLAIN=5,plain=new Set();
 for(let j=0;j<200;j+=PLAIN)for(let i=0;i<200;i+=PLAIN){const at=(u,v)=>(j+v)*201+i+u,h=a.getY(at(0,0));let level=h<-20;
  for(let v=0;v<=PLAIN&&level;v++)for(let u=0;u<=PLAIN&&level;u++)level=a.getY(at(u,v))===h&&!(u<PLAIN&&v<PLAIN&&patched(i+u,j+v));
  if(!level)continue;plain.add(j/PLAIN*200+i/PLAIN);const A=at(0,0),B=at(0,PLAIN),C4=at(PLAIN,PLAIN),D=at(PLAIN,0);kept.push(A,B,D,B,C4,D);}
 for(let j=0;j<200;j++)for(let i=0;i<200;i++){if(patched(i,j)||plain.has(Math.floor(j/PLAIN)*200+Math.floor(i/PLAIN)))continue;const k=(j*200+i)*6;for(let a=0;a<6;a++)kept.push(indices[k+a]);}
 terrain.setIndex(kept);
 const lerp=(p,q,t)=>p+(q-p)*t,coarse=(i,j)=>a.getY(j*201+i);
 const land=new THREE.Mesh(terrain,tm);land.receiveShadow=true;group.add(land);
 const finePatches=[],patchHeightRows=[];
 for(const {x0,x1,z0,z1,refine,name} of patchSpecs){
  const patch=new THREE.PlaneGeometry((x1-x0)*dx,(z1-z0)*dx,(x1-x0)*refine,(z1-z0)*refine);patch.rotateX(-Math.PI/2);patch.translate(origin+(x1+x0)*dx/2,0,origin+(z1+z0)*dx/2);const pp=patch.attributes.position,pc=new Uint16Array(pp.count*3);
  for(let i=0;i<pp.count;i++){
   const x=pp.getX(i),z=pp.getZ(i),u=(x-origin)/dx,v=(z-origin)/dx;let h=groundHeight(x,z);
   if(Math.abs(u-x0)<.0001||Math.abs(u-x1)<.0001){const X=Math.round(u),j=Math.max(z0,Math.min(z1-1,Math.floor(v)));h=lerp(coarse(X,j),coarse(X,j+1),Math.max(0,Math.min(1,v-j)));}
   else if(Math.abs(v-z0)<.0001||Math.abs(v-z1)<.0001){const Z=Math.round(v),j=Math.max(x0,Math.min(x1-1,Math.floor(u)));h=lerp(coarse(j,Z),coarse(j+1,Z),Math.max(0,Math.min(1,u-j)));}
   pp.setY(i,Math.abs(u-x0)<.0001||Math.abs(u-x1)<.0001||Math.abs(v-z0)<.0001||Math.abs(v-z1)<.0001?h:drawn(h,x,z));C.setHex(color(h,x,z));pc.set([Math.round(C.r*65535),Math.round(C.g*65535),Math.round(C.b*65535)],i*3);
  }patch.setAttribute('color',new THREE.BufferAttribute(pc,3,true));patch.computeVertexNormals();compressNormal(patch);
  const detail=new THREE.Mesh(patch,tm);detail.name='Fine terrain '+name;detail.receiveShadow=true;group.add(detail);finePatches.push(detail);patchHeightRows.push({x0,x1,z0,z1,refine,positions:pp});
 }
 // At atmospheric flight altitude the original 3.6km square water patch
 // ended visibly beside the islands. A two-triangle distant shelf under a
 // fogged ocean keeps the horizon visually coherent, no terrain or collision expansion.
 const oceanSize=EDGE*10,seabedMat=new THREE.MeshStandardMaterial({color:0x225567,roughness:1});ownMats.add(seabedMat);
 const seabed=new THREE.Mesh(new THREE.PlaneGeometry(oceanSize,oceanSize),seabedMat);seabed.name='Distant ocean shelf';seabed.rotation.x=-Math.PI/2;seabed.position.y=-30;group.add(seabed);
 const wm=elyndraWater();ownMats.add(wm);
 const ocean=new THREE.Mesh(new THREE.PlaneGeometry(oceanSize,oceanSize),wm);ocean.name='Extended ocean horizon';ocean.rotation.x=-Math.PI/2;ocean.renderOrder=2;group.add(ocean);
 const stone=0xd6d2be, trim=0x335b62, glow=0x74e2da, roof=0x557f80, wood=0x775e48;
 for(const r of REGIONS){const k=new Kit(), bx=r.x,bz=r.z,y=r.y, rr=rng(184+r.act), local=new THREE.Group();
  const box=(x,cy,z,w,h,d,c,solid=true,renderLift=0)=>{k.box(bx+x,cy+renderLift,bz+z,w,h,d,c,{flat:true});if(solid)boxes.push({x0:bx+x-w/2,x1:bx+x+w/2,y0:cy-h/2,y1:cy+h/2,z0:bz+z-d/2,z1:bz+z+d/2});};
  // Pad and promenade have no vertical lip, and all approach / mission points stay unobstructed.
  // Keep the original, below-ground support collider and landing coordinates.
  boxes.push({x0:bx-66,x1:bx-32,y0:y-.36,y1:y,z0:bz-17,z1:bz+17});
  buildElyndraPad(k,bx-49,y,bz,r.kind,{trim,glow});
  box(-10,y-.12,0,46,.24,30,stone,true,.04);box(0,y-1.0,0,60,1.5,47,roof,false);
  for(const side of [-1,1])for(let i=0;i<4;i++){box(-18+i*12,y+3.2,side*20,1.5,6.4,1.5,stone);box(-18+i*12,y+6.5,side*20,7,.7,4,roof);}
  // Open three-walled market: front at +Z; access at +/-X.
  for(const offset of [-1,1]){const x=offset*17;box(x,y+1.7,-17,6,3.4,1,trim);box(x,y+2.2,-14,6,.35,6,roof);box(x,y+.55,-14,3,1.1,1,wood);}
  const [sx,sy,sz]=sidePoint(r);k.cyl(sx,sy+.55,sz,.5,.75,1.1,trim,{seg:8});k.box(sx,sy+1.2,sz,.9,.22,.7,0xffdca1,{glow:1});k.box(sx,sy+.05,sz,.9,.1,.9,stone);
  const [rx,ry,rz]=researchPoint(r); k.cyl(rx,ry+.55,rz,.75,1,1,trim,{seg:8});k.box(rx,ry+1.1,rz,.65,.16,.65,glow,{glow:1.5});
  if(r.kind==='academy'){
   // Crownwater's floating halls: open monumental arches and radial court.
   for(let i=0;i<12;i++){const t=i*Math.PI/6;box(Math.cos(t)*17,y+7,Math.sin(t)*17,1.3,14,1.3,stone);}
   k.tor(bx,y+14,bz,17,.8,roof,{seg:32,rs:8});k.tor(bx,y+15,bz,11,.4,glow,{seg:24,rs:6});
   // Public reading hall: roof and shaded perimeter frame an eight-metre
   // central aisle from the existing academy. Furnishing and low garden walls
   // share real colliders with the walk graph, never the landing corridor.
   box(0,y-.09,-57,42,.24,28,stone,false);
   box(0,y+4,-70,42,8,1,trim);
   for(const s of [-1,1]){
     box(s*20.5,y+4,-57,1,8,26,stone);
     box(s*12,y+4,-44,16,8,1,stone);
     for(const x of [7,15])box(s*x,y+3.9,-66,1.1,7.8,1.1,roof);
     for(const z of [-54,-62]){
       box(s*12,y+.9,z,9,.24,2.8,wood);
       for(const dx of [-3.5,3.5])box(s*12+dx,y+.43,z,.7,.86,2,trim);
       box(s*12,y+.43,z+3.2,8,.86,.9,stone);
       for(let i=0;i<3;i++)box(s*12-2.7+i*2.7,y+1.08,z,.9,.12,.55,i%2?glow:0xb5a78a,false);
     }
   }
   box(0,y+8.2,-57,44,.4,29,roof);
   k.tor(bx,y+9,bz-57,8,.35,glow,{rx:Math.PI/2,seg:24,rs:5});
   // Deliberately different, sheltered waterfront gardens: a clear promenade
   // runs through the middle, with low seats and raised cultivation beds.
   for(const s of [-1,1]){
     const gx=s*21;
     box(gx,y+.36,46,15,.72,12,stone);
     box(gx,y+.78,46,13,.12,10,0x507f62,false);
     for(let i=0;i<5;i++){const px=bx+gx-5+i*2.5;woods.add('tree',i%2?'saltpalm':'tidecrown',px,y+.84,bz+46,.52,i*2.4,i/5);if(i<4)woods.add('plant','swordfern',px+1.25,y+.84,bz+46+(i%2?1.6:-1.6),.8,i);}
     box(gx,y+.44,36,8,.88,1.1,trim);
   }
   // Small study-table GLB fits this same physical envelope; fallback remains
   // a meaningful furniture group when the optional asset lease is refused.
   const smallTable=new Kit();smallTable.box(bx-6.04,y+.75,bz-47.745,2.3,.2,1.8,wood,{flat:true});smallTable.box(bx-6.04,y+.35,bz-47.745,.4,.7,.4,trim,{flat:true});
   smallTable.box(bx-7,y+.35,bz-48,.45,.7,.45,stone,{flat:true});smallTable.box(bx-5,y+.35,bz-48,.45,.7,.45,stone,{flat:true});
   const tableFallback=smallTable.build({cast:false,receive:true});local.add(tableFallback);fallbacks.set('crownwater-study-table',tableFallback);
   boxes.push({x0:bx-7.192,x1:bx-4.888,y0:y,y1:y+1.0,z0:bz-48.662,z1:bz-46.828});
   // Coastal floating observatory: supported accessible deck and railings cross the waterline.
   box(142,y-.5,0,108,1,12,stone);box(219,y-.6,0,48,1.2,40,stone);
   for(const s of [-1,1]){box(145,y+.65,s*6,100,1.3,.3,trim);box(219,y+.65,s*20,48,1.3,.3,trim);for(const x of [202,230]){k.cyl(x,2,s*12,4,5,12,trim,{seg:10});box(x,y+4,s*12,1.5,8,1.5,stone);}}
   box(243,y+.65,0,.3,1.3,40,trim);box(216,y+8,0,24,.65,28,roof);k.tor(219,y+9,0,11,.5,glow,{seg:24,rs:6});

   for(let i=0;i<4;i++) {const x=55+i%2*14,z=-19+Math.floor(i/2)*16;if(i===0){for(const dx of [-4.7,4.7])box(x+dx,y+2.5,z,.6,5,9,stone);box(x,y+2.5,z-4.2,10,5,.6,stone);box(x-2.4,y+.6,z-1.8,2,1.2,3,wood);box(x+2.3,y+.5,z-2,2,1,1.6,trim);box(x,y-.12,z,10,.24,9,stone,true,.04);}else box(x,y+2.5,z,10,5,9,stone);box(x,y+5.1,z,11,.7,10,roof);}
  }else if(r.kind==='forest'){
   // Fixed foliage away from walks and pad; grown by the scene's one natural set.
   for(let i=0;i<54;i++){const t=i*2.39996,d=36+rr()*45,x=bx+Math.cos(t)*d,z=bz+Math.sin(t)*d,h=groundHeight(x,z);if(Math.hypot(x-(bx-49),z)<21||Math.abs(z-bz)<14||Math.hypot(x-(bx+30),z-(bz+14))<7||Math.hypot(x-(bx-31),z-(bz+27))<7||(x>bx+34&&x<bx+64&&z>bz+14&&z<bz+60))continue;woods.add('tree',i%3?'tidecrown':'saltpalm',x,h-.1,z,1+(i%5)*.06,t,(i%4)/3);boxes.push({x0:x-.6,x1:x+.6,y0:h,y1:h+5,z0:z-.6,z1:z+.6});}
   // Public conservation blind: a direct walking approach from the court
   // to an open viewing deck. No inaccessible roof jump or hidden collision.
   box(48,y-.06,27,6,.14,24,stone,false);
   box(48,y-.04,44,22,.16,18,wood,false);
   box(48,y+3.2,52,22,6.4,.8,trim);
   for(const s of [-1,1]){
     for(const z of [36,51])box(48+s*10,y+2.7,z,1,5.4,1,wood);
     box(48+s*10,y+.6,43,.6,1.2,15,trim);
     box(48+s*6,y+.45,48,5,.9,1.5,wood);
   }
   box(48,y+5.6,46,23,.45,15,roof);
   box(48,y+1.04,50,6,.18,1.2,stone);
   k.box(bx+48,y+1.19,bz+50,4.8,.12,.92,glow,{flat:true});
   // Visible tidewings in fixed census area, animated via shared bounded group update.
   const birds=new Kit();for(let i=0;i<8;i++){const x=i*3-10,z=Math.sin(i)*5;for(const sign of [-1,1])birds.wedge(x+sign*.9,0,z,1.8,.14,.6,.25,.75,0xb6e4cf,{ry:sign*.3,rz:sign*.16});birds.box(x,0,z,.3,.35,1.6,0x446d69);birds.wedge(x,0,z+.6,.8,.1,.5,.3,.4,0x87b69f);}const b=birds.build({cast:false,receive:false});b.name='tidewings';b.position.set(bx+42,y+12,bz+30);local.add(b);
  }else if(r.kind==='salvage'){
   for(let i=0;i<6;i++){box(5+i*9,y+1.5,35,6,3,7,i%2?wood:trim);box(5+i*9,y+3.1,35,7,.35,8,roof);}
   box(55,y+9,18,2,18,2,trim);box(40,y+17,18,32,1.8,2,trim);
   // Public licence and sorting hall, open to the court. Low roof ribs
   // and stacked reusable cargo trays give the working port its own silhouette.
   box(0,y-.06,-53,40,.22,31,stone,false);
   box(0,y+3.6,-68,40,7.2,1,trim);
   for(const s of [-1,1]){
     box(s*19.5,y+3.6,-53,1,7.2,31,trim);
     box(s*13,y+3.6,-38,14,7.2,1,stone);
     for(const z of [-46,-59]){
       box(s*12,y+.7,z,9,1.4,4,wood);
       for(let i=0;i<3;i++)box(s*12-2.8+i*2.8,y+1.95,z,2.2,1.1,3,trim);
     }
     box(s*10,y+7.4,-53,18,.55,33,roof);
   }
   // A skylit central aisle runs between the sorted crates and signed records.
   for(const z of [-38,-48,-58,-68])box(0,y+7.9,z,20,.8,1,trim);
   for(const x of [-8,8])box(x,y+.6,-65,4,1.2,1.4,stone);

  }else if(r.kind==='monastery'){
   // Replace the solid placeholder monastery tower with a genuinely
   // enterable highland instrument chamber. Retain the recognizable roof.
   box(42,y-.07,-26,21,.18,18,stone,false);
   box(42,y+10,-35,21,20,1,stone);
   for(const s of [-1,1]){box(42+s*10,y+10,-26,1,20,18,stone);box(42+s*7,y+10,-17,7,20,1,stone);
     for(const z of [-30,-22]){box(42+s*6,y+.6,z,4,1.2,2.4,trim);k.box(bx+42+s*6,y+1.32,bz+z,3.6,.15,2.2,glow,{flat:true});}
     box(42+s*9,y+11,-26,.3,9,10,0x74a2a2,false);
   }
   box(42,y+20,-26,21.4,.45,18.4,roof);box(42,y+1,-33,7,2,1.8,trim);
   k.tor(bx+42,y+11,bz-26,6,.30,glow,{rx:Math.PI/2,seg:24});
k.cyl(bx+42,y+22,bz-26,0,10,10,roof,{seg:12});k.tor(bx+42,y+29,bz-26,6,.4,glow,{seg:24});
   for(let i=0;i<5;i++)box(9+i*8,y+3,-44,2,6,2,stone);
   // A functional-scale aqueduct and waterfall into a lower rain garden.
   box(-12,y-.6,30,10,1.2,16,stone);box(-12,y+5.2,40,8,2,27,stone);for(const s of [-1,1])box(-12+s*4,y+7,40,.7,2,27,trim);box(-12,y+6.2,40,6,.18,26,0x399da8,false);
   for(const z of [28,43,52])for(const s of [-1,1])box(-12+s*3,y+2.4,z,.8,4.8,.8,stone);
   const cascade=new THREE.Mesh(new THREE.PlaneGeometry(5.5,6),new THREE.MeshStandardMaterial({color:0x8cdcdf,transparent:true,opacity:.72,side:THREE.DoubleSide,depthWrite:false}));cascade.position.set(bx-12,y+3.1,bz+53.6);ownMats.add(cascade.material);local.add(cascade);const pool=new THREE.Mesh(new THREE.CircleGeometry(8,24),wm);pool.rotation.x=-Math.PI/2;pool.position.set(bx-12,y+.03,bz+58);local.add(pool);

  }else if(r.kind==='ruins'){
   for(let i=0;i<7;i++){const t=i*Math.PI/3.5;box(50+Math.cos(t)*13,y+3+rr()*3,30+Math.sin(t)*13,2,6+rr()*3,3,0x858d81);}
   k.tor(bx+50,y+.45,bz+30,8,.5,0x758781,{seg:18,rs:4});
   // A modern reversible survey work shelter stands apart from the ruins.
   // Equipment and seating never imply an origin or alter the ancient stones.
   box(-2,y-.06,52,23,.18,16,stone,false);
   box(-2,y+2.3,59,23,4.6,.7,roof);
   for(const s of [-1,1]){for(const z of [45,59])box(-2+s*10,y+2.2,z,.8,4.4,.8,trim);box(-2+s*6,y+.6,54,5,1.2,3,wood);}
   box(-2,y+4.6,52,24,.45,17,roof);
   k.box(bx-2,y+1.2,bz+57,6,.2,.9,glow,{flat:true});

  }else if(r.kind==='archive'){
   // Dry public reading shelter before the descending pressure galleries.
   // This modern station keeps the inspection route clear and pairs visible
   // instrument benches with a non-interpretive coastal register.
   box(-24,y-.06,54,18,.18,16,stone,false);
   box(-24,y+2.5,62,18,5,1,trim);
   for(const s of [-1,1]){
     box(-24+s*8.5,y+2.5,54,1,5,16,stone);
     box(-24+s*6,y+2.5,46,6,5,1,stone);
     box(-24+s*5,y+.6,57,4,1.2,3,trim);
     k.box(bx-24+s*5,y+1.3,bz+57,3.6,.2,2.6,glow,{flat:true});
   }
   box(-24,y+5,54,20,.45,17,roof);
   // Underwater walkable dry pressure passage, not a swimming mechanic. Clear centreline; transparent water above.
   const glazing=new Kit();for(let z=11;z<=45;z+=3){const h=groundHeight(bx+30,bz+z);for(const s of [-1,1]){box(30+s*4,h+2.2,z,.35,4.4,.45,trim);glazing.box(bx+30+s*4,h+2.2,bz+z,.14,4.4,3.05,0x73c8c9);boxes.push({x0:bx+30+s*4-.15,x1:bx+30+s*4+.15,y0:h,y1:h+4.4,z0:bz+z-1.525,z1:bz+z+1.525});}box(30,h+4.4,z,8.4,.3,3.05,roof);}const mat=new THREE.MeshStandardMaterial({vertexColors:true,transparent:true,opacity:.4,side:THREE.DoubleSide,depthWrite:false});ownMats.add(mat);local.add(glazing.build({mat,cast:false,receive:false}));
   for(const s of [-1,1])box(30+s*8,ry+3.0,38,.8,6,17,stone);box(30,ry+6,45,16,.6,1.2,roof);
  }
  extendElyndraArchitecture(k,r,box,local,boxes,fallbacks);
  if(r.kind==='ruins'){
    // Three crossed low-opacity vent plumes batch into one native mesh.
    // Steam is visual only, derived from the same physical ground sampler.
    const v=[],uv=[];
    for(const [dx,dz,w,h] of [[-48,-22,14,27],[30,-65,13,24],[-25,50,10,21],[62,30,10,17]]){
      const x=EMBER.coneX+dx,z=EMBER.coneZ+dz,y=groundHeight(x,z);
      for(const a of [0,Math.PI/2]){
       const ux=Math.cos(a)*w/2,uz=Math.sin(a)*w/2;
       const pts=[[x-ux,y,z-uz],[x+ux,y,z+uz],[x+ux,y+h,z+uz],[x-ux,y+h,z-uz]];
       for(const j of [0,1,2,0,2,3]){v.push(...pts[j]);uv.push(j===1||j===2?1:0,j>=2?1:0);}
      }
    }
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(v,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{clock:{value:0}},
      vertexShader:'varying vec2 q;uniform float clock;void main(){q=uv;vec3 p=position;p.x+=sin(clock*.5+uv.y*5.)*uv.y*1.8;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
      fragmentShader:'varying vec2 q;uniform float clock;void main(){float x=q.x-.5-.1*sin(q.y*9.-clock*.65),a=exp(-x*x/(.025+.09*q.y))*(1.-smoothstep(.2,1.,q.y))*smoothstep(0.,.09,q.y);a*=.56+.44*sin(q.y*17.-clock*.58+sin(q.x*12.));gl_FragColor=vec4(.73,.70,.68,max(0.,a)*.46);\n#include <colorspace_fragment>\n}'});
    ownMats.add(mat);const vent=new THREE.Mesh(geo,mat);vent.name='geothermal-steam';vent.renderOrder=1;local.add(vent);
  }
  local.add(k.build({cast:true,receive:true,mat:mineral,staticBuffers:true,pack:true}));group.add(local);
  // The whole settlement formerly disappeared at a 380 m horizontal radius,
  // blanking the other islands on arrival. A single tiny batched skyline per
  // region preserves native silhouettes without mounting full scene detail.
  const outline=new Kit(),ob=(x,h,z,w,ht,d,c)=>outline.box(bx+x,y+h,bz+z,w,ht,d,c,{flat:true});
  ob(-49,-.13,0,34,.34,34,elyndraPadFarTone(r.kind));ob(-10,.04,0,46,.12,30,stone);
  if(r.kind==='academy'){ob(0,4,-57,42,8,28,stone);ob(0,8.2,-57,44,.4,29,roof);outline.tor(bx,y+14,bz,17,.8,roof,{seg:20,rs:5});ob(142,-.5,0,108,1,12,stone);ob(219,-.6,0,48,1.2,40,stone);ob(216,8,0,24,.65,28,roof);}
  else if(r.kind==='forest'){ob(48,2.8,46,23,5.6,15,roof);for(let j=0;j<12;j++){const q=j*2.39996,d=42+(j%3)*13;outline.cyl(bx+Math.cos(q)*d,y+4,bz+Math.sin(q)*d,2,4,8,0x367b51,{seg:5});}}
  else if(r.kind==='salvage'){for(let j=0;j<6;j++)ob(5+j*9,1.5,35,6,3,7,j%2?wood:trim);ob(55,9,18,2,18,2,trim);ob(40,17,18,32,1.8,2,trim);ob(0,4,-53,40,8,31,roof);}
  else if(r.kind==='monastery'){ob(42,10,-26,21,20,18,stone);outline.cyl(bx+42,y+22,bz-26,0,10,10,roof,{seg:8});ob(-12,5.2,40,8,2,27,stone);}
  else if(r.kind==='ruins'){ob(-2,2.3,52,24,4.6,17,roof);for(let j=0;j<7;j++){const q=j*Math.PI/3.5;ob(50+Math.cos(q)*13,4,30+Math.sin(q)*13,2,8,3,0x858d81);}}
  else if(r.kind==='archive'){ob(30,2,24,8.4,.6,30,roof);ob(-24,2.5,54,20,5,17,roof);}
  extendElyndraSkyline(outline,r);
  const far=outline.build({cast:false,receive:false,mat:mineral,staticBuffers:true,pack:true});group.add(far);far.visible=false;regions.push({r,local,far});

 }
 // Native ribbon follows the exact displayed piecewise-linear triangle
 // plane, including coarse/fine seams, rather than hovering above the
 // analytic walking sampler's slightly different between-vertex surface.
 const triangular=(a,b,c,d,u,v)=>u+v<=1?a+(d-a)*u+(b-a)*v:c+(b-c)*(1-u)+(d-c)*(1-v);
 const renderedHeight=(x,z)=>{const u=(x-origin)/dx,v=(z-origin)/dx;
  for(const row of patchHeightRows){if(u<row.x0||u>row.x1||v<row.z0||v>row.z1)continue;const P=row.positions,W=(row.x1-row.x0)*row.refine+1,H=(row.z1-row.z0)*row.refine+1,X=(u-row.x0)*row.refine,Z=(v-row.z0)*row.refine,i=Math.min(W-2,Math.floor(X)),j=Math.min(H-2,Math.floor(Z)),p=j*W+i;return triangular(P.getY(p),P.getY(p+W),P.getY(p+W+1),P.getY(p+1),X-i,Z-j);}
  const i=Math.min(199,Math.max(0,Math.floor(u))),j=Math.min(199,Math.max(0,Math.floor(v)));return triangular(coarse(i,j),coarse(i,j+1),coarse(i+1,j+1),coarse(i+1,j),u-i,v-j);
 };
 const archipelago=buildArchipelagoScene(mineral,boxes,ownMats,renderedHeight,woods);group.add(archipelago.group);
 const harbour=buildHarbour(mineral,boxes,ownMats);group.add(harbour.group);
 // Shore and court planting: palms, sea grape and ferns on the open ground round each court, then living ground cover.
 const solid=boxLookup(boxes),onPaving=pavedMask(gatherMeshes(group,finePatches,land),groundHeight,EDGE);
 const open=(x,z,pad)=>{const y=groundHeight(x,z);return y>3.2&&y<120&&volcanic(x,z)<.2&&geographicTrail(x,z).distance>7+pad&&!solid(x,z,pad)&&![[0,0],[pad,0],[-pad,0],[0,pad],[0,-pad]].some(([a,b])=>onPaving(x+a,z+b))&&Math.abs(groundHeight(x+2,z)-y)+Math.abs(groundHeight(x,z+2)-y)<1.6&&!REGIONS.some(r=>Math.hypot(x-(r.x-49),z-r.z)<24||Math.abs(z-r.z)<9&&Math.abs(x-r.x)<75);};
 for(const [i,r] of REGIONS.entries())fillPatch(woods,{seed:3301+i*17,cx:r.x-6,cz:r.z,rx:92,rz:74,ground:renderedHeight,clear:open,plan:[
  {family:'tree',names:r.kind==='forest'?['tidecrown']:['saltpalm','saltpalm','tidecrown'],n:r.kind==='volcanic'?6:16,s:[.85,1.2],pad:5},{family:'rock',names:['reefstone','mossreef'],n:9,s:[.5,1.1],pad:3.5},
  {family:'shrub',names:['seagrape','coralbush'],n:22,s:[.8,1.25],pad:2.6},{family:'plant',names:['swordfern','tidereed'],n:34,s:[.8,1.2],pad:1.6}]});
 group.add(woods.group);
 const meadow=createMeadow('elyndra',{quality:G.quality??2,seed:73,ground:renderedHeight,mix:[['cover','tidegrass',8,1.2],['cover','seamoss',3,1],['plant','swordfern',.4,.55]],
  allow:(x,z)=>{const y=groundHeight(x,z);if(y<3||y>130||volcanic(x,z)>.25||geographicTrail(x,z).distance<4.5||onPaving(x,z)||solid(x,z))return 0;return y<9?.28:.8;}});
 group.add(meadow.group);
 function update(camera,time=0){tickElyndraLook(time);archipelago.update(camera,time);if(camera){woods.setQuality(G.quality??2);woods.update(camera);meadow.setQuality(G.quality??2);meadow.update(camera);}harbour.update(camera);for(const {r,local,far} of regions){local.visible=!camera||Math.hypot(camera.x-r.x,camera.z-r.z)<380;far.visible=!local.visible;const steam=local.getObjectByName('geothermal-steam');if(steam)steam.material.uniforms.clock.value=time%3600;const birds=local.getObjectByName('tidewings');if(birds){birds.position.set(r.x+42+Math.sin(time*.12)*32,r.y+13+Math.sin(time*.7)*1.8,r.z+30+Math.cos(time*.12)*26);birds.rotation.y=time*.12;}}}
 function dispose(){woods.dispose();meadow.dispose();group.removeFromParent();const seen=new Set();group.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.geometry&&!seen.has(o.geometry)){seen.add(o.geometry);o.geometry.dispose();}});for(const mat of ownMats)mat.dispose();}
 return {group,sky,boxes,regions,finePatches,archipelago,harbour,renderedHeight,fallbacks,update,dispose};
}
