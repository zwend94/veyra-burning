// Lightweight, import-free authoring and role data for the native Veyran attack
// corvettes. Safe to import from catalogue, saves, command and battle modules;
// no geometry, rendering, world, crew or active registration dependency.
const freeze=Object.freeze;
const descriptors={
 'veyra-attack-corvette-a':{planet:'veyra',tier:'corvette',name:'Needlewatch',profile:'forked-skirmisher',length:244,beam:132,style:'needle',mountPads:[[-56,39,-105],[56,39,-105],[-56,39,6],[56,39,6]]},
 'veyra-attack-corvette-b':{planet:'veyra',tier:'corvette',name:'Wardstone',profile:'armored-bastion',length:258,beam:168,style:'ward',mountPads:[[-72,43,-74],[72,43,-74],[-72,43,-12],[72,43,-12]]}
};
export const ATTACK_HULL_ART=freeze(Object.fromEntries(Object.entries(descriptors).map(([id,d])=>[id,freeze({...d,mountPads:freeze(d.mountPads.map(freeze))})])));

const rows={
 'veyra-attack-corvette-a':{
   price:225000,berths:2,upkeep:490,lockerSlots:40,role:'Rapid interception and offensive picket',
   deck:'Flight-ready response console, contract board and dedicated forward bridge',
   handling:'Higher maneuverability; lighter hull and shields',
   // Multipliers for the existing fictional capitalProfile fields; integration
   // must explicitly consume these, not silently advertise unsupported stats.
   combat:freeze({speed:1.15,turn:1.18,toughness:.92,shield:.9,aim:.91,reach:1,heavy:1,flak:1.25}),
   skip:freeze([15,2,8,'core-worlds mid-rim']),
   station:'briefCapitalOps',seed:1617
 },
 'veyra-attack-corvette-b':{
   price:255000,berths:3,upkeep:660,lockerSlots:48,role:'Armored assault and sustained line pressure',
   deck:'Heavy service workshop, armored staging deck and command bridge',
   handling:'Lower speed and turn, tougher hull and shields',
   combat:freeze({speed:.88,turn:.9,toughness:1.18,shield:1.1,aim:1.05,reach:1,heavy:1,flak:.95}),
   skip:freeze([14,3,5,'core-worlds colonies']),
   station:'briefCapitalWorkshop',seed:1618
 }
};
export const ATTACK_CORVETTE_DEFS=freeze(Object.fromEntries(Object.entries(rows).map(([id,d])=>{
 const art=ATTACK_HULL_ART[id];
 // Existing fictional battle-system IDs can resolve to authored visual
 // socket centres when the integration lead wires them into battleStations.
 // Other model sockets remain cosmetic; no extra armed system is advertised.
 const mountLocations=freeze({'turret-1':art.mountPads[0],'turret-2':art.mountPads[1],'flak-1':art.mountPads[2]});
 return [id,freeze({...d,id,name:art.name,tier:art.tier,profile:art.profile,length:art.length,maker:'Veyran independent yards',mountLocations})];
})));

// Integration adapters apply the role to the existing fictional authoritative
// profile and battle station records. They neither add state nor duplicate
// targeting; unknown/legacy hulls retain their original object unchanged.
export function applyAttackCorvetteRole(hull,profile){
 const role=ATTACK_CORVETTE_DEFS[hull]?.combat;
 if(!role)return profile;
 const out={...profile};
 for(const [key,multiplier] of Object.entries(role)){
  if(Number.isFinite(out[key]))out[key]*=multiplier;
 }
 return out;
}
export function applyAttackCorvetteMounts(hull,stations){
 const mounts=ATTACK_CORVETTE_DEFS[hull]?.mountLocations;
 if(!mounts)return stations;
 return stations.map(station=>Object.hasOwn(mounts,station.id)?{...station,pos:[...mounts[station.id]]}:station);
}
