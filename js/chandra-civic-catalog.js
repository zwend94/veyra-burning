// Save-facing records of Chandra's western refuge and civic capital: contacts,
// markets, merchants, the lodge and Codex entries, in their original order.
// Registered at boot; the dialogue and people arrive with the surface.
import {CODEX} from './journal.js';
import {registerContact} from './relations.js';
import {registerMerchant} from './merchants.js';
import {registerMarket} from './economy.js';
import {registerResidence,registerLeasedResidence} from './safehouse.js';
import {WILD_SITES as S} from './chandra-wilds-data.js';
import {SITES,ZONE,CAPITAL,height} from './chandra-data.js';
export const WORLD='chandra',MARKET='chandra-margin-exchange',HOME='chandra-margin-lodge';
export const PEOPLE={reader:{id:'chandra-isha',name:'Archivist Isha Drenn',coat:0x74617e},keeper:{id:'chandra-lor',name:'Keeper Lor Harin',coat:0x574562},recorder:{id:'chandra-vel',name:'Surveyor Vel Tern',coat:0x956e80}};
for(const q of Object.values(PEOPLE))registerContact(q.id,q.name,'Chandra');
// Votive's civic cast, so what they think of the visitor is kept and shown.
for(const [id,name] of [['mara','Clerk Mara Vei'],['senn','Auditor Senn Rake'],['ione','Ione Kelt'],['neris','Professor Neris Aven'],['pel','Envoy Pel Orrun'],['essa','Keeper Essa Fenn'],['ren','Witness Ren Sova'],['rill','Rill Venn'],['tovan','Caretaker Tovan Erre'],['sallin','Delegate Sallin Tor'],['yven','Researcher Yven Mell']])registerContact('chandra-'+id,name,'Chandra');
CODEX['chandra-next-delivery']={id:'chandra-next-delivery',cat:'places',title:'The Commonwater pumps',text:'Nine replacement pumps were paid for twice. What the Assembly did when they finally arrived is in its minutes, along with who objected.'};
registerMarket({who:MARKET,world:WORLD,zone:WORLD,place:'chandra-orchard',name:'Margin Refuge Provisions',mul:{medgel:.93,botanicals:1.08,saltroot:.84}});
registerMerchant({id:MARKET,who:MARKET,name:'Margin Refuge Provisions',place:'chandra-orchard',zone:WORLD,world:WORLD,spot:[S.market[0],height(...S.market),S.market[1]],spec:'general',goods:true,faction:'traders',purse:720,mul:1,buys:['utility','food','medical','material'],stock:[['quiet_salts',5],['medkit',4],['weave_fibre',5],['bitterleaf',3]],services:['food']});
registerResidence({id:HOME,zone:WORLD,name:'Margin Refuge Lodge',price:1150,blurb:'A small stone lodging by the western walking path, with shared locker and rest.'});
Object.assign(CODEX,{
 'chandra-margin-grove':{id:'chandra-margin-grove',cat:'places',title:'Margin Grove',text:'An orchard field station beyond the western forest ridges. The civic archivists record contemporary practice and the margins of disputed copies.'},
 'chandra-folded-sky':{id:'chandra-folded-sky',cat:'places',title:'Hall of the Folded Sky',text:'A living practice hall near weathered stone. The standing markers are not signed, and no contemporary custodian claims to have founded all of them.'}
});

const stock=(id,name,spec,stock,site,services=[],goods=false)=>registerMerchant({id,who:id,name,spec,stock,goods,place:CAPITAL,zone:ZONE,world:ZONE,spot:[...SITES[site].slice(0,1),0,SITES[site][1]],faction:'traders',mul:1,purse:900,buys:['utility','material','medical','food'],services});
registerMarket({who:'chandra-ceramics',world:ZONE,zone:ZONE,place:CAPITAL,name:'Ceramic Exchange',mul:{lumen:1.25,medgel:.83,saltroot:.92}});
registerMarket({who:'chandra-lakecrest-market',world:ZONE,zone:ZONE,place:'chandra-lakecrest',name:'Lakecrest Public Market',mul:{saltroot:.82,medgel:1.05,silk:1.12}});
stock('chandra-ceramics','Ceramic Exchange','general',[['medkit',4],['repair_kit',5],['boost_charge',4],['circuit',8],['weave_fibre',7]],'market',['repair','craft'],true);
stock('chandra-garden-store','Garden Museum Shop','food',[['sunfruit',6],['bitterleaf',4],['quiet_salts',3],['steam_bun',5]],'garden',['food']);
registerMerchant({id:'chandra-lakecrest-market',who:'lakecrest-market',name:'Lakecrest Public Market',spec:'food',goods:true,stock:[['sunfruit',9],['steam_bun',6],['medkit',3],['repair_kit',2]],place:'chandra-lakecrest',zone:ZONE,world:ZONE,spot:[372,0,-199],faction:'traders',mul:1,purse:750,buys:['utility','food','medical'],services:['food']});
registerLeasedResidence({id:'votive-apartment',name:'Votive apartment',zone:ZONE,place:'Votive Capital',price:900,owned:flags=>flags.chandra?.residence});
