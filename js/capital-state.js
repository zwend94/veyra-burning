// Optional Format-2 capital ownership. Small-craft roster, active ship,
// fitting, damage and cargo are never mutated here.
import { CAPITAL_HULLS, capitalDefinition } from './capital-catalog.js';
export const CAPITAL_BERTH = 'owned-capital-berth';
export const CAPITAL_HOME_ZONE = 'space';
// Only actual playable implementations may be listed.
export const CAPITAL_AVAILABLE = Object.freeze(['sentinel']);
const plain = v => v != null && typeof v === 'object' && !Array.isArray(v);
const own = (o,k) => plain(o) && Object.hasOwn(o,k) ? o[k] : undefined;

export function cleanCapitalFleet(value) {
  const owned = {};
  for (const id of Object.keys(CAPITAL_HULLS)) {
    const src = own(own(value,'owned'),id);
    if (!plain(src) || src.owned !== true) continue;
    // Phase B: fixed orbital berth. No unsupported remote coordinate or zone
    // may redirect the ordinary recovery code.
    owned[id] = { owned: true };
  }
  const active = own(value,'active');
  // Bad/missing active IDs must not strand known paid ownership at a berth.
  const fallback = CAPITAL_AVAILABLE.find(id => Object.hasOwn(owned,id)) || null;
  return { owned, active: CAPITAL_AVAILABLE.includes(active) && Object.hasOwn(owned,active) ? active : fallback };
}
export const capitalFleet = state => cleanCapitalFleet(own(state?.flags,'capitalFleet'));
export function activeCapital(state) {
  return capitalFleet(state).active;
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
