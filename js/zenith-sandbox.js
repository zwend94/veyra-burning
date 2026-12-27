// Real existing explicit-state adapters. No import of G, live save API or storage.
// Inventory consumption effects, companion entities and narrative progress mutate
// game globals in the engine, so these are deliberately not invoked by this bench.
import {addTo,takeFrom,itemBuyPrice,count,room} from './inventory.js';
import {xpFor,MAXLEVEL} from './rpg.js';
import {stageOf} from './relations.js';
import {facilityAccess} from './access.js';
import {buyHull,shipOffer,fitOf} from './fleet.js';
import {VEH} from './ships.js';
import {saveRun,best} from './trials.js';
import {newGarden,newDials} from './zenith-games.js';
export const MEDKIT_PRICE=itemBuyPrice('medkit');
const FACILITY={id:'zenith',zone:'space'};
const race=()=>({gates:[0,1,2,1,0,2,2,1],at:0,time:0,ghost:[],done:false});
export function newSandbox(){return {credits:250,inventory:[],bag:[{id:'medkit',n:1}],xp:0,level:1,relationship:0,choice:null,companion:false,
  flags:{fac:{in:{}}},rpg:{standing:{traders:0}},owned:['kestrel'],ship:'kestrel',fleet:{},mods:[],paint:0,story:8,garden:newGarden(),dials:newDials(),race:race()};}
export function sandboxAction(s,action){
  switch(action){
    case 'buy':if(s.credits<MEDKIT_PRICE||addTo(s,'medkit',1)!==1)return false;s.credits-=MEDKIT_PRICE;break;
    case 'use':return takeFrom(s,'medkit',1)===1;
    case 'xp':s.xp=Math.min(xpFor(MAXLEVEL),s.xp+25);while(s.level<MAXLEVEL&&s.xp>=xpFor(s.level+1))s.level++;break;
    case 'dialogue':s.choice='support';s.relationship=Math.min(100,s.relationship+5);break;
    case 'faction':s.rpg.standing.traders=Math.min(100,s.rpg.standing.traders+5);break;
    case 'member':s.flags.fac.in.traders=s.flags.fac.in.traders?0:2;break;
    case 'style':{const c=fitOf(s,s.ship);c.preset=(c.preset+1)%5;break;}
    case 'companion':s.companion=!s.companion;break;
    case 'fund':s.credits+=15000;break;
    case 'ship':return buyHull(s,VEH,'stiletto',FACILITY).ok;
    case 'race':s.race=race();break;
    default:return false;
  }return true;
}
export function sandboxView(s){
  return {credits:s.credits,medkits:count(s,'medkit'),packRoom:room(s),xp:s.xp,level:s.level,nextXP:xpFor(Math.min(MAXLEVEL,s.level+1)),standing:s.rpg.standing.traders,
    relationship:stageOf(s.relationship),choice:s.choice,companionFixture:s.companion,owned:s.owned.slice(),paint:fitOf(s,s.ship).preset,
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
