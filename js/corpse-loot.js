// Physical fallen bodies and ordinary local transfer. Never registers live combat targets.
import { G, V3 } from './core.js';
import { roots, moveBody, groundAt } from './world.js';
import { makePerson, animatePerson, LOOKS } from './people.js';
import { ui } from './ui.js';
import * as R from './rpg.js';
import { MAX_CORPSE_RECORDS, validCorpseKey, cleanCorpseDrops } from './corpse-loot-state.js';
export const MAX_CORPSE_BODIES=24;
const bodies=new Map(); let session=null,restoreAt=-Infinity;
const actualTable=()=>G.flags?.corpseLoot;
const table=()=>{const f=G.flags||(G.flags={});if(!f.corpseLoot||typeof f.corpseLoot!=='object'||Array.isArray(f.corpseLoot))f.corpseLoot={};return f.corpseLoot;};
export const savedCorpse=key=>validCorpseKey(key)&&Object.hasOwn(actualTable()||{},key)?actualTable()[key]:null;
const position=e=>e.b?.p||e.group.position;
const current=b=>b.active&&b.flags===G.flags&&b.zone===G.zone&&b.e.group?.parent;
function retire(b){
 if(!b?.active)return;
 b.active=false;b.menuToken++;b.handle?.remove();b.e.group?.removeFromParent();bodies.delete(b.e);
}
export function retireCorpse(e){retire(bodies.get(e));}
export function clearCorpseBodies(){for(const b of [...bodies.values()])retire(b);session=G.flags;restoreAt=-Infinity;}
function syncSession(){if(session!==G.flags)clearCorpseBodies();}
function makeRoom(){
 if(bodies.size<MAX_CORPSE_BODIES)return true;
 const all=[...bodies.values()],old=all.find(b=>!b.record.drops.length)||all.find(b=>b.key)||all[0];
 if(!old)return false;
 if(old.record.drops.length&&!old.key)ui.toast('An old battlefield body has been retired; its unclaimed transient contents are gone.','info');
 retire(old);return true;
}
function poseBody(e,dt=.7){
 if(e.kind==='beast'){e.group.scale.y=.35;e.group.rotation.x=.18;}
 else animatePerson(e.group,{speed:0,dead:1},dt);
}
function sync(b){
 const p=position(b.e);
 if(b.e.b?.ground===false&&b.handle){b.handle.remove();b.handle=null;}
 b.handle?.pos.copy(p).add(V3(0,.5,0));
 if(b.key){b.record.pos=[p.x,p.y,p.z];b.record.yaw=b.e.yaw||0;b.record.grounded=b.e.b?.ground!==false;}
}
function label(d){
 if(d.kind==='material')return (R.MATERIALS[d.id]||d.id)+' ×'+d.n;
 if(d.kind==='item')return (R.def(d.id)?.name||d.id)+' ×'+d.n;
 if(d.kind==='signature')return R.ITEMS[d.id]?.name||d.id;
 return d.gear.name||d.gear.id;
}
function transfer(b,d){
 if(!b.record.drops.includes(d))return '';
 let n=0,msg='';
 if(d.kind==='material'){
  if(Object.hasOwn(R.MATERIALS,d.id))n=R.addMaterial(d.id,d.n);
 }else if(d.kind==='item')n=R.addItem(d.id,d.n);
 else if(d.kind==='signature'){
  if(!Object.hasOwn(R.ITEMS,d.id))return '';
  if(R.ownsGear(d.id)){n=1;msg=label(d)+' (already owned; duplicate not awarded)';}
  else if(R.give(d.id))n=1;
 }else if(d.kind==='gear'){
  if(Object.hasOwn(R.ITEMS,d.gear.id)){const g=R.cleanGear(d.gear);if(g&&R.give(g))n=1;}
 }
 if(!n)return '';
 if(!msg)msg=(d.kind==='item'||d.kind==='material')?(label({...d,n})):label(d);
 if(d.kind==='item'||d.kind==='material')d.n-=n;
 if(d.kind==='gear'||d.kind==='signature'||d.n<=0)b.record.drops.splice(b.record.drops.indexOf(d),1);
 return msg;
}
const reachable=b=>current(b)&&b.e.b?.ground!==false&&!G.prologueActive&&G.mode==='foot'&&G.player?.alive&&position(b.e).distanceTo(G.player.pos)<4;
function inspect(b,feedback=''){
 if(!reachable(b))return;
 const token=++b.menuToken,rows=b.record.drops.slice(),close=()=>{if(b.menuToken===token)b.menuToken++;},take=entries=>{
  if(!reachable(b)||b.menuToken!==token)return;
  const got=entries.map(d=>transfer(b,d)).filter(Boolean);
  if(got.length){b.handle.label=b.record.drops.length?'Search '+b.record.name:'Inspect looted '+b.record.name;G.api?.save?.();}
  inspect(b,got.length?'Taken: '+got.join(', ')+(b.record.drops.length?' · Remainder left on body.':''):'Pack or hold full, or contents unavailable; nothing removed.');
 };
 ui.choose({name:b.record.name,sub:'Body contents',text:(feedback?feedback+'\n':'')+(rows.length?'Choose what to take. Items left behind remain here while this body is retained.':'This body has no remaining contents.'),
  onClose:close,opts:[...(rows.length?[{t:'Take all',f:()=>take(rows)},...rows.map(d=>({t:'Take '+label(d),f:()=>take([d])}))]:[]),{t:'Leave',f:close}]});
}
function ensureHandle(b){
 if(b.handle||b.e.b?.ground===false||!G.api?.interact)return;
 b.handle=G.api.interact({zone:b.zone,pos:position(b.e).clone().add(V3(0,.5,0)),r:3,footOnly:true,label:(b.record.drops.length?'Search ':'Inspect body of ')+b.record.name,f:()=>inspect(b)});
}
// Called only on actual supported deaths. The generator is invoked once per
// stable authored key, even when its contents are empty or already claimed.
export function attachCorpse(e,generate,key=null,{restoring=false}={}){
 if(G.prologueActive||e.alive||!e.group?.parent)return null;
 syncSession();
 if(bodies.has(e))return bodies.get(e);
 if(key&&!validCorpseKey(key))key=null;
 for(const b of [...bodies.values()])if(key&&b.key===key)retire(b);
 let record=key?savedCorpse(key):null;
 const p=position(e);
 if(!record){
  if(key&&Object.keys(table()).length>=MAX_CORPSE_RECORDS){ui.toast('Corpse record limit reached; no repeatable rewards were generated for this body.','info');key=null;record={zone:G.zone,type:e.type,name:e.name,pos:[p.x,p.y,p.z],yaw:e.yaw||0,grounded:e.b?.ground!==false,drops:[]};}
  else{
   record={zone:G.zone,type:e.type,name:e.name,pos:[p.x,p.y,p.z],yaw:e.yaw||0,grounded:e.b?.ground!==false,drops:cleanCorpseDrops(generate())};
   if(key)table()[key]=record;
  }
 }
 if(!restoring){record.zone=G.zone;record.pos=[p.x,p.y,p.z];record.yaw=e.yaw||0;record.grounded=e.b?.ground!==false;delete record.unreachable;}
 if(!makeRoom())return null;
 const b={e,key,record,zone:G.zone,flags:G.flags,active:true,handle:null,menuToken:0};bodies.set(e,b);
 if(e.kind==='beast')poseBody(e);
 ensureHandle(b);return b;
}
// Mission-owned entity teardown may occur the same tick as a final kill.
// The dead visual/handle is now owned by this bounded collection, not AI.
export function retainCorpse(e){
 const b=bodies.get(e);
 if(!b||!current(b)){if(b)retire(b);return false;}
 if(e.b?.ground===false){e.thrown=0;e.b.v?.setX(0).setZ(0);}
 poseBody(e);sync(b);return true;
}
export function hasCorpse(e){return !!bodies.get(e)?.active;}
export function syncCorpse(e){const b=bodies.get(e);if(b&&current(b))sync(b);}
export function corpseBodies(){return [...bodies.values()].map(b=>({key:b.key,record:b.record,entity:b.e,handle:b.handle}));}
G.corpseReservedSignatures=()=>{
 const ids=new Set();
 for(const row of Object.values(actualTable()||{}))for(const d of Array.isArray(row?.drops)?row.drops:[])if(d.kind==='signature')ids.add(d.id);
 for(const b of bodies.values())if(current(b))for(const d of b.record.drops)if(d.kind==='signature')ids.add(d.id);
 return ids;
};
// The authored Broken Compass checkpoint can replay before its campaign step
// commits; the live patrol still has to be defeated. Later campaign visits can
// recreate only the unclaimed physical corpse, never a second live enemy.
function settleFallen(b,dt){
 const e=b.e,body=e.b;if(body?.ground!==false||!(dt>0))return;
 // The ordinary dead-troop slide already owns a still-active thrown entity.
 if(e.thrown>0&&G.ents.includes(e))return;
 const p=body.p,floor=groundAt(p.x,p.y+.2,p.z,body.w||.3);
 if(!Number.isFinite(floor)||p.y-floor>60){
  if(b.key){b.record.unreachable=true;b.record.grounded=false;G.api?.save?.();}
  ui.toast('A fallen body is beyond reach; no contents were transferred.','info');retire(b);return;
 }
 body.v??=V3();body.v.x=body.v.z=0;body.v.y=Math.max(-40,body.v.y-22*dt);
 moveBody(body,dt);e.group.position.copy(body.p);
 e.pos?.copy(body.p).add(V3(0,e.kind==='beast'?.6:1.1,0));
 sync(b);
 if(body.ground&&b.key)G.api?.save?.();
}
export function updateCorpseBodies(dt=.05){
 syncSession();
 for(const b of [...bodies.values()]){
  if(!current(b)){retire(b);continue;}
  settleFallen(b,Math.min(.1,Math.max(0,dt)));
  if(current(b)){ensureHandle(b);sync(b);}
 }
 if(G.prologueActive||G.zone!=='city'||G.story<=1||G.mode!=='foot'||!G.player?.alive||!roots.city||G.time<restoreAt)return;
 restoreAt=G.time+.5;
 const existing=new Set([...bodies.values()].map(b=>b.key));
 for(const [key,row] of Object.entries(actualTable()||{})){
  if(bodies.size>=MAX_CORPSE_BODIES)break;
  if(!key.startsWith('person:broken-compass-patrol:')||row.type!=='trooper'||row.zone!==G.zone||row.unreachable||!row.drops.length||existing.has(key))continue;
  const p=V3(...row.pos);if(p.distanceTo(G.player.pos)>90)continue;
  const g=makePerson({...LOOKS.trooper,gun:true});g.position.copy(p);g.rotation.y=row.yaw;roots.city.add(g);
  const e={kind:'troop',type:'trooper',name:row.name,alive:false,group:g,zone:G.zone,yaw:row.yaw,b:{p,v:V3(),w:.36,h:1.8,ground:row.grounded!==false}};
  poseBody(e);attachCorpse(e,()=>[],key,{restoring:true});
 }
}
