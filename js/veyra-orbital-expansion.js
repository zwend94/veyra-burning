// Native Veyra orbital panorama: original Dominion architecture and civilian
// logistics. Existing core flight/docking is authoritative; these exterior
// display vessels don't introduce hostile encounters, weapons or waypoint spam.
import { THREE, G, V3, Kit, mats } from './core.js';
import { zoneRoot, addProvider } from './world.js';
import { buildShip } from './ships.js';
import { orbitDressing } from './orbit-dressing.js';
import { registerMerchant } from './merchants.js';
import { createOrbitalOperations } from './orbital-activities.js';
import { ui } from './ui.js';

export const YARD_ID='crown-ledger';
export const YARD=Object.freeze({type:'tender',name:'Crown Ledger Yard',p:[3800,1500,1800],fac:'civil',
 blurb:'Licensed civilian maintenance yard. The dispatch counter accepts independent crews and public transit records.'});
const [X,Y,Z]=YARD.p;
const SHOP='crown-ledger-supply', FLOOR=Y-49;
// Keep the public receipt desk aft. The existing maintenance counter and
// berth steward share a compact furnished reception beside arrival.
const COUNTER=V3(X-15,FLOOR,Z+16), DESK=V3(X-6,FLOOR,Z-59), TALK=V3(X-23,FLOOR,Z+18);
registerMerchant({id:SHOP,who:SHOP,name:'Crown Ledger Chandlery',spec:'orbital',place:YARD_ID,zone:'space',world:'veyra',
 spot:COUNTER.toArray(),faction:'traders',mul:1.02,purse:1500,buys:['material','component','salvage','utility'],
 stock:[['repair_kit',5],['shield_cell',3],['boost_charge',4],['circuit',5],['dock_resin',4]],services:['repair','craft']});
const dispatch=createOrbitalOperations({zone:'space',dock:YARD_ID,counter:()=>DESK,desk:'Crown Ledger',
 contract:{id:'crown-transit-receipt',title:'The Empty Hold',name:'Transit witness receipt',p:[4650,2150,350]},
 sites:[{id:'crown-allocation-clock',name:'Allocation Clock',p:[5700,2450,2450],verb:'Read the Allocation Clock',xp:35,
 discovery:'A public instrument records departures; the absence of a cargo declaration is not proof of wrongdoing.'}],
 peaceful:true,reward:{credits:420,xp:75,faction:'traders',standing:2},
 briefing:'A passenger shuttle has misplaced its transit receipt. Retrieve the public witness record and bring it back. No cargo search, no confrontation.'});
const atFoot=p=>!G.prologueActive&&G.zone==='space'&&G.mode==='foot'&&G.player?.alive&&G.api.dockedAt()===YARD_ID&&G.player.pos.distanceTo(p)<3.8;
function say(text='The ship registry records the departure before the crew knows whether there will be a berth. We repair ships; we do not judge their cargo.'){
 if(!atFoot(TALK))return;
 ui.choose({name:'Meral Voss',sub:'Crown Ledger berth steward',text,opts:[
  {t:'Why is the yard here?',f:()=>say('The Court leases the orbital sheds, but independent crews maintain them. The ledger says every arrival has a purpose. I prefer the ones that make it home.')},
  {t:'What are those hulls?',f:()=>say('That long ribbed shape is a Ledger Spine; the split-frame ones carry service galleries; the tiered Archive Crown has rooms for delicate records. The Iron Meridian still dwarfs them. A ship can look imposing without telling you who is aboard.')},
  {t:'What can I do?',f:()=>say('The chandlery repairs and stocks vessels. The dispatch counter has a missing transit receipt; you can settle it without drawing a weapon.')},
  {t:'Leave'}]});
}

// Three distinct original silhouette families: segmented civic spine,
// split industrial hauler-style frame, and high-tiered gallery hull. Dark
// charcoal, restrained violet seams and warm habitation windows; no wedge.
const A=0x292d39,B=0x414756,C=0x626675,D=0x161922,V=0x8463dc,W=0xffd7a0,
 flat={flat:true}, glow={flat:true,glow:1.45};
const section=(K,x,y,z,w,h,l,col=A)=>K.box(x,y,z,w,h,l,col,flat);
const lamp=(K,x,y,z,w,h,l,col=V)=>K.box(x,y,z,w,h,l,col,glow);
const windowRows=(K,x,y,z0,z1,step=20)=>{
 for(let z=z0;z<=z1;z+=step)lamp(K,x,y,z,.5,2.8,9,W);
};
function spine(K){
 section(K,0,0,0,64,45,450,B);
 for(const s of [-1,1]){
  section(K,s*46,-4,5,26,33,388,A);section(K,s*48,12,6,17,6,362,C);
  for(let z=-170;z<=170;z+=42){section(K,s*48,17,z,31,14,16,B);lamp(K,s*65,16,z,.6,2,12);}
  windowRows(K,s*59.2,3,-160,150);
 }
 for(let j=0;j<4;j++)section(K,0,24+j*11,-55+j*28,48-j*8,12,70-j*8,j%2?B:C);
 lamp(K,0,62,29,25,4,16);section(K,0,5,-208,37,58,39,D);
 for(const x of [-39,0,39]){K.cyl(x,0,221,13,17,20,D,{...flat,rx:Math.PI/2,seg:12});K.cyl(x,0,231.1,10,10,.7,V,{...glow,rx:Math.PI/2,seg:12});}
}
function frame(K){
 for(const s of [-1,1]){
  section(K,s*79,0,0,46,52,380,A);section(K,s*80,26,-20,40,10,290,C);
  section(K,s*79,8,-181,58,56,36,B);section(K,s*79,8,180,58,56,36,B);
  for(let z=-120;z<=120;z+=48){section(K,s*79,-25,z,50,9,20,C);lamp(K,s*103,4,z,.8,4,16);}
  windowRows(K,s*102.5,15,-145,145);
  K.cyl(s*79,0,198,18,21,32,D,{...flat,rx:Math.PI/2,seg:12});
  K.cyl(s*79,0,214.1,15,15,1,V,{...glow,rx:Math.PI/2,seg:12});
 }
 for(const z of [-160,160]){section(K,0,0,z,114,24,24,B);lamp(K,0,13,z,100,1,3);}
 section(K,0,0,0,35,32,130,A);section(K,0,22,20,49,12,64,C);
}
function gallery(K){
 section(K,0,-5,0,124,39,320,A);section(K,0,15,0,100,22,284,B);
 for(let tier=0;tier<5;tier++){const w=83-tier*13,y=32+tier*14,z=36+tier*12;section(K,0,y,z,w,15,100-tier*11,tier%2?A:B);lamp(K,0,y+3,z-(100-tier*11)/2-.2,w*.73,2.4,.5);}
 for(const s of [-1,1]){section(K,s*51,-32,36,22,14,212,D);for(let z=-130;z<=145;z+=28){lamp(K,s*63,4,z,.5,3,13,W);section(K,s*55,21,z,24,6,15,C);}}
 for(const x of [-40,0,40]){K.cyl(x,-6,165,14,17,24,D,{...flat,rx:Math.PI/2,seg:12});K.cyl(x,-6,177.2,12,12,1,V,{...glow,rx:Math.PI/2,seg:12});}
}
function escort(K){
 section(K,0,0,0,17,10,64,A);section(K,0,7,-8,12,5,25,B);
 for(const s of [-1,1]){section(K,s*12,-1,7,8,7,32,C);lamp(K,s*15.9,2,8,.4,2,12);}
 lamp(K,0,2,32.3,12,4,.7);
}
function platform(K){
 section(K,0,0,0,52,16,52,B);K.tor(0,6,0,43,5,C,{...flat,rx:Math.PI/2,seg:28,rs:6});
 for(const s of [-1,1]){section(K,s*34,0,0,26,12,20,A);section(K,0,0,s*34,20,12,26,A);lamp(K,s*46,7,0,2,2,7);lamp(K,0,7,s*46,7,2,2);}
 section(K,0,22,0,20,30,20,D);lamp(K,0,36,0,13,2,13);
}
const CLASSES=Object.freeze({
 spine:{build:spine,boxes:[[-66,-44,-233,66,66,233]]},
 frame:{build:frame,boxes:[[-108,-32,-215,-50,32,215],[50,-32,-215,108,32,215],[-49,-13,-172,49,14,-148],[-49,-13,148,49,14,172],[-25,-16,-65,25,28,65]]},
 gallery:{build:gallery,boxes:[[-68,-45,-160,68,29,178],[-42,29,-15,42,96,107]]},
 escort:{build:escort,boxes:[[-17,-5,-32,17,10,33]]},
 platform:{build:platform,boxes:[[-26,-8,-26,26,8,26],[-47,-6,-10,-21,6,10],[21,-6,-10,47,6,10],[-10,-6,-47,10,6,-21],[-10,-6,21,10,6,47],[-11,7,-11,11,38,11],...Array.from({length:16},(_,i)=>{const a=i*Math.PI/8,x=43*Math.cos(a),z=43*Math.sin(a);return [x-10,1,z-10,x+10,11,z+10];})]}
});
// Layers read from several familiar approaches. These are display hulls, not
// new mission targets; their physical boxes are scoped to the actual models.
export const ORBIT_FORMS=Object.freeze([
 ['spine','Aster Ledger',1350,1670,-5150],['spine','Measured Seal',4300,1930,-6700],
 ['frame','Charter Frame',6500,1720,-5050],['frame','Common Measure',2850,2440,-7700],
 ['gallery','Archive Crown',150,1860,-4150],
 ['escort','',1170,1810,-4720],['escort','',1510,1810,-4720],['escort','',4150,2050,-6260],['escort','',4490,2050,-6260],
 ['escort','',6240,1850,-4600],['escort','',6760,1850,-4600],['escort','',2660,2570,-7250],['escort','',3040,2570,-7250],
 ['escort','',-20,2000,-3780],['escort','',330,2000,-3780],
 ['platform','',1650,1390,-1150],['platform','',6250,1600,1000],['platform','',-1500,2200,420]
].map(Object.freeze));
// Authored existing models, native station-local collision independent of
// asset acquisition, and lightweight fallback for each exact envelope.
export const RECEPTION_ROWS=Object.freeze([
 {id:'zenith-hub-maintenance-console',x:-15,z:12,box:[-2.9,0,-.9,2.9,1.3,.9]},
 {id:'pump-skid',x:-23,z:9,box:[-1.1,0,-.45,1.1,1.25,.45]},
 {id:'cargo-crate',x:-20,z:6,box:[-.606,0,-.406,.606,.816,.412]},
 {id:'cargo-crate',x:-25,z:6,box:[-.606,0,-.406,.606,.816,.412]},
].map(q=>Object.freeze({...q,at:[X+q.x,Z+q.z],y:FLOOR,range:48,turn:0,solid:false,when:()=>G.zone==='space'&&G.mode==='foot'&&G.api?.dockedAt()===YARD_ID})));
function buildReception(){
 const group=new THREE.Group(),boxes=[],fallbacks=[];
 group.name='Crown Ledger maintenance reception';
 for(const q of RECEPTION_ROWS){
  const [x0,y0,z0,x1,y1,z1]=q.box,x=X+q.x,z=Z+q.z;
  boxes.push({x0:x+x0,x1:x+x1,y0:FLOOR+y0,y1:FLOOR+y1,z0:z+z0,z1:z+z1});
  const k=new Kit(),w=x1-x0,h=y1-y0,d=z1-z0;
  if(q.id==='zenith-hub-maintenance-console'){
   k.box(0,.45,0,w,.9,d,0x655348,{flat:true});
   k.box(0,1.1,-.08,w*.95,.4,d*.8,0x596e71,{flat:true});
   for(const u of [-1.8,0,1.8])k.box(u,1.19,.65,1.3,.16,.08,0x7ed7cf,{flat:true,glow:1.3});
  }else{
   k.box(0,h/2,0,w,h,d,q.id==='pump-skid'?0x676e6b:0x75654b,{flat:true});
   for(const u of [-.32,.32])k.box(u,h*.5,d*.49,.08,h*.86,.018,0xb79a65,{flat:true});
  }
  const g=k.build({cast:false,receive:false});g.position.set(x,FLOOR,z);group.add(g);fallbacks.push(g);
 }
 return{group,boxes,update(placed){const scenes=placed?.group.children??[];
  for(let i=0;i<fallbacks.length;i++)fallbacks[i].visible=!scenes.some(o=>o.userData.placementId===RECEPTION_ROWS[i].id&&o.position.equals(fallbacks[i].position));
 },dispose(){group.removeFromParent();group.traverse(o=>o.geometry?.dispose());}};
}
// Exterior-only decorative radiator, shuttle and tug models are aft behind the public bay.
// Reuse the existing conditional lease mechanism to avoid carrying them
// while the pilot is physically inside the reception; flight mounts both.
const viewingYardExterior=()=>!(G.zone==='space'&&G.mode==='foot'&&G.api?.dockedAt()===YARD_ID);
export const YARD_MODELS=Object.freeze([
 ...RECEPTION_ROWS,
 {id:'station-hub',at:[X+130,Z-100],y:Y+75,range:2200,turn:0,boxes:[[-11.4,-16,-11.4,11.4,21.5,11.4]]},
 {id:'fleet-radiator',at:[X-91,Z-88],y:Y+56,range:1800,turn:0,solid:false,when:viewingYardExterior},
 {id:'fleet-radiator',at:[X+91,Z-88],y:Y+56,range:1800,turn:0,solid:false,when:viewingYardExterior},
 {id:'cargo-tug',at:[X+146,Z-55],y:Y+20,range:1400,turn:1,solid:false,when:viewingYardExterior},
 {id:'relief-shuttle',at:[X-146,Z-55],y:Y+20,range:1400,turn:3,solid:false,when:viewingYardExterior},
 {id:'dockhand',at:[TALK.x,TALK.z],y:TALK.y,range:95,turn:1,clip:'Idle',solid:false,when:()=>G.zone==='space'&&G.mode==='foot'&&G.api?.dockedAt()===YARD_ID},
].map(Object.freeze));
// Existing original registered exterior GLBs are leased only near their
// actual hulls. These authored modules sit on distinct dorsal structures;
// each box follows its actual manifest bounds, clear of the display approach.
export const FLEET_DETAIL_ROWS=Object.freeze(ORBIT_FORMS.filter(r=>r[1]).flatMap(([id,,x,y,z])=>{
 const row=(asset,dx,dy,dz,boxes)=>Object.freeze({id:asset,at:[x+dx,z+dz],y:y+dy,range:1500,turn:0,boxes:[boxes]});
 if(id==='spine')return [row('fleet-sensor-mast',0,63,29,[-9.45,.8,-6,9.45,53.2,6]),row('fleet-armour-bay',48,24,-110,[-9,0,-16,9,5.8,16])];
 if(id==='frame')return [row('fleet-radiator',-79,31,-20,[-8.25,1,-19,8.25,13.25,19]),row('fleet-gantry',79,31,60,[-4,.6,-3.5,4,30.9,3.5])];
 return [row('fleet-dome',0,95.5,84,[-13.8,0,-13.8,13.8,18,13.8]),row('fleet-armour-bay',51,24,-85,[-9,0,-16,9,5.8,16])];
}));
export function buildVeyraFleet(){
 const root=new THREE.Group(),owned=[],boxes=[],matrix=new THREE.Matrix4();
 root.name='Dominion orbital panorama';
 for(const [id,cls] of Object.entries(CLASSES)){
  const rows=ORBIT_FORMS.filter(q=>q[0]===id),kit=new Kit();cls.build(kit);
  const batch=kit.build({cast:false,receive:false,staticBuffers:true});
  for(const mesh of batch.children){const inst=new THREE.InstancedMesh(mesh.geometry,mesh.material,rows.length);inst.name='Veyra '+id;
   rows.forEach(([, ,x,y,z],i)=>inst.setMatrixAt(i,matrix.makeTranslation(x,y,z)));
   inst.instanceMatrix.needsUpdate=true;inst.computeBoundingSphere();inst.castShadow=inst.receiveShadow=false;root.add(inst);owned.push(mesh.geometry);
  }
  for(const [,,x,y,z] of rows)for(const [x0,y0,z0,x1,y1,z1] of cls.boxes)boxes.push({x0:x+x0,x1:x+x1,y0:y+y0,y1:y+y1,z0:z+z0,z1:z+z1});
 }
 const traffic=[],q=new THREE.Quaternion(),v=V3(),t=V3(),target=V3(),up=V3(0,1,0),scale=V3(1,1,1),look=new THREE.Matrix4();
 for(const [type,count] of [['shuttle',3],['freighter',2]]){
   const group=buildShip(type,{panorama:type==='freighter'});const meshes=[];group.traverse(m=>{if(!m.isMesh)return;const inst=new THREE.InstancedMesh(m.geometry,m.material,count);inst.name='Crown Ledger '+type;inst.frustumCulled=false;inst.castShadow=inst.receiveShadow=false;root.add(inst);meshes.push(inst);});
   traffic.push({type,count,meshes});
 }
 function update(time){for(const row of traffic){for(let i=0;i<row.count;i++){
   const a=time*.027+i*2*Math.PI/row.count+(row.type==='freighter'?.85:0),rx=row.type==='freighter'?520:390,rz=row.type==='freighter'?580:430;
   v.set(X+Math.cos(a)*rx,Y+140+Math.sin(a*2)*24,Z-270+Math.sin(a)*rz);
   t.set(-Math.sin(a)*rx,48*Math.cos(a*2),Math.cos(a)*rz).normalize();look.lookAt(v,target.copy(v).add(t),up);q.setFromRotationMatrix(look);matrix.compose(v,q,scale);
   for(const m of row.meshes)m.setMatrixAt(i,matrix);
  }for(const m of row.meshes)m.instanceMatrix.needsUpdate=true;}}
 update(0);
 return {root,boxes,update,stats(){return {forms:ORBIT_FORMS.length,boxes:boxes.length,draws:root.children.length,triangles:root.children.reduce((n,m)=>n+(m.geometry.index?.count||m.geometry.attributes.position.count)/3*m.count,0),bytes:owned.reduce((n,g)=>n+Object.values(g.attributes).reduce((a,b)=>a+b.array.byteLength,0)+(g.index?.array.byteLength||0),0)};},
 dispose(){root.removeFromParent();for(const m of root.children)m.dispose?.();for(const g of owned)g.dispose();root.clear();}};
}
export function createVeyraExpansion({parent=()=>zoneRoot('space'),provide=addProvider,interact=h=>G.api.interact(h),dressing=orbitDressing('space',[...YARD_MODELS,...FLEET_DETAIL_ROWS])}={}){
 let fleet=null,reception=null,remove=null,handles=[];
 return {load(){if(fleet)return;fleet=buildVeyraFleet();reception=buildReception();parent().add(fleet.root,reception.group);
  const bounds=[...fleet.boxes,...reception.boxes];remove=provide('space',(x,z,r,out)=>{for(const b of bounds)if(b.x1>x-r&&b.x0<x+r&&b.z1>z-r&&b.z0<z+r)out.push(b);});
  dressing.load();dispatch.load();
  handles=[interact({zone:'space',footOnly:true,pos:COUNTER,r:3.2,label:'Browse Crown Ledger Chandlery',f:()=>{if(atFoot(COUNTER))G.api.shop(SHOP);}}),
   interact({zone:'space',footOnly:true,pos:TALK,r:3.2,label:'Talk to Meral Voss',f:()=>say()})];
 },update(dt,eye){fleet?.update(G.time);dressing.update(dt,eye);reception?.update(dressing.placed);dispatch.update();},unload(){for(const h of handles)h.remove();handles=[];dispatch.unload();dressing.unload();remove?.();remove=null;reception?.dispose();reception=null;fleet?.dispose();fleet=null;},
 refresh:dispatch.refresh,marker:dispatch.marker,chart:dispatch.chart,get mounted(){return fleet;}};
}
