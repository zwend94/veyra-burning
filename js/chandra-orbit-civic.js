import { acquireRegional } from './asset-library.js';
import { CHANDRA_CIVIC_VARIANTS } from './regional-asset-variants.js';
// Chandra civic stations: compact, original architectural cladding and
// public furnishings. Existing tender docking and corridor geometry stay intact.
import {G,THREE,Kit} from './core.js';

const ivory=0xe6dfc7, teal=0x397f85, bronze=0xad8051, cyan=0x93ece1, dark=0x2f2b46;
export const RESEARCH='chandra-commonwater-observatory';
// Only Parallax's existing public Chandlery moves to the arrival bay.
// Service and physical fixture share one local layout authority.
export const PARALLAX_CHANDLERY = Object.freeze({
  fixture: Object.freeze([-14,0,12]),
  service: Object.freeze([-14,0,18]),
});

// Every fixture has a permanent simple collider and plinth, even with no
// GLB access. Do not add a second box from the GLB model itself.
export const civicFixtures=[
  {id:'zenith-dining-booth',at:[-9,0,-76],bounds:[-2,0,-1.7,2,2.6,.7]},
  {id:'command-console',at:[9,0,-76],bounds:[-.8,0,-.4,.8,1.5,.4]},
  {id:'zenith-retail-counter',at:PARALLAX_CHANDLERY.fixture,bounds:[-4.5,0,-2,4.5,4,1.1]},
];
export function civicDressing({group,pos,boxes,research=false}){
  const k=new Kit(), fy=-49;
  const worldBox=(x,y,z,w,h,d)=>boxes.push({x0:pos.x+x-w/2,x1:pos.x+x+w/2,y0:pos.y+y-h/2,y1:pos.y+y+h/2,z0:pos.z+z-d/2,z1:pos.z+z+d/2});
  const shell=(x,y,z,w,h,d,c)=>{k.box(x,y,z,w,h,d,c,{flat:true});worldBox(x,y,z,w,h,d);};
  // Broad ceramic cladding and brass frame, safely above the hangar throat.
  for(const s of [-1,1]){
    shell(s*96,54,-28,16,24,186,ivory);
    shell(s*96,66,-28,18,2,186,bronze);
    shell(s*96,42,-28,18,2,186,teal);
    for(let i=0;i<12;i++)k.box(s*104,55,-108+14*i,.3,4,10,cyan,{flat:true,glow:1.15});
    for(const z of [-110,48]){
      shell(s*82,80,z,12,32,12,ivory);
      k.box(s*82,96,z,13,1,13,bronze,{flat:true});
    }
  }
  for(const side of [-1,1])for(let i=0;i<5;i++){
    const z=-100+i*31;
    shell(side*112,65,z,11,27,7,0x705c82);
    k.box(side*118.0,72,z,.35,.75,6.8,0xf1d8aa,{flat:true,glow:.9});
    k.box(side*104.2,78,z,24,.7,7.5,bronze,{flat:true});
  }
  shell(0,105,-55,research?122:175,5,12,bronze);
  for(const x of [-54,0,54])shell(x,100,-55,4,7,10,ivory);
  // Above and entirely behind the approach; original three-part civic crest.
  for(const x of [-16,0,16])k.box(x,109,-55,3,x?11:18,3,cyan,{flat:true,glow:1.25});

  // Ceramic floor inlays, graceful ribs, brass benches and an archive display
  // on the existing walkable rear concourse. No extra obstacles in door lanes.
  k.box(0,fy+.052,-65,5,.025,38,ivory,{flat:true});
  for(const s of [-1,1]){
    k.box(s*3,fy+.071,-65,.16,.035,36,bronze,{flat:true});
    k.box(s*5,fy+.08,-65,.12,.04,36,cyan,{flat:true,glow:.8});
    for(const z of [-49,-68,-79]){
      k.box(s*20.7,fy+5.8,z,.32,9,1.8,ivory,{flat:true});
      k.box(s*20.45,fy+6,z,.16,7,.2,cyan,{flat:true,glow:1.2});
      k.box(s*20.4,fy+10.5,z,1.1,.5,2.2,bronze,{flat:true});
    }
  }
  // Public history exhibit is a relief sculpture above the central rear console.
  k.box(0,fy+7.5,-84.2,15,6,.18,dark,{flat:true});
  for(let i=0;i<5;i++){
    const x=-5+i*2.5,r=1.0+(i===2?.45:0);
    k.tor(x,fy+7.6,-84.05,r,.08,bronze,{seg:18,rs:4});
    k.sph(x,fy+7.6,-83.99,r*1.2,r*1.2,.15,i===2?cyan:teal,{flat:true,glow:i===2?.9:0});
  }
  const fixtures=research?civicFixtures.slice(0,2):civicFixtures;
  for(const {at:[x,,z],bounds:b} of fixtures){
    const w=b[3]-b[0],d=b[5]-b[2],h=b[4]-b[1];
    // Built-in seating/kiosk fallback, hidden visually only when its lease arrives.
    worldBox(x+(b[0]+b[3])/2,fy+h/2,z+(b[2]+b[5])/2,w,h,d);
    k.box(x+(b[0]+b[3])/2,fy+.07,z+(b[2]+b[5])/2,w,.14,d,bronze,{flat:true});
  }
  group.add(k.build({compact:true,cast:false,receive:false}));
  return fixtures;
}

// Zone lifetime: release both mounted leases and asynchronously resolving ones;
// fallback is a stable solid fixture, independent of renderer/network state.
export function mountCivicModels(parent,fixtures,acquire=acquireRegional(CHANDRA_CIVIC_VARIANTS,undefined,{quality:()=>['low','medium','high','high'][G.quality]})){
  const holder=new THREE.Group();holder.name='chandra-civic-models';parent.add(holder);
  let disposed=false;
  const leases=[],fallbacks=[];
  const ready=Promise.all(fixtures.map(async ({id,at:[x,,z],bounds:b})=>{
    const k=new Kit(),w=b[3]-b[0],h=b[4]-b[1],d=b[5]-b[2];
    k.box(x+(b[0]+b[3])/2,-49+h/2,z+(b[2]+b[5])/2,w*.94,h*.96,d*.94,ivory,{flat:true});
    k.box(x,-49+h*.78,z+b[5],w*.7,.16,.035,cyan,{flat:true,glow:1.1});
    const fallback=k.build({compact:true,cast:false,receive:false});holder.add(fallback);fallbacks.push(fallback);
    try{
      const lease=await acquire(id);
      if(disposed){lease.release();return false;}
      lease.scene.position.set(x,-49,z);lease.scene.traverse(o=>{o.castShadow=false;o.receiveShadow=false;});holder.add(lease.scene);
      leases.push(lease);fallback.visible=false;return true;
    }catch{return false;}
  }));
  return {holder,ready,dispose(){if(disposed)return;disposed=true;for(const l of leases)l.release();for(const f of fallbacks)f.traverse(o=>o.geometry?.dispose());holder.removeFromParent();}};
}

// Three independent, non-targetable civilian ceremonial passenger hulls in
// stationary formation. Original broad ovoid hulls, ivory fins and brass trim.
export function civicFlotilla(pos){
  const group=new THREE.Group(), k=new Kit(), boxes=[];
  group.name='commonwater-civic-flotilla';group.position.copy(pos);
  for(const [x,y,z,w,d] of [[900,190,-650,66,220],[1170,225,-850,37,134],[1170,225,-450,37,134]]){
    k.sph(x,y,z,w,20,d,ivory,{flat:true});
    k.sph(x,y+8,z-12,w*.61,19,d*.64,bronze,{flat:true});
    for(const s of [-1,1]){
      k.wedge(x+s*w*.42,y-3,z+14,w*.32,8,d*.86,.35,.6,teal,{flat:true});
      k.box(x+s*w*.5,y+3,z-12,1.1,2,d*.54,cyan,{flat:true,glow:1.25});
    }
    for(let i=0;i<9;i++)k.box(x,y+15,z-d*.24+i*d*.055,w*.34,.7,1.3,cyan,{flat:true,glow:.9});
    boxes.push({x0:pos.x+x-w*.63,x1:pos.x+x+w*.63,y0:pos.y+y-12,y1:pos.y+y+19,z0:pos.z+z-d*.52,z1:pos.z+z+d*.52});
  }
  group.add(k.build({compact:true,cast:false,receive:false}));return {group,boxes};
}
