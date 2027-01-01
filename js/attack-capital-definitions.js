// Import-free native capital attack hull data. No active world, registry or save
// mutation: the lead registers these stable identities in the existing fleet.
const F=Object.freeze;
const worlds=F([
 F({planet:'veyra',maker:'Veyran independent yards',style:'stepped',regions:'core-worlds colonies',color:[0x455366,0xadb7c4,0x29313d,0x8ab6cb,0x82dfff,0xd4e5f0],names:[['Rook Signal','Pillar Vow'],['Crown Relay','Obsidian Watch'],['Sky Weir','Aster Gate'],['Civic Zenith','Midnight Charter']]}),
 F({planet:'kharuun',maker:'Kharuun trade cooperatives',style:'ribbed',regions:'mid-rim outer-rim',color:[0x857153,0xc3a57b,0x392f27,0xcd8f42,0xffbb75,0xffe6ba],names:[['Sand Kestrel','Ochre Keep'],['Red Dune','Basalt Hearth'],['Dust Convoy','Mesa Bastille'],['Flint Horizon','Canyon Vigil']]}),
 F({planet:'elyndra',maker:'Elyndran research yards',style:'arched',regions:'wild-space unknown-regions',color:[0x527f86,0xc0d6cf,0x253b43,0x76c0b7,0x83f3df,0xe0fff3],names:[['Tideglass','Obsidian Reef'],['Pelagic Arc','Magma Crest'],['Wavebridge','Caldera Crown'],['Ocean Lantern','Silent Vent']]}),
 F({planet:'chandra',maker:'Chandran civic yards',style:'lattice',regions:'inner-rim core-worlds',color:[0x625f78,0xbdb6d3,0x353246,0xaf99cf,0xbfb2ff,0xebe0ff],names:[['Civic Sable','Amethyst Wall'],['Ridge Compass','Lattice Laurel'],['Northstar Assembly','Granite Accord'],['Silver Canopy','Council Bulwark']]}),
 F({planet:'habes',maker:'Habesian private yards',style:'crescent',regions:'mid-rim ascendancy',color:[0x4e8176,0xf0dec1,0x2c3c37,0xd9b85f,0xffd894,0xfff3d3],names:[['Jade Courier','Gilt Sentinel'],['Amber Laurel','Ivory Bastion'],['Pearl Sceptre','Crown Vigil'],['Consortium Dawn','Emerald Citadel']]})
]);
const tiers=F([
 F({tier:'frigate',rank:2,length:430,beam:174,price:475000,berths:3,upkeep:1250,locker:72,range:24,energy:3,speed:6,rooms:[['quarters','operations','bridge'],['workshop','medbay','quarters','bridge']]}),
 F({tier:'cruiser',rank:3,length:660,beam:238,price:975000,berths:5,upkeep:2200,locker:100,range:34,energy:5,speed:5,rooms:[['observatory','operations','quarters','workshop','bridge'],['cargo','reactor','workshop','medbay','quarters','bridge']]}),
 F({tier:'carrier',rank:4,length:980,beam:336,price:2050000,berths:9,upkeep:4700,locker:156,range:42,energy:6,speed:4,rooms:[['shuttlebay','operations','workshop','medbay','quarters','bridge'],['shuttlebay','cargo','reactor','medbay','quarters','operations','bridge']]}),
 F({tier:'dreadnought',rank:5,length:1530,beam:486,price:4150000,berths:15,upkeep:8250,locker:212,range:54,energy:8,speed:3,rooms:[['shuttlebay','operations','observatory','reactor','medbay','quarters','workshop','bridge'],['shuttlebay','cargo','reactor','medbay','quarters','galley','operations','bridge']]})
]);
const roles=F([
 F({type:'rapid',role:'Mobile patrol and interception',handling:'More responsive flight, lighter protection',combat:F({speed:1.12,turn:1.14,toughness:.94,shield:.94,aim:1.03,reach:1,heavy:.95,flak:1.12}),station:'briefCapitalOps'}),
 F({type:'line',role:'Defended fleet support and line pressure',handling:'Steadier handling, stronger protection',combat:F({speed:.9,turn:.91,toughness:1.13,shield:1.09,aim:1.06,reach:1.04,heavy:1.06,flak:.96}),station:'briefCapitalWorkshop'})
]);
export const ATTACK_CAPITAL_DEFS=F(Object.fromEntries(worlds.flatMap((world,w)=>tiers.flatMap((tier,t)=>roles.map((role,r)=>{
 const id=world.planet+'-attack-'+tier.tier+'-'+(r?'b':'a');
 const length=tier.length+10*w+20*r,beam=tier.beam+w*7+r*38;
 // Metadata is the same game-only profile contract used by Tier I.
 // Each larger class uses a distinct native deck sequence, never a scaled corvette cabin.
 const grandBridge=tier.rank>=4, rooms=F([...tier.rooms[r]]);
 // Both variants have the physical existing services represented by their advertised role.
 // A line-role operations/workshop room is not invented by adding an inert marker.
 const station=rooms.includes('operations')?'briefCapitalOps':'briefCapitalWorkshop';
 const plan=F({seed:2400+w*80+t*8+r,gap:8,rooms,grandBridge,
  ...(grandBridge?{roomSizes:F({bridge:F(tier.rank===5?[34,78,16]:[32,70,15])})}:{})});
 const palette=F({a:world.color[0],b:world.color[1],c:world.color[2],t:world.color[3],g:world.color[4],win:F([world.color[5],world.color[4]])});
 return [id,F({id,name:world.names[t][r],planet:world.planet,tier:tier.tier,rank:tier.rank,
  profile:world.style+'-'+role.type+'-'+tier.tier,style:world.style,variant:role.type,
  length,beam,price:tier.price+20000*w+(r?Math.round(tier.price*.09):0),berths:tier.berths+r,
  upkeep:tier.upkeep+30*w+(r?Math.round(tier.upkeep*.14):0),lockerSlots:tier.locker+8*r,
  warehouseSlots:rooms.includes('cargo')?tier.rank*40:0,
  maker:world.maker,role:role.role,handling:role.handling,deck:rooms.map(k=>({shuttlebay:'shuttle bay',medbay:'medical bay',operations:'operations centre',reactor:'engineering',bridge:'command bridge'}[k]||k)).join(', '),
  seed:plan.seed,plan,palette,station,combat:role.combat,skip:F([tier.range+r*2,tier.energy+r,tier.speed,world.regions])})];
})))));
export function applyAttackCapitalRole(hull,profile){
 const role=ATTACK_CAPITAL_DEFS[hull]?.combat;
 if(!role)return profile;
 const out={...profile};
 for(const [key,m] of Object.entries(role))if(Number.isFinite(out[key]))out[key]*=m;
 return out;
}
// The existing game authoritative station layout is retained; art does not
// claim new mount locations or modify persistent battle station identity.
export function applyAttackCapitalMounts(_hull,stations){return stations;}
