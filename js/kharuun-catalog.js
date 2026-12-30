// Save-facing records of Kharuun's surface: Codex entries, contacts, markets,
// merchants and guesthouses, in their original order. Registered at boot; the
// story and people arrive with the surface.
import {V3} from './core.js';
import {height} from './khland.js';
import {GREEN} from './khgreen-data.js';
import {FRONTIER as F} from './khfrontier-data.js';
import {REACH_SITES as Q} from './khreach-data.js';
import {CODEX} from './journal.js';
import {registerContact} from './relations.js';
import {registerMerchant} from './merchants.js';
import {registerMarket} from './economy.js';
import {registerResidence} from './safehouse.js';

// The mounted surface's Dustrunner, for the chart.
export const LIVE={rover:null};

export const CARRY_TITLE='The Shared Carry';
export const CARRY_CHOICES=['public','paired'];
export const CARRY_REPORTS={
 public:'The two towns post a public holding-status report. It is dated and explicitly does not promise a future crossing. Highwater can plan its next support visit without taking control of either tank.',
 paired:'The towns keep their independent dated readiness entries. The court receives only the shared availability signal, leaving each town to decide its next support visit.'
};
for(const choice of CARRY_CHOICES){const id='kharuun-shared-carry-'+choice;CODEX[id]={id,cat:'places',title:CARRY_TITLE+' · '+(choice==='public'?'Public report':'Paired records'),text:CARRY_REPORTS[choice]};}

const ZONE='kharuun';
export const GREEN_NAMES=['Merchant representative Vela Norr','Civic Custodian Oren Vale'],GREEN_PEOPLE=['kharuun-vela','kharuun-oren'];
export const greenPos=(i,k)=>{const q=GREEN[i][k];return V3(q.x,height(q.x,q.z),q.z);};
for(let i=0;i<2;i++){
 const q=GREEN[i],market=q.id+'-supply',home=q.id+'-home';
 registerContact(GREEN_PEOPLE[i],GREEN_NAMES[i],'Kharuun');
 registerMarket({who:market,world:ZONE,zone:ZONE,place:q.id,name:q.name+' Provisions',mul:i?{medgel:.97,lumen:1.08,filters:.86}:{saltroot:.79,medgel:.94,spice:.86}});
 registerMerchant({id:market,who:market,name:q.name+' Provisions',spec:i?'general':'food',goods:true,place:q.id,zone:ZONE,world:ZONE,spot:greenPos(i,'market').toArray(),faction:'traders',mul:1,purse:900,buys:['food','material','medical','utility'],stock:i?[['medkit',5],['repair_kit',4],['circuit',5],['weave_fibre',8]]:[['sunfruit',8],['steam_bun',5],['culvert_tea',4],['medkit',3]],services:i?['repair','craft']:['food']});
 registerResidence({id:home,zone:ZONE,name:q.name+' Guesthouse',price:i?1700:1350,blurb:'A furnished stone residence with a private bed and shared stash; no teleport.'});
 CODEX[q.id]={id:q.id,cat:'places',title:q.name,text:q.blurb+' The green precinct operates within the same watershed as Ashwater and the dry settlements.'};
}

export const FRONTIER_NAMES=['Salvage clerk Lio Venn','Route witness Ressa Darr','Yard verifier Cato Merr'];
export const FRONTIER_IDS=['glass_clerk','redscar_witness','irongrave_verifier'];
for(let i=0;i<F.length;i++){
 const r=F[i];registerContact(FRONTIER_IDS[i],FRONTIER_NAMES[i],'Kharuun');
 registerMarket({who:r.id+'_supply',world:'kharuun',zone:'kharuun',place:r.id,name:r.name+' Supply',mul:[{lumen:.72,filters:1.12,coolant:1.25},{saltroot:1.28,filters:1.18,spice:.88},{coolant:.78,filters:.82,lumen:1.08}][i]});
 registerMerchant({id:r.id+'_supply',who:r.id+'_supply',name:r.name+' Supply',spec:'salvage',goods:true,place:r.id,zone:'kharuun',world:'kharuun',spot:[r.market.x,0,r.market.z],faction:'traders',mul:1,purse:600,buys:['food','drink','medical','material','component'],stock:i===0?[['steam_bun',5],['culvert_tea',5],['coag_spray',3],['repair_kit',3],['scrap',10],['circuit',5]]:i===1?[['steam_bun',8],['culvert_tea',12],['coag_spray',4],['repair_kit',3]]:[['steam_bun',5],['culvert_tea',5],['coag_spray',3],['repair_kit',7],['circuit',5]]});
}

registerMerchant({ id: 'nim', who: 'nim', name: "Tarry's Counter", spec: 'general', place: 'ashwater', zone: 'kharuun', world: 'kharuun', faction: 'traders', mul: 1.05, purse: 400,
  buys: ['utility', 'material'], stock: [['culvert_tea', 6], ['medkit', 3], ['cool_gel', 4], ['boost_charge', 2], ['repair_kit', 3], ['dust_goggles', 1], ['work_coat', 1], ['scrap', 10]] });
registerMerchant({id:'reach_market',who:'reach_market',name:'The Wind Ledger',spec:'salvage',place:'reach',zone:'kharuun',world:'kharuun',spot:[Q.market.x,0,Q.market.z],faction:'traders',mul:1,purse:600,buys:['food','drink','medical','material','component'],stock:[['steam_bun',5],['culvert_tea',6],['coag_spray',4],['repair_kit',2]]});
registerMerchant({ id: 'sera', who: 'sera', name: 'Quillon & Daughters', spec: 'food', place: 'wells', zone: 'kharuun', world: 'kharuun', faction: 'traders', mul: 1.0, purse: 600,
  buys: ['food', 'drink', 'medical'], stock: [['sunfruit', 8], ['steam_bun', 6], ['bitterleaf', 5], ['culvert_tea', 6], ['coag_spray', 3], ['glass_candy', 4]] });
