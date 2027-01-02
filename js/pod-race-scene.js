// Original two-engine racing craft and canyon built with the shared mesh kit.
// Only modal-local geometries/renderer are disposed; global materials stay shared.
import {G,THREE,Kit,V3,rng,mats} from './core.js';
import {acquireAsset} from './asset-library.js';
import {RACERS,TRACK_LENGTH,HALF_WIDTH} from './pod-race.js';
const TAU=Math.PI*2;
function middle(d){const a=d/TRACK_LENGTH*TAU;return V3((91+9*Math.sin(a*3))*Math.sin(a),.15,(76+12*Math.cos(a*2))*Math.cos(a)+11*Math.sin(a*3));}
function pose(d,lane=0){const p=middle(d),t=middle(d+.5).sub(middle(d-.5)).normalize(),n=V3(t.z,0,-t.x);return {p:p.addScaledVector(n,lane),t,n,yaw:Math.atan2(-t.x,-t.z)};}
// Authored racing variants share the exact lane/collision definitions in
// RACERS; appearance never changes pace, contact radius or save data.
// Each has a purpose-led pod/cockpit profile, quality-selected before merging.
export function buildRaceCraft(r,quality=G.quality){
 const q=Math.max(0,Math.min(2,Number.isFinite(quality)?Math.trunc(quality):1));
 const k=new Kit(),w=r.width*.55,n=r.nose,S=[-1,1],D=0x29313a,STEEL=0x6d777e,GLASS=0x2c5265,F={flat:true};
 const panel=(x,y,z,ww,h,d,c,tx=.8,tz=.88)=>k.taper(x,y,z,ww,h,d,tx,tz,c,F);
 const line=(x,y,z,ww,h,d,c)=>k.box(x,y,z,ww,h,d,c,F);
 const lamp=(x,y,z,ww,h,d,c)=>k.box(x,y,z,ww,h,d,c,{glow:1.2});
 const ring=(x,y,z,radius,t,c)=>k.tor(x,y,z,radius,t,c,{seg:q===2?14:10,rs:4});
 const raceHull=(len,width,height)=>k.wedge(0,.7,1.55,width,height,len,.35,.66,r.color,{dy:.04,flat:true});
 const canopy=(z,len,width)=>{panel(0,1.01,z,width,.29,len,D,.78,.88);k.wedge(0,1.18,z+.03,width*.8,.25,len*.83,.54,.76,GLASS,{flat:true});};
 // Driver pod construction is different for each original class.
 if(r.id==='cinder'){
  raceHull(2.4,1.31,.64);canopy(1.24,1.04,.9);
  k.plate([[-.57,1.09],[.57,1.09],[.49,2.23],[-.49,2.23]],.76,.08,r.trim);
  panel(0,.66,2.58,1.06,.21,.32,D);
 }else if(r.id==='reed'){
  raceHull(2.16,.94,.54);canopy(1.43,.99,.73);
  k.plate([[-.74,.53],[-.32,.94],[-.27,2.32],[-.48,2.52]],.68,.08,r.trim);
  k.plate([[.74,.53],[.32,.94],[.27,2.32],[.48,2.52]],.68,.08,r.trim);
  panel(0,.66,2.53,.83,.2,.4,D);
 }else if(r.id==='salt'){
  raceHull(2.43,1.14,.51);canopy(1.45,1.27,.8);
  k.wedge(0,.76,.67,1.09,.32,1.03,.44,.63,r.trim,{flat:true});
  panel(0,.64,2.55,.98,.19,.39,D);
 }else if(r.id==='copper'){
  raceHull(2.37,1.31,.67);canopy(1.14,.98,.85);
  panel(0,.94,2.12,1.24,.45,.8,r.color,.83,.86);
  for(const s of S){k.cyl(s*.39,1.0,2.15,.17,.19,.62,STEEL,{rx:Math.PI/2,seg:8});line(s*.39,1.21,2.13,.19,.07,.36,r.trim);}
 }else if(r.id==='indigo'){
  raceHull(2.43,1.34,.66);canopy(1.48,1.14,.92);
  for(const s of S)panel(s*.52,.73,1.54,.42,.45,1.8,D,.7,.87);
  panel(0,.85,2.61,1.1,.22,.23,r.trim);
 }
 line(0,.48,1.2,1.7,.11,.28,D);
 for(const side of S){
  const x=w*side,seg=r.id==='salt'?8:10;
  // Each pod uses a different stepped body profile, retaining the earlier
  // side spacing, nose length and functional visual exit aperture.
  if(r.id==='salt'){
   k.cyl(x,.7,-n*.52,.4,.59,n*1.55,r.color,{rx:Math.PI/2,seg});
   k.cyl(x,.7,-n*.05,.59,.53,n*.68,r.color,{rx:Math.PI/2,seg});
  }else if(r.id==='reed'){
   k.cyl(x,.7,-n*.48,.43,.52,n*1.58,r.color,{rx:Math.PI/2,seg});
   panel(x,.98,-n*.22,.61,.2,n*.52,r.trim,.74,.71);
  }else if(r.id==='copper'){
   k.cyl(x,.7,-n*.48,.48,.61,n*1.58,r.color,{rx:Math.PI/2,seg});
   panel(x,.91,-n*.54,.81,.34,n*.65,r.color,.77,.86);
   panel(x,.96,n*.02,.76,.2,n*.41,STEEL);
  }else if(r.id==='indigo'){
   k.cyl(x,.7,-n*.48,.48,.63,n*1.58,r.color,{rx:Math.PI/2,seg});
   panel(x,1.0,-n*.22,.75,.33,n*.7,D,.74,.87);
  }else{
   k.cyl(x,.7,-n*.48,.46,.59,n*1.58,r.color,{rx:Math.PI/2,seg});
   panel(x,.98,-n*.35,.72,.29,n*.88,r.color,.73,.86);
  }
  // Two shaped intake/exhaust lips on each cosmetic racing drive.
  k.cyl(x,.7,-n*1.31,.48,.43,.24,D,{rx:Math.PI/2,seg});
  k.cyl(x,.7,-n*1.43,.33,.33,.12,r.trim,{rx:Math.PI/2,glow:1.6,seg});
  k.cyl(x,.7,n*.36,.55,.49,.23,D,{rx:Math.PI/2,seg});
  k.cyl(x,.7,n*.5,.36,.48,.27,r.trim,{rx:Math.PI/2,glow:1.8,seg});
  const shieldWidth=r.id==='reed'?.16:.22;
  panel(x*1.16,.69,-n*.25,shieldWidth,.54,n*.54,r.trim,.62,.86);
  k.plate([[side*w*.18,1.12],[side*w*.75,.22],[side*w*.82,-.17],[side*w*.24,.73]],.65,.12,STEEL);
  lamp(x*1.16,.92,n*.13,.08,.07,.11,r.trim);
  if(q>=1){
   for(let i=0;i<(q===2?5:3);i++)line(x,.7+.54,-n*.68+i*n*.19,.49,.055,.09,D);
   ring(x,.7,n*.39,.48,.035,STEEL);
  }
  if(q===2){
   ring(x,.7,-n*1.18,.46,.027,r.trim);
   panel(x,1.22,-n*.18,.42,.08,n*.18,STEEL);
   lamp(x*.86,.81,-n*.57,.07,.07,.08,r.trim);
  }
 }
 const group=k.build({mat:mats.hull,cast:false,receive:false});
 // The race modal also uses these meshes for opponents. Removing Kit's
 // temporary mesh pointers prevents Object3D.clone serializing geometry.
 delete group.userData.lit;delete group.userData.glow;
 return group;
}
export function makeRaceView(canvas){
 const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'low-power'});
 renderer.setPixelRatio(1);renderer.setSize(canvas.width,canvas.height,false);renderer.setClearColor(0xd6a88a);
 const scene=new THREE.Scene();scene.fog=new THREE.FogExp2(0xd6a88a,.007);
 scene.add(new THREE.HemisphereLight(0xffe8ce,0x803c26,2.4));
 const sun=new THREE.DirectionalLight(0xffd3ab,2);sun.position.set(-50,80,35);scene.add(sun);
 const camera=new THREE.PerspectiveCamera(65,canvas.width/canvas.height,.2,340);
 const track=new Kit(),rocks=new Kit(),ground=new Kit(),random=rng(821);
 ground.box(0,-.65,0,370,1,340,0xb38156,{flat:true});scene.add(ground.build({cast:false}));
 // Paving follows a curved centreline; a dense sampling keeps visible rail
 // continuity and the actual lane collision width in agreement.
 for(let i=0;i<160;i++){
  const d=i*TRACK_LENGTH/160,a=pose(d),b=pose(d+TRACK_LENGTH/160),len=a.p.distanceTo(b.p)+.35;
  track.box(a.p.x,.04,a.p.z,HALF_WIDTH*2,.12,len, i%2?0x876c53:0x94765a,{ry:a.yaw,flat:true});
  for(const sign of [-1,1]){
   const edge=pose(d,HALF_WIDTH*sign);
   track.box(edge.p.x,.38,edge.p.z,.24,.62,len,0x5e4d42,{ry:a.yaw});
   if(i%5===0){track.box(edge.p.x,.85,edge.p.z,.48,.3,.46,0xffbc71,{glow:1});}
   if(i%3===0){
    const rock=pose(d,(HALF_WIDTH+6+random()*10)*sign),h=7+random()*13;
    rocks.sph(rock.p.x,h*.35,rock.p.z,7+random()*12,h,7+random()*9,[0xb17a58,0x925941,0xcd9768][i%3],{ry:i});
   }
  }
  if(i%20===0){
   for(const sign of [-1,1]){const edge=pose(d,(HALF_WIDTH-.1)*sign);track.box(edge.p.x,3,edge.p.z,.7,6,.7,0x55535b);track.box(edge.p.x,4.7,edge.p.z,1,.9,1,0x84dce4,{glow:1});}
   track.box(a.p.x,6.1,a.p.z,HALF_WIDTH*2,.5,.65,i===0?0xffc46e:0x76d9df,{ry:a.yaw,glow:1.3});
  }
 }
 scene.add(track.build({cast:false}),rocks.build({cast:false}));
 const quality=G.quality,models=new Map(RACERS.map(r=>[r.id,buildRaceCraft(r,quality)]));
 const player=new THREE.Group();scene.add(player);
 const rivals=['reed','copper','indigo'].map(id=>{const g=models.get(id).clone(true);scene.add(g);return g;});
 let old,closed=false;const leases=[];
 // Approved Kharuun models are lazy leased in the race environment, just
 // outside the closed track. Existing rock geometry remains a loading fallback.
 for(const [id,d,lane] of [['kharuun-windpump',16,16],['kharuun-wind-ledge',47,-14],['kharuun-cistern',70,14]]){
  acquireAsset(id).then(lease=>{if(closed){lease.release();return;}const q=pose(d,lane);lease.scene.position.copy(q.p);lease.scene.rotation.y=q.yaw;scene.add(lease.scene);leases.push(lease);canvas.dataset.assets=String(leases.length);}).catch(()=>{});
 }
 function draw(s,id){
  if(closed)return;
  if(old!==id){if(old)player.remove(models.get(old));old=id;player.add(models.get(id));}
  const d=s?.distance||0,q=pose(d,s?.lateral||0);player.position.copy(q.p).add(V3(0,.8,0));player.rotation.set(0,q.yaw,-(s?.side||0)*.045);
  for(let i=0;i<rivals.length;i++){const o=s?.opponents[i];rivals[i].visible=!!o;if(!o)continue;const p=pose(o.distance,o.lane);rivals[i].position.copy(p.p).add(V3(0,.8,0));rivals[i].rotation.y=p.yaw;}
  if(s){camera.position.copy(q.p).addScaledVector(q.t,-8.8).add(V3(0,4.4,0));camera.lookAt(q.p.clone().addScaledVector(q.t,22).add(V3(0,2,0)));}
  else {camera.position.copy(q.p).addScaledVector(q.t,7).addScaledVector(q.n,7).add(V3(0,4,0));camera.lookAt(player.position);}
  renderer.render(scene,camera);canvas.dataset.calls=String(renderer.info.render.calls);canvas.dataset.triangles=String(renderer.info.render.triangles);return renderer.info.render;
 }
 return {draw,dispose(){if(closed)return;closed=true;for(const lease of leases)lease.release();leases.length=0;const geometries=new Set();scene.traverse(o=>{if(o.geometry)geometries.add(o.geometry);});for(const model of models.values())model.traverse(o=>{if(o.geometry)geometries.add(o.geometry);});for(const g of geometries)g.dispose();renderer.dispose();renderer.forceContextLoss();}};
}
