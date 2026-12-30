// Save-facing records of Kharuun's surface: contacts, markets and merchants, in
// their original order, after kharuun-carry-catalog.js and
// kharuun-green-catalog.js. Registered at boot; the story and people arrive
// with the surface.
import {FRONTIER as F} from './khfrontier-data.js';
import {REACH_SITES as Q} from './khreach-data.js';
import {registerContact} from './relations.js';
import {registerMerchant} from './merchants.js';
import {registerMarket} from './economy.js';

// The mounted surface's Dustrunner, for the chart.
export const LIVE={rover:null};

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
