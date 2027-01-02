// Public, physical Wayfarer's Codex access points. Metadata is small; only the
// terminal near the player is mounted. Neither save state nor another world is loaded.
import { G, Kit, V3, tints } from './core.js';
import { zoneRoot, groundAt, solid, addProvider, lineClear } from './world.js';
import { odessaWorkshopState } from './odessa-workshop.js';
import { dockDecision } from './orbit-facilities.js';

export const WAYFARER_TITLE_ACCESS = false; // explicit developer opt-in; ordinary play is terminal-only
export const TERMINAL_SITES = Object.freeze({
  city: ['odessa-workshop', 'halden', 'anchorage'],
  kharuun: ['ashwater'], elyndra: ['crownwater'], chandra: ['chandra-votive'], habes: ['glassmere'],
  space: ['zenith', 'cinder', 'crown-ledger','tallow-transfer'],
  'kharuun-orbit': ['dry-measure', 'copper-ledger', 'sundial-works','saltwright-mooring'],
  'elyndra-orbit': ['open-water-station', 'chart-assembly','tidegauge-watch'],
  'chandra-orbit': ['chandra-parallax', 'chandra-commonwater-observatory', 'chandra-kite-harbour','almonry-court'],
  'habes-orbit': ['marrowlight-exchange', 'habes-ceremonial-yacht', 'threadneedle-light','orchard-moorings'],
});
const ACCENTS = { city: 0x72b8c2, kharuun: 0xffc27b, elyndra: 0x82ded0, chandra: 0xbabcff, habes: 0xace3c1, space: 0xaec8e9 };
const idFor = (zone, id) => 'wayfarer:' + zone + ':' + id;
const floorPoint = (x, y, z) => { const h = groundAt(x, y + .8, z); return Number.isFinite(h) && Math.abs(h-y) <= 1 ? V3(x,h,z) : null; };
const clear = (p, r=.65, top=1.9) => !solid(p.x,p.y + top/2+.06,p.z,r,top/2).length;
const siteNames = id => id === 'odessa-workshop' ? "Odessa’s workshop" : null;
const mapName = label => "Wayfarer’s Codex · " + label;
const near = (a,b,r) => a && Math.hypot(a.x-b.x,a.z-b.z)<r && Math.abs(a.y-b.y)<3;
const offsets = [[8,0],[-8,0],[0,8],[0,-8],[8,8],[-8,8],[8,-8],[-8,-8],[12,0],[-12,0],[0,12],[0,-12],[14,8],[-14,8],[14,-8],[-14,-8],[18,0],[-18,0]];
// Candidate and approach are deliberately away from boarding pads, service prompts,
// the central path and NPC posts. A real walkable floor and clear approach are
// rechecked in the active world, rather than spawning a terminal into an obstacle.
export function chooseTerminal(site, zone, places, { floor=floorPoint, free=clear, path=lineClear, handles=G.handles||[] }={}) {
  const p = places.find(q=>q.zone===zone && q.id===(site==='odessa-workshop'?'halden':site));
  if (!p || p.cap && (!p.cap.alive || p.cap.dying || !dockDecision(p, G).ok)) return null;
  const base = p.spots?.spawn;
  if (!base) return null;
  let routeStart=V3(base.x,base.y,base.z);
  let candidates = offsets.map(([x,z])=>({x:base.x+x,y:base.y,z:base.z+z,angle:Math.atan2(-x,-z)}));
  if(site==='odessa-workshop'){
    const o=odessaWorkshopState().site;if(!o)return null;
    const c=Math.cos(o.yaw),s=Math.sin(o.yaw);
    routeStart=V3(o.x+10*s,o.y,o.z+10*c);
    candidates=[[-8,8],[-7,5],[8,8],[7,6]].map(([x,z])=>({x:o.x+x*c+z*s,y:o.y,z:o.z-x*s+z*c,angle:o.yaw}));
  }
  for(const c of candidates){
    const at=floor(c.x,c.y,c.z);if(!at||!free(at,.82,1.96))continue;
    const dir=V3(Math.sin(c.angle),0,Math.cos(c.angle)),a=at.clone().addScaledVector(dir,1.8);
    const approach=floor(a.x,a.y,a.z);if(!approach||!free(approach,.62,1.9))continue;
    if((p.pads||[]).some(q=>near(q,at,12)||near(q,approach,10)))continue;
    if(handles.some(h=>h.zone===zone && h.kind!=='wayfarer' && (near(h.pos,at,3.8)||near(h.pos,approach,3.4))))continue;
    if((p.npcs||[]).some(q=>near(q,at,2.4)||near(q,approach,2.4)))continue;
    if(!path(routeStart.clone().add(V3(0,1.15,0)),approach.clone().add(V3(0,1.15,0))))continue;
    if(!path(approach.clone().add(V3(0,1.25,0)),at.clone().add(V3(0,1.25,0))))continue;
    const label=siteNames(site)||p.name;
    return {id:idFor(zone,site),zone,site,label,name:mapName(label),at,approach,yaw:c.angle,place:p};
  }
  return null;
}

// Original native furniture: bronze/steel pedestal, inclined reader, recessed
// glass, floating open-book glyph and engraved navigation slits. Two batches,
// no images, external dependency, light source or animation. Keep tints isolated.
export function makeWayfarerTerminal(quality, zone) {
  return tints.replay(0x57af,()=>{
    const k=new Kit(),a=ACCENTS[zone.replace('-orbit','')]||ACCENTS.space,metal=0x4f5860,dark=0x172129,silver=0xb8c5cf;
    const box=(x,y,z,w,h,d,c,o)=>k.box(x,y,z,w,h,d,c,o);
    k.taper(0,.09,0,1.26,.18,.94,.84,.82,metal);
    k.taper(0,.59,0,.81,.96,.68,.69,.84,dark);
    box(0,.16,.39,.99,.07,.065,silver);
    for(const x of [-.36,.36]){box(x,.61,.31,.09,.69,.075,metal);box(x,.64,.354,.035,.49,.014,a,{glow:1.4});}
    k.taper(0,1.12,0,1.28,.28,.90,.88,.9,metal);
    box(0,1.275,.02,1.12,.075,.75,dark,{rx:.22});
    box(0,1.32,.045,.90,.018,.50,a,{rx:.22,glow:1.2});
    for(const x of [-.25,0,.25])box(x,1.32,.32,.15,.018,.045,silver,{glow:1.3});
    // Holographic symbol stands in front of the cap; two floating 'pages' and binding.
    for (const s of [-1,1]){
      box(s*.175,1.76,0,.34,.40,.032,a,{ry:.12*s,rz:.08*s,glow:1.18});
      box(s*.175,1.76,.025,.29,.35,.01,dark,{ry:.12*s,rz:.08*s});
      for(let i=0;i<3;i++)box(s*.175,1.84-i*.085,.038,.19,.015,.012,silver,{glow:1.4});
    }
    box(0,1.76,.044,.026,.43,.027,silver,{glow:1.55});
    if(quality>0)for(const x of [-.48,.48])for(let i=0;i<4;i++)box(x,1.1+i*.035,.40,.095,.014,.035,silver);
    if(quality>1)for(const x of [-.28,.28])for(let i=0;i<4;i++)box(x,.29+i*.075,.38,.20,.018,.012,a,{glow:1.15});
    const g=k.build({compact:true,cast:false});g.name='wayfarer-terminal';return g;
  });
}
export function createWayfarerTerminals({ open, state=G, places=()=>state.places }) {
  let zone='',locations=[],mounted=null,quality=-1,nextProbe=0;
  const nearBody = q=>state.mode==='foot' && state.player?.alive && !state.prologueActive && state.player.pos.distanceTo(q.approach)<3.1;
  const remove=()=>{
    if(!mounted)return;
    mounted.handle.remove();mounted.provider();mounted.group.removeFromParent();
    mounted.group.traverse(o=>o.geometry?.dispose());mounted=null;
  };
  const accessible=q=>!q.place.cap || !!q.place.cap.alive&&!q.place.cap.dying&&dockDecision(q.place,state).ok;
  function refresh(force=false){
    if(zone!==state.zone){remove();zone=state.zone;locations=[];nextProbe=0;}
    const wanted=TERMINAL_SITES[zone]||[],now=performance.now();
    // Some station collision/ground registrations arrive only after deferred
    // world loading. Retry only unresolved IDs; never move already-admitted ones.
    if(locations.length<wanted.length&&(force||now>=nextProbe)){
      nextProbe=now+2000;
      for(const id of wanted)if(!locations.some(q=>q.site===id)){const q=chooseTerminal(id,zone,places());if(q)locations.push(q);}
    }
    return locations.filter(accessible);
  }
  function update(eye,enabled=true){
    if(!enabled){remove();return;}
    const selected=refresh().filter(q=>q.approach.distanceTo(eye)<(mounted?.q===q?100:75)).sort((a,b)=>a.approach.distanceToSquared(eye)-b.approach.distanceToSquared(eye))[0];
    if(!selected||state.mode!=='foot'){remove();return;}
    if(mounted?.q===selected&&quality===state.quality)return;
    remove();quality=state.quality;
    const q=selected,group=makeWayfarerTerminal(quality,zone);group.position.copy(q.at);group.rotation.y=q.yaw;
    zoneRoot(zone).add(group);
    const c=Math.abs(Math.cos(q.yaw)),s=Math.abs(Math.sin(q.yaw));
    const hx=.65*c+.48*s,hz=.65*s+.48*c;
    const box={x0:q.at.x-hx,x1:q.at.x+hx,y0:q.at.y,y1:q.at.y+1.38,z0:q.at.z-hz,z1:q.at.z+hz,noland:true};
    const provider=addProvider(zone,(x,z,r,out)=>{if(Math.abs(x-q.at.x)<r+1&&Math.abs(z-q.at.z)<r+1)out.push(box);});
    // Use the exact same eligibility for the visible prompt and its action.
    // A parked craft can raise the player's feet above this floor even when
    // the ordinary interaction's broad height envelope would offer a prompt.
    let handle=null;
    const canUse=()=>!!handle&&mounted?.handle===handle&&mounted.q===q&&accessible(q)&&nearBody(q);
    handle=state.api.interact({zone,pos:q.approach,r:2.7,footOnly:true,kind:'wayfarer',label:"Open Wayfarer’s Codex",canUse,f:()=>{if(canUse())open(q);}});
    mounted={q,group,provider,handle};
  }
  return {update,clear(){remove();zone='';locations=[];nextProbe=0;},rows(){return refresh(true).map(q=>({id:q.id,name:q.name,zone:q.zone,x:q.approach.x,y:q.approach.y,z:q.approach.z,p:q.approach.clone(),kind:'wayfarer',noTaxi:true,terminal:q.at.clone(),yaw:q.yaw,blurb:'Public archive terminal. Approach on foot to read the Codex.'}));},get active(){return mounted?.q||null;}};
}
