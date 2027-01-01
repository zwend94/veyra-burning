// Original Veyran offensive corvette design definitions and physical native
// fit-outs. Shared fleet registration, state and actual combat role modifiers
// are an independent integration contract; no catalogue mutation here.
import {attackHullPalette,authorAttackHull} from './attack-hull-art.js';
import {buildDeck} from './capital-deck.js';
import {hullProbe} from './capital-hulls.js';

import { ATTACK_CORVETTE_DEFS } from './attack-corvette-definitions.js';
export { ATTACK_CORVETTE_DEFS,applyAttackCorvetteRole,applyAttackCorvetteMounts } from './attack-corvette-definitions.js';

function roleFitout(S,dock,def,P){
 const y=dock.floorY,s=def.station==='briefCapitalOps'?1:-1;
 const x=s*13,z=-48;
 // Counter plinth is native solid; actual interaction uses the existing
 // capital-services station key and approved GLB fittings. Keep aisle/node
 // and lift/service clearances, no alternate commerce or combat registry.
 S.col(x,y+.55,z,2.5,1.1,5.2);
 S.box(x,y+.09,z,2.8,.18,5.6,P.c);
 S.box(x-s*1.42,y+.21,z,.08,.09,4.5,P.g,{glow:1.3});
 const props=dock.props||=([]);
 if(def.station==='briefCapitalOps')for(const a of [-1.6,1.6])props.push({id:'station-twin',x,y:y+.18,z:z+a,yaw:-Math.PI/2});
 if(def.station==='briefCapitalOps'){
  // A flight readiness display with existing plot-table lease and two
  // color-coded native status bars. The contract board interaction remains
  // the actual mission system rather than invented text-only commands.
  S.col(-12,y+.55,-48,4.8,1.1,4.4);
  S.box(-12,y+.035,-48,4.8,.07,4.4,P.c);
  props.push({id:'holo-table',x:-12,y:y+.07,z:-48,yaw:0});

 }else{
  // Approved workshop models are genuinely distinct from the response
  // consoles. Footprints use the existing manifest dimensions in metres;
  // all leases come from the normal on-demand interior asset registry.
  props.push({id:'field-repair-station',x,y:y+.18,z,yaw:Math.PI/2});
  props.push({id:'workshop-tool-chest',x,y:y+.18,z:z-2.15,yaw:Math.PI/2});
  props.push({id:'workshop-welding-cart',x:-17,y,z:-46.5,yaw:Math.PI/2,solid:[.327,1.562,.419]});
  props.push({id:'workshop-rack',x:17,y,z:-48,yaw:-Math.PI/2,solid:[.30,1.9,.458]});
 }
 // Compact crew rest alcove remains available even though no separate
 // residential room is required for this tier.
 S.solid(-13,y+.36,-79,3.8,.72,5.8,P.c);
 S.box(-13,y+.9,-79,3.5,.3,5.5,0xd9d0be);
 S.box(-13,y+1.1,-78.1,3.45,.12,3.5,P.a);
 S.box(-13,y+1.15,-81.25,2.3,.22,.85,0xe8dfce);
 S.box(-14.7,y+1.6,-79,.28,1.1,5.7,P.t);
 dock.spots.briefCapitalBunk=[-8,y,-79,Math.PI/2];
 // Explicit office point avoids the standard fallback occupying the new
 // intercept contract station's approach. Existing office service unchanged.
 dock.spots.briefCapitalOffice=[9.2,y,-60,-Math.PI/2];
 dock.spots[def.station]=[s*9.4,y,z,s>0?-Math.PI/2:Math.PI/2];
 dock.nodes.push([s*4.5,z],[4.5,-60],[-4.5,-79]);
}
// Inject the existing private native Ship/buildDock constructor, so this
// module owns only two designs and their physical service/bridge contracts.
export function buildAttackCorvetteFitout(id,quality,Ship,buildDock){
 const d=ATTACK_CORVETTE_DEFS[id];
 if(!d)throw new RangeError('Unknown attack corvette: '+id);
 const a=attackHullPalette(id,true),P={a:a.hull,b:a.armor,c:a.inset,t:a.trim,g:a.engine,win:[a.window,a.engine]};
 const S=new Ship(d.seed,-40);S.dens=.4;
 const dock=buildDeck(S,buildDock(S,0,30,P,'owned-deck'),{seed:d.seed,gap:8,rooms:['bridge']},P);
 roleFitout(S,dock,d,P);
 // Regional deck finishes stay within the wall face above walking/crew
 // clearance. Original two Veyran interiors retain their exact source.
 if(!d.id.startsWith('veyra-')){
  const planet=d.id.split('-')[0], y=dock.floorY;
  for(const sign of [-1,1])for(const z of [-82,-67,-52]){
   const x=sign*21.8;
   S.box(x,y+5.8,z,.12,2.4,5.8,P.c);
   if(planet==='kharuun'){
    for(const v of [-1.7,0,1.7])S.box(x-sign*.09,y+5.8,z+v,.08,2,.24,P.b);
   }else if(planet==='elyndra'){
    for(const v of [-1,0,1])S.box(x-sign*.09,y+5.8+v*.48,z,.08,.12,4.6,P.t);
   }else if(planet==='chandra'){
    for(const v of [-1.55,0,1.55])S.box(x-sign*.09,y+5.4+Math.abs(v)*.48,z+v,.08,1.1,1.15,P.b);
   }else{
    S.box(x-sign*.09,y+5.8,z,.09,1.75,4.7,P.a);
    for(const v of [-1.95,1.95])S.box(x-sign*.16,y+5.8,z+v,.08,1.25,.12,P.t);
    S.box(x-sign*.16,y+6.4,z,.08,.15,4.6,P.t);
   }
   S.box(x-sign*.17,y+4.9,z,.07,.1,2.9,P.g,{glow:1.1});
  }
 }
 dock.hullFrom=S.boxes.length;
 hullProbe.exterior?.(S,dock);
 authorAttackHull({
  box:S.box.bind(S),wedge:S.wedge.bind(S),cyl:S.cyl.bind(S),taper:S.taper.bind(S),
  tor:S.tor.bind(S),col:S.col.bind(S),
  plate:(pts,y,h,c,o)=>S.k(pts.reduce((z,p)=>z+p[1],0)/pts.length).plate(pts,y,h,c,o)
 },id,quality,{operational:true});
 return Object.assign(S.out(d.length,dock),{palette:P});
}
