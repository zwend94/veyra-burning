// Surveyed Footings–Undercroft proposal, not mounted in the game.
// Alignment is approved for study; portal cuts and construction remain gated.
import {roadPlan,roadHeight} from './road.js';
const points=[[-1055,-899,1441],[-955,-899,1441],[-806,-888,1439],[-706,-878,1438],[-654,-866,1354],[-654,-857,1263],[-564,-850,1218],[-520,-848,1204]];
export const FOOTINGS_ROAD_PORTALS=[
  {place:'footings',wall:{x0:-981.5,x1:-978.5,y0:-899,y1:-881,z0:1308.5,z1:1571.5},opening:{axis:'z',lo:1434,hi:1448,top:-894}},
  {place:'cross',wall:{x0:-489,x1:-488,y0:-848,y1:-842.5,z0:1172,z1:1275},opening:{axis:'z',lo:1202,hi:1206,top:-843}},
];
export const FOOTINGS_ROAD_TURNAROUND={x0:-534,x1:-508,y0:-848,y1:-844,z0:1192,z1:1216};
export const FOOTINGS_DRAIN_SPAN={x:-654,noPierZ:[1275,1287],pierZ:[1290,1272]};
export function footingsRoadProposal() {
  const road=roadPlan(points,{halfWidth:6,maxStep:1}),walk=roadPlan([[-532,-848,1204],[-486,-848,1204]],{halfWidth:2,maxStep:1});
  const {x,noPierZ,pierZ}=FOOTINGS_DRAIN_SPAN;
  const candidates=road.rows.filter((r,i)=>i%20===0&&r.center[1]>-897&&!(Math.abs(r.center[0]-x)<=7&&r.center[2]>=noPierZ[0]-1&&r.center[2]<=noPierZ[1]+1));
  const crossing=pierZ.map(z=>({center:[x,roadHeight(road,x,z),z]}));
  const supports=[...candidates,...crossing].map(({center:[x,y,z]})=>({x0:x-1,x1:x+1,y0:-900,y1:y-.5,z0:z-1,z1:z+1}));
  return {road,walk,supports};
}
