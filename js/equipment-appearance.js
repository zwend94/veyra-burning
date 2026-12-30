// Original articulated, low-poly equipment overlays on the existing character
// joints. One resolver is used by the actual hero and the live equipment model.
// No per-frame geometry, no separate skeleton, no global shared geometry disposal.
// The eight equipment families (headwear, visors, coats, armor, boots,
// backpacks, gloves, accessories) are authored once in equip-families.js and
// shared with icons.js, so the rig, the Gear-tab preview and item thumbnails
// all draw the same source model for a given item.
import {Kit,mats} from './core.js';
import * as F from './equip-families.js';
export const BODY_EQUIPMENT=['head','visor','neck','coat','hands','legs','boots','back','mainhand','offhand','ring','charm','relic','utility','blade','grip','frame','gun'];
export const EQUIPMENT_PALETTES={
  veyra:[0x5b4c64,0xb4947f,0x8be4e9],
  kharuun:[0x98754b,0x5e523b,0xcbd5a5],
  elyndra:[0x315e55,0xa5c9af,0x8edee2],
  chandra:[0xc0b49c,0x986845,0x6bd2ce],
  habes:[0x66527c,0xc8a86c,0xcf9ae4],
  dominion:[0x35334d,0x8f809d,0xb5a1f0],
  hush:[0x54687a,0xc9b78f,0x8ce3cf],
  frontier:[0x5d6d74,0xc39762,0xa0c8d1]
};
function hash(s){let n=0;for(const c of s)n=(Math.imul(n,31)+c.charCodeAt(0))>>>0;return n;}
export function equipmentVisual(item,slot,definition={}){
  if(!item)return null;
  const v=definition.visual||{},id=String(item.id),h=hash(id);
  let origin=v.origin||definition.origin;
  if(!origin){origin=/dom_|sovereign|meridian|court/.test(id)?'dominion':/key|grip|hush|listener|quiet|blade/.test(id)?'hush':/salvage|dock|grist|runner/.test(id)?'frontier':'veyra';}
  const [base,trim,glow]=EQUIPMENT_PALETTES[origin]||EQUIPMENT_PALETTES.frontier;
  return {key:[id,item.rarity,item.uid,v.variant??0].join(':'),id,slot,origin,variant:Number.isInteger(v.variant)?v.variant%3:h%3,
    base:v.base??base,trim:v.trim??trim,glow:v.glow??glow,rarity:Math.min(4,Math.max(0,item.rarity|0))};
}
const remove = object => {object.removeFromParent();object.traverse(o=>{if(o.geometry)o.geometry.dispose();});};
export function disposeEquipment(rig){
 const a=rig?.userData?.equipment;if(!a)return;
 for(const r of Object.values(a))for(const g of r.groups)remove(g);
 delete rig.userData.equipment;
}
function attach(rig,p){
 const {slot,variant:v,base:A,trim:B,glow:E,rarity}=p,j=rig.userData.j,groups=[];
 const make=(joint,fn)=>{if(!j[joint])return;const k=new Kit();fn(k);const g=k.build({mat:mats.lit,cast:false});g.name='equipped-'+slot+'-'+joint;g.userData.equipmentId=p.id;g.traverse(m=>{if(m.isMesh)m.castShadow=false;});j[joint].add(g);groups.push(g);};
 const accent=(k,x,y,z,w,h,d)=>k.box(x,y,z,w,h,d,E,{flat:true});
 // The body meshes remain animated and collidable; armor is fitted outside
 // the neutral limb silhouettes and does not change the physical capsule.
 // Apparel slots draw from the eight shared families in equip-families.js.
 if(slot==='head')make('head',k=>F.headwear(k,v,A,B,E));
 if(slot==='visor')make('head',k=>F.visor(k,v,A,B,E));
 if(slot==='coat')make('torso',k=>F.coatTorso(k,v,A,B,E));
 if(slot==='coat'&&v!==1)for(const S of ['L','R'])make('arm'+S,k=>F.coatSleeve(k,v,A,B,E));
 if(slot==='hands')for(const S of ['L','R'])make('fore'+S,k=>F.glove(k,v,A,B,E));
 if(slot==='legs')for(const S of ['L','R']){
  make('leg'+S,k=>F.legThigh(k,v,A,B,E));
  if(v!==1)make('shin'+S,k=>F.legShin(k,v,A,B,E));
 }
 if(slot==='boots')for(const S of ['L','R'])make('foot'+S,k=>F.boots(k,v,A,B,E));
 if(slot==='back')make('torso',k=>F.backpack(k,v,A,B,E));
 if(slot==='neck'||slot==='charm'||slot==='relic')make('torso',k=>F.pendant(k,v,A,B,E,slot));
 if(slot==='ring')make('foreL',k=>F.ring(k,v,A,B,E));
 if(slot==='offhand'||slot==='utility')make('foreL',k=>F.pouch(k,v,A,B,E));
 // These are original fictional external module housings, not realistic weapon construction.
 if(slot==='mainhand')make('hips',k=>{k.box(-.17,-.04,-.005,.055,.13,.062,A);accent(k,-.203,-.03,.012,.012,.079,.023);});
 if(slot==='gun'||slot==='mainhand')make('gun',k=>{k.box(.028,.01,-.06,.04,.045,.11,A);accent(k,.051,.02,-.065,.009,.022,.06);});
 if(slot==='blade'||slot==='grip')make('hips',k=>{
  const x=slot==='blade'?.165:.185,z=slot==='blade'?.035:-.04;
  k.cyl(x,-.01,z,.019,.025,.095,A,{seg:8});k.tor(x,.02,z,.024,.005,B,{seg:10,rs:4});accent(k,x,.045,z+.019,.025,.02,.012);
 });
 // The frame itself is represented by #131's original animated blade forms.
 return groups;
}
export function syncEquipmentAppearance(rig,equipped,lookup=()=>({})){
 if(!rig?.userData?.j)return false;
 const active=rig.userData.equipment||(rig.userData.equipment={});let changed=false;
 for(const slot of BODY_EQUIPMENT){
  const item=equipped(slot),p=equipmentVisual(item,slot,lookup(item?.id)),old=active[slot];
  if(old?.key===p?.key)continue;
  if(old){for(const g of old.groups)remove(g);delete active[slot];}
  if(p)active[slot]={key:p.key,groups:attach(rig,p)};
  changed=true;
 }
 return changed;
}
