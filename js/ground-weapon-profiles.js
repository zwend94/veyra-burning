// Fictional game-only ground loadout data. Existing sidearm, scattergun and longbolt
// fallback figures and Stillblade index stay unchanged; optional primary is index 4.
export const GROUND_WEAPON_SLOTS = Object.freeze(['primary','sidearm','scattergun','longbolt']);
export const WEAPON_SLOT_BY_INDEX = Object.freeze(['sidearm','scattergun','longbolt',null,'primary']);
const familyBySlot = Object.freeze({primary:'pulse',sidearm:'sidearm',scattergun:'scattergun',longbolt:'longbolt'});
export const WEAPONS = [
  { family:'sidearm', tier:1, variant:'balanced', statKey:'sidearmDmg', name: 'Sidearm', cd: .17, heat: .085, dmg: 24, n: 1, spread: 0, speed: 210, w: .07, len: 1.3, life: 1.2, kick: .006, pitch: 1 },
  { family:'scattergun', tier:1, variant:'balanced', statKey:'scatterDmg', name: 'Scattergun', cd: .8, heat: .27, dmg: 11, n: 8, spread: .045, speed: 170, w: .05, len: .7, life: .22, kick: .022, pitch: .65 },
  { family:'longbolt', tier:1, variant:'balanced', statKey:'longboltDmg', name: 'Longbolt', cd: 1.15, heat: .4, dmg: 95, n: 1, spread: 0, speed: 420, w: .11, len: 4, life: 1, kick: .03, pitch: .5 },
  { name: 'Stillblade' },
  { family:'pulse',tier:1,variant:'balanced',statKey:'sidearmDmg',name:'Pulse carbine',cd:.24,heat:.095,dmg:38,n:1,spread:.004,speed:240,w:.083,len:1.8,life:1.1,kick:.008,pitch:.85 },
];
export function groundWeaponMetadata(base) {
  const w=base?.weapon;
  if(!w||!GROUND_WEAPON_SLOTS.includes(base.slot)||w.family!==familyBySlot[base.slot]||!Number.isInteger(w.tier)||w.tier<1||w.tier>4||!['balanced','specialist'].includes(w.variant??'balanced'))return null;
  return {family:w.family,tier:w.tier,variant:w.variant??'balanced'};
}
const IMPACT=[1,1.12,1.25,1.4], TEMPO=[1,.98,.95,.92], HEAT=[1,.98,.96,.94];
// The optional specialist designation is an authored game balance trade-off,
// not an independent modifier/rarity tier or a second combat engine.
const SPECIAL=Object.freeze({pulse:{dmg:.9,cd:.9,heat:.8},sidearm:{dmg:1,cd:1.12,heat:.78},scattergun:{dmg:1.05,spread:1.3,heat:1.16},longbolt:{dmg:1.22,cd:1.18,heat:1.12}});
export function groundWeaponProfile(index, item = null) {
  const base=WEAPONS[index];if(!base)return null;
  if(!item)return index===4?null:base;
  const expected=WEAPON_SLOT_BY_INDEX[index],meta=groundWeaponMetadata({slot:expected,weapon:item});
  if(!meta)return index===4?null:base;
  const tier=meta.tier-1,spec=meta.variant==='specialist'?SPECIAL[meta.family]:{},q=Number.isFinite(item.qualityScale)?Math.max(.9,Math.min(1.22,item.qualityScale)):1;
  // The three free fallback families remain identical for old/historical kit.
  // A purchased balanced entry item provides a small, real selected benefit.
  const entryImpact=tier===0&&meta.variant==='balanced'&&index<3?1.05:1;
  return {...base,...meta,id:item.id,name:item.name||base.name,dmg:base.dmg*IMPACT[tier]*entryImpact*q*(spec.dmg??1),cd:base.cd*TEMPO[tier]*(spec.cd??1),heat:base.heat*HEAT[tier]*(spec.heat??1),spread:base.spread*(spec.spread??1)};
}
export function groundWeaponIndices(blade, primary) { return [0,1,2,...(blade?[3]:[]),...(primary?[4]:[])]; }
export function cycleGroundWeapon(current, indices, memory=false) {
  if(memory)return current===3?0:3;
  return indices[(indices.indexOf(current)+1)%indices.length];
}
