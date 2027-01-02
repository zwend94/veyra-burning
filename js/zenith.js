// Zenith Exchange, the inhabited terminal beside the Spindle's original tether hub.
// Unit metres, local to a registered civil facility. Its tether and price board remain intact.
import { THREE, V3, Kit } from './core.js';
import { SPINDLE } from './orbittraffic.js';
import { MARKET_SHOPS, COMMERCIAL_POINTS, marketContains, commercialGeometry, commercialSigns, commercialCanopy, RETAIL_BAYS } from './zenith-commercial.js';
import { HUB_POINTS, HUB_DISTRICTS, hubContains, hubGeometry } from './zenith-hub.js';
import { ZENITH_FURNISHING_BOXES, ZENITH_LANDMARK_POINTS } from './zenith-furnishings.js';
import { pavilionGeometry, ZENITH_PUBLIC_SHOPS } from './zenith-pavilions.js';
import { zenithArchitecture, ZENITH_DECK_STYLE, zenithDeckMaterial } from './zenith-visuals.js';
import { zenithInteriorBoxes } from './zenith-interiors.js';
import { SHELL } from './zenith-exterior.js';
import { SPINDLE_ACCESS_KEY, worldAccessDecision } from './access.js';
export const ZENITH_ID = 'zenith';
export const ZENITH_POS = [SPINDLE.x + 150, SPINDLE.y, SPINDLE.z];
export const ZENITH = {
  type: 'station', name: 'The Zenith Exchange', p: ZENITH_POS, fac: 'civil',
  blurb: 'The Spindle’s premium terminal. Hangars, merchants and a gallery above Veyra.',
};
const METAL=0x242135, FLOOR=0x39354c, TRIM=0x86779b, VIOLET=0x792ce8, CYAN=0x35d9ef, CREAM=0xedeaf7, JADE=0x42685b, IVORY=0xe3debd, WARM=0xffefd2;
export const ZENITH_POINTS=Object.freeze({
  ...COMMERCIAL_POINTS,...HUB_POINTS,...ZENITH_LANDMARK_POINTS, arrival:[0,0,-70], lowerLift:[35,0,-65], upperLift:[35,12,-65],
  games:[0,12,-45],
  sandbox:[0,12,-70], suite:[-34,12,-71], hangar:[-20,0,30],
});
export const zenithPoint = name => V3(...ZENITH_POINTS[name]).add(V3(...ZENITH_POS));
export const zenithContains = p => {const x=p.x-ZENITH_POS[0],y=p.y-ZENITH_POS[1],z=p.z-ZENITH_POS[2];return (Math.abs(x)<46&&z>-88&&z<88&&y>=-2&&y<26)||marketContains(x,y,z)||hubContains(x,y,z);};
export const ZENITH_SHOPS=Object.freeze([
  {id:'s_zenith_provisions', name:'Arrival Provisions', spec:'general', faction:'traders', stock:[['steam_bun',8],['medkit',4],['night_coffee',4]], buys:['food','drink','medical'], keeper:'Arrival steward', point:'provisions'},
  {id:'s_zenith_outfitter', name:'Gallery Outfitters', spec:'outfitter', faction:'traders', recipes:['coil_mod','gel','up_pack'], stock:[['cool_gel',6],['pulse_cell',6],['gun_coil',3]], buys:['weapon','component'], services:['craft','upgrade'], keeper:'Outfitter', point:'outfitter'},
  {id:'s_zenith_salvage', name:'Tether Salvage Exchange', spec:'salvage', faction:'traders', recipes:['press_plate','medkits','cells'], stock:[['scrap',12],['circuit',4],['repair_kit',3]], buys:['salvage','material','component'], services:['craft'], keeper:'Salvage clerk', point:'salvage'},
  {id:'s_zenith_atelier', name:'Violet Atelier', spec:'boutique', faction:'traders', stock:[['look_orchid',1],['soft_soles',1],['reed_charm',1]], buys:['collectible','apparel','trinket'], keeper:'Atelier attendant', point:'atelier'},
  ...MARKET_SHOPS,
  {id:'s_zenith_dining', name:'Horizon Table', spec:'food', faction:'traders', stock:[['saltroot_stew',6],['glass_candy',8],['bitterleaf',6]], buys:['food','drink'], services:['food'], keeper:'Dining host', point:'dining'},
]);
export function zenithKeeperPoint(d){
  const p=zenithPoint(d.point);
  const bay=RETAIL_BAYS.find(b=>b.point===d.point);
  return bay?p.add(V3(bay.side*3,0,-2)):p.add(V3(0,0,-4));
}
export const zenithKeeperYaw=d=>-(RETAIL_BAYS.find(b=>b.point===d.point)?.side||0)*Math.PI/2;
export const ZENITH_ALL_SHOPS=Object.freeze([...ZENITH_SHOPS,...ZENITH_PUBLIC_SHOPS]);
export const zenithMerchant = d => ({...d, who:d.id, zone:'space',place:ZENITH_ID,world:'veyra',mul:1.15,purse:900,spot:zenithPoint(d.point).toArray(),stall:true});
// No duplicate world meshes: one shared lit mesh and one shared glow mesh, plus a few fixed panes.
export function buildZenith() {
  const k=new Kit(), boxes=[];
  const box=(x,y,z,w,h,d,c,solid=true) => {
    k.box(x,y,z,w,h,d,c,{flat:true});
    if(solid) boxes.push({x0:x-w/2,x1:x+w/2,y0:y-h/2,y1:y+h/2,z0:z-d/2,z1:z+d/2});
  };
  const glow=(x,y,z,w,h,d,c=CYAN)=>k.box(x,y,z,w,h,d,c,{glow:1.4});
  // Dock bay opens toward +z. Existing docking computer targets a 90m mouth.
  box(0,-1,0,92,2,176,ZENITH_DECK_STYLE.exchange.floor); box(0,27,0,92,2,176,METAL);
  // Original former-yard silhouette: stepped crown, twin service towers,
  // warm-dark structural plates and violet navigation bands. Never touches
  // the forward bay mouth, dock pads or Spindle market flight corridor.
  box(0,32,-44,80,8,44,METAL);box(0,40,-45,48,8,30,TRIM);box(0,48,-45,26,8,21,METAL);
  glow(0,44.1,-58,44,.5,.35,VIOLET);glow(0,52.2,-45,20,.35,16,CYAN);
  for(const x of [-36,36]){box(x,40,1,12,24,26,METAL);box(x,54,1,8,4,20,TRIM);glow(x,56.1,1,7,.25,18,VIOLET);}
  for(const x of [-44,44])for(const z of [-64,-21,37,69]){box(x,-4,z,8,6,8,METAL);glow(x,-7.05,z,6,.1,6,CYAN);}

  box(-46,13,53,2,26,70,METAL); box(46,13,53,2,26,70,METAL);
  box(0,25,88,92,4,2,METAL); // lintel, not a blocking wall
  for (const x of [-22,22]) {
    box(x,.025,54,36,.05,32,TRIM,false);
    for(const side of [-1,1]) glow(x+side*17,.06,54,.45,.06,32);
  }
  // Doorway between hangar and promenade.
  for(const x of [-32,32]) box(x,6,18,28,12,2,METAL);
  box(0,10,18,36,4,2,METAL);
  // Ground floor open passage, retail counters on the outer walls.
  box(0,-1,-88,92,2,2,METAL); box(0,13,-88,92,26,2,METAL);
  for(const x of [-46,46]) {
    if(x<0)box(x,6,-35,2,12,106,METAL);
    else {box(x,6,-57,2,12,62,METAL);box(x,6,5,2,12,26,METAL);box(x,9,-17,2,6,18,METAL);}
    // Gallery panes have collision but the planet shows through them.
    box(x,12.5,-44,2,1,88,JADE);
    box(x,24,-44,2,4,88,IVORY);
    for(const z of [-86,-65,-44,-23,-2]) box(x,18,z,2,12,1.2,IVORY);
    boxes.push({x0:x-.4,x1:x+.4,y0:13,y1:22,z0:-87,z1:-1});
  }
  // Upper gallery floor + parapet + lift access. Upper and lower share x/z.
  // Atrium: preserve the side floors and central lift/game routes; a framed
  // central opening gives the arrival hall an actual two-storey sightline.
  for(const x of [-27,27])box(x,11,-35,38,2,106,ZENITH_DECK_STYLE.crown.floor);
  box(0,11,-49,16,2,78,ZENITH_DECK_STYLE.crown.floor);box(0,11,14,16,2,8,ZENITH_DECK_STYLE.crown.floor);
  for(const x of [-8,8]){box(x,13.5,0,.5,3,20,JADE);glow(x,15.05,0,.45,.1,20,WARM);}
  for(const z of [-10,10])box(0,13.5,z,16,3,.5,JADE);
  for(const x of [-5,5])glow(x,24,0,.4,.35,16,WARM);

  box(0,12.5,18,92,1,2,METAL);
  for(const x of [-30,30]) {
    box(x,13,-44,18,2,4,JADE); glow(x,14.05,-44,16,.1,.4,WARM);
  }
  // Lounge seating and entertainment tables outside main walking corridor.
  for(const x of [-17,22]) {box(x,12.6,-74,10,1.2,3,JADE);box(x,13.3,-75.8,10,1.4,.8,IVORY);}
  // A private berth off the upper promenade; doorway is a true walkable opening.
  box(-22,18,-74,1,12,28,JADE);
  box(-41,18,-60,10,12,1,JADE);box(-26,18,-60,8,12,1,JADE);
  box(-34,21,-60,8,6,1,IVORY);
  box(-34,12.65,-82,7,1.3,7,JADE);box(-34,13.35,-83,6,.3,4,CREAM);
  for(const z of [-31,-48]) {box(0,12.6,z,6,1.2,3,JADE);glow(0,13.25,z,5,.1,2,WARM);}
  for(const y of [0,12]) {
    box(35,y+1.6,-73,9,3.2,1,METAL); glow(35,y+3.3,-72.4,8,.25,.1);
    for(const x of [-42,42]) glow(x,y+3,-55,.25,.25,36,y===12?WARM:CYAN);
  }
  // Enclosed arrival portal and short physical bridge to the original Spindle hub.
  // The hub remains a structural/traffic model, not a path into its solid collision box.
  commercialGeometry(box,glow);hubGeometry(box,glow,b=>boxes.push(b));
  zenithArchitecture(k,HUB_DISTRICTS);pavilionGeometry(k,box,glow);boxes.push(...ZENITH_FURNISHING_BOXES,...zenithInteriorBoxes());
  const fore=k.build({mat:zenithDeckMaterial,cast:false,receive:false,pack:true}), aft=new THREE.Group();
  const paneMat=new THREE.MeshBasicMaterial({color:CYAN,transparent:true,opacity:.09,depthWrite:false,side:THREE.DoubleSide});
  for(const x of [-46,46]) {const pane=new THREE.Mesh(new THREE.PlaneGeometry(86,9),paneMat);pane.rotation.y=Math.PI/2;pane.position.set(x,17.5,-44);fore.add(pane);}
  const pos=[],idx=[];for(const x of [-44,44]){const i=pos.length/3;pos.push(x,62,-85,x,62,13,x,68,13,x,68,-85);idx.push(i,i+1,i+2,i,i+2,i+3);}
  const windows=new THREE.BufferGeometry();windows.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));windows.setIndex(idx);fore.add(new THREE.Mesh(windows,paneMat));
  fore.add(commercialCanopy(paneMat),commercialSigns());
  for(const [x0,x1,z0,z1] of [[-420,134,205,224],[116,134,-17,205],[46,125,-26,-8]])boxes.push({x0,x1,y0:12,y1:12.2,z0,z1});

  // Foot-only bay field prevents an accidental walk into vacuum without blocking ships.
  boxes.push({x0:-46,x1:46,y0:0,y1:25,z0:88,z1:89,foot:true});
  const nodes=[...RETAIL_BAYS.map(({side,z})=>[side*24,z]),[-32,45],[-15,38],[0,35],[18,35],[32,46],[0,12],[0,-5],[0,-25],[0,-48],[0,-65],[20,-60],[-20,-60],[-20,0],[20,0],[20,-17],[39,-17],[80,-17],[125,-17],...[25,65,105,145,185,215].map(z=>[125,z]),...Array.from({length:14},(_,i)=>[110-i*38,215])];
  return {fore,aft,boxes,r:480,length:176,subs:[],dock:{mouth:[0,12,88],floorY:0,pads:[[0,0,54],[-23,0,54]],spots:{},nodes}};
}
// A station-owned transit link moves the player's active hull with them as freight;
// choose the actual anchored pad on arrival, never an unregistered zone or arbitrary coordinates.
export function chooseZenithSurfaceNode(base,nodes,occupied,blocked){
  const a=base.spots.spawn;
  return nodes.filter(n=>{
    const p=V3(...n),d=p.distanceTo(a);
    return d>=10&&d<=75&&!blocked(p)&&occupied.every(q=>p.distanceTo(q)>5)&&base.pads.every(q=>p.distanceTo(q)>16);
  }).sort((n,m)=>V3(...n).distanceTo(a)-V3(...m).distanceTo(a))[0]||null;
}
export function zenithTransitDecision({zone,mode,heat,busy,prologue,orbitUnlocked,worldAccess},dest) {
  const descending=zone==='space'&&dest==='anchorage';
  const validLeg=descending||(zone==='city'&&dest===ZENITH_ID);
  return worldAccessDecision(worldAccess,SPINDLE_ACCESS_KEY,{
    technical: mode==='foot'&&!prologue&&!busy&&!(heat>=1)&&validLeg,
    technicalWhy:'Spindle cabin unavailable during pursuit, active jobs, the historical tutorial or from this location.',
    progression:!!orbitUnlocked,
    progressionWhy:'Complete your first orbital flight to use the Spindle cabin in Campaign Progression.',
    continuation:descending,
  });
}
export const zenithTransitAllowed = (state,dest) => zenithTransitDecision(state,dest).ok;

// Zenith's original mouth faces the Spindle market row. The registered
// autopilot climbs above its 26m canopy before crossing it, with unchanged
// approach mouth, pads and non-Zenith flight paths.
const crossesShell=(a,b)=>{const c=V3(...SHELL.center).add(V3(...ZENITH_POS)),d=b.clone().sub(a),t=Math.max(0,Math.min(1,c.clone().sub(a).dot(d)/(d.lengthSq()||1)));return a.clone().addScaledVector(d,t).distanceTo(c)<SHELL.R+32;};
export function zenithFlightPath(v,pl,depart){
  const at=(x,y,z)=>V3(ZENITH_POS[0]+x,ZENITH_POS[1]+y,ZENITH_POS[2]+z);
  const m=pl.mouth,p=pl.pads[0],near=at(0,12,118),above=at(0,65,151),far=at(0,65,418);
  if(depart)return [v.pos.clone(),V3(v.pos.x,v.pos.y+5,v.pos.z),m.clone(),near,above,far];
  const close=Math.abs(v.pos.x-m.x)<20&&v.pos.z>=m.z&&v.pos.z<near.z+20&&v.pos.y>=at(0,2,0).y&&v.pos.y<=at(0,24,0).y;
  const center=at(...SHELL.center), radial=v.pos.clone().sub(center).setY(0), standOff=SHELL.R+150, retreat=[];
  // Never climb through the underside or keel. From a low position inside the
  // shell's projected footprint, first move outward at the same altitude.
  // On the tether side retreat forwards/backwards instead of across its hub.
  let approach=v.pos.clone();
  if(!close&&v.pos.y<center.y&&radial.length()<standOff){
    if(radial.x<0)radial.set(0,0,Math.sign(radial.z)||-1);
    else if(radial.lengthSq()<1e-8)radial.set(0,0,1);
    radial.normalize();
    approach=v.pos.clone().addScaledVector(radial,standOff);
    // A collinear intermediate keeps the smoothed flight curve level until
    // well outside the station before it turns into the climb.
    retreat.push(v.pos.clone().lerp(approach,.5),approach);
  }
  const level=V3(approach.x,Math.max(approach.y,far.y),approach.z),lead=at(0,65,275);
  // From behind or beside the station the straight run to the lead-in crosses the sphere: go over its mast instead.
  const over=!close&&crossesShell(level,lead)?[V3(approach.x,Math.max(approach.y,at(0,240,0).y),approach.z),at(0,240,60)]:[];
  const head=close?[v.pos.clone()]:[v.pos.clone(),...retreat,...(over.length?over:[level]),lead,above];
  return [...head,near,m.clone(),V3(p.x,p.y+v.D.rest+2,p.z+3),V3(p.x,p.y+v.D.rest,p.z)];
}
