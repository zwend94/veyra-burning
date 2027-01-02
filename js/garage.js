// The garage: hijacked cars kept for good. New plates make a stolen car yours; each takes a bay. Kept cars are listed on the
// hangar's Garage page (js/hangar.js) and can be called from there, or with the call key while the ship is already beside you.
// State is G.flags.garage = { cars: [{ m: model, c: colour }], bays, fav }, so saves keep it.
import { G } from './core.js';
import { carSpec } from './ships.js';
import {TIER_AIRCARS,TIER_FLIGHT} from './vehicle-tiers.js';
import { P, makeVehicle, removeVehicle } from './player.js';

export const PLATES = 150, RESPRAY = 60, MODELS = 5 + TIER_AIRCARS.length, BAYS = [2, 6]; // fewest, most
const SALE = [160, 140, 220, 200, 320]; // by model: sedan, van, bus, truck, coupe
export const bayPrice = () => 400 * (garage().bays - BAYS[0] + 1);
export const salePrice = car => car.m<SALE.length?SALE[car.m]:Math.floor((TIER_FLIGHT[TIER_AIRCARS[car.m-SALE.length]]?.price||0)*.45);
export const carBuyPrice = model => Number.isInteger(model)&&model>=0&&model<MODELS?model<SALE.length?SALE[model]+650:TIER_FLIGHT[TIER_AIRCARS[model-SALE.length]].price:null;
// Explicit-state new vehicle purchase: no spawning into an orbital hangar.
// The same kept-car record is recalled normally from a city bay.
export function purchaseCar(state,model,color=0x792ce8){
  const g=state.flags?.garage,price=carBuyPrice(model);
  if(!price||!Number.isInteger(color)||color<0||color>0xffffff||!Array.isArray(g?.cars)||!Number.isInteger(g.bays)||g.bays<BAYS[0]||g.bays>BAYS[1]||g.cars.length>=g.bays||!Number.isFinite(state.credits)||state.credits<price||state.heat>=1)return false;
  state.credits-=price;g.cars.push({m:model,c:color});return true;
}
export function buyCar(model,color){garage();return purchaseCar(G,model,color);}

export const carName = car => carSpec(car.m).name;
const plain = v => !!v && typeof v === 'object' && !Array.isArray(v);

let checked = null;
export function garage() {
  const g = plain(G.flags.garage) ? G.flags.garage : (G.flags.garage = {}); if (g === checked) return g;
  g.bays = Number.isInteger(g.bays) ? Math.min(BAYS[1], Math.max(BAYS[0], g.bays)) : BAYS[0];
  g.cars = (Array.isArray(g.cars) ? g.cars : []).filter(k => plain(k) && Number.isInteger(k.m) && k.m >= 0 && k.m < MODELS && Number.isInteger(k.c) && k.c >= 0 && k.c <= 0xffffff).slice(0, BAYS[1]).map(k => ({ m: k.m, c: k.c }));
  g.bays = Math.max(g.bays, g.cars.length); g.fav = Number.isInteger(g.fav) && g.cars[g.fav] ? g.fav : 0;
  return (checked = g);
}
// The car standing in the world for a garage entry, if it is out
export const outside = car => G.vehicles.find(v => v.kept === car);
// A stolen car parked close enough to bring in
export const waiting = () => G.zone === 'city' && G.vehicles.find(v => v.car && !v.kept && v.parked && v !== G.veh && v.zone === 'city' && v.pos.distanceTo(P.pos) < 80) || null;
export const full = () => garage().cars.length >= garage().bays;

export function keepCar(v) {
  if (!v?.car || v.kept || full() || G.heat >= 1 || G.credits < PLATES) return false;
  const car = { m: v.car.model, c: v.car.color }; G.credits -= PLATES; garage().cars.push(car); v.kept = car; return true;
}
export function addBay() { const g = garage(), n = bayPrice(); if (g.bays >= BAYS[1] || G.credits < n) return false; G.credits -= n; g.bays++; return true; }
export function sellCar(car) {
  const g = garage(), i = g.cars.indexOf(car), v = outside(car); if (i < 0 || v && v === G.veh) return false;
  if (v) removeVehicle(v); g.cars.splice(i, 1); if (g.fav > i || !g.cars[g.fav]) g.fav = Math.max(0, g.fav - 1); G.credits += salePrice(car); return true;
}
export function respray(car, color) {
  if (car.c === color || G.credits < RESPRAY) return false; const v = outside(car); if (v && v === G.veh) return false;
  G.credits -= RESPRAY; car.c = color;
  if (v) { const n = build(car, v.pos, 0); n.q.copy(v.q); n.hull = v.hull; n.group.quaternion.copy(v.q); n.box = v.box; removeVehicle(v); }
  return true;
}
function build(car, pos, yaw) { const v = makeVehicle('skycar', 'city', pos, yaw, false, { model: car.m, color: car.c }); v.kept = car; v.taken = true; return v; }
// Fly a kept car in to the player; the same car is never out twice
export function callCar(car = garage().cars[garage().fav]) {
  if (!car || G.zone !== 'city' || G.mode !== 'foot') return false;
  const o = outside(car); if (o && o.pos.distanceTo(P.pos) < 45) return false;
  garage().fav = garage().cars.indexOf(car); const v = build(car, P.pos.clone().setY(P.pos.y + 400), 0); v.parked = false; v.box = null;
  if (!G.api.callIn(v)) { removeVehicle(v); return false; }
  if (o) removeVehicle(o); return true;
}
