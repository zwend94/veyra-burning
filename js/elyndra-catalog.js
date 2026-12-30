// Save-facing records of Elyndra: contacts, markets, merchants, homes, Codex
// entries and the Tiderunner, in their original order. Registered at boot; the
// people, dialogue and activities arrive with the surface.
import {registerContact} from './relations.js';
import {registerMerchant} from './merchants.js';
import {registerMarket} from './economy.js';
import {registerResidence,registerLeasedResidence} from './safehouse.js';
import {registerGround} from './ground.js';
import {buildRover,ROVER,WHEEL_R} from './khrover.js';
import {CODEX} from './journal.js';
import {ELYNDRA,EORBIT,CENTER,REGIONS,groundHeight} from './elyndra-data.js';
import {hotGround,EXPEDITION_SPOTS as SPOTS} from './elyndra-geography.js';
import {GEOGRAPHIC_SITES,LAGOON_PLATFORM} from './elyndra-archipelago.js';
import {VILLAGE_SPOTS} from './elyndra-reef-village-data.js';
import {SECOND_TALLY} from './elyndra-second-tally.js';
import {MARKET_LOCUS} from './elyndra-map-data.js';

// Pelagic Terrace and the four geographic field contacts.
export const villagePeople={
 hall:{id:'elyndra-nera-sen',name:'Assembly Keeper Nera Sen',coat:0x9db79d,topic:'Tide Assembly Hall'},
 lab:{id:'elyndra-tovin-arel',name:'Instrument Attendant Tovin Arel',coat:0x529aa1,topic:'Reef Calibration House'},
 kitchen:{id:'elyndra-mira-voss',name:'Kitchen Steward Mira Voss',coat:0xc09973,topic:'Mooring Kitchen'}
};
for(const [key,p] of Object.entries(villagePeople)){registerContact(p.id,p.name,'Elyndra');const q=VILLAGE_SPOTS[key];CODEX[q.id]={id:q.id,cat:'places',title:q.name,text:q.blurb};}
export const FIELD_KEEPERS=[
 {id:'elyndra-ria-lom',name:'Cartographer Ria Lom',coat:0x549b9c,topic:'Pelagic tide routes'},
 {id:'elyndra-tal-vesk',name:'Warden Tal Vesk',coat:0x577c58,topic:'Verdant headland woodland'},
 {id:'elyndra-ivo-sel',name:'Surveyor Ivo Sel',coat:0xb18c69,topic:'Fractured eastern chain'},
 {id:'elyndra-dana-myr',name:'Thermal Keeper Dana Myr',coat:0x8a655a,topic:'Second caldera saddle'}
];
for(let i=0;i<FIELD_KEEPERS.length;i++){const p=FIELD_KEEPERS[i],q=GEOGRAPHIC_SITES[i];registerContact(p.id,p.name,'Elyndra');CODEX[q.id]={id:q.id,cat:'places',title:q.name,text:q.blurb};}
CODEX[LAGOON_PLATFORM.id]={id:LAGOON_PLATFORM.id,cat:'places',title:LAGOON_PLATFORM.name,text:LAGOON_PLATFORM.blurb};
for(const [ending,id] of Object.entries(SECOND_TALLY.codex))CODEX[id]={id,cat:'places',title:ending==='publish'?'Pelagic corrected public tally':'Pelagic protected witness tally',text:ending==='publish'?'The public tally records two timestamps from one source, not ownership of an unverified fragment.':'The public deep-water route remains available while the local ledger protects the unverified fragment coordinates.'};

// The Pelagic working shift.
export const SHIFT_NAMES={
 sal:['elyndra-sal','Instrument Keeper Sal Tiran','Coastal specimen lab',0x6e9c94],
 orla:['elyndra-orla','Deck Dispatcher Orla Verr','Pelagic outbound packing room',0xbd9168],
 fara:['elyndra-fara','Shift Lead Fara Menn','Public operations room',0xa1c3b8],
 pell:['elyndra-pell','Tea Steward Pell Tove','Workers’ shaded rest court',0xc6a885]
};
for(const [id,name] of Object.values(SHIFT_NAMES))registerContact(id,name,'Elyndra');

// The Heat Between: contacts, outfitters, lodging and Codex entries.
const WORLD='elyndra';
export const OUTFITTERS='elyndra-pelagic-outfitters',SUITE='elyndra-pelagic-suite';
export const COMPACT_CONTACTS=Object.freeze({
 researcher:{id:'elyndra-mera',name:'Hydrographer Mera Senn',look:'hero',coat:0x80adb1},
 witness:{id:'elyndra-iren',name:'Witness Iren Voss',look:'hero',coat:0x4b3b40},
 steward:{id:'elyndra-nera',name:'Heat Steward Nera Aven',look:'hero',coat:0xad805b}
});
for(const p of Object.values(COMPACT_CONTACTS))registerContact(p.id,p.name,'Elyndra');
// The local chart locus distinguishes this walk-in commodity counter
// from Crownwater Stores at the flight recovery district. Keep the
// merchant's parent place for ordinary merchant guidance; its actual
// spot and shop/commodity IDs remain unchanged.
registerMarket({who:OUTFITTERS,world:WORLD,zone:WORLD,place:MARKET_LOCUS,name:'Pelagic Outfitters',mul:{medgel:.95,filters:.88,coolant:1.06}});
registerMerchant({id:OUTFITTERS,name:'Pelagic Outfitters',spec:'general',goods:true,who:OUTFITTERS,place:'crownwater',marketPlace:MARKET_LOCUS,zone:WORLD,world:WORLD,spot:SPOTS.dock,faction:'traders',purse:840,mul:1,buys:['utility','material','salvage','component'],stock:[['medkit',5],['repair_kit',4],['boost_charge',2],['circuit',3]],services:['repair','craft']});
registerResidence({id:SUITE,zone:WORLD,name:'Pelagic Quay Suite',price:1450,blurb:'A mineral-shell lodging facing the tide exchange; shared stash, wardrobe and rest. No teleport.'});
Object.assign(CODEX,{
 'elyndra-heat-compact':{id:'elyndra-heat-compact',cat:'places',title:'Cinder Steps and Vesper Cells',text:'A basalt ridge south of Silent Basin. Heat workers keep a paired gauge beside a small practice community. Their commitments are contemporary, not evidence about the ancient stones.'},
 'elyndra-pelagic-exchange':{id:'elyndra-pelagic-exchange',cat:'places',title:'Pelagic Exchange',text:'Crownwater’s hydrographic reading hall and supply quay. Instruments face the ocean; public observations retain marked uncertainties.'}
});

// The two orbital stations' supply counters and the public comparison.
export const orbitAt=(x,y,z)=>[CENTER[0]+x,CENTER[1]+y,CENTER[2]+z];
export const defs=[{id:'open-water-station',name:'Open Water Observatory',p:orbitAt(-2000,800,6900),type:'tender',blurb:'Public ocean-observation station, merchant counter and survey fleet dock.'},{id:'chart-assembly',name:'Chart Assembly',p:orbitAt(4200,-400,8500),type:'tender',blurb:'Independent survey archive and civilian supply depot.'}];
export const archiveDock=defs[1].id,A=defs[1].p;
// Existing Chart Assembly shop moves beside the arrival bay, opposite its
// public archive. The original Zenith module uses Elyndra's regional finish.
export const CHART_SUPPLY_ROW=Object.freeze({id:'zenith-retail-counter',at:[A[0]+14,A[2]+12],y:A[1]-49,turn:0,range:32,solid:false});
export const supplySpot=d=>d.id===archiveDock?[CHART_SUPPLY_ROW.at[0],CHART_SUPPLY_ROW.y,CHART_SUPPLY_ROW.at[1]+6]:[d.p[0]+8,d.p[1]-49,d.p[2]-59];
for(const d of defs)registerMerchant({id:d.id+'-supply',name:d.name+' Supply',spec:'orbital',place:d.id,zone:EORBIT,world:'elyndra',spot:supplySpot(d),faction:'traders',purse:1400,buys:['material','utility','component','salvage'],stock:[['repair_kit',5],['shield_cell',3],['boost_charge',4],['circuit',6]],services:['repair','craft']});
export const archiveId='chart-assembly-comparison';
CODEX[archiveId]={id:archiveId,cat:'places',title:'Chart Assembly · independent comparison',text:'The public comparison keeps the cloud calibration warning beside the reef survey. The readings cover different observations, not one conclusion. Vulnerable habitat coordinates remain withheld.'};

// Regional stores, the Crownwater lease and the Tiderunner.
const LOCAL_STOCK={salvage:[['medkit',4],['repair_kit',5],['boost_charge',2],['circuit',8],['scrap',12]]};
const COMMODITIES={crownwater:{medgel:.9,lumen:1.18,silk:1.1},'verdant-reach':{medgel:1.2,filters:1.15,saltroot:1.05},'shattered-coast':{coolant:.82,lumen:.9,filters:1.12}};
for(const r of REGIONS){if(COMMODITIES[r.id])registerMarket({who:r.id+'-stores',world:ELYNDRA,zone:ELYNDRA,place:r.id,name:r.name+' Stores',mul:COMMODITIES[r.id]});registerMerchant({id:r.id+'-stores',name:r.name+' Stores',spec:r.kind==='salvage'?'salvage':'general',goods:!!COMMODITIES[r.id],who:COMMODITIES[r.id]?r.id+'-stores':null,place:r.id,zone:ELYNDRA,world:ELYNDRA,spot:[r.x+17,r.y,r.z-10],faction:'traders',purse:750,mul:1.02,buys:['utility','material','salvage','component'],stock:LOCAL_STOCK[r.kind]||[['medkit',4],['repair_kit',3],['boost_charge',2],['circuit',4],['scrap',5]],services:['repair','craft']});}
registerLeasedResidence({id:'crownwater-residence',name:'Crownwater residence',zone:ELYNDRA,place:'Crownwater',price:900,owned:flags=>flags.elyndra?.residence});
export const OWNER={planet:ELYNDRA,id:'tide-runner'},HOME={pos:[-10,8+ROVER.rest,25],yaw:0};
registerGround(ELYNDRA,'tide-runner',{spec:{...ROVER,name:'Tiderunner',max:20,boost:32,bodyHeight:3.4},build:()=>buildRover(0x74a49a),support:(x,z)=>{const h=groundHeight(x,z);return h>1&&!hotGround(x,z)?h:NaN;},maxRise:.8,maxDrop:.9,animate:(v,s,dt)=>v.wheels.forEach(w=>w.rotation.x-=s*dt/WHEEL_R)});
