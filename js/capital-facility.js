// The first owned capital is a bounded orbital facility, not a surface craft.
// Uses the existing procedural dock, chart, crowd, collision, and boarding
// interfaces. Geometry ownership is local; shared materials are never disposed.
import { G, THREE, V3, scratchKits } from './core.js';
import { zoneRoot, addProvider } from './world.js';
import { orbitFor, destinationsFrom } from './universe.js';
import { KPOS } from './khland.js';
import { CENTER as ECENTER } from './elyndra-data.js';
import { CENTER as CCENTER } from './chandra-data.js';
import { HPOS } from './habes-data.js';
import { buildCapital } from './capitals.js';
import { releaseMesh } from './hull-stream.js';
import { makeDockPlace, chartFacility } from './orbit-facilities.js';
import { linkNodes } from './crowd.js';
import { CAPITAL_BERTH, CAPITAL_HOME_ZONE, activeCapital, buyCapital, capitalLocation, relocateCapital, deployCapital, deployCapitalFromCarrier, CAPITAL_ZONES, capitalLockerAccess, capitalPaint, capitalOrbitAnchor, capitalMooring, CAPITAL_MOOR_RANGE } from './capital-state.js';
import { transportedEscortRefs, relocateEscortMoorings, strategicBoardingOffer, tierLabel } from './capital-command.js';
import { deck } from './capital-frame.js';
import { capitalDefinition } from './capital-catalog.js';
import { builderName } from './capital-hulls.js';
import { createCapitalServices, paintCapitalHull } from './capital-services.js';
import { captainHelmLayout, captainHelmPose } from './capital-viewport.js';

export const SENTINEL_POSITION = Object.freeze([-6800,1800,-6200]);
const offset=(p,x,y,z)=>Object.freeze([p[0]+x,p[1]+y,p[2]+z]);
const anchors=Object.freeze({space:SENTINEL_POSITION,'kharuun-orbit':offset([KPOS.x,KPOS.y,KPOS.z],-9600,1800,9500),'elyndra-orbit':offset(ECENTER,-11200,2200,12800),'chandra-orbit':offset(CCENTER,-11600,2100,12400),'habes-orbit':offset(HPOS,-11600,2300,12300)});
const anchorOf=zone=>anchors[zone]||capitalOrbitAnchor(zone);
// A saved mooring is rounded to whole metres; that must not leave the ship inside a clearance.
const CLEAR_SLACK=3;
export function createCapitalBerth(id,zone=CAPITAL_HOME_ZONE,mooring=[0,0]) {
  const d = capitalDefinition(id);
  if (!d||!CAPITAL_ZONES.includes(zone)) return null;
  const b = scratchKits(() => buildCapital(builderName(id))), pos = V3(...anchorOf(zone)).add(V3(mooring[0],0,mooring[1])), group = new THREE.Group();
  group.position.copy(pos); group.add(b.fore,b.aft);
  group.traverse(m => { m.castShadow = false; });
  const boxes = b.boxes.map(k => ({...k,x0:k.x0+pos.x,x1:k.x1+pos.x,y0:k.y0+pos.y,y1:k.y1+pos.y,z0:k.z0+pos.z,z1:k.z1+pos.z}));
  const [x,,z] = b.dock.mouth, y = b.dock.floorY;
  // Same pedestrian safety field as the public orbital facilities.
  const f = new THREE.Mesh(new THREE.PlaneGeometry(90,26),new THREE.MeshBasicMaterial({color:0x40c8d0,transparent:true,opacity:.13,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false}));
  f.position.set(x,y+13,z); group.add(f);
  boxes.push({x0:pos.x+x-46,x1:pos.x+x+46,y0:pos.y+y-1,y1:pos.y+y+28,z0:pos.z+z,z1:pos.z+z+1.5,foot:true});
  const box=new THREE.Box3().setFromObject(group),centre=box.getCenter(V3()).sub(pos),size=box.getSize(V3());
  const def = { type:d.tier, name:d.name+' • your ship', p:pos.toArray(), fac:'civil',blurb:`Your private ${tierLabel(d.tier).toLowerCase()}. Dock your ordinary spacecraft, visit the bridge or use the hangar.` };
  const cap = { id:CAPITAL_BERTH,ownedHull:id,name:def.name,type:d.tier,faction:'civil',group,fore:b.fore,aft:b.aft,boxes,defs:[],subs:[],dock:b.dock,pos,r:b.r,length:b.length,alive:true,shielded:false,locked:false,dying:0 };
  const pl = makeDockPlace(zone,CAPITAL_BERTH,cap,def,{folk:b.dock.rooms?6+b.dock.rooms.length*2:5,seed:831,lampColor:0x98e6d3});
  // Only the extended authored deck opts into actual room/corridor rectangles.
  if(b.dock.areas)pl.contains=p=>b.dock.areas.some(a=>{const x=p.x-pos.x,y=p.y-pos.y,z=p.z-pos.z;return x>a.x0-1&&x<a.x1+1&&y>a.y0-4&&y<a.y1+1&&z>a.z0-1&&z<a.z1+1;});
  if(b.dock.lamps)pl.lamps.push(...b.dock.lamps.map(([x,y,z,c])=>[x+pos.x,y+pos.y,z+pos.z,c]));
  // Locate the actual captain's chair before building the graph. Its furniture
  // colliders belong to the interior, ahead of exterior hull collision entries.
  const bHelm = { id, cap, pl }, helm = captainHelmLayout(bHelm), pose = captainHelmPose(bHelm);
  if (helm && pose) {
    pl.spots.briefCapitalHelm = pose.approach;
    const furniture = helm.boxes.map(k => ({ ...k, x0: k.x0 + pos.x, x1: k.x1 + pos.x,
      y0: k.y0 + pos.y, y1: k.y1 + pos.y, z0: k.z0 + pos.z, z1: k.z1 + pos.z }));
    const at = b.dock.hullFrom ?? boxes.length - 1;
    boxes.splice(at, 0, ...furniture);
    if (b.dock.hullFrom != null) b.dock.hullFrom += furniture.length;
    // The bridge's former centreline waypoint may now land inside the chair.
    // Use a lateral lane only for affected nodes, not a new pathing system.
    pl.nodes = pl.nodes.map(n => furniture.some(k => n[0] >= k.x0 - .7 && n[0] <= k.x1 + .7 &&
      n[2] >= k.z0 - .7 && n[2] <= k.z1 + .7) ? [pose.approach.x + helm.width / 2 + 1.5, n[1], n[2]] : n);
  }
  // Existing standard rooms and corridors support a connected crowd graph.
  pl.links=linkNodes(pl.nodes,pl.boxes.filter(k=>Math.abs(k.y0-pl.y)<40),90);
  pl.people = []; // populated with the assigned private crew when services mount
  // Older decks have no office marker of their own; it sits beside the first room's starboard console.
  pl.spots.briefCapitalOffice ||= V3(pos.x+x+9.2,pl.y,pos.z+z-115);
  return { id,cap,def,pl,mooring:[...mooring],centre,size,palette:b.palette,distanceDetail:b.distanceDetail,dispose() {
    releaseMesh(group);
    f.material.dispose();
  }};
}

// Called before saved-place lookup and on zone entry/exit. Keeps one berth
// alive iff the owning campaign is viewing its selected orbit; no resources
// from persistent ownership are mounted in another planetary zone.
export function createCapitalFacility({caps,definitions,state=G,root=zoneRoot(CAPITAL_HOME_ZONE),onHangar=()=>{},onNavigate=()=>{},onHelm=()=>{},onRest=request=>import('./capital-rest.js').then(m=>request.valid()?m.restAboard(request):false),onClear=()=>{},fitOut=null}) {
  let current=null, handles=[], removeProvider=null, registry=null;
  function clear() {
    if (!current) return;
    const pi=state.places.indexOf(current.pl); if(pi>=0)state.places.splice(pi,1);
    for(const h of handles){const i=state.handles.indexOf(h);if(i>=0)state.handles.splice(i,1);}
    handles=[];removeProvider?.();removeProvider=null;
    if(registry?.[CAPITAL_BERTH]===current.cap)delete registry[CAPITAL_BERTH];
    if(current.pl.zone===CAPITAL_HOME_ZONE)delete definitions[CAPITAL_BERTH];
    onClear(current.cap);deck.detach(current);current.interior?.dispose();current.dispose();current=null;registry=null;
  }
  function sync(zone) {
    const id=zone===capitalLocation(state)?activeCapital(state):null;
    if(current?.id===id&&current.pl.zone===zone || (!current&&!id))return true;
    if(!id){clear();return true;}
    const local=zone===CAPITAL_HOME_ZONE?caps:orbitFor(zone)?.capitals?.(), prior=current;
    if(!local||(Object.hasOwn(local,CAPITAL_BERTH)&&local[CAPITAL_BERTH]!==prior?.cap)||!anchorOf(zone))return false;
    // Preflight before retiring the live dock. A denied activation must not
    // destroy the existing flagship, player collision or the deck attachment.
    const center=V3(...anchorOf(zone)),length=capitalDefinition(id).length,reserve=length>1800?length+300:1800;
    if(Object.values(local).some(c=>c!==prior?.cap&&c?.pos&&center.distanceTo(c.pos)<(c.r||500)+reserve))return false;
    if(destinationsFrom(zone).some(p=>center.distanceTo(p.center)<p.entryRadius+reserve))return false;
    // Build off-scene; only one berth is ever registered/mounted. If the
    // factory fails, the previous live hull has not been touched.
    const next=createCapitalBerth(id,zone,capitalMooring(state));
    if(!next)return false;
    clear();current=next;
    deck.attach(current);
    registry=local;registry[CAPITAL_BERTH]=current.cap;
    if(zone===CAPITAL_HOME_ZONE)definitions[CAPITAL_BERTH]=current.def;
    else {const c=current.cap;removeProvider=addProvider(zone,(x,z,r,out)=>{
      if(Math.abs(x-c.pos.x)<c.r+r&&Math.abs(z-c.pos.z)<c.r+r)out.push(...c.boxes);
    });}
    (zone===CAPITAL_HOME_ZONE?root:zoneRoot(zone)).add(current.cap.group);
    state.places.push(current.pl);
    // The walkable fit-out (walls, floors, props) is injected: it draws and leases models, which only a browser can.
    current.interior=fitOut?.({berth:current,quality:()=>state.quality});
    const add=(key,label,f)=>{
      const pos=current.pl.spots[key].clone();pos.y+=1;
      const h={get zone(){return state.mode==='foot'?zone:'';},pos,r:3,label,f,remove(){}};
      state.handles.push(h);handles.push(h);
    };
    add('briefCapitalHangar',`Open your ${tierLabel(current.cap.type).toLowerCase()} hangar`,onHangar);
    add('briefCapitalNav','Plot a capital passage',onNavigate);
    add('briefCapitalHelm','Take the helm',onHelm);
    const mounted=current;
    const aboard=createCapitalServices({hull:id,cap:mounted.cap,pl:mounted.pl,palette:mounted.palette,props:mounted.interior?.rows,state,
      live:()=>current===mounted&&state.zone===zone&&state.mode==='foot'&&capitalLockerAccess(state)===mounted.id});
    for(const [key,[label,f]] of Object.entries(aboard.services))if(mounted.pl.spots[key])add(key,label,f);
    const paint=capitalPaint(state,id);
    if(paint!=='yard')paintCapitalHull(mounted.cap,mounted.palette.a,paint);
    aboard.muster();
    add('briefCapitalBunk','Rest in your bunk',()=>{
      const flags=state.flags,player=state.player,point=mounted.pl.spots.briefCapitalBunk;
      // Bind this exact live mount and request before the asynchronous import.
      const valid=()=>current===mounted&&state.flags===flags&&state.player===player&&state.zone===zone&&capitalLockerAccess(state)===mounted.id&&state.places.includes(mounted.pl)&&point===mounted.pl.spots.briefCapitalBunk&&!state.skip&&
        player?.pos&&[player.pos.x,player.pos.y,player.pos.z,point.x,point.y,point.z].every(Number.isFinite)&&Math.hypot(player.pos.x-point.x,player.pos.y-point.y,player.pos.z-point.z)<=4;
      if(!valid())return false;
      return onRest({state,flags,zone,player,cap:mounted.cap,point,valid});
    });
    return true;
  }
  function purchase(id,facility) {
    if(state.mode!=='foot'||state.zone!==facility?.zone||state.api?.dockedAt?.()!==facility?.id)
      return {ok:false,why:'You must be at the shipyard.'};
    const before=state.flags?.capitalFleet, had=Object.hasOwn(state.flags||{},'capitalFleet'), credits=state.credits, prior=current;
    const result=buyCapital(state,id,facility);
    if(!result.ok)return result;
    try { if(sync(state.zone))return result; } catch {}
    state.credits=credits;
    if(had)state.flags.capitalFleet=before;else delete state.flags.capitalFleet;
    if(current!==prior){clear();try{sync(state.zone);}catch{}}return {ok:false,why:'The capital berth is not available.'};
  }
  function deploy(id,facility) {
    if(state.mode!=='foot'||state.zone!==facility?.zone||state.api?.dockedAt?.()!==facility?.id)return false;
    const before=state.flags.capitalFleet,beforeCommand=state.flags.capitalCommand,prior=current;
    if(!deployCapital(state,id,facility))return false;
    try{if(sync(state.zone))return true;}catch{}
    state.flags.capitalFleet=before;
    if(beforeCommand===undefined)delete state.flags.capitalCommand;else state.flags.capitalCommand=beforeCommand;
    if(current!==prior){clear();try{sync(state.zone);}catch{}}return false;
  }
  function transfer(id,facility) {
    if(state.mode!=='foot'||state.zone!==facility?.zone||facility!==current?.pl||state.api?.dockedAt?.()!==CAPITAL_BERTH)return false;
    const before=state.flags.capitalFleet,zone=state.zone,prior=current;
    if(!deployCapitalFromCarrier(state,id,strategicBoardingOffer))return false;
    try{if(sync(zone))return true;}catch{}
    state.flags.capitalFleet=before;if(current!==prior){clear();try{sync(zone);}catch{}}return false;
  }
  function relocate(zone) {
    const from=capitalLocation(state),before=state.flags.capitalFleet,beforeCommand=state.flags.capitalCommand,prior=current;
    if(state.mode!=='foot'||state.zone!==from||state.api?.dockedAt?.()!==CAPITAL_BERTH||
       !current||current.pl.zone!==from||!orbitFor(zone))return false;
    const carried=transportedEscortRefs(state);
    if(!relocateCapital(state,zone,carried))return false;
    try {relocateEscortMoorings(state,from,zone,carried);if(sync(zone))return true;}catch{}
    state.flags.capitalFleet=before;
    if(beforeCommand===undefined)delete state.flags.capitalCommand;else state.flags.capitalCommand=beforeCommand;
    if(current!==prior){clear();try{sync(from);}catch{}}return false;
  }
  // What keeps the ship from standing at this offset from its anchor: the range of the orbit's
  // beacons, another hull or a world's approach. Null when the place is clear.
  function moorBlock(x,z,y=0) {
    if(!current||!(Math.hypot(x,y,z)<=CAPITAL_MOOR_RANGE))return 'the edge of charted space';
    const home=V3(...anchorOf(current.pl.zone)),at=home.clone().add(V3(x,y,z)),r=current.cap.r;
    for(const [key,c] of Object.entries(registry))
      if(key!==CAPITAL_BERTH&&c?.pos&&at.distanceTo(c.pos)<Math.min(home.distanceTo(c.pos),(c.r||500)+r+300)-CLEAR_SLACK)return c.name||'another hull';
    const world=destinationsFrom(current.pl.zone).find(p=>at.distanceTo(p.center)<p.entryRadius+1800);
    return world?(world.name||'a world')+' approach':null;
  }
  const canMoor=(x,z)=>!moorBlock(x,z);
  // Where the helm can set a course: the home anchorage and the orbit's open facilities.
  // plot(f): f() may add moving or temporary places, such as another fleet.
  let plotted=()=>[];const plot=f=>{plotted=f;};
  function courses() {
    if(!current)return [];
    return [{id:'home',name:'Home anchorage',home:true},...plotted(),...Object.entries(registry)
      .filter(([key,c])=>key!==CAPITAL_BERTH&&c?.pos&&c.alive!==false&&c.faction!=='dominion')
      .map(([id,c])=>({id,name:c.name,pos:c.pos,r:c.r||500}))];
  }
  function updateDetail(eye, quality) {
    if (!current || current.pl.zone !== state.zone) return;
    current.interior?.update(eye);
    if (!current.distanceDetail?.length) return;
    const { cap, distanceDetail } = current;
    const threshold = cap.r + (quality === 0 ? 400 : 900);
    const near = eye.distanceToSquared(cap.group.position) <= threshold * threshold;
    for (const { geometry, baseCount } of distanceDetail) {
      const count = near ? Infinity : baseCount;
      if (geometry.drawRange.count !== count) geometry.setDrawRange(0, count);
    }
  }
  return {sync,clear,purchase,deploy,transfer,relocate,canMoor,moorBlock,courses,plot,anchor:anchorOf,updateDetail,chart(zone){return current?.pl.zone===zone&&zone!==CAPITAL_HOME_ZONE?chartFacility(CAPITAL_BERTH,current.cap,current.def):null;},get berth(){return current;}};
}
