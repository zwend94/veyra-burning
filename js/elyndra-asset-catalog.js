// The Elyndra surface package declares exactly its existing native asset
// consumers. Mount-scoped acquisition is enforced by the planet package.
import {ELYNDRA_CRAFT} from './craft-places.js';
import {ARCHIPELAGO_PROPS,HARBOUR_PROPS} from './elyndra-scene-data.js';
import {REGIONS,padPoint} from './elyndra-data.js';
import {elyndraPadFamily} from './elyndra-pad-family.js';

// Three additional approved original fixtures sit on authored work counters.
// The room's procedural furniture remains usable without a model lease.
// Distinct original common Hush architecture integrates into the existing
// Cinder native basalt sanctuary; native piers/posts are authoritative.
export const CINDER_PROPS=[
 {id:'listener-gate',at:[-700,681],y:17.82,range:65,solid:false},
 {id:'listener-practice',at:[-685,730],y:17.90,range:38,solid:false},
 {id:'listener-chime',at:[-713,731],y:18,range:34,solid:true},
 {id:'table-set',at:[-714,737],y:18,range:28,solid:false}
];
// Verdant Reach's existing census blind retains its seats, central route
// and register. Two inward-facing observation banks and the small public
// register sit within surveyed side/counter envelopes, not in the sightline.
export const CONSERVATION_PROPS=[
 {id:'zenith-hub-observatory-console',at:[-629.2,-419.5],y:16,turn:1,range:30,boxes:[[-2.9,0,-.9,2.9,1.3,.9]]},
 {id:'zenith-hub-observatory-console',at:[-614.8,-419.5],y:16,turn:3,range:30,boxes:[[-2.9,0,-.9,2.9,1.3,.9]]},
 {id:'witness-terminal',at:[-622,-410],y:17.13,range:30,solid:false}
];
export const COASTAL_PROPS=[
 {id:'command-console',at:[53.8,130],y:9.24,solid:false,range:24},
 {id:'cargo-crate',at:[69.7,153],y:9.16,solid:false,range:24},
 {id:'zenith-game-console',at:[124.76,158],y:8.95,solid:false,range:24},
 // Skyroot's public notice describes two independent accounts. Reuse the
 // existing regional instrument console in the two clear side alcoves;
 // the central notice, underlying chamber and all interaction remain original.
 {id:'command-console',at:[36,-1026],y:90,turn:1,range:24},
 {id:'command-console',at:[48,-1026],y:90,turn:3,range:24},
 // The Drowned Archive notice describes two separate pressure readings.
 // Existing surveyed bench collision stays authoritative; these native
 // instruments sit on the existing surface and face the public entrance.
 {id:'command-console',at:[671,632],y:7.42,turn:2,range:24,solid:false},
 {id:'command-console',at:[681,632],y:7.42,turn:2,range:24,solid:false}
];
export const props=[{id:'metro-transit-platform',p:[-10,8,39]},{id:'witness-terminal',p:[-670+18,16,-460-32]},{id:'zenith-retail-counter',p:[670+44,6,-440-36]},{id:'pump-skid',p:[-12,90,-1000+43]},{id:'witness-terminal',p:[-730+72,18,570-26]},{id:'pump-skid',p:[700-7,6,575+43]},{id:'table-set',p:[-6,8,-48],fallback:'crownwater-study-table'},{id:'zenith-hub-observatory-console',p:[89,9.7,57]},{id:'holo-table',p:[107,9.7,69]},{id:'command-console',p:[126,10,99]},{id:'listener-archive',p:[-714,18,695],fallback:'cinder-listener-archive'},{id:'cargo-crate',p:[-688,19.3,761]}];

// Landing-deck fittings, as [id, metres from pad centre, turn, height]. They stand
// in the two outer corners, beyond the 14 m landing circle and the plaza approach.
const PAD_FITTINGS={
 civic:[['pump-skid',-13.6,-15.6,0],['court-planter',-15.7,10.4,1],['court-bench',-15.6,12.3,2],['court-planter',-15.7,14.2,1]],
 service:[['pump-skid',-13.6,-15.6,0],['pump-skid',-10.8,-15.6,0],['cargo-crate',-14.5,15.4,0],['cargo-crate',-13,15.5,1],['cargo-crate',-14.4,15.4,1,.82]],
 survey:[['pump-skid',-13.6,-15.6,0],['elyndra-sample-bench',-12.9,15.7,2],['cargo-crate',-15.7,12.9,1]]
};
export const PAD_PROPS=Object.freeze(REGIONS.flatMap(r=>{const [x,y,z]=padPoint(r);
 return [['deck-lamp',-16.2,-16.2,0],['deck-lamp',-16.2,16.2,0],...PAD_FITTINGS[elyndraPadFamily(r.kind)]]
  .map(([id,u,v,turn,lift=0])=>({id,at:[x+u,z+v],y:y+lift,turn,range:id==='deck-lamp'?110:75}));}));

export const ELYNDRA_SURFACE_ASSET_IDS=Object.freeze([...new Set(
  [...props,...COASTAL_PROPS,...CINDER_PROPS,...ARCHIPELAGO_PROPS,...HARBOUR_PROPS,...CONSERVATION_PROPS,...PAD_PROPS,...ELYNDRA_CRAFT].map(a=>a.id),
)].sort());
