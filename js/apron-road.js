// First existing-deck road: the unobstructed Anchorage service apron.
// The marked lane reuses the existing solid deck; no new bridge or wall cut.
import {compactPoint,relocateCompactParking} from './connected-worlds-plan.js';
import {roadPlan,makeRoadSupport} from './road.js';
export const APRON_POINTS=[[2390,30,720],[2390,30,905]].map(p=>compactPoint('anchorage',p));
export const APRON_PLAN=roadPlan(APRON_POINTS,{halfWidth:5,maxStep:2});
export const apronSupport=makeRoadSupport(APRON_PLAN);
export const APRON_HOME={pos:compactPoint('anchorage',[2390,30.74,730]),yaw:Math.PI};
export const APRON_OWNER={planet:'veyra',id:'apron-runabout'};
export const APRON_RETURN=compactPoint('anchorage',[2390,30,895]);
export const APRON_COUNTER=compactPoint('anchorage',[2386,30,730]);

export const migrateApronParking=record=>{if(record?.park){const next=relocateCompactParking(record.park);if(next!==record.park)record.park=next;}return record;};
