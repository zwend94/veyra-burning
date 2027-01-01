import { THREE, Kit, mats } from './core.js';
import { SURF } from './urban.js';
import { bakedBlock, bakedMaterial, shade } from './kh-baked-walls.js';
import { FRONTIER } from './khfrontier-data.js';
import {addIrongraveExterior,addIrongraveFarRoof} from './kh-irongrave-exteriors.js';
export function buildFrontier(){
 const boxes=[], groups=[];
 for(const r of FRONTIER){
   const g=new THREE.Group(), k=new Kit(), glow=new Kit();g.name=r.name;g.position.set(r.x,0,r.z);g.visible=false;
   function solid(x,z,w,d,h,col,y=0){bakedBlock(k,x,z,w,d,h,col,y);
     boxes.push({x0:r.x+x-w/2,x1:r.x+x+w/2,z0:r.z+z-d/2,z1:r.z+z+d/2,y0:y,y1:y+h});}
   // Main avenue x=0 and pad-to-market crosswalk z=13 left open.
   for(const x of [-25,20]){
     solid(x,-23,13,.6,3.1,r.color);solid(x-6.5,-17,.5,12,3.1,r.color);solid(x+6.5,-17,.5,12,3.1,r.color);solid(x,-17,14,13,.2,0x41484a,3.1);
     glow.box(x,3.5,-11,8,.25,.18,0xe7bc79,{glow:1});
   }
   solid(23,25,14,.5,3,r.color);solid(16,20,.5,10,3,r.color);solid(30,20,.5,10,3,r.color);solid(23,20,14,11,.2,0x313d3e,3);
   solid(-10,-12,2,2,1.1,shade(r.color,.9));for(const s of [-1,1]){k.box(-10+s*.88,1.16,-12,.26,.14,2.06,shade(r.color,1.2),{flat:true,surf:SURF.masonry});k.box(-10,1.16,-12+s*.88,2.06,.14,.26,shade(r.color,1.2),{flat:true,surf:SURF.masonry});}k.box(-10,1.12,-12,1.5,.05,1.5,0x3f7f86,{flat:true,surf:SURF.glass});k.cyl(-10.7,1.55,-12.7,.05,.05,.9,0x59625f,{seg:6});k.cyl(-10.5,1.98,-12.5,.045,.045,.5,0x59625f,{seg:6,rx:Math.PI/2,rz:.78});
   k.cyl(-34,.06,13,9,9,.12,0x424c4e,{seg:24});glow.tor(-34,.14,13,8.5,.1,0xd9e6af,{rx:Math.PI/2,glow:1,seg:24,rs:5});
   // Distinct local landmarks, outside the path network.
   if(r.id==='glass'){solid(-31,-34,9,4,2,0x68787c);solid(28,-34,12,5,1.7,0x62777a);k.box(28,2.1,-34,10,.22,4,0x9fc8c8);}
   if(r.id==='redscar'){for(const x of [-56,52])solid(x,-8,7,32,6,0xa15d42);}
   if(r.id==='glass'){
     // Covered salvage sorting shelter, with empty visitor aisle and retained
     // cargo fragments as actual physical obstacles rather than featureless blocks.
     solid(42,48,17,.8,4.8,r.color);solid(34,39,.8,18,4.8,0x727570);solid(50,39,.8,18,4.8,0x727570);
     solid(36,30,5,.8,4.8,r.color);solid(48,30,5,.8,4.8,r.color);
     solid(42,39,18,20,.25,0x41484a,4.8);
     for(const x of [37,47]){
       solid(x,43,3,5,1.2,0x66777b);
       for(let j=0;j<3;j++)k.box(x,.18+j*.25,36+j*1.25,2.5,.12,1,0x8ca5a8,{flat:true});
     }
     glow.box(42,4.4,29.45,7,.24,.12,0xdad097,{glow:1});
     // Two lit floor studs either side of the visitor entrance: a landmark from the approach. Flush and walkable, so they add no collision.
     for(const x of [32,52]){glow.box(x,.05,26,1.5,.08,1.5,0xdad097,{glow:1});}
   }
   if(r.id==='redscar'){
     // Road crews shelter on the dry east spur, off the surveyed southern
     // vehicle corridor. The wash instrument faces an open pedestrian aisle.
     for(const x of [32,46])for(const z of [-40,-26])solid(x,z,.8,.8,4.2,r.color);
     solid(39,-40,15,.6,3,0xa36a4d);solid(39,-33,16,16,.3,0x766452,4.2);
     for(const x of [34,44])solid(x,-34,3,1.5,.85,0x69685b);
     solid(39,-38,4,1.2,1.2,0x68787c);
     glow.box(39,1.35,-38,3,.18,.9,0xe0ba79,{glow:1});
     k.box(39,.05,-33,14,.09,14,0xa58968,{flat:true});
   }
   if(r.id==='irongrave'){for(const x of [-31,32]){solid(x,-35,8,6,6,0x626c71);k.box(x,6.1,-35,12,.3,2,0x9b9c86);}}
   if(r.id==='irongrave'){
     // Reclamation hall is open to the yard through its north door, with
     // repaired panels, shelves and seating kept away from the busy pad.
     // West wall is broken into solid piers, preserving the registered cargo-crate placement at world (507,410) as a loaded model in its own alcove.
     solid(-24,50,19,1,5,0x68716c);solid(-33,31,1,2,5,0x59605e);solid(-33,44.5,1,11,5,0x59605e);solid(-33,35.5,1,7,.9,0x59605e,4.1);solid(-15,40,1,20,5,0x59605e);
     solid(-31,30,5,1,5,r.color);solid(-17,30,5,1,5,r.color);
     solid(-24,40,21,22,.35,0x41484a,5);
     for(const x of [-29,-19])for(const z of [36,44]){
       solid(x,z,3,2,1.15,0x6e7772);
       k.box(x,1.4,z,2.6,.45,1.6,0xa88c61,{flat:true});
     }
     glow.box(-24,4.8,29.45,8,.3,.1,0xe7bc79,{glow:1});
     k.box(-24,.06,40,18,.1,19,0x877665,{flat:true});
     addIrongraveExterior(k,solid);
   }
   const mesh=new THREE.Mesh(k.litGeo(),bakedMaterial());mesh.castShadow=true;mesh.receiveShadow=true;const litGlow=new THREE.Mesh(glow.glowGeo(),mats.glow);
   // Low-detail settlement landmarks survive the old 500m detail cut.
   const farKit=new Kit(),northH=r.id==='irongrave'?3.3:3.2,southH=r.id==='irongrave'?3.2:3;
   for(const x of [-25,20])farKit.box(x,northH/2,-17,14,northH,13,r.color,{flat:true});
   farKit.box(23,southH/2,20,14,southH,11,r.color,{flat:true});
   if(r.id==='glass'){farKit.box(28,.85,-34,12,1.7,5,0x62777a);farKit.box(42,2.4,39,18,4.8,20,0x727570);}
   if(r.id==='redscar'){for(const x of [-56,52])farKit.box(x,3,-8,7,6,32,0xa15d42);farKit.box(39,4,-33,16,1,16,0x766452);}
   if(r.id==='irongrave'){farKit.box(-24,2.675,40,21,5.35,22,0x59605e);for(const x of [-31,32])farKit.box(x,3,-35,8,6,6,0x626c71);addIrongraveFarRoof(farKit);}
   const silhouette=new THREE.Mesh(farKit.litGeo(),mats.lit);g.add(mesh,litGlow,silhouette);mesh.visible=litGlow.visible=false;g.visible=true;groups.push({r,g,mesh,litGlow,silhouette});
 }
 return {groups,boxes,update(cam){for(const {r,mesh,litGlow,silhouette} of groups){const ne=Math.hypot(cam.x-r.x,cam.z-r.z)<500;mesh.visible=litGlow.visible=ne;silhouette.visible=!ne;}}};
}
