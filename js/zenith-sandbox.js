// Real existing explicit-state adapters. No import of G, live save API or storage.
// Inventory consumption effects, companion entities and narrative progress mutate
// game globals in the engine, so these are deliberately not invoked by this bench.
import {addTo,takeFrom,itemBuyPrice,count,room} from './inventory.js';
import {xpFor,MAXLEVEL} from './rpg.js';
import {stage,nudge} from './relations.js';
import {joinBlockFor} from './factions.js';
import {cleanVeyraCampaign,campaignEndingOptions} from './veyra-campaign-state.js';
import {facilityAccess} from './access.js';
import {purchaseCar} from './garage.js';
import {buyHull,shipOffer,fitOf} from './fleet.js';
import {VEH} from './ships.js';
import {saveRun,best} from './trials.js';
import {newGarden,newDials} from './zenith-games.js';
export const MEDKIT_PRICE=itemBuyPrice('medkit');
const FACILITY={id:'zenith',zone:'space'};
const race=()=>({gates:[0,1,2,1,0,2,2,1],at:0,time:0,ghost:[],done:false});
export function newSandbox(){return {credits:250,inventory:[],bag:[{id:'medkit',n:1}],xp:0,level:1,choice:null,
  flags:{fac:{in:{}},veyraCampaign:{started:1},garage:{cars:[],bays:2,fav:0}},rpg:{standing:{traders:0}},owned:['kestrel'],ship:'kestrel',fleet:{},mods:[],paint:0,story:8,garden:newGarden(),dials:newDials(),race:race()};}
export function sandboxAction(s,action){
  switch(action){
    case 'buy':if(s.credits<MEDKIT_PRICE||addTo(s,'medkit',1)!==1)return false;s.credits-=MEDKIT_PRICE;break;
    case 'use':return takeFrom(s,'medkit',1)===1;
    case 'xp':s.xp=Math.min(xpFor(MAXLEVEL),s.xp+25);while(s.level<MAXLEVEL&&s.xp>=xpFor(s.level+1))s.level++;break;
    case 'dialogue':s.choice='support';nudge('tamsin',15,'zenith-fixture-support',s.flags);break;
    case 'faction':s.rpg.standing.traders=Math.min(100,s.rpg.standing.traders+10);break;
    case 'member':if(s.flags.fac.in.traders){delete s.flags.fac.in.traders;break;}if(joinBlockFor('traders',s))return false;s.flags.fac.in.traders=1;break;
    case 'style':{const c=fitOf(s,s.ship);c.preset=(c.preset+1)%5;break;}
    case 'companion':s.flags.veyraCampaign=cleanVeyraCampaign({...s.flags.veyraCampaign,companions:{tamsin:s.flags.veyraCampaign.companions?.tamsin==='kept'?'released':'kept'}});break;
    case 'fund':s.credits+=15000;break;
    case 'vehicle':return purchaseCar(s,0);
    case 'ship':return buyHull(s,VEH,'stiletto',FACILITY).ok;
    case 'race':s.race=race();break;
    default:return false;
  }return true;
}
export function sandboxView(s){
  return {credits:s.credits,medkits:count(s,'medkit'),packRoom:room(s),xp:s.xp,level:s.level,nextXP:xpFor(Math.min(MAXLEVEL,s.level+1)),standing:s.rpg.standing.traders,
    relationship:stage('tamsin',s.flags),choice:s.choice,companionFixture:s.flags.veyraCampaign.companions?.tamsin||null,endingOptions:campaignEndingOptions({traders:s.rpg.standing.traders}),joinBlock:joinBlockFor('traders',s),owned:s.owned.slice(),cars:s.flags.garage.cars.length,paint:fitOf(s,s.ship).preset,
    restrictedAccess:facilityAccess({faction:'traders',minRank:2,minStanding:15},s).ok,stilettoOffer:shipOffer(s,VEH,'stiletto',FACILITY),
    raceBest:best('terrace',s.flags)?.t??null};
}
export function simulatorMove(s,lane){
  const r=s.race;
  if(r.done||!Number.isInteger(lane)||lane<0||lane>2)return false;
  r.time+=lane===r.gates[r.at]?1.5:3.5;r.ghost.push(lane*5,0,r.at*20);r.at++;
  if(r.at===r.gates.length){r.done=true;saveRun('terrace',r.time,r.ghost,s.flags);}
  return true;
}
