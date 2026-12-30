// Existing private-bunk recovery. No independent clock, cost or save state.
// The request belongs to one mounted berth, player and save slot; the
// facility captures it before its lazy import and validates it through fade.
import { capitalLockerAccess, CAPITAL_BERTH } from './capital-state.js';
import { ui } from './ui.js';

const denied=why=>({ok:false,why});
const near=(p,q)=>p&&q&&[p.x,p.y,p.z,q.x,q.y,q.z].every(Number.isFinite)&&Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z)<=4;
const needsRest=p=>p&&[p.hp,p.maxHp,p.focus,p.focusMax,p.charges,p.chargeMax??3].every(Number.isFinite)&&(p.hp<p.maxHp||p.focus<p.focusMax||p.charges<(p.chargeMax??3));

export function capitalRestOffer(request) {
  const s=request?.state,p=s?.player;
  if(!s||s.flags!==request.flags||p!==request.player||s.zone!==request.zone||!request.valid?.())
    return denied('Visit your active private bunk to rest.');
  const id=capitalLockerAccess(s),berth=id&&s.places?.find(q=>q.id===CAPITAL_BERTH&&q.zone===s.zone&&q.cap===request.cap&&q.cap.ownedHull===id);
  if(!berth||berth.spots?.briefCapitalBunk!==request.point||!near(p.pos,request.point)||s.skip)
    return denied('Visit your active private bunk to rest.');
  if(typeof s.api?.busy!=='function'||typeof s.api?.save!=='function'||s.api.busy()||s.fight>0||s.heat>0||!Number.isFinite(p.since)||p.since<6)
    return denied('Rest is unavailable during an active job or combat.');
  if(!needsRest(p))return denied('Already rested.');
  return {ok:true,id};
}

let pending=null;
export function restAboard(request) {
  const offer=capitalRestOffer(request);
  if(!offer.ok){ui.toast(offer.why,'info');return false;}
  if(pending?.request.valid()){ui.toast('You are already resting.','info');return false;}
  const ticket={request};pending=ticket;
  const s=request.state,sameContext=()=>s.flags===request.flags&&s.player===request.player&&s.zone===request.zone;
  ui.fade(true,.6).then(faded=>{
    if(pending!==ticket)return;
    pending=null;
    if(!faded)return;
    const current=capitalRestOffer(request);
    if(!current.ok){
      // A replacement fade cancels this promise. If only the rest request
      // was invalidated, release its screen without interrupting a crossing.
      if(sameContext()&&!s.crossing&&!s.prologueActive&&s.mode!=='title'){ui.fade(false,1.2);ui.toast(current.why,'info');}
      return;
    }
    const p=request.player;p.hp=p.maxHp;p.focus=p.focusMax;p.charges=p.chargeMax??3;
    s.api.save();
    ui.fade(false,1.2);
    ui.toast('You sleep to the hum of the ship. Rested, and the game is saved.','good');
  }).catch(()=>{
    if(pending&&pending!==ticket)return;
    if(pending===ticket)pending=null;
    if(sameContext()&&!s.crossing&&!s.prologueActive&&s.mode!=='title'){ui.fade(false,1.2);ui.toast('Private bunk recovery could not be completed.','bad');}
  });
  return true;
}
