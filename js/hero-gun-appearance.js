// Render-only original fictional exterior geometry. This module describes
// abstract luminous sci-fi prop silhouettes, not working weapon mechanisms.
// A single private Kit group attaches to the existing animated gun joint;
// neither combat profiles, hit geometry, player capsule nor saves are edited.
import {Kit,mats} from './core.js';

export const GROUND_WEAPON_ART=Object.freeze({
 sidearm:Object.freeze({label:'Aster',body:0x334556,trim:0xbac1c4,light:0x66deef,width:.082,height:.084,extent:.20}),
 scattergun:Object.freeze({label:'Bastion',body:0x5a4541,trim:0xc9a274,light:0xffad6d,width:.134,height:.093,extent:.29}),
 longbolt:Object.freeze({label:'Meridian',body:0x364c49,trim:0x9bbeb1,light:0x81f0bf,width:.064,height:.079,extent:.43}),
 pulse:Object.freeze({label:'Vesper',body:0x453952,trim:0xc6a7d6,light:0xc0a3ff,width:.116,height:.098,extent:.34})
});
const VALID_VARIANTS=new Set(['balanced','specialist']);
const normalise=(v,quality)=>{
 if(!v||!Object.hasOwn(GROUND_WEAPON_ART,v.family))return null;
 const tier=Number.isInteger(v.tier)&&v.tier>=1&&v.tier<=4?v.tier:1;
 const variant=VALID_VARIANTS.has(v.variant)?v.variant:'balanced',q=Number.isInteger(quality)?Math.max(0,Math.min(3,quality)):1;
 return {family:v.family,tier,variant,quality:q,key:[v.family,tier,variant,q].join(':')};
};
const state=new WeakMap(),flat={flat:true};
function sculpt(k,p){
 const {family,tier,variant,quality:q}=p,{body,trim,light,width:w,height:h,extent:L}=GROUND_WEAPON_ART[family];
 const dark=0x202b34,edge=0x475767;
 const box=(x,y,z,a,b,c,col)=>k.box(x,y,z,a,b,c,col,flat);
 const detail=(pts,y,th,col)=>k.plate(pts,y,th,col,flat);
 const lit=(x,y,z,a,b,c)=>k.box(x,y,z,a,b,c,light,{flat:true,glow:1.25});
 // Preserve the original hand pivot: local +Z faces outward, exterior seat
 // extends down at the grip. No real weapon parts or mechanical internals.
 k.taper(0,-.030,-.008,.035,.085,.048,.76,.9,dark,flat);
 if(family==='sidearm'){
   detail([[-.036,-.045],[.037,-.045],[.044,.064],[.029,L],[-.028,L],[-.044,.072]],.036,.065,body);
   k.taper(0,.073,.075,.068,.019,.16,.68,.78,trim,flat);
   lit(0,.045,L-.002,.038,.025,.009);
   box(-.04,.032,.032,.012,.034,.083,edge);
 }else if(family==='scattergun'){
   detail([[-.054,-.049],[.054,-.049],[.067,.155],[.048,L],[-.047,L],[-.067,.15]],.037,.069,body);
   for(const s of [-1,1]){
     k.taper(s*.038,.043,.165,.048,.073,.20,.65,.86,trim,flat);
     lit(s*.041,.043,L-.006,.026,.032,.012);
   }
   box(0,.082,.10,.052,.022,.14,dark);
 }else if(family==='longbolt'){
   detail([[-.032,-.075],[.031,-.075],[.036,.205],[.020,L],[-.020,L],[-.036,.205]],.033,.055,body);
   for(const s of [-1,1]){
     k.taper(s*.022,.052,.22,.022,.027,.36,.65,.95,trim,flat);
     lit(s*.027,.046,.262,.007,.011,.20);
   }
   k.taper(0,.074,-.004,.049,.020,.11,.63,.72,edge,flat);
   lit(0,.037,L-.007,.025,.021,.012);
 }else{
   detail([[-.026,-.058],[.029,-.058],[.061,.083],[.044,.235],[.021,L],[-.024,L],[-.045,.235],[-.061,.083]],.037,.062,body);
   for(const s of [-1,1])k.taper(s*.041,.047,.1,.036,.07,.18,.52,.70,trim,flat);
   k.sph(0,.077,.13,.080,.05,.112,edge,flat);
   lit(0,.083,.14,.029,.015,.083);
   lit(0,.039,L-.008,.033,.029,.014);
 }
 // Four equipment progression silhouettes: substantial exterior fitted
 // panels and crests, not merely paint swaps. Family footprint remains
 // compact and tier/readability remains independent of graphics quality.
 const z=L*.36;
 if(tier===1){
   box(0,.096,z,w*.48,.014,L*.18,trim);
 }else if(tier===2){
   k.taper(0,.096,z,w*.68,.025,L*.31,.60,.72,trim,flat);
   lit(0,.112,z,w*.24,.009,L*.17);
 }else if(tier===3){
   for(const s of [-1,1]){
      detail([[s*w*.34,z-L*.20],[s*w*.63,z-L*.13],[s*w*.58,z+L*.18],[s*w*.36,z+L*.26]],.063,.025,trim);
      lit(s*w*.59,.065,z,.009,.012,L*.19);
   }
   k.taper(0,.098,z,w*.52,.027,L*.24,.65,.66,edge,flat);
 }else{
   k.taper(0,.097,z,w*.75,.034,L*.34,.53,.70,trim,flat);
   for(const s of [-1,1]){
     detail([[s*w*.32,z-L*.27],[s*w*.67,z-L*.12],[s*w*.66,z+L*.20],[s*w*.37,z+L*.30]],.055,.037,body);
     k.taper(s*w*.57,.077,z,w*.17,.020,L*.31,.50,.65,trim,flat);
     lit(s*w*.60,.081,z+L*.08,.009,.010,L*.20);
   }
   lit(0,.116,z,w*.30,.009,L*.24);
 }
 if(variant==='specialist'){
   // One deliberately asymmetric original external badge/fin kit; nothing
   // about the underlying gameplay or actual weapon operation is changed.
   detail([[w*.28,-.033],[w*.77,.014],[w*.69,L*.35],[w*.31,L*.43]],.043,.024,trim);
   lit(w*.68,.059,L*.14,.009,.009,L*.13);
 }else{
   for(const s of [-1,1])box(s*w*.38,.020,-.012,w*.16,.018,.063,edge);
 }
 // Graphics detail accents are contained inside the authored silhouette.
 if(q>=1){for(const s of [-1,1])box(s*w*.43,.068,L*.13,.009,.012,L*.16,trim);}
 if(q>=2){for(const s of [-1,1])for(let i=0;i<3;i++)box(s*w*.43,.047,L*.53+i*.013,.010,.013,.006,edge);}
 if(q>=3){
   for(const s of [-1,1])for(let i=0;i<4;i++)box(s*w*.47,.057,L*.10+i*.018,.005,.006,.006,trim);
   lit(0,.085,L*.75,w*.18,.006,L*.085);
 }
}

export function buildGroundWeaponAppearance(profile,quality=1){
 const p=normalise(profile,quality);if(!p)return null;
 const k=new Kit();sculpt(k,p);
 const group=k.build({mat:mats.lit,cast:false,receive:false});
 group.name='ground-weapon-appearance';group.userData.weaponArt={family:p.family,tier:p.tier,variant:p.variant,quality:p.quality,key:p.key};
 return group;
}
function release(group){
 if(!group)return;group.removeFromParent();const geos=new Set();
 group.traverse(o=>{if(o.isMesh&&o.geometry)geos.add(o.geometry);});
 for(const g of geos)g.dispose();
}
export function disposeGroundWeaponAppearance(rig){
 const s=rig&&state.get(rig);if(!s)return false;
 state.delete(rig);release(s.group);for(const [child,visible] of s.legacy)child.visible=visible;
 return true;
}
export function syncGroundWeaponAppearance(rig,profile,quality=1){
 const joint=rig?.userData?.j?.gun;if(!joint)return false;
 const p=normalise(profile,quality),old=state.get(rig);
 if(!p)return disposeGroundWeaponAppearance(rig);
 if(old?.joint===joint&&old.key===p.key)return false;
 // Build before removing the prior group so an invalid change never hides the
 // original rig. Only original direct template meshes are suppressed; the
 // separate equipment overlays on the same joint remain untouched.
 const next=buildGroundWeaponAppearance(p,p.quality);if(!next)return false;
 let legacy;
 if(old?.joint===joint){legacy=old.legacy;release(old.group);}
 else{disposeGroundWeaponAppearance(rig);legacy=joint.children.filter(c=>c.isMesh).map(c=>[c,c.visible]);}
 for(const [mesh] of legacy)mesh.visible=false;
 joint.add(next);state.set(rig,{joint,key:p.key,group:next,legacy});
 return true;
}
