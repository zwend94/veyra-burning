// A private shipboard service, not a second inventory, transport or rest clock.
import {CAPITAL_BERTH,capitalLockerAccess} from './capital-state.js';
import {needsPersonalRest,restorePersonalVitals} from './personal-rest.js';
const denied=(why,id=null)=>({ok:false,why,id});
// The actual bridge handle opens the sheet; enforce the same local floor and
// physical active-hull identity again when a choice is accepted.
export function capitalRestOffer(state){
  const id=capitalLockerAccess(state);
  if(!id||state.skip)return denied('Board your active owned capital ship before resting.');
  const berth=state.places.find(p=>p.id===CAPITAL_BERTH&&p.zone===state.zone&&p.cap?.alive&&p.cap.ownedHull===id),point=berth?.spots?.briefCapitalNav,p=state.player?.pos;
  if(!point||!p||![point.x,point.y,point.z,p.x,p.y,p.z].every(Number.isFinite)||Math.hypot(point.x-p.x,point.y-p.y,point.z-p.z)>4)
    return denied('Visit your private bridge to rest.',id);
  if(typeof state.api?.busy!=='function'||typeof state.api?.save!=='function'||state.api.busy()||state.fight>0||state.heat>0||!Number.isFinite(state.player.since)||state.player.since<6)
    return denied('Rest is unavailable during an active job or combat.',id);
  if(!needsPersonalRest(state.player))return denied('Already rested.',id);
  return {ok:true,id,zone:state.zone,flags:state.flags,cap:berth.cap};
}
export function restOwnedCorvette(state,expected){
  const now=capitalRestOffer(state);
  if(!now.ok)return now;
  if(!expected?.ok||expected.id!==now.id||expected.zone!==now.zone||expected.flags!==now.flags||expected.cap!==now.cap)
    return denied('The private berth changed. Open the bridge again.',now.id);
  restorePersonalVitals(state.player);
  state.api.save();
  return {ok:true,id:now.id};
}
