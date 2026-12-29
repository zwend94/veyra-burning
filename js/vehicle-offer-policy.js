// Cassius's legacy dialogue uses the same authoritative fictional vehicle
// catalogue and sale rules as the hangar; a city garage is not a shipyard.
import { yardTypes, shipOffer, buyHull } from './fleet.js';
import { ownsShip, ownedShips } from './vehicle-state.js';
export const cassiusSite=places=>places?.find(p=>p.zone==='city'&&p.id==='glass')||{zone:'city',id:'glass'};
export function cassiusVehicleRows(state,definitions,places,quote) {
 const site=cassiusSite(places), ids=new Set([...ownedShips(state),...yardTypes(definitions),...Object.keys(definitions).filter(k=>definitions[k].price>0&&!definitions[k].space)]);
 return [...ids].filter(id=>Object.hasOwn(definitions,id)).map(id=>{
  const d=definitions[id],owned=ownsShip(state,id),current=state.ship===id;
  if(!d.space)return {id,owned,current,garage:true,ok:false,price:quote(id),why:'City garage only; legacy records, if any, are retained.'};
  if(owned)return {id,owned,current,ok:!current,price:0,why:current?'Already your active ship.':''};
  const offer=shipOffer(state,definitions,id,site,quote);
  return {id,owned,current,ok:offer.ok,price:offer.price??quote(id),why:offer.why||''};
 });
}
export function selectCassiusHull(state,definitions,id,places,quote) {
 const d=Object.hasOwn(definitions,id)?definitions[id]:null;
 if(!d?.space)return {ok:false,why:'City garage only.'};
 if(ownsShip(state,id)){
  if(state.ship===id)return {ok:false,why:'Already your active ship.'};
  state.ship=id;return {ok:true,purchased:false};
 }
 const result=buyHull(state,definitions,id,cassiusSite(places),quote);
 if(!result.ok)return {ok:false,why:result.why||'Ship unavailable.'};
 state.ship=id;return {ok:true,purchased:true,price:result.price};
}
