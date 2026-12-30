// Existing tender service-chamber dressing. Original authored room-set walls
// open toward +Z; the actual tender aisle is reached through a quarter turn.
// No new merchant, property or interaction authority. Colliders live with the
// facility, not a network lease, so delayed, failed or evicted models cannot
// strand a player in a suddenly appearing wall.
import { Kit } from './core.js';
import { placedBoxes } from './asset-places.js';
import { orbitDressing } from './orbit-dressing.js';

const wall = [[-3,0,-2.2,-2.9,3.2,2.2],[2.9,0,-2.2,3,3.2,2.2],[-2.9,0,-2.2,2.9,3.2,-2.1]];
const cuboid = (x,z,r,h) => [x-r,0,z-r,x+r,h,z+r];
// Furniture footprints from tools/build-room-assets.mjs. These are invariant
// across Low/Medium/High; small tabletop details need no separate collider.
const tea = [
 [-2.78,0,-1.52,-.42,1.52,-.86], [2.1,0,-2.1,2.85,1,-1.38],
 [1.9,0,-.7,2.95,.46,1.5],
 ...[[-1.3,.5],[.9,.1]].flatMap(([x,z])=>[cuboid(x,z,.46,.8),...Array.from({length:3},(_,i)=>cuboid(x+Math.cos(i*2.1+.4)*.72,z+Math.sin(i*2.1+.4)*.72,.17,.5))]),
 cuboid(2.2,.1,.3,.5),[-3,1.8,-1.9,-2.74,2.15,-.3],
];
const workshop = [
 [-2.8,0,-2.1,.2,1.34,-1.4],[1.13,0,-2.1,2.87,2.5,-1.55],
 cuboid(-2.55,.2,.36,.95),[.8,0,-.34,1.6,1.66,.34],
 [2.13,0,.62,2.77,1.49,1.18],[1.58,0,1.07,2.13,.4,1.53],
 cuboid(-1.2,-.8,.17,.5),[-2.2,0,.9,-1.6,.26,1.5],[-3,1.25,-1.6,-2.825,1.95,-.9],
];
const quarters = [
 [-2.98,0,-2.1,-.87,2.5,-1.1],[-.7,0,-1.96,.5,1.3,-1.84],
 [.85,0,-1.85,2.35,.83,-1.1],cuboid(1.2,-.7,.22,1),cuboid(2.05,-.8,.22,1),
 [2.43,0,-.5,2.95,1.9,.78],[-2.79,0,.25,-2.21,.8,.75],cuboid(-2.5,1.15,.2,.44),
 [-3,1.55,-1,-2.74,2.6,0],[2.74,1.86,-1.9,3,2.2,-.7],
];
const layouts = {
 'room-teahouse':{ furniture:tea, wall:0x755e48, fittings:0x6d483e },
 'room-workshop':{ furniture:workshop, wall:0x686963, fittings:0x536c71 },
 'room-quarters':{ furniture:quarters, wall:0x81715f, fittings:0x575477 },
};
export const SERVICE_ROOM_SPECS=Object.freeze({
 'chandra-parallax':Object.freeze({id:'room-teahouse',x:-16,z:-64,turn:1}),
 'chandra-commonwater-observatory':Object.freeze({id:'room-workshop',x:16,z:-64,turn:3}),
 'open-water-station':Object.freeze({id:'room-quarters',x:-16,z:-64,turn:1}),
});
const FLOOR=-48.96; // room floor sits 4 cm above the unchanged -49 deck
export function serviceRoomRow(station,pos){
  const s=SERVICE_ROOM_SPECS[station];if(!s)return null;
  const [x,y,z]=pos.toArray?pos.toArray():pos;
  return {station,id:s.id,at:[x+s.x,z+s.z],y:y+FLOOR,turn:s.turn,range:22,solid:false,
    onMount(scene){scene.traverse(o=>{o.castShadow=false;o.receiveShadow=false;});}};
}
export function serviceRoomBoxes(row){
  return placedBoxes([...wall,...layouts[row.id].furniture],[row.at[0],row.y,row.at[1]],row.turn);
}
function fallback(row,group,pos){
  const layout=layouts[row.id],k=new Kit();
  for(const [i,b] of [...wall,...layout.furniture].entries()){
    const [x,y,z,X,Y,Z]=b;k.box((x+X)/2,(y+Y)/2,(z+Z)/2,X-x,Y-y,Z-z,i<wall.length?layout.wall:layout.fittings,{flat:true});
  }
  k.box(0,.015,0,6,.025,4.4,0x625c50,{flat:true});
  const mesh=k.build({compact:true,cast:false,receive:false});mesh.name=`Service room fallback · ${row.station}`;
  mesh.position.set(row.at[0]-pos.x,row.y-pos.y,row.at[1]-pos.z);mesh.rotation.y=row.turn*Math.PI/2;group.add(mesh);return mesh;
}
export function orbitalServiceRooms(zone,stations){
  const rows=stations.map(([station,pos])=>serviceRoomRow(station,pos)).filter(Boolean),dressing=orbitDressing(zone,rows),fallbacks=new Map();
  return {
    rows,
    dress(station,{group,boxes,pos,draw}){
      const row=rows.find(q=>q.station===station);if(!row)return;
      boxes.push(...serviceRoomBoxes(row));if(draw)fallbacks.set(station,fallback(row,group,pos));
    },
    load(){dressing.load();},
    update(dt,eye){
      dressing.update(dt,eye);
      for(const row of rows){const mesh=fallbacks.get(row.station);if(!mesh)continue;
        mesh.visible=!dressing.placed?.group.children.some(o=>o.visible&&o.userData.placementId===row.id&&o.position.x===row.at[0]&&o.position.y===row.y&&o.position.z===row.at[1]);}
    },
    unload(){dressing.unload();fallbacks.clear();},
  };
}
