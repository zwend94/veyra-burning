// Original royal surface architecture, grouped batched geometry and exact
// collision. Every habitable entrance is physically open and floor-supported.
import {THREE,V3,Kit,rng,sign,G} from './core.js';
import {createNaturalSet,fillPatch} from './natural-scatter.js';
import {createMeadow,pavedMask,boxLookup} from './ground-cover.js';
import {height,roadDistance,carve,EDGE,DISTRICTS,POINTS,ROADS,DIRECT_ROADS,HABES_MODELS} from './habes-data.js';
import {roadPlan,roadMeshBuffers} from './road.js';
import {dressSilverfallWater} from './habes-waterfall.js';
import {dressAulrenGardenBoard,dressAulrenGreenhouseRoof} from './habes-aulren-art.js';
import {habesKit} from './habes-kit.js';
import {buildGlassmere} from './habes-palace.js';
import {buildRegions} from './habes-regions.js';
import {buildHabesGround,drawnHeight} from './habes-terrain.js';
import {habesStone} from './habes-look.js';
import {indexStaticBatch} from './static-buffers.js';
import {createPlanetSky} from './planet-sky.js';
const C={stone:0xe6dcc3,trim:0xb19a61,jade:0x356c65,night:0x29444c,roof:0x254941,grass:0x50754d,water:0x3b9d9d,pave:0xbab6a3};
export function buildHabesScene(){
 const group=new THREE.Group(),boxes=[],K=new Kit(),o={flat:true},ownedMaterials=[],fallbacks=new Map();
 // Habes has a local coastal sky rather than the industrial city's: high streaked cloud over a pale marine horizon.
 const sky=createPlanetSky({bounce:{day:0xd8a26a,night:0x6b4a34},nightGain:4.5,cloud:[.62,.8,.42,.9],
  day:{top:0x3576ab,hor:0xbfd3d6,low:0x8fb4b4,sun:0xffecc8,lit:0xfffaf0,shade:0xa3b6c2},
  dusk:{top:0x3c4d80,hor:0xefb07f,low:0x6f6470,sun:0xffa062,lit:0xffc29a,shade:0x776a8c},
  night:{top:0x0b1529,hor:0x2a3a4e,low:0x141e2a,sun:0xb2bfdb,lit:0x45526a,shade:0x182132}});group.add(sky.mesh);
 const box=(x,y,z,w,h,d,c,solid=true)=>{
   K.box(x,y,z,w,h,d,c,o);
   if(solid)boxes.push({x0:x-w/2,x1:x+w/2,y0:y-h/2,y1:y+h/2,z0:z-d/2,z1:z+d/2});
 };
 // Decorative slab tops must not share the terrain plane; separate nested landing bands by visible elevation. Collision floor remains the surveyed y=0 plane.
 const pavement=(x,z,w,d,c=C.pave,top=.04)=>box(x,top-.06,z,w,.12,d,c,false);
 const wall=(x,z,w,d,h,c=C.stone)=>box(x,h/2,z,w,h,d,c);
 // Unseen edge around a water slab, the height of the Glassmere pool stones,
 // so decorative water is not walked onto.
 const poolEdge=(x,z,w,d,h=.7,t=.45)=>{for(const k of [-1,1])boxes.push(
   {x0:x+k*(w-t)/2-t/2,x1:x+k*(w-t)/2+t/2,y0:0,y1:h,z0:z-d/2,z1:z+d/2},
   {x0:x-w/2,x1:x+w/2,y0:0,y1:h,z0:z+k*(d-t)/2-t/2,z1:z+k*(d-t)/2+t/2});};
 function column(x,z,h=6){
   K.cyl(x,h/2,z,.72,.92,h,C.stone,{seg:10,flat:true});box(x,.22,z,1.9,.44,1.9,C.trim);
   box(x,h-.25,z,1.8,.5,1.8,C.trim);
   boxes.push({x0:x-.8,x1:x+.8,y0:0,y1:h,z0:z-.8,z1:z+.8});
 }
 function pavilion(x,z,w,d,h){
   // Door in south face; narrow colonnade carries the roof, and rear/side walls are real.
   wall(x-w/2,z,.9,d,h);wall(x+w/2,z,.9,d,h);wall(x,z-d/2,w,.9,h);
   wall(x-(w/2+3)/2,z+d/2,w/2-3,.9,h);wall(x+(w/2+3)/2,z+d/2,w/2-3,.9,h);
   box(x,h+.4,z,w+3,.8,d+3,C.trim);
   K.taper(x,h+2,z,w+2,2.6,d+2,.65,.65,C.roof,o);
   for(const s of [-1,1])for(let j=0;j<3;j++)box(x+s*(w/2+.49),h*.58,z-d/3+j*d/3,.06,h*.35,2.2,C.jade,false);
 }
 // Trees and flowers planted by the venues below; the natural set grows them once it exists.
 const grown=[];
 function planter(x,z,r){
  box(x,.35,z,r*2,.7,r*2,C.stone);
  K.box(x,.73,z,r*1.8,.12,r*1.8,C.grass,o);
  grown.push(['tree','orchard',x,.78,z,.75+r*.12]);
  for(let i=0;i<4;i++)grown.push(['plant','skyflax',x+(i%2?1:-1)*r*.55,.78,z+(i<2?1:-1)*r*.55,.8]);
 }
 // Grand avenue, landing plaza and palace with a true open public colonnade.
 pavement(0,20,38,177);pavement(0,-27,125,56);pavement(0,103,34,34,C.night,.10);
 for(const s of [-1,1]){
   for(let z=-35;z<=-5;z+=6)column(s*12,z,8);
   box(s*14,8.4,-20,5,.8,39,C.trim);
   pavilion(s*35,-49,26,24,10);
 }
 wall(0,-70,54,1.4,13);wall(-27,-58,1.4,24,13);wall(27,-58,1.4,24,13);
 box(0,13,-57,58,1,30,C.trim);K.cyl(0,18,-57,9,16,9,C.roof,{seg:24,flat:true});K.sph(0,22,-57,16,7,16,C.jade,o);
 // Broad public entrance and lit dais; center remains open to Regent.
 for(const s of [-1,1]){column(s*9,-42,8);box(s*18,4,-43,12,8,1,C.stone);}
 box(0,8.5,-43,23,1.1,2,C.trim);
 box(0,.2,-63,9,.4,4,C.trim);
 for(const s of [-1,1]){
  // reflecting pools and planted promenade; collision prevents stepping in the pools.
  box(s*25,.12,16,17,.24,22,C.water);
  for(const a of [-1,1]) {box(s*25+a*8.5,.35,16,.45,.7,22,C.stone);box(s*25,.35,16+a*11,17,.7,.45,C.stone);}
  for(let i=0;i<3;i++)planter(s*38,2+i*12,2.5);
  pavilion(s*56,48,20,18,7);
 }
 // Public court garden arcades flank the palace without closing the existing
 // petition routes or changing the landing / road system. Stepped jade roof,
 // pierced facade and ivory/brass colonnades distinguish these royal rooms.
 for(const s of [-1,1]){
   const x=s*72;
   pavement(s*40,-2,80,8,C.pave,.08);pavement(x,-34,34,48,C.stone,.08);
   wall(x-15,-34,1,28,6.5);wall(x+15,-34,1,28,6.5);wall(x,-47.5,30,1,6.5);
   for(const f of [-1,1]){
     wall(x+f*10,-20.5,10,.96,6.5,C.jade);
     for(const z of [-43,-34,-25])column(x+f*12,z,6);
     for(let j=0;j<3;j++)box(x+f*10-3+j*3,4.2,-19.95,.65,2.8,.12,C.trim,false);
   }
   box(x,6.8,-34,34,.6,31,C.trim);
   K.taper(x,8,-34,32,2.2,29,.76,.76,C.roof,o);
   K.taper(x,9.8,-34,24,1.6,20,.72,.72,C.jade,o);
   box(x,10.75,-34,18,.32,15,C.trim);
   for(const f of [-1,1]){
     box(x+f*7,.45,-31,5,.9,1.4,C.trim);
     box(x+f*7,1.3,-31,5,.8,.14,C.jade);
     planter(x+f*8,-9,2);
   }
   box(x,.5,-44,13,1,2,C.trim);
   K.tor(x,2,-44,1,.14,0x9ccac1,{seg:16,rs:5,flat:true});
 }
 pavement(0,103,24,24,C.trim,.14);pavement(0,103,22,22,C.night,.18);
 K.tor(0,.24,103,9,.2,0xe3cb7d,{rx:Math.PI/2,seg:32,rs:5,glow:1.15});
 for(const s of [-1,1])for(const t of [-1,1])box(s*14,.5,103+t*14,.8,1,.8,C.trim,false);
 // Houses/retreats/quay and independent island lodge get distinct open rooms,
 // landing pads and physically connected roads, not remote menu shortcuts.
 for(const d of DISTRICTS.slice(1)){
   const {x,z}=d;pavement(x,z,72,60);pavement(x,z+51,27,27,C.night);
   K.tor(x,.05,z+51,9,.15,0xe3cb7d,{rx:Math.PI/2,seg:24,rs:5,glow:1.2});
   pavilion(x-24,z-18,22,18,7);pavilion(x+24,z-18,21,17,8);
   for(const s of [-1,1])planter(x+s*28,z+20,3);
   if(d.id==='silverfall') {
     wall(x,z-37,42,6,13,C.stone);
     K.box(x,7,z-32,15,12,.25,C.water,o);box(x,.12,z-28,17,.24,8,C.water);
     dressSilverfallWater(K,x,z,o);
     // The public overlook steps toward the waterfall without crossing the
     // reflecting basin. Keep the main travel lane and witness room doors open.
     pavement(x,z-13,24,12,C.stone,.08);
     for(const s of [-1,1]){
       box(x+s*11,.45,z-17,1,.9,10,C.trim);box(x+s*7,.44,z-18,5,.88,1.1,C.jade);
       box(x+s*44,.4,z-18,13,.8,13,C.stone);
       box(x+s*44,.84,z-18,11,.08,11,C.grass,false);
       for(let j=0;j<3;j++){const xx=x+s*44-3+j*3;grown.push(['tree','orchard',xx,.88,z-18,.85]);}
     }
     // Layered ivory spillway facing east/west, with stone parapet at the
     // water edge. Existing governor and private review positions untouched.
     box(x,.45,z-23,19,.9,.65,C.stone);
     for(const s of [-1,1])box(x+s*9.2,.45,z-28,.65,.9,10,C.stone);

   } else if(d.id==='aulren-terrace'){
     // Distinct public stewardship greenhouse and terraced nursery. The
     // existing central house avenue and reservoir approach remain open.
     const hx=x-48,hz=z+9;
     pavement(hx,hz,22,20,C.stone,.06);
     wall(hx,hz-10,19.96,.8,5,C.stone);
     for(const side of [-1,1]){
       wall(hx+side*9.5,hz,1,20,5,C.jade);
       wall(hx+side*7,hz+10,6,.8,5,C.stone);
       box(hx+side*6,1,hz-4,4,2,5,C.stone);
       box(hx+side*6,2.05,hz-4,3.4,.12,4.2,C.grass,false);
       for(let j=0;j<3;j++)grown.push(['plant','rosebed',hx+side*6-1+j,2.11,hz-4,.9]);
     }
     // Public strategy table in the open greenhouse, separate from the
     // provisions desk and aisle. Same garden rules as the Quiet Isle venue.
     box(hx+4,.85,hz+2,3,.22,2.5,C.trim);
     for(const sx of [-.95,.95])box(hx+4+sx,.42,hz+2,.35,.84,1.6,C.stone);
     dressAulrenGardenBoard(K,hx,hz);
     box(hx,5.3,hz,23,.6,21,C.trim);K.taper(hx,6.4,hz,22,1.6,20,.72,.8,C.roof,o);
     dressAulrenGreenhouseRoof(K,hx,hz);
     for(const zz of [hz+16,hz+25])for(const s of [-1,1]){
       const xx=hx+s*6;box(xx,.35,zz,8,.7,6,C.stone);box(xx,.76,zz,6,.12,5,C.grass,false);
       for(let j=0;j<3;j++)grown.push(j%2?['shrub','topiary',xx-2+j*2,.82,zz,.55]:['plant','rosebed',xx-2+j*2,.82,zz,1.1]);
     }
   } else if(d.id==='tessivar-quay'){
     // Passenger shop is now visibly sheltered at its established physical
     // merchant position, door-facing the landing plaza and road.
     const hx=x-10,hz=z+8;pavement(hx,hz,13,22,C.stone,.10);
     // Native habes-reception-terrace lease supplies the actual open arrival canopy; its exact column fallback is below.
     box(hx-3.5,.66,hz-7,3,1.32,1.4,C.jade);
   } else if(d.id==='quiet-isle') {box(x,.1,z-35,38,.2,7,C.water);poolEdge(x,z-35,38,7);K.tor(x,4,z-33,4,.4,C.trim,{seg:18,rs:6,flat:true});
     // Covered resort terrace flanks the public avenue, retaining the
     // complete drive lane, landing pad and lodge entrances.
     for(const s of [-1,1]){
       const xx=x+s*17; pavement(xx,z+20,12,24,C.stone,.10);
       for(const dz of [9,30]){column(xx+s*5,z+dz,4.8);}
       box(xx,5.05,z+20,13,.5,25,C.trim);K.taper(xx,6,z+20,12,1.5,24,.65,.82,C.jade,o);
       for(const dz of [15,25]){box(xx,.85,z+dz,4,.22,2.4,C.trim);box(xx,.4,z+dz-2.2,5,.6,1,C.jade);box(xx,.4,z+dz+2.2,5,.6,1,C.jade);}
     }
   }
   else {for(const s of [-1,1])column(x+s*8,z-18,6);box(x,6.4,z-18,20,.8,7,C.trim);}
 }
 // Bespoke room interiors: clear aisle from the doorway to each paper or
 // public service. Every substantial fitting is in the shared collision set.
 function table(x,z,w=4,d=2,c=C.trim){
  box(x,.85,z,w,.18,d,c);
  for(const a of [-1,1])for(const b of [-1,1])box(x+a*(w/2-.2),.38,z+b*(d/2-.17),.22,.76,.22,c);
 }
 function seat(x,z,back=-1){box(x,.4,z,1.35,.22,1.25,C.jade);box(x,.75,z+back*.57,1.35,.8,.14,C.jade);}
 function shelf(x,z,w=5){box(x,1.1,z,w,2.2,.55,C.trim);for(let i=0;i<5;i++)box(x-w*.4+i*w*.2,1.35,z+.31,.42,1.15,.07,C.jade,false);}
 // Council chamber: witnesses sit on both sides; no house is screened off.
 table(-35,-55,11,2.5);
 for(const x of [-39,-35,-31]){seat(x,-57);seat(x,-52.8,1);}
 shelf(-44,-49,3);
 // East archive preserves signed copies. Reading aisle opens at south door.
 table(35,-55,10,2);
 for(const x of [30,34,39])shelf(x,-59,3);
 // Aulren horticultural office and visible small reservoir.
 table(-409,-269,11,2.4);shelf(-414,-263,3);seat(-404,-267,1);
 box(-385,.25,-285,46,.5,9,C.water);
 poolEdge(-385,-285,46,9);
 for(const x of [-407,-363])box(x,.5,-285,.5,1,10,C.stone);
 // Tessivar records and dispatch hall, passenger waiting room.
 table(409,235,11,2);shelf(415,240,3);seat(405,237,1);
 for(let i=0;i<4;i++)seat(355+i*3,243,1);
 // Silverfall observatory looks toward the waterfall rather than serving as
 // an identical office: wide viewing desk, stools and a residence opposite.
 table(369,-350,11,2.4);box(369,2.3,-351,10,.28,.12,0xbde6dd,false);
 for(const x of [365,369,373])seat(x,-348,1);
 box(318,.58,-348,4,1.16,3.5,C.trim);box(318,1.2,-348,3.8,.16,3.3,0xd7d3be);
 // Quiet Isle lounge: a playable table and resort merchant. The other
 // pavilion remains a small public dining hall.
 table(-326,317,7,2.8);for(const x of [-329,-323])seat(x,319,1);
 shelf(-319,323,3);table(-374,327,3.2,1.6);
 // Furnish the physically open garden residence, with its doorway facing
 // the public avenue. The separate shared property sheet handles ownership.

 box(-60,.65,49,1.8,1.3,2.1,C.jade);
 box(-51,.78,48,.9,1.56,3.1,C.trim);
 // The exact asset envelope is solid in both fallback and loaded variants.
 // Fallbacks remain visually furnished and are replaced (not layered) on lease.
 for(const m of HABES_MODELS){
  const [a,b]=m.bounds.map(v=>v.map((n,i)=>m.at[i]+n*m.scale));
  if(m.open){
    // Model recipe has only two open support columns and an overhead slab.
    // The full GLB envelope is never turned into a solid obstruction.
    const f=new Kit(),[x,y,z]=m.at,s=m.scale;
    function piece(px,py,pz,w,h,d,c){const X=x+px*s,Y=y+py*s,Z=z+pz*s;f.box(X,Y,Z,w*s,h*s,d*s,c,o);boxes.push({x0:X-w*s/2,x1:X+w*s/2,y0:Y-h*s/2,y1:Y+h*s/2,z0:Z-d*s/2,z1:Z+d*s/2});}
    for(const side of [-1,1])piece(side*3.6,2.2,0,.8,4.4,1,C.trim);
    piece(0,4.625,0,8,.45,3.5,C.stone);piece(0,4.975,0,7.8,.25,2.7,C.roof);
    const g=f.build({cast:false});group.add(g);fallbacks.set(m.id,g);continue;
  }
  boxes.push({x0:a[0],x1:b[0],y0:a[1],y1:b[1],z0:a[2],z1:b[2]});
  const f=new Kit(),x=(a[0]+b[0])/2,z=(a[2]+b[2])/2,w=b[0]-a[0],d=b[2]-a[2],h=Math.min(1.05,b[1]-a[1]);
  f.box(x,h/2,z,w,h,d,m.color,o);f.box(x,h+.04,z,w,.08,d,C.trim,o);
  const g=f.build({cast:false});group.add(g);fallbacks.set(m.id,g);
 }
 // Street-scale orientation signs rendered by the existing sign helper.
 const labels=[['KEPT CROWN',0,8.8,-41,12],['PUBLIC REGISTRY',-31,3.5,-20,7],['GLASSMERE ATELIER',56,4.2,59,8],['GARDEN RESIDENCE',-56,4.2,59,8],
   ...DISTRICTS.slice(1).map(d=>[d.name.toUpperCase(),d.x,5,d.z-12,11]),
   ['COUNCIL',-35,6,-36,6],['STEWARD’S REGISTRY',-409,4,-254,7],['PASSENGER OFFICE',409,4,252,7],
   ['WATERFALL OBSERVATORY',369,4,-333,8],['RESORT SALON',-326,4,333,7],['PUBLIC COURT GALLERY',72,5.3,-19.8,11],['GARDEN ARCADE',-72,5.3,-19.8,11]];
 for(const [name,x,y,z,w] of labels){const m=sign(name,w,'#f4e5c5',{bg:'#213f3d',ratio:5});m.position.set(x,y,z);group.add(m);ownedMaterials.push(m.material);}
 // Ground, coast, sea and mountains come from one mesh sampled from the
 // collision floor (habes-terrain). Architecture uses dressed stone.
 const H=habesKit(boxes,K);buildGlassmere(H,height);buildRegions(H,height);
 // Glassmere's avenue gardens are grown by the natural kit: its trees and flower beds, with the lawn, shrubs and
 // stone between them. Collision is what the old trees recorded; the understory is walk-through, like the beds were.
 const nat=createNaturalSet('habes',{quality:G.quality??2,seed:31,far:950});group.add(nat.group);
 const KIND={cypress:['cypress',1.02],broad:['broad',.95],bloom:['blossom',.95],palm:['palm',1.15],pine:['pine',.95],orchard:['orchard',1]};
 for(const t of H.nat.trees){const [name,k]=KIND[t.kind];nat.add('tree',name,t.x,t.g,t.z,t.sc*k,t.ry,(t.x*7+t.z)%10/10);}
 for(const [i,[family,name,x,y,z,k]] of grown.entries())nat.add(family,name,x,y,z,k,i*2.4,(i*3%7)/7);
 const bedFlower=c=>c===0x8a6fb8?'irisbed':c===0xe6b9c8?'rosebed':'marigold';
 for(const b of H.nat.beds){const nx=Math.max(2,Math.round(b.w/2.2)),nz=Math.max(2,Math.round(b.d/2.2));
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const x=b.x+((i+.5)/nx-.5)*b.w*.9+(((i*7+j*3)%5)-2)*.12,z=b.z+((j+.5)/nz-.5)*b.d*.9+(((i*5+j*11)%5)-2)*.12;nat.add('plant',bedFlower(b.c),x,Math.max(height(x,z),b.g)+.02,z,1,i*2.1+j,.5);}
  nat.add('cover','clover',b.x,Math.max(height(b.x,b.z),b.g)+.02,b.z,Math.max(b.w,b.d)/2.2,0,.5);}
 const inPool=(x,z)=>Math.abs(Math.abs(x)-25)<10&&Math.abs(z-16)<13;
 const gardenClear=(x,z,pad)=>Math.abs(x)>19+pad*.5&&!(z>84&&Math.abs(x)<22+pad)&&roadDistance(x,z)>9&&!inPool(x,z)&&!boxes.some(b=>x>b.x0-pad&&x<b.x1+pad&&z>b.z0-pad&&z<b.z1+pad)&&!H.nat.trees.some(t=>Math.hypot(t.x-x,t.z-z)<3+pad*.5)&&!H.nat.beds.some(b=>Math.abs(b.x-x)<b.w/2+pad&&Math.abs(b.z-z)<b.d/2+pad);
 fillPatch(nat,{seed:5521,cx:0,cz:60,rx:72,rz:34,ground:height,clear:gardenClear,plan:[
  {family:'cover',names:['lawn','clover'],n:90,s:[.9,1.3],pad:1.4},{family:'shrub',names:['boxwood','flowering'],n:12,s:[.9,1.15],pad:3.4},
  {family:'plant',names:['lily','irisbed'],n:14,s:[.9,1.2],pad:2.2},{family:'rock',names:['rivered','jadestained','stoneScan','mossStones'],n:8,s:[.5,.8],pad:3}]});
 const stone=habesStone(),leaf=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85,metalness:0});ownedMaterials.push(stone,leaf);
 const roadK=K,seen=new Set();
 for(const line of ROADS)if(!DIRECT_ROADS.includes(line))for(let j=1;j<line.length;j++){
  const key=[line[j-1].join(','),line[j].join(',')].sort().join('/');if(seen.has(key))continue;seen.add(key);
  const [x,z]=line[j-1],[a,b]=line[j],len=Math.hypot(a-x,b-z),ang=Math.atan2(a-x,b-z);
  roadK.box((x+a)/2,.035,(z+b)/2,14,.07,len+1,0xc9c1a8,{ry:ang,flat:true});
  for(const k of [-1,1])roadK.box((x+a)/2+Math.cos(ang)*k*6.6,.08,(z+b)/2-Math.sin(ang)*k*6.6,.5,.06,len,0xa08a55,{ry:ang,flat:true});
 }
 // New continuous strip, with shared mitered vertices; the two existing
 // junctions retain their original road, and the slight visual elevation
 // avoids coplanar branches without introducing a collision step. Merge into
 // the existing single road batch rather than adding a new draw group.
 for(const line of DIRECT_ROADS)for(const [halfWidth,y,c] of [[7,.12,0xc9c1a8],[.065,.15,0x8c8b7a]]){
  const plan=roadPlan(line.map(([x,z])=>[x,y,z]),{halfWidth,maxStep:12}),{positions,indices}=roadMeshBuffers(plan),g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(positions,3));g.setIndex(new THREE.BufferAttribute(indices,1));roadK.add(g,c,0,0,0,1,1,1,{flat:true});g.dispose();
 }
 // The roads share the architecture batch (one draw).
 // Still water in the forecourt pools and the regional basins.
 const pools=[];const plane=(x,y,z,w,d)=>{const g=new THREE.PlaneGeometry(w,d);g.rotateX(-Math.PI/2);g.translate(x,y,z);pools.push(g);};
 for(const s of [-1,1])plane(s*25,.27,16,16.1,21.1);
 for(const d of DISTRICTS)if(d.id==='silverfall')plane(d.x,.27,d.z-28,16.2,7.2);else if(d.id==='quiet-isle')plane(d.x,.23,d.z-35,37,6.2);
 for(const mesh of buildHabesGround(pools)){group.add(mesh);ownedMaterials.push(mesh.material);}
 const arch=K.build({compact:true,cast:true,mat:stone}),plants=H.N.build({compact:true,cast:false,mat:leaf});
 // Every attribute and triangle keeps its original value and order.
 for(const mesh of [...arch.children,...plants.children])indexStaticBatch(mesh.geometry);
 group.add(arch,plants);
 const paved=pavedMask([...arch.children,...plants.children],height,EDGE),solid=boxLookup(boxes);
 const meadow=createMeadow('habes',{quality:G.quality??2,seed:71,ground:drawnHeight,
  mix:[['cover','lawn',7,1.15],['cover','clover',3,1],['plant','lily',.22,.62],['plant','marigold',.2,.62],['plant','irisbed',.22,.62]],
  allow:(x,z)=>{const y=height(x,z);if(Math.hypot(x,z)>EDGE-6||y<-4||y>110||roadDistance(x,z)<8||carve(x,z)>.02||paved(x,z)||solid(x,z))return 0;return y<-.5?.35:y>60?.5:.82;}});
 group.add(meadow.group);
 let disposed=false;
 return {
  group,boxes,fallbacks,
  update(pos){if(!disposed&&pos){nat.setQuality(G.quality??2);nat.update(pos);meadow.setQuality(G.quality??2);meadow.update(pos);}},
  sky,
  dispose(){
   if(disposed)return;
   disposed=true;
   nat.dispose();meadow.dispose();sky.dispose();
   group.removeFromParent();
   group.traverse(m=>m.geometry?.dispose());
   for(const material of ownedMaterials){material.map?.dispose();material.dispose();}
   group.clear();
   fallbacks.clear();
   ownedMaterials.length=0;
  },
 };
}
