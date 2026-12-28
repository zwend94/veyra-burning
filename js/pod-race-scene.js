// Original two-engine racing craft and canyon built with the shared mesh kit.
// Only modal-local geometries/renderer are disposed; global materials stay shared.
import {THREE,Kit,V3,rng,mats} from './core.js';
import {acquireAsset} from './asset-library.js';
import {RACERS,TRACK_LENGTH,HALF_WIDTH} from './pod-race.js';
const TAU=Math.PI*2;
function middle(d){const a=d/TRACK_LENGTH*TAU;return V3((91+9*Math.sin(a*3))*Math.sin(a),.15,(76+12*Math.cos(a*2))*Math.cos(a)+11*Math.sin(a*3));}
function pose(d,lane=0){const p=middle(d),t=middle(d+.5).sub(middle(d-.5)).normalize(),n=V3(t.z,0,-t.x);return {p:p.addScaledVector(n,lane),t,n,yaw:Math.atan2(-t.x,-t.z)};}
function craft(r){
 const k=new Kit(),w=r.width*.55,n=r.nose;
 k.wedge(0,.7,1.55,1.28,.64,2.4,.35,.65,r.color,{dy:.04});
 k.box(0,1.04,1.26,.87,.32,1.06,0x263743);k.wedge(0,1.17,1.56,.72,.28,.82,.5,.8,0x346374);
 k.box(0,.65,2.65,1.05,.13,.28,r.trim);k.box(0,.48,1.2,1.77,.11,.28,0x394249);
 for(const side of [-1,1]){
  const x=w*side;
  k.cyl(x,.7,-n*.48,.48,.65,n*1.65,r.color,{rx:Math.PI/2,seg:r.id==='salt'?8:12});
  k.cyl(x,.7,-n*1.31,.48,.43,.24,0x343b43,{rx:Math.PI/2,seg:12});
  k.cyl(x,.7,-n*1.43,.33,.33,.12,r.trim,{rx:Math.PI/2,glow:1.6,seg:12});
  k.cyl(x,.7,n*.36,.55,.49,.23,0x25282e,{rx:Math.PI/2,seg:12});
  k.cyl(x,.7,n*.5,.36,.48,.27,r.trim,{rx:Math.PI/2,glow:1.8,seg:12});
  for(let i=0;i<3;i++)k.box(x,.7+.46,-n*.65+i*.46,.72,.1,.27,0x53565a);
  k.box(x*1.19,.69,-n*.25,.19,.6,1.25,r.trim);k.wedge(x*1.13,1.07,-n*.18,.59,.16,1.15,.4,1,r.color);
  k.box(x*.53,.64,.63,w*.9,.08,.12,0x77746e,{ry:side*.45});
 }
 return k.build({mat:mats.hull,cast:false,receive:false});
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
 const models=new Map(RACERS.map(r=>[r.id,craft(r)]));
 const player=new THREE.Group();scene.add(player);
 const rivals=[...['reed','copper','indigo'].map(id=>{const g=craft(RACERS.find(r=>r.id===id));scene.add(g);return g;})];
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
