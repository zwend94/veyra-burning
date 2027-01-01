// Optional Format-2 capital ownership. Small-craft roster, active ship,
// fitting, damage and cargo are never mutated here.
import { ATTACK_CAPITAL_DEFS } from './attack-capital-definitions.js';
import { ATTACK_CORVETTE_DEFS } from './attack-corvette-definitions.js';
import { CAPITAL_HULLS, STRATEGIC_CARRIER_ID, capitalDefinition } from './capital-catalog.js';
import { GOODS } from './economy.js';
export const CAPITAL_BERTH = 'owned-capital-berth';
export const CAPITAL_HOME_ZONE = 'space';
// Authored, cleared private berth anchors; unregistered raw save coordinates
// are never trusted. All five registered worlds share the same berth rules.
// The five shipped orbits, then any a world pack registers. A berth saved in an orbit that is not
// registered this session returns to the home berth, as the skip drive returns to a permitted anchor.
const ORBITS=new Map(Object.entries({space:['Veyra',['cinder','zenith']],'kharuun-orbit':['Kharuun',['dry-measure','copper-ledger']],'elyndra-orbit':['Elyndra',['open-water-station','chart-assembly']],'chandra-orbit':['Chandra',['chandra-parallax']],'habes-orbit':['Habes',['marrowlight-exchange']]}).map(([zone,[name,yards]])=>[zone,{name,yards}]));
export const CAPITAL_ZONES = [...ORBITS.keys()];
export const capitalOrbitName=zone=>ORBITS.get(zone)?.name||'Unknown';
export const capitalOrbitAnchor=zone=>ORBITS.get(zone)?.anchor||null;
export function registerCapitalOrbit(zone,{name,anchor,yards=[]}={}) {
  if(typeof zone!=='string'||!/^[a-z][a-z0-9-]*-orbit$/.test(zone)||ORBITS.has(zone)||typeof name!=='string'||!name||
    !Array.isArray(anchor)||anchor.length!==3||!anchor.every(Number.isFinite)||!Array.isArray(yards)||!yards.every(y=>typeof y==='string'&&y))
    throw new Error('Invalid capital orbit: '+zone);
  ORBITS.set(zone,{name,anchor:Object.freeze([...anchor]),yards:[...yards]});CAPITAL_ZONES.push(zone);
}
// Only actual playable implementations may be listed.
export const CAPITAL_AVAILABLE = Object.freeze(Object.keys(CAPITAL_HULLS));
// Personal storage slots, not freight capacity. The available hull registry
// remains the only ownership authority; no locker can commission a vessel.
const LOCKER_SLOTS=Object.freeze({sentinel:32,wayfarer:48,bastion:40,resolute:64,pathfinder:72,aegis:68,
  horizon:96,ascendant:88,imperium:128,sanctuary:144,ark:176,citadel:160,colossus:224,dominion:208,eternity:192,[STRATEGIC_CARRIER_ID]:256,...Object.fromEntries(Object.entries(ATTACK_CORVETTE_DEFS).map(([id,d])=>[id,d.lockerSlots])),...Object.fromEntries(Object.entries(ATTACK_CAPITAL_DEFS).map(([id,d])=>[id,d.lockerSlots]))});
// The larger classes are commissioned in order: each needs a hull of the class before it.
export const CAPITAL_REQUIRES=Object.freeze({cruiser:'frigate',carrier:'cruiser',dreadnought:'carrier',supercarrier:'dreadnought'});
export const capitalHasTier=(state,tier)=>Object.keys(capitalFleet(state).owned).some(id=>CAPITAL_HULLS[id].tier===tier);
// Upkeep, crew and livery are optional fields; a save without them reads as a fresh, unpainted hull.
export const CAPITAL_PAINTS=Object.freeze({yard:{name:'Yard colours',a:null},tideglass:{name:'Tideglass',a:0x2f8f8a},ember:{name:'Ember rust',a:0xa3482c},midnight:{name:'Night blue',a:0x34466e},ivory:{name:'Pale ivory',a:0xd8d0bc}});
export const CAPITAL_PAINT_FEE=2500;
// Passages a hull makes before its crew services go offline until serviced. Passage itself never stops.
export const CAPITAL_SERVICE_AFTER=3;
export const CAPITAL_ROLES=Object.freeze({
  engineer:{name:'Engineer',effect:'Halves the cost of servicing the ship.'},
  quartermaster:{name:'Quartermaster',effect:'Half as much again in the warehouse.'},
  navigator:{name:'Navigator',effect:'One more passage before service is due.'},
  medic:{name:'Medic',effect:'The medbay also recharges focus and skip charges.'},
  cook:{name:'Cook',effect:'The galley packs a second meal.'},
  deckchief:{name:'Deck chief',effect:'The shuttle bay repairs your docked craft free.'},
});
const hand=(name,role,home,fee,line)=>Object.freeze({name,role,home,fee,line});
// Civilian hands, each found in one orbit.
export const CAPITAL_RECRUITS=Object.freeze({
  varn:hand('Ilse Varn','engineer','space',2800,'Kept a dock crane running on one bearing for a year.'),
  ashe:hand('Tobin Ashe','engineer','chandra-orbit',3200,'Rebuilds pumps for the fun of it.'),
  okel:hand('Maru Okel','quartermaster','kharuun-orbit',2400,'Counts twice and writes it down once.'),
  quill:hand('Dessa Quill','quartermaster','habes-orbit',2600,'Ran the stores for a court kitchen.'),
  lorne:hand('Sefa Lorne','navigator','elyndra-orbit',3600,'Charted reef approaches before the beacons went in.'),
  hale:hand('Corvin Hale','navigator','space',3400,'Flew mail between the yards for nine years.'),
  seret:hand('Anouk Seret','medic','chandra-orbit',3000,'Calm hands, short speeches.'),
  penn:hand('Yusra Penn','medic','kharuun-orbit',2900,'Set more bones than she cares to say.'),
  tolliver:hand('Bram Tolliver','cook','habes-orbit',1800,'Makes ration paste taste of something.'),
  oriel:hand('Nim Oriel','cook','elyndra-orbit',1900,'Grows their own herbs wherever there is a lamp.'),
  immen:hand('Rasa Immen','deckchief','space',3100,'Knows every small craft by its cough.'),
  vast:hand('Jorel Vast','deckchief','habes-orbit',3300,'Will not let a shuttle leave with a loose panel.'),
});
export const capitalCrew=state=>cleanCapitalCrew(own(state?.flags,'capitalCrew'),state?.flags?.capitalFleet);
export function cleanCapitalCrew(value,fleet) {
  const owned=cleanCapitalFleet(fleet).owned,used={},out={};
  for(const id of Object.keys(CAPITAL_RECRUITS)) {
    const at=own(value,id);if(typeof at!=='string')continue;
    const hull=Object.hasOwn(owned,at)&&(used[at]||0)<CAPITAL_HULLS[at].berths?at:'';
    if(hull)used[hull]=(used[hull]||0)+1;out[id]=hull;
  }
  return out;
}
export const capitalAboard=(state,hull)=>Object.entries(capitalCrew(state)).filter(([,at])=>at===hull).map(([id])=>id);
export const capitalHas=(state,hull,role)=>capitalAboard(state,hull).some(id=>CAPITAL_RECRUITS[id].role===role);
export function hireCapitalHand(state,id) {
  const h=own(CAPITAL_RECRUITS,id),hull=activeCapital(state),crew=capitalCrew(state);
  const why=!h||!hull?'No berth for them.':Object.hasOwn(crew,id)?'Already signed on.':state.zone!==h.home?'They are in another orbit.':!Number.isSafeInteger(state.credits)||state.credits<h.fee?'Not enough credits.':'';
  if(why)return {ok:false,why};
  crew[id]=capitalAboard(state,hull).length<CAPITAL_HULLS[hull].berths?hull:'';
  state.credits-=h.fee;state.flags.capitalCrew=crew;return {ok:true,why:''};
}
export function assignCapitalHand(state,id,hull) {
  const crew=capitalCrew(state);
  if(!Object.hasOwn(crew,id)||(hull!==''&&!Object.hasOwn(capitalFleet(state).owned,hull)))return {ok:false,why:'Not possible.'};
  if(hull&&crew[id]!==hull&&capitalAboard(state,hull).length>=CAPITAL_HULLS[hull].berths)return {ok:false,why:'Every berth is taken.'};
  crew[id]=hull;state.flags.capitalCrew=crew;return {ok:true,why:''};
}
const care=(state,hull)=>capitalFleet(state).owned[hull]||{};
export const capitalServiceLeft=(state,hull)=>CAPITAL_SERVICE_AFTER+(capitalHas(state,hull,'navigator')?1:0)-(care(state,hull).wear||0);
export const capitalOverdue=(state,hull)=>capitalServiceLeft(state,hull)<=0;
export const capitalServiceFee=(state,hull)=>Math.ceil(CAPITAL_HULLS[hull].upkeep*(capitalHas(state,hull,'engineer')?.5:1));
function patchHull(state,hull,edit) {
  const next=capitalFleet(state);if(!Object.hasOwn(next.owned,hull))return false;
  edit(next.owned[hull]);state.flags.capitalFleet=next;return true;
}
export function serviceCapital(state,hull) {
  if(!(care(state,hull).wear>0))return {ok:false,why:'Nothing is due.'};
  const fee=capitalServiceFee(state,hull);
  if(!Number.isSafeInteger(state.credits)||state.credits<fee)return {ok:false,why:'Not enough credits.'};
  state.credits-=fee;patchHull(state,hull,h=>{delete h.wear;});return {ok:true,why:''};
}
export const capitalPaint=(state,hull)=>care(state,hull).paint||'yard';
export function paintCapital(state,hull,key) {
  if(!Object.hasOwn(CAPITAL_PAINTS,key)||capitalPaint(state,hull)===key)return {ok:false,why:'Already painted so.'};
  const fee=key==='yard'?0:CAPITAL_PAINT_FEE;
  if(!Number.isSafeInteger(state.credits)||state.credits<fee)return {ok:false,why:'Not enough credits.'};
  if(!patchHull(state,hull,h=>{if(key==='yard')delete h.paint;else h.paint=key;}))return {ok:false,why:'Not owned.'};
  state.credits-=fee;return {ok:true,why:''};
}
// Once-a-passage comforts: 'meal' and 'harvest'.
export const capitalUsed=(state,hull,key)=>!!care(state,hull)[key];
export const spendCapitalUse=(state,hull,key)=>!capitalUsed(state,hull,key)&&patchHull(state,hull,h=>{h[key]=true;});

// Freight left aboard hulls with a warehouse deck. Contraband is refused.
const WAREHOUSE=Object.freeze({imperium:120,ark:240,colossus:180,[STRATEGIC_CARRIER_ID]:480,...Object.fromEntries(Object.entries(ATTACK_CAPITAL_DEFS).filter(([,d])=>d.warehouseSlots>0).map(([id,d])=>[id,d.warehouseSlots]))});
export const capitalWarehouseRoom=(state,hull)=>Math.round((capitalDefinition(hull)?WAREHOUSE[hull]||0:0)*(capitalHas(state,hull,'quartermaster')?1.5:1));
export function cleanCapitalStores(value,fleet) {
  const owned=cleanCapitalFleet(fleet).owned,out={};
  for(const hull of Object.keys(WAREHOUSE)) {
    const src=own(value,hull);if(!Object.hasOwn(owned,hull)||!plain(src))continue;
    let left=WAREHOUSE[hull]*1.5;const row={};
    for(const [id,n] of Object.entries(src)){const k=Number.isSafeInteger(n)?Math.min(n,left):0;if(k>0&&id!=='__proto__'&&!GOODS[id]?.illegal){row[id]=k;left-=k;}}
    if(Object.keys(row).length)out[hull]=row;
  }
  return out;
}
export const capitalStored=(state,hull)=>({...cleanCapitalStores(own(state?.flags,'capitalStores'),state?.flags?.capitalFleet)[hull]});
// n > 0 moves hold to warehouse, n < 0 back; holdRoom is the free space in the player's hold.
export function moveCapitalFreight(state,hull,id,n,holdRoom) {
  const row=capitalStored(state,hull),held=Object.hasOwn(state.cargo,id)?state.cargo[id]:0,kept=Object.hasOwn(row,id)?row[id]:0;
  if(!Number.isSafeInteger(n)||!n)return {ok:false,why:'Nothing to move.'};
  if(GOODS[id]?.illegal)return {ok:false,why:'No contraband in a registered warehouse.'};
  if(n>0){
    const used=Object.values(row).reduce((a,b)=>a+b,0),k=Math.min(n,held,capitalWarehouseRoom(state,hull)-used);
    if(k<=0)return {ok:false,why:'The warehouse is full.'};
    row[id]=kept+k;if(!(state.cargo[id]=held-k))delete state.cargo[id];
  }else{
    const k=Math.min(-n,kept,holdRoom);if(k<=0)return {ok:false,why:'Your hold is full.'};
    state.cargo[id]=held+k;if(!(row[id]=kept-k))delete row[id];
  }
  const all=cleanCapitalStores(own(state.flags,'capitalStores'),state.flags.capitalFleet);all[hull]=row;
  state.flags.capitalStores=all;return {ok:true,why:''};
}

export const capitalLockerCapacity=id=>capitalDefinition(id)&&Object.hasOwn(LOCKER_SLOTS,id)?LOCKER_SLOTS[id]:0;
export const CAPITAL_LOCKER_MAX_COUNT=9999;
const plain = v => v != null && typeof v === 'object' && !Array.isArray(v);
const own = (o,k) => plain(o) && Object.hasOwn(o,k) ? o[k] : undefined;

// How far from its home anchor a helm may leave the ship, in metres on the station plane. Wide
// enough to reach every open facility in the shipped orbits.
export const CAPITAL_MOOR_RANGE=20000;
const mooringOf=v=>Array.isArray(v)&&v.length===2&&v.every(Number.isFinite)&&(v[0]||v[1])&&Math.hypot(...v)<=CAPITAL_MOOR_RANGE+1?[v[0],v[1]]:null;

export function cleanCapitalFleet(value) {
  const owned = {};
  for (const id of Object.keys(CAPITAL_HULLS)) {
    const src = own(own(value,'owned'),id);
    if (!plain(src) || src.owned !== true) continue;
    // Ownership stays independent of current berth and small-craft identity.
    const zone=own(src,'zone');owned[id]={owned:true,...(zone!==CAPITAL_HOME_ZONE&&CAPITAL_ZONES.includes(zone)?{zone}:{})};
    const wear=own(src,'wear'),paint=own(src,'paint');
    if(Number.isInteger(wear)&&wear>0)owned[id].wear=Math.min(wear,9);
    if(paint!=='yard'&&own(CAPITAL_PAINTS,paint))owned[id].paint=paint;
    for(const key of ['meal','harvest'])if(own(src,key)===true)owned[id][key]=true;
  }
  const active = own(value,'active');
  // Bad/missing active IDs must not strand known paid ownership at a berth.
  const fallback = CAPITAL_AVAILABLE.find(id => Object.hasOwn(owned,id)) || null;
  const selected=CAPITAL_AVAILABLE.includes(active)&&Object.hasOwn(owned,active)?active:fallback;
  const zone=selected?(CAPITAL_ZONES.includes(own(value,'zone'))?own(value,'zone'):owned[selected].zone||CAPITAL_HOME_ZONE):CAPITAL_HOME_ZONE;
  if(selected){delete owned[selected].zone;if(zone!==CAPITAL_HOME_ZONE)owned[selected].zone=zone;}
  // A mooring belongs to the orbit it was flown in; a berth that fell back home drops it.
  const mooring=selected===active&&(own(value,'zone')??CAPITAL_HOME_ZONE)===zone&&mooringOf(own(value,'mooring'));
  return {owned,active:selected,...(zone!==CAPITAL_HOME_ZONE?{zone}:{}),...(mooring?{mooring:[...mooring]}:{})};
}
export const capitalFleet = state => cleanCapitalFleet(own(state?.flags,'capitalFleet'));
export function activeCapital(state) {
  return capitalFleet(state).active;
}
export const capitalLocation=state=>capitalFleet(state).zone||CAPITAL_HOME_ZONE;
export const capitalMooring=state=>capitalFleet(state).mooring||[0,0];
export function moorCapital(state,x,z) {
  if(!plain(state?.flags)||!activeCapital(state)||![x,z].every(Number.isFinite)||Math.hypot(x,z)>CAPITAL_MOOR_RANGE)return false;
  const next=capitalFleet(state),at=[Math.round(x),Math.round(z)];
  if(at[0]||at[1])next.mooring=at;else delete next.mooring;
  state.flags.capitalFleet=next;return true;
}
// Require a live, locally mounted owned berth and ordinary foot access.
// No remote ownership, map location, prologue or small-craft inventory
// qualifies. The engine's actual dockedAt query verifies the foot position.
export function capitalLockerAccess(state) {
  if(state?.mode!=='foot'||state.player?.alive!==true||state.prologueActive||state.flags?.prologue||state.crossing)return null;
  const id=activeCapital(state);
  if(!id||state.zone!==capitalLocation(state)||state.api?.dockedAt?.()!==CAPITAL_BERTH)return null;
  const berth=Array.isArray(state.places)&&state.places.find(p=>p.id===CAPITAL_BERTH&&p.zone===state.zone&&p.cap?.alive&&p.cap.ownedHull===id);
  return berth&&capitalLockerCapacity(id)?id:null;
}
// Pure save-shape validation. Authoritative item definitions, unique gear
// IDs and occupancy limits are enforced by the existing commerce loader.
export function cleanCapitalLockers(value, fleet) {
  const ownFleet=cleanCapitalFleet(fleet).owned,out={};
  for(const id of CAPITAL_AVAILABLE) {
    const row=own(value,id),cap=capitalLockerCapacity(id);
    if(!Object.hasOwn(ownFleet,id)||!plain(row))continue;
    out[id]={gear:Array.isArray(row.gear)?row.gear.slice(0,cap):[],
      bag:Array.isArray(row.bag)?row.bag.slice(0,cap):[]};
  }
  return out;
}
export function relocateCapital(state,zone,sailing=[]) {
  if(!plain(state?.flags)||!CAPITAL_ZONES.includes(zone)||!activeCapital(state)||zone===capitalLocation(state))return false;
  const from=capitalLocation(state),next=capitalFleet(state);
  delete next.mooring;delete next.zone;
  for(const id of new Set([next.active,...sailing])){
    if(!Object.hasOwn(next.owned,id)||capitalStoredLocation(state,id)!==from)continue;
    const h=next.owned[id];delete h.zone;delete h.meal;delete h.harvest;
    h.wear=Math.min(9,(h.wear||0)+1);
    if(zone!==CAPITAL_HOME_ZONE)h.zone=zone;
  }
  if(zone!==CAPITAL_HOME_ZONE)next.zone=zone;
  state.flags.capitalFleet=next;return true;
}
export const capitalYard=facility=>!!ORBITS.get(facility?.zone)?.yards.includes(facility.id);
export const capitalStoredLocation=(state,id)=>capitalFleet(state).owned[id]?.zone||CAPITAL_HOME_ZONE;
export function capitalDeploymentOffer(state,id,facility){
  const fleet=capitalFleet(state),owned=Object.hasOwn(fleet.owned,id);
  const why=!owned||!CAPITAL_AVAILABLE.includes(id)?'Not owned.':!capitalYard(facility)?'Use a public shipyard.':fleet.active===id?'Already deployed.':state.flags?.capitalCommand?.hulls?.[id]?.dmg?.core===0?'Repair this hull first.':capitalStoredLocation(state,id)!==facility.zone?'Stored in another orbit.':state.prologueActive||state.flags?.prologue?'Unavailable during the opening.':'';
  return {ok:!why,why};
}
function selectOwnedCapital(state,id){
  if(!plain(state?.flags))return false;
  const f=capitalFleet(state);
  if(!Object.hasOwn(f.owned,id)||f.active===id)return false;
  f.active=id;delete f.mooring;delete f.zone;if(f.owned[id].zone)f.zone=f.owned[id].zone;state.flags.capitalFleet=f;return true;
}
export function deployCapital(state,id,facility){
  const offer=capitalDeploymentOffer(state,id,facility);if(!offer.ok||!selectOwnedCapital(state,id))return false;
  // Public flagship selection releases only the incoming command assignment.
  // Direct strategic boarding below deliberately retains the link for return.
  const command=state.flags.capitalCommand;
  if(plain(command)&&Array.isArray(command.links)&&command.links.some(link=>link?.ship===id)){
    const links=command.links.filter(link=>link?.ship!==id),next={...command};
    if(links.length)next.links=links;else delete next.links;
    state.flags.capitalCommand=next;
  }
  return true;
}
// Strategic boarding uses the same ownership mutation as the public yard, but its
// independent physical/command-graph offer must be supplied by the facility caller.
export function deployCapitalFromCarrier(state,id,offer){
  if(typeof offer!=='function'||!offer(state,id).ok||!capitalLockerAccess(state)||
     capitalStoredLocation(state,id)!==capitalLocation(state))return false;
  return selectOwnedCapital(state,id);
}

export function capitalOffer(state, id, facility) {
  const d = capitalDefinition(id);
  if (!d || !CAPITAL_AVAILABLE.includes(id) || !capitalYard(facility)) return { listed:false,ok:false,why:'Not sold at this facility.' };
  const owned = Object.hasOwn(capitalFleet(state).owned,id);
  const why = owned ? 'Already owned.' :
    state?.flags?.prologue || state?.prologueActive ? 'Unavailable during the opening.' :
    CAPITAL_REQUIRES[d.tier] && !capitalHasTier(state,CAPITAL_REQUIRES[d.tier]) ? `Own a ${CAPITAL_REQUIRES[d.tier]} first.` :
    !Number.isSafeInteger(state?.credits) || state.credits < d.price ? 'Not enough credits.' : '';
  return { listed:true,ok:!why,owned,price:d.price,why };
}
export function buyCapital(state,id,facility) {
  const offer = capitalOffer(state,id,facility);
  if (!offer.ok || !plain(state?.flags)) return { ...offer,ok:false };
  const next = capitalFleet(state);
  next.owned[id] = { owned:true,...(facility.zone!==CAPITAL_HOME_ZONE?{zone:facility.zone}:{}) };
  next.active = id;delete next.mooring;delete next.zone;if(facility.zone!==CAPITAL_HOME_ZONE)next.zone=facility.zone;
  state.credits -= offer.price;
  state.flags.capitalFleet = next;
  return offer;
}
