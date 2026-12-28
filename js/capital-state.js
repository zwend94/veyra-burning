// Optional Format-2 capital ownership. Small-craft roster, active ship,
// fitting, damage and cargo are never mutated here.
import { CAPITAL_HULLS, capitalDefinition } from './capital-catalog.js';
export const CAPITAL_BERTH = 'owned-capital-berth';
export const CAPITAL_HOME_ZONE = 'space';
// Authored, cleared private berth anchors; unregistered raw save coordinates
// are never trusted. The first navigation slice serves Veyra and Kharuun.
export const CAPITAL_ZONES = Object.freeze(['space','kharuun-orbit']);
// Only actual playable implementations may be listed.
export const CAPITAL_AVAILABLE = Object.freeze(['sentinel']);
const plain = v => v != null && typeof v === 'object' && !Array.isArray(v);
const own = (o,k) => plain(o) && Object.hasOwn(o,k) ? o[k] : undefined;

export function cleanCapitalFleet(value) {
  const owned = {};
  for (const id of Object.keys(CAPITAL_HULLS)) {
    const src = own(own(value,'owned'),id);
    if (!plain(src) || src.owned !== true) continue;
    // Ownership stays independent of current berth and small-craft identity.
    owned[id] = { owned: true };
  }
  const active = own(value,'active');
  // Bad/missing active IDs must not strand known paid ownership at a berth.
  const fallback = CAPITAL_AVAILABLE.find(id => Object.hasOwn(owned,id)) || null;
  const selected=CAPITAL_AVAILABLE.includes(active)&&Object.hasOwn(owned,active)?active:fallback;
  const zone=selected&&CAPITAL_ZONES.includes(own(value,'zone'))?own(value,'zone'):CAPITAL_HOME_ZONE;
  return {owned,active:selected,...(zone!==CAPITAL_HOME_ZONE?{zone}:{})};
}
export const capitalFleet = state => cleanCapitalFleet(own(state?.flags,'capitalFleet'));
export function activeCapital(state) {
  return capitalFleet(state).active;
}
export const capitalLocation=state=>capitalFleet(state).zone||CAPITAL_HOME_ZONE;
export function relocateCapital(state,zone) {
  if(!plain(state?.flags)||!CAPITAL_ZONES.includes(zone)||!activeCapital(state)||zone===capitalLocation(state))return false;
  const next=capitalFleet(state);delete next.zone;if(zone!==CAPITAL_HOME_ZONE)next.zone=zone;state.flags.capitalFleet=next;return true;
}
export const capitalYard = facility => facility?.zone === CAPITAL_HOME_ZONE && ['cinder','zenith'].includes(facility?.id);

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
  next.owned[id] = { owned:true };
  next.active = id;
  state.credits -= offer.price;
  state.flags.capitalFleet = next;
  return offer;
}
