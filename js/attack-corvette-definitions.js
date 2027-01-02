// Lightweight, import-free authoring and role data for the native Veyran attack
// corvettes. Safe to import from catalogue, saves, command and battle modules;
// no geometry, rendering, world, crew or active registration dependency.
const freeze=Object.freeze;
const descriptors={
 'veyra-attack-corvette-a':{planet:'veyra',tier:'corvette',name:'Needlewatch',profile:'forked-skirmisher',length:244,beam:132,style:'needle',mountPads:[[-56,39,-105],[56,39,-105],[-56,39,6],[56,39,6]]},
 'veyra-attack-corvette-b':{planet:'veyra',tier:'corvette',name:'Wardstone',profile:'armored-bastion',length:258,beam:168,style:'ward',mountPads:[[-72,43,-74],[72,43,-74],[-72,43,-12],[72,43,-12]]}
};
// Four remaining planetary pairs complete the native Tier I design catalogue.
// These original design recipes change the actual body topology, envelope,
// local palette and bounded in-game role; they are not duplicate hull skins.
const regionalPairs=[
 {planet:'kharuun',maker:'Kharuun trade cooperatives',palette:[0xa98a60,0xc8b591,0x3d3329,0x64a9a9,0xffc271,0xf4dfbb],
   names:['Dustneedle','Stone Lantern'],styles:['ridge','ribbed'],profiles:['frontier-split-ridge','frontier-braced-frame'],lengths:[247,269],beams:[146,186],seeds:[1621,1622],
   prices:[228000,257000],upkeeps:[420,570],roles:['Frontier rapid response and reconnaissance','Frontier armored convoy relief']},
 {planet:'elyndra',maker:'Elyndran research yards',palette:[0x356f79,0xb8d6cd,0x283c45,0x68beb3,0x89fff1,0xe1f8ed],
   names:['Tideveil','Reefwarden'],styles:['arc','terrace'],profiles:['pelagic-arc-frame','pelagic-stacked-bastion'],lengths:[252,274],beams:[154,194],seeds:[1623,1624],
   prices:[233000,264000],upkeeps:[470,610],roles:['Fast coastal-patrol response','Durable expedition and convoy relief']},
 {planet:'chandra',maker:'Chandran civic yards',palette:[0x655d83,0xd5c5dc,0x332941,0xaf95d4,0xc7bcff,0xece5ff],
   names:['Amethyst Watch','Commonwater Shield'],styles:['prism','buttress'],profiles:['civic-prismatic-spar','civic-buttressed-shoulder'],lengths:[256,278],beams:[162,202],seeds:[1625,1626],
   prices:[238000,269000],upkeeps:[460,625],roles:['Civic patrol and fast intervention','Heavy civic relief and line defense']},
 {planet:'habes',maker:'Habesian private yards',palette:[0x3f796f,0xd6c7a2,0x273e3b,0xe7bf64,0xffdc91,0xf3f0d8],
   names:['Gilded Current','Jade Accord'],styles:['crescent','crown'],profiles:['consortium-bowed-wing','consortium-crowned-hull'],lengths:[260,284],beams:[174,214],seeds:[1627,1628],
   prices:[242000,279000],upkeeps:[540,710],roles:['Consortium precision patrol and response','Consortium heavy protection and support']}
];
for(const p of regionalPairs)for(let i=0;i<2;i++){
 const id=p.planet+'-attack-corvette-'+(i?'b':'a'), beam=p.beams[i], length=p.lengths[i], x=beam/2-16;
 const y=({ridge:54,ribbed:66,arc:56,terrace:62,prism:62,buttress:73,crescent:53,crown:69})[p.styles[i]];
 descriptors[id]={planet:p.planet,tier:'corvette',name:p.names[i],profile:p.profiles[i],length,beam,style:p.styles[i],palette:freeze([...p.palette]),
   mountPads:[[-x,y,-105],[x,y,-105],[-x,y,-12],[x,y,-12]]};
}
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
for(const p of regionalPairs)for(let i=0;i<2;i++){
 const id=p.planet+'-attack-corvette-'+(i?'b':'a'), response=i===0;
 const region=regionalPairs.indexOf(p);
 rows[id]={
   price:p.prices[i],berths:response?2:3,upkeep:p.upkeeps[i],lockerSlots:response?40:48,maker:p.maker,role:p.roles[i],
   deck:response?'Regional readiness gallery, contract board and forward bridge':'Regional service workshop, protected rest alcove and forward bridge',
   handling:response?'Responsive handling, lighter hull and shields':'Slower handling, deeper hull and shield reserve',
   // Existing fictional rank-I profile, no additional combat subsystem.
   combat:freeze(response?{speed:1.10+region*.015,turn:1.16-region*.01,toughness:.90+region*.01,shield:.92,aim:.94,reach:1,heavy:1,flak:1.15}
     :{speed:.90-region*.01,turn:.91,toughness:1.13+region*.012,shield:1.13,aim:1.02,reach:1,heavy:1,flak:.96}),
   skip:freeze([response?15:14,response?2:3,6+region,'core-worlds mid-rim']),
   station:response?'briefCapitalOps':'briefCapitalWorkshop',seed:p.seeds[i]
 };
}
export const ATTACK_CORVETTE_DEFS=freeze(Object.fromEntries(Object.entries(rows).map(([id,d])=>{
 const art=ATTACK_HULL_ART[id];
 // Existing fictional battle-system IDs can resolve to authored visual
 // socket centres when the integration lead wires them into battleStations.
 // Other model sockets remain cosmetic; no extra armed system is advertised.
 const mountLocations=freeze({'turret-1':art.mountPads[0],'turret-2':art.mountPads[1],'flak-1':art.mountPads[2]});
 return [id,freeze({...d,id,name:art.name,tier:art.tier,profile:art.profile,length:art.length,maker:d.maker||'Veyran independent yards',mountLocations})];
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
