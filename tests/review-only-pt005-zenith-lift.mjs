import {imp} from './node-dom.mjs';
const {G,V3}=await imp('core.js'), {buildSpace,caps,CAPS}=await imp('space.js');
const {registerOrbit}=await imp('universe.js'),{makeDockPlace}=await imp('orbit-facilities.js');
const {ZENITH_POS,zenithPoint}=await imp('zenith.js'),{HUB_DISTRICTS,HUB_POINTS,hubExpressDestination}=await imp('zenith-hub.js');
const {zenithDirections}=await imp('zenith-navigation.js'),{groundAt,solid,moveBody}=await imp('world.js');
registerOrbit({zone:'space',capitals:()=>caps});G.zone='space';G.flags={};G.story=99;buildSpace();
const origin=V3(...ZENITH_POS),pl=makeDockPlace('space','zenith',caps.zenith,CAPS.zenith);
console.log('pad local points',pl.pads.map(p=>p.clone().sub(origin).toArray()));
const target=zenithPoint('hub-exchange-front'),from=(v)=>v.clone().add(V3(0,1.1,0)),point=v=>({x:v.x,y:v.y,z:v.z,noTaxi:true});
const walk=(path,y)=>{let elapsed=0;const to=p=>V3(p[0],y,p[1]),body={p:to(path[0]),v:V3(),w:.35,h:1.8,ground:true};for(const p of path.slice(1)){const t=to(p);let i=0;while(body.p.distanceTo(t)>.15&&i++<1500){const d=t.clone().sub(body.p);body.v.copy(d).normalize().multiplyScalar(Math.min(5,d.length()/.05));body.v.y=-.2;moveBody(body,.05);elapsed+=.05;}if(body.p.distanceTo(t)>.16)return {error:'blocked',p:body.p.toArray()};}return {seconds:elapsed,final:body.p.clone().sub(origin).toArray()};};
for(const pad of pl.pads){const r=zenithDirections(from(pad),point(target),origin,caps.zenith.boxes);console.log('pad->front',pad.clone().sub(origin).toArray(),r?.legs[0]?.pts?.length,r&&walk(r.legs[0].pts,origin.y));}
for(const d of HUB_DISTRICTS){
 const mid=V3(0,d.y+1.1,-34),state={zone:'space',mode:'foot',alive:true,frozen:false,busy:false,point:mid.toArray()};
 console.log('deck',d.id,'public centre to front/rear distances',mid.distanceTo(V3(...HUB_POINTS['hub-'+d.id+'-front'])),mid.distanceTo(V3(...HUB_POINTS['hub-'+d.id+'-directory'])),'front allowed',hubExpressDestination(d.id,'hangar',state,'front'),'rear allowed',hubExpressDestination(d.id,'hangar',state,'rear'),'candidate standing points',[[10,-34],[15,-34],[16,-30],[-15,-28],[-12,-34]].map(([x,z])=>[x,z,groundAt(origin.x+x,origin.y+d.y+.5,origin.z+z,.1)===origin.y+d.y&&!solid(origin.x+x,origin.y+d.y+1,origin.z+z,.45,.8).length]));
}
for(const d of HUB_DISTRICTS){
 const a={x0:origin.x+7.3,x1:origin.x+12.7,y0:origin.y+d.y,y1:origin.y+d.y+4,z0:origin.z-37.3,z1:origin.z-36.7};
 const conflicts=caps.zenith.boxes.filter(b=>b.x1>a.x0+.01&&b.x0<a.x1-.01&&b.y1>a.y0+.01&&b.y0<a.y1-.01&&b.z1>a.z0+.01&&b.z0<a.z1-.01);
 const pointAt=origin.clone().add(V3(10,d.y,-34)),center=origin.clone().add(V3(0,d.y+1.1,-30));
 const p=zenithDirections(center,point(pointAt),origin,caps.zenith.boxes);
 console.log('candidate portal footprint',d.id,'conflicts',conflicts.map(b=>({x0:b.x0-origin.x,x1:b.x1-origin.x,y0:b.y0-origin.y,y1:b.y1-origin.y,z0:b.z0-origin.z,z1:b.z1-origin.z})), 'central approach',p&&walk(p.legs[0].pts,origin.y+d.y));
}
