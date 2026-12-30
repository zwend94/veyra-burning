// Save-facing records of the two green precincts: contacts, markets, merchants,
// guesthouses and Codex entries, in their original order. Apart from
// kharuun-catalog.js so the dry settlements do not pull in the residence engine.
import {V3} from './core.js';
import {height} from './khland.js';
import {GREEN} from './khgreen-data.js';
import {CODEX} from './journal.js';
import {registerContact} from './relations.js';
import {registerMerchant} from './merchants.js';
import {registerMarket} from './economy.js';
import {registerResidence} from './safehouse.js';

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
