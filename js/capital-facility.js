// The first owned capital is a bounded orbital facility, not a surface craft.
// Uses the existing procedural dock, chart, crowd, collision, and boarding
// interfaces. Geometry ownership is local; shared materials are never disposed.
import { G, THREE, V3 } from './core.js';
import { zoneRoot } from './world.js';
import { buildCapital } from './capitals.js';
import { makeDockPlace } from './orbit-facilities.js';
import { linkNodes, populate } from './crowd.js';
import { CAPITAL_BERTH, CAPITAL_HOME_ZONE, activeCapital, buyCapital } from './capital-state.js';
import { capitalDefinition } from './capital-catalog.js';

export const SENTINEL_POSITION = Object.freeze([-6800,1800,-6200]);
const builders = { sentinel:'ownedSentinel' };
export function createCapitalBerth(id) {
  const d = capitalDefinition(id), builder = builders[id];
  if (!d || typeof builder !== 'string') return null;
  const b = buildCapital(builder), pos = V3(...SENTINEL_POSITION), group = new THREE.Group();
  group.position.copy(pos); group.add(b.fore,b.aft);
  group.traverse(m => { m.castShadow = false; });
  const boxes = b.boxes.map(k => ({...k,x0:k.x0+pos.x,x1:k.x1+pos.x,y0:k.y0+pos.y,y1:k.y1+pos.y,z0:k.z0+pos.z,z1:k.z1+pos.z}));
  const [x,,z] = b.dock.mouth, y = b.dock.floorY;
  // Same pedestrian safety field as the public orbital facilities.
  const f = new THREE.Mesh(new THREE.PlaneGeometry(90,26),new THREE.MeshBasicMaterial({color:0x40c8d0,transparent:true,opacity:.13,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false}));
  f.position.set(x,y+13,z); group.add(f);
  boxes.push({x0:pos.x+x-46,x1:pos.x+x+46,y0:pos.y+y-1,y1:pos.y+y+28,z0:pos.z+z,z1:pos.z+z+1.5,foot:true});
  const def = { type:'corvette', name:d.name+' • your ship', p:[...SENTINEL_POSITION], fac:'civil',blurb:'Your private corvette. Dock your ordinary spacecraft, visit the bridge or use the hangar.' };
  const cap = { id:CAPITAL_BERTH,name:def.name,type:d.tier,faction:'civil',group,fore:b.fore,aft:b.aft,boxes,defs:[],subs:[],dock:b.dock,pos,r:b.r,length:b.length,alive:true,shielded:false,locked:false,dying:0 };
  const pl = makeDockPlace(CAPITAL_HOME_ZONE,CAPITAL_BERTH,cap,def,{folk:5,seed:831,lampColor:0x98e6d3});
  // Existing standard rooms and corridors support a connected crowd graph.
  pl.links=linkNodes(pl.nodes,pl.boxes.filter(k=>Math.abs(k.y0-pl.y)<40),90);
  populate(pl);
  return { id,cap,def,pl,dispose() {
    group.removeFromParent();
    group.traverse(o=>{o.geometry?.dispose();});
    f.material.dispose();
  }};
}

// Called before saved-place lookup and on zone entry/exit. Keeps one berth
// alive iff the owning campaign is viewing Veyra orbit; no resources from
// persistent ownership are mounted in another planetary zone.
export function createCapitalFacility({caps,definitions,state=G,root=zoneRoot(CAPITAL_HOME_ZONE),onHangar=()=>{}}) {
  let current=null, handle=null;
  function clear() {
    if (!current) return;
    const pi=state.places.indexOf(current.pl); if(pi>=0)state.places.splice(pi,1);
    const hi=state.handles.indexOf(handle); if(hi>=0)state.handles.splice(hi,1);
    delete caps[CAPITAL_BERTH];delete definitions[CAPITAL_BERTH];
    current.dispose();current=null;handle=null;
  }
  function sync(zone) {
    const id=zone===CAPITAL_HOME_ZONE?activeCapital(state):null;
    if(current?.id===id || (!current&&!id))return true;
    clear();
    if(!id)return true;
    current=createCapitalBerth(id);
    if(!current)return false;
    caps[CAPITAL_BERTH]=current.cap; definitions[CAPITAL_BERTH]=current.def;
    root.add(current.cap.group);state.places.push(current.pl);
    const interaction=current.pl.spots.briefCapitalHangar.clone();interaction.y+=1;
    handle={get zone(){return state.mode==='foot'?CAPITAL_HOME_ZONE:'';},pos:interaction,r:3,label:'Open your corvette hangar',f:onHangar,remove(){}};
    state.handles.push(handle);return true;
  }
  function purchase(id,facility) {
    if(state.mode!=='foot'||state.zone!==facility?.zone||state.api?.dockedAt?.()!==facility?.id)
      return {ok:false,why:'You must be at the shipyard.'};
    const before=state.flags?.capitalFleet, had=Object.hasOwn(state.flags||{},'capitalFleet'), credits=state.credits;
    const result=buyCapital(state,id,facility);
    if(!result.ok)return result;
    try { if(sync(state.zone))return result; } catch {}
    // A failed mount must never consume credits or create inaccessible ownership.
    state.credits=credits;
    if(had)state.flags.capitalFleet=before;else delete state.flags.capitalFleet;
    clear();return {ok:false,why:'The capital berth is not available.'};
  }
  return { sync,clear,purchase,get berth(){return current;} };
}
