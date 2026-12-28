// Original articulated, low-poly equipment overlays on the existing character
// joints. One resolver is used by the actual hero and the live equipment model.
// No per-frame geometry, no separate skeleton, no global shared geometry disposal.
import {Kit,mats} from './core.js';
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
 if(slot==='head')make('head',k=>{
  if(v===0){k.sph(0,.17,-.016,.155,.145,.15,A,{seg:12});k.box(0,.13,-.09,.22,.115,.08,B);}
  if(v===1){k.taper(0,.18,-.014,.255,.17,.245,.78,.8,A);for(const s of [-1,1])k.box(s*.111,.09,-.003,.055,.16,.16,B);}
  if(v===2){k.taper(0,.192,-.01,.27,.12,.24,.45,.7,A);k.box(0,.13,-.10,.23,.14,.095,B);}
  accent(k,0,.207,.105,.045,.012,.014);
 });
 if(slot==='visor')make('head',k=>{
  if(v===0){k.box(0,.15,.109,.21,.048,.025,A);k.box(0,.151,.126,.17,.029,.012,B);accent(k,0,.15,.137,.10,.012,.007);}
  if(v===1){for(const s of [-1,1]){k.box(s*.057,.145,.125,.085,.064,.035,A);accent(k,s*.057,.145,.144,.06,.033,.008);}}
  if(v===2){k.taper(0,.122,.132,.195,.11,.055,.76,.9,A);accent(k,0,.155,.165,.14,.012,.008);}
 });
 if(slot==='coat')make('torso',k=>{
  if(v===0){k.taper(0,.31,.105,.30,.34,.105,.75,.85,A);k.box(0,.28,.174,.15,.12,.024,B);}
  if(v===1){for(const s of [-1,1]){k.taper(s*.086,.32,.116,.145,.31,.09,.7,.8,A);k.box(s*.08,.22,.168,.08,.065,.014,B);}k.box(0,.38,.159,.032,.16,.02,B);}
  if(v===2){k.taper(0,.36,.095,.322,.23,.11,.53,.8,A);for(const y of [.17,.23,.29])k.box(0,y,.145,.24,.041,.023,B);}
  accent(k,0,.455,.145,.08,.012,.012);
 });
 if(slot==='coat'&&v!==1)for(const S of ['L','R'])make('arm'+S,k=>{k.taper(0,-.041,0,.20,.13,.19,.7,.8,B);accent(k,0,-.03,.10,.07,.025,.012);});
 if(slot==='hands')for(const S of ['L','R'])make('fore'+S,k=>{k.cyl(0,-.204,0,.063,.065,.14,A,{seg:8});k.box(0,-.205,.06,.085,.09,.026,B);accent(k,0,-.217,.077,.04,.016,.008);});
 if(slot==='legs')for(const S of ['L','R']){
  make('leg'+S,k=>{k.taper(0,-.17,.055,.15,.23,.08,.82,.75,A);k.box(0,-.23,.102,.09,.055,.014,B);});
  if(v!==1)make('shin'+S,k=>{k.box(0,-.16,.065,.115,.19,.052,A);accent(k,0,-.08,.097,.045,.012,.008);});
 }
 if(slot==='boots')for(const S of ['L','R'])make('foot'+S,k=>{
  k.taper(0,-.055,.044,.15,.13,.265,.78,.8,A);k.box(0,-.113,.043,.155,.025,.26,B);
  if(v===1)k.box(0,-.052,.124,.122,.048,.10,B);else if(v===2)accent(k,0,-.045,.18,.085,.02,.012);
 });
 if(slot==='back')make('torso',k=>{
  if(v===0){k.taper(0,.31,-.24,.29,.32,.15,.70,.82,A);k.box(0,.35,-.33,.19,.14,.04,B);}
  if(v===1){for(const s of [-1,1])k.cyl(s*.078,.29,-.225,.068,.074,.29,A,{seg:10});k.box(0,.39,-.30,.19,.1,.04,B);}
  if(v===2){k.taper(0,.29,-.24,.36,.38,.10,.50,.85,A);k.box(0,.44,-.303,.20,.075,.04,B);}
  accent(k,0,.224,-.32,.10,.017,.012);
 });
 if(slot==='neck'||slot==='charm'||slot==='relic')make('torso',k=>{
  const y=slot==='neck'?.48:slot==='charm'?.42:.28,x=slot==='relic'?.105:0;
  k.tor(x,y,.133,.036+v*.008,.011,B,{seg:10,rs:4});
  k.sph(x,y,.153,.035,.047,.022,A,{seg:8});accent(k,x,y,.167,.02,.021,.008);
 });
 if(slot==='ring')make('foreL',k=>{k.tor(.027,-.294,.025,.022,.006,B,{seg:9,rs:4});accent(k,.027,-.280,.04,.018,.015,.012);});
 if(slot==='offhand'||slot==='utility')make('foreL',k=>{
  k.box(0,-.145,.074,.105,.125,.052,A);k.taper(0,-.15,.109,.087,.095,.032,.75,.85,B);accent(k,0,-.12,.133,.065,.028,.008);
 });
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
