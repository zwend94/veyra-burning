// Optional Format-2 capital ownership. Small-craft roster, active ship,
// fitting, damage and cargo are never mutated here.
import { CAPITAL_HULLS, capitalDefinition } from './capital-catalog.js';
export const CAPITAL_BERTH = 'owned-capital-berth';
export const CAPITAL_HOME_ZONE = 'space';
// Authored, cleared private berth anchors; unregistered raw save coordinates
// are never trusted. All five registered worlds share the same berth rules.
export const CAPITAL_ZONES = Object.freeze(['space','kharuun-orbit','elyndra-orbit','chandra-orbit','habes-orbit']);
export const capitalOrbitName=zone=>({space:'Veyra','kharuun-orbit':'Kharuun','elyndra-orbit':'Elyndra','chandra-orbit':'Chandra','habes-orbit':'Habes'}[zone]||'Unknown');
// Only actual playable implementations may be listed.
export const CAPITAL_AVAILABLE = Object.freeze(['sentinel','wayfarer','bastion','resolute']);
// Personal storage slots, not freight capacity. The available hull registry
// remains the only ownership authority; no locker can commission a vessel.
const LOCKER_SLOTS=Object.freeze({sentinel:32,wayfarer:48,bastion:40,resolute:64});
export const capitalLockerCapacity=id=>Object.hasOwn(LOCKER_SLOTS,id)?LOCKER_SLOTS[id]:0;
export const CAPITAL_LOCKER_MAX_COUNT=9999;
const plain = v => v != null && typeof v === 'object' && !Array.isArray(v);
const own = (o,k) => plain(o) && Object.hasOwn(o,k) ? o[k] : undefined;

export function cleanCapitalFleet(value) {
  const owned = {};
  for (const id of Object.keys(CAPITAL_HULLS)) {
    const src = own(own(value,'owned'),id);
    if (!plain(src) || src.owned !== true) continue;
    // Ownership stays independent of current berth and small-craft identity.
    const zone=own(src,'zone');owned[id]={owned:true,...(zone!==CAPITAL_HOME_ZONE&&CAPITAL_ZONES.includes(zone)?{zone}:{})};
  }
  const active = own(value,'active');
  // Bad/missing active IDs must not strand known paid ownership at a berth.
  const fallback = CAPITAL_AVAILABLE.find(id => Object.hasOwn(owned,id)) || null;
  const selected=CAPITAL_AVAILABLE.includes(active)&&Object.hasOwn(owned,active)?active:fallback;
  const zone=selected?(CAPITAL_ZONES.includes(own(value,'zone'))?own(value,'zone'):owned[selected].zone||CAPITAL_HOME_ZONE):CAPITAL_HOME_ZONE;
  if(selected){delete owned[selected].zone;if(zone!==CAPITAL_HOME_ZONE)owned[selected].zone=zone;}
  return {owned,active:selected,...(zone!==CAPITAL_HOME_ZONE?{zone}:{})};
}
export const capitalFleet = state => cleanCapitalFleet(own(state?.flags,'capitalFleet'));
export function activeCapital(state) {
  return capitalFleet(state).active;
}
export const capitalLocation=state=>capitalFleet(state).zone||CAPITAL_HOME_ZONE;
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
export function relocateCapital(state,zone) {
  if(!plain(state?.flags)||!CAPITAL_ZONES.includes(zone)||!activeCapital(state)||zone===capitalLocation(state))return false;
  const next=capitalFleet(state);delete next.zone;delete next.owned[next.active].zone;if(zone!==CAPITAL_HOME_ZONE){next.zone=zone;next.owned[next.active].zone=zone;}state.flags.capitalFleet=next;return true;
}
const yards=Object.freeze({space:['cinder','zenith'],'kharuun-orbit':['dry-measure','copper-ledger'],'elyndra-orbit':['open-water-station','chart-assembly'],'chandra-orbit':['chandra-parallax'],'habes-orbit':['marrowlight-exchange']});
export const capitalYard=facility=>CAPITAL_ZONES.includes(facility?.zone)&&yards[facility.zone].includes(facility.id);
export const capitalStoredLocation=(state,id)=>capitalFleet(state).owned[id]?.zone||CAPITAL_HOME_ZONE;
export function capitalDeploymentOffer(state,id,facility){
  const fleet=capitalFleet(state),owned=Object.hasOwn(fleet.owned,id);
  const why=!owned||!CAPITAL_AVAILABLE.includes(id)?'Not owned.':!capitalYard(facility)?'Use a public shipyard.':fleet.active===id?'Already deployed.':capitalStoredLocation(state,id)!==facility.zone?'Stored in another orbit.':state.prologueActive||state.flags?.prologue?'Unavailable during the opening.':'';
  return {ok:!why,why};
}
export function deployCapital(state,id,facility){
  const offer=capitalDeploymentOffer(state,id,facility);if(!offer.ok||!plain(state?.flags))return false;
  const f=capitalFleet(state);f.active=id;delete f.zone;if(f.owned[id].zone)f.zone=f.owned[id].zone;state.flags.capitalFleet=f;return true;
}

export function capitalOffer(state, id, facility) {
  const d = capitalDefinition(id);
  if (!d || !CAPITAL_AVAILABLE.includes(id) || !capitalYard(facility)) return { listed:false,ok:false,why:'Not sold at this facility.' };
  const owned = Object.hasOwn(capitalFleet(state).owned,id);
  const why = owned ? 'Already owned.' :
    state?.flags?.prologue || state?.prologueActive ? 'Unavailable during the opening.' :
    !Number.isSafeInteger(state?.credits) || state.credits < d.price ? 'Not enough credits.' : '';
  return { listed:true,ok:!why,owned,price:d.price,why };
}
export function buyCapital(state,id,facility) {
  const offer = capitalOffer(state,id,facility);
  if (!offer.ok || !plain(state?.flags)) return { ...offer,ok:false };
  const next = capitalFleet(state);
  next.owned[id] = { owned:true,...(facility.zone!==CAPITAL_HOME_ZONE?{zone:facility.zone}:{}) };
  next.active = id;delete next.zone;if(facility.zone!==CAPITAL_HOME_ZONE)next.zone=facility.zone;
  state.credits -= offer.price;
  state.flags.capitalFleet = next;
  return offer;
}
