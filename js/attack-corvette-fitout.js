// Original Veyran offensive corvette design definitions and physical native
// fit-outs. Shared fleet registration, state and actual combat role modifiers
// are an independent integration contract; no catalogue mutation here.
import {ATTACK_HULL_ART,attackHullPalette,authorAttackHull} from './attack-hull-art.js';
import {buildDeck} from './capital-deck.js';
import {hullProbe} from './capital-hulls.js';

const freeze=Object.freeze;
const rows={
 'veyra-attack-corvette-a':{
   price:225000,berths:2,upkeep:490,role:'Rapid interception and offensive picket',
   deck:'Flight-ready response console, contract board and dedicated forward bridge',
   handling:'Higher maneuverability; lighter hull and shields',
   // Multipliers for the existing fictional capitalProfile fields; integration
   // must explicitly consume these, not silently advertise unsupported stats.
   combat:freeze({speed:1.15,turn:1.18,toughness:.92,shield:.9,aim:.91,reach:1,heavy:1,flak:1.25}),
   skip:freeze([15,2,8,'core-worlds mid-rim']),
   station:'briefCapitalOps',seed:1617
 },
 'veyra-attack-corvette-b':{
   price:255000,berths:3,upkeep:660,role:'Armored assault and sustained line pressure',
   deck:'Heavy service workshop, armored staging deck and command bridge',
   handling:'Lower speed and turn, tougher hull and shields',
   combat:freeze({speed:.88,turn:.9,toughness:1.18,shield:1.1,aim:1.05,reach:1,heavy:1,flak:.95}),
   skip:freeze([14,3,5,'core-worlds colonies']),
   station:'briefCapitalWorkshop',seed:1618
 }
};
export const ATTACK_CORVETTE_DEFS=freeze(Object.fromEntries(Object.entries(rows).map(([id,d])=>{
 const art=ATTACK_HULL_ART[id];
 // Existing fictional battle-system IDs can resolve to authored visual
 // socket centres when the integration lead wires them into battleStations.
 // Other model sockets remain cosmetic; no extra armed system is advertised.
 const mountLocations=freeze({'turret-1':art.mountPads[0],'turret-2':art.mountPads[1],'flak-1':art.mountPads[2]});
 return [id,freeze({...d,id,name:art.name,tier:art.tier,profile:art.profile,length:art.length,maker:'Veyran independent yards',mountLocations})];
})));

// Integration adapters apply the role to the existing fictional authoritative
// profile and battle station records. They neither add state nor duplicate
// targeting; unknown/legacy hulls retain their original object unchanged.
export function applyAttackCorvetteRole(hull,profile){
 const role=ATTACK_CORVETTE_DEFS[hull]?.combat;
 if(!role)return profile;
 const out={...profile};
 for(const [key,multiplier] of Object.entries(role)){
  if(Number.isFinite(out[key]))out[key]*=multiplier;
 }
 return out;
}
export function applyAttackCorvetteMounts(hull,stations){
 const mounts=ATTACK_CORVETTE_DEFS[hull]?.mountLocations;
 if(!mounts)return stations;
 return stations.map(station=>Object.hasOwn(mounts,station.id)?{...station,pos:[...mounts[station.id]]}:station);
}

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
 dock.hullFrom=S.boxes.length;
 hullProbe.exterior?.(S,dock);
 authorAttackHull({
  box:S.box.bind(S),wedge:S.wedge.bind(S),cyl:S.cyl.bind(S),taper:S.taper.bind(S),
  tor:S.tor.bind(S),col:S.col.bind(S),
  plate:(pts,y,h,c,o)=>S.k(pts.reduce((z,p)=>z+p[1],0)/pts.length).plate(pts,y,h,c,o)
 },id,quality,{operational:true});
 return Object.assign(S.out(d.length,dock),{palette:P});
}
