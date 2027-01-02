// Original capital hull specifications. These are not small-craft VEH entries:
// a capital is a walkable orbital facility, not a craft that fits a surface pad.
// A catalogue entry is never a promise that its runtime is completed.
import { ATTACK_CAPITAL_DEFS } from './attack-capital-definitions.js';
import { ATTACK_CORVETTE_DEFS } from './attack-corvette-definitions.js';
const hull = (name, tier, price, profile, length, berths, upkeep, maker, role, deck, handling) =>
  Object.freeze({ name, tier, price, profile, length, berths, upkeep, maker, role, deck, handling });
// Sovereign-class native strategic carrier progression data. Price remains subject to playtest.
export const STRATEGIC_CARRIER_ID = 'sovereign-carrier';
export const STRATEGIC_CARRIER_SPEC = hull('Sovereign-class Strategic Supercarrier','supercarrier',12000000,'staged-spine',2760,24,28000,'Independent coalition shipyards','Mobile strategic fleet headquarters and transport','Command bridge, staged hangars, tactical operations, crew facilities and engineering','Strategic cruise, very slow turns');

export const CAPITAL_HULLS = Object.freeze({
  sentinel: hull('Sentinel','corvette',150000,'split-keel',210,1,380,'Veyran independent yards','Reliable long-haul escort and refuge','Compact axial bridge and maintenance gallery','Nimble, limited storage'),
  wayfarer: hull('Wayfarer','corvette',175000,'twin-habitat',245,2,450,'Kharuun trade cooperatives','Passenger transport and survey','Wide communal lounge and cargo wing','Moderate turn, excellent range'),
  bastion: hull('Bastion','corvette',195000,'ribbed-workframe',230,1,320,'Frontier industrial yards','Maintenance and salvage support','Engineering-first work deck and stores','Slow, low operating cost'),
  resolute: hull('Resolute','frigate',350000,'stepped-keel',345,2,760,'Veyran independent yards','Long-distance fleet support','Extended bridge and crew passage','Stable, modest acceleration'),
  pathfinder: hull('Pathfinder','frigate',395000,'survey-arch',390,3,950,'Elyndran research yards','Scientific exploration','Observation lab and survey preparation','Efficient, broad turning radius'),
  aegis: hull('Aegis','frigate',420000,'double-bow',370,2,870,'Chandran civic yards','Civilian convoy coordination','Operations office and guest quarters','Responsive, higher upkeep'),
  horizon: hull('Horizon','cruiser',750000,'terraced-spine',610,4,1550,'Chandran civic yards','Public transit and diplomacy','Passenger promenade and observation salon','Steady cruising, slow turning'),
  ascendant: hull('Ascendant','cruiser',825000,'crescent-habitat',660,4,1900,'Habesian private yards','Long-range hospitality','Garden lounge and reception suites','Comfort, high upkeep'),
  imperium: hull('Imperium','cruiser',875000,'stacked-machinery',625,3,1650,'Veyran independent yards','Industrial logistics','Large stores and maintenance floor','Heavy capacity, sluggish'),
  sanctuary: hull('Sanctuary','carrier',1500000,'open-truss',940,8,3100,'Elyndran research yards','Expedition staging and recovery','Research hangars and crew commons','High capacity, low agility'),
  ark: hull('Ark','carrier',1650000,'parallel-berth',1030,10,3550,'Kharuun trade cooperatives','Mobile freight hubs','Cargo hall and shuttle workshops','Economical haul, slow'),
  citadel: hull('Citadel','carrier',1850000,'stacked-dock',990,12,4300,'Chandran civic yards','Interworld transport interchange','Multiple bay decks and passenger terminal','Large berth capacity, high upkeep'),
  colossus: hull('Colossus','dreadnought',3000000,'industrial-spine',1520,8,7200,'Veyran independent yards','Heavy industrial base','Engineering district and long cargo concourse','Vast capacity, severe turn limits'),
  dominion: hull('Dominion','dreadnought',3450000,'modular-terrace',1600,10,9400,'Veyran private yards','Mobile headquarters','Command center, quarters and communal deck','Long range, high operating cost'),
  eternity: hull('Eternity','dreadnought',3900000,'open-garden',1740,12,10800,'Habesian private yards','Grand mobile residence','Cultural salons, conservatory and hangars','Expensive, exceptionally spacious'),
  [STRATEGIC_CARRIER_ID]: STRATEGIC_CARRIER_SPEC,
  ...Object.fromEntries(Object.entries(ATTACK_CORVETTE_DEFS).map(([id,d])=>[id,hull(d.name,d.tier,d.price,d.profile,d.length,d.berths,d.upkeep,d.maker,d.role,d.deck,d.handling)])),
  ...Object.fromEntries(Object.entries(ATTACK_CAPITAL_DEFS).map(([id,d])=>[id,hull(d.name,d.tier,d.price,d.profile,d.length,d.berths,d.upkeep,d.maker,d.role,d.deck,d.handling)])),
});
export const CAPITAL_TIERS = Object.freeze(['corvette','frigate','cruiser','carrier','dreadnought','supercarrier']);
export const capitalDefinition = id => typeof id === 'string' && Object.hasOwn(CAPITAL_HULLS,id) ? CAPITAL_HULLS[id] : null;
