import { paintDesert as orbitalPaint } from './planet-art.js';
import { createLocalGlobe } from './celestial-view.js';
import {GREEN} from './khgreen-data.js';
import './kharuun-carry-catalog.js';
import './kharuun-green-catalog.js';
import {LIVE} from './kharuun-catalog.js';
import {ASHWATER} from './khashwater.js';
import { FRONTIER } from './khfrontier-data.js';
// Kharuun, the desert frontier world: the one thing main.js imports to use it. Routing, chart, places and orbit;
// everything that exists only while the surface is mounted is in kharuun-runtime.js.
import * as THREE from 'three';
import { G, V3 } from './core.js';
import { height, noise, SITES, KPOS, KR, KTOP, fence, ROADS, MESAS } from './khland.js';
import { REACH_SITES as REACH } from './khreach-data.js';
import './khrover.js';
import {tierGroundMap} from './vehicle-tier-ground.js';
import { registerPlanet } from './universe.js';
import { registerPlanetRuntime } from './planet-package.js';
import { KHARUUN_SURFACE_ASSET_IDS } from './kharuun-asset-catalog.js';
import { KHARUUN_VARIANTS } from './regional-asset-variants.js';
import { kharuunGround } from './mapdata.js';
import { populate,linkNodes } from './crowd.js';
import { KHARUUN_ORBIT, registerKharuunOrbit } from './kharuun-orbit.js';
import { registerWaterlineOperation, waterline, WATERLINE_COMMANDER, waterlineCommanderPosition } from './kharuun-operation.js';

const surface = registerPlanetRuntime('kharuun', {
  modules: {
    runtime: s => import(`./kharuun-runtime.js${s}`),
    scene: s => import(`./khscene.js${s}`),
  },
  assets: KHARUUN_SURFACE_ASSET_IDS, variants: KHARUUN_VARIANTS,
});
export const kharuunSurfaceAssetUsage = surface.usage, openKharuunSurfaceCatalog = surface.openCatalog;
const center = V3(KPOS.x, KPOS.y, KPOS.z);
registerPlanet({
  id: 'kharuun', name: 'Kharuun', zone: 'kharuun', orbit: KHARUUN_ORBIT, top: KTOP, terrain: height, fence, localSky: true, flightHandles: false,
  center, entryRadius: KR + 500, point: center, skipRadius: KR + 900,
  orbitArrival: V3(KPOS.x, KPOS.y, KPOS.z + KR + 1550),
  body: { x: KPOS.x, z: KPOS.z, r: KR, color: 'rgba(214,170,110,.42)' },
  celestial: { position: center, radius: KR, air: [.86, .62, .42], dusk: [.82, .3, .14], glow: [1.1, .7, .36], paint: paintKharuun },
  blurb: 'A dry frontier world. Skip to the edge of the air, then dive.',
  load: surface.load, unload: surface.unload, regions, chart,
  campaign: surface.campaign, relight: (...a) => surface.relight(...a) ?? 1,
  arrive({ v, e, changeZone, banner }) {
    changeZone('kharuun');
    const kp = pad();
    // Start south of the settlement facing the surface approach. The
    // player remains aboard and has the full normal flight controls.
    v.pos.set(kp.x, KTOP - 250, kp.z + 500);
    e.x = -.4; e.y = 0;
    G.last = 'ashwater'; G.lastZone = 'kharuun';
    banner('Kharuun', 'Ashwater, and the wide dry country around it');
  },
  depart({ v, e, changeZone, banner }) {
    changeZone(KHARUUN_ORBIT);
    v.pos.set(KPOS.x, KPOS.y, KPOS.z + KR + 1500);
    e.x = Math.max(e.x, .3);
    banner('Kharuun orbit', 'Dust, and a long way down');
  },
});
// The planet's surface, banded sand and dark basins: it colours the globe in its own orbit and the disc seen from
// other worlds, both lit by the one star. Returns the little night light of a few frontier settlements.
const greenDark=new THREE.Color(0x536b43),greenLight=new THREE.Color(0x8d9c5a),greenColor=new THREE.Color();
function paintKharuun(x,y,z,c,detailed=true){
 const light=orbitalPaint(x,y,z,c);
 // The existing ochre desert remains the world identity. A narrow,
 // unmistakably spring-fed green watershed follows one original local
 // geological bowl rather than importing an Earth continent.
 const a=x*.69+y*.49+z*.53,b=x*.24-y*.85+z*.47;
 const creek=(1-Math.min(1,Math.abs(b*.81+Math.sin(a*13)*.055)*11));
 const gate=Math.max(0,Math.min(1,(a-.88)*11)),g=creek*gate;
 if(detailed){
  // Below the existing broad mineral basins, wind-aligned dune crests and
  // eroded rock channels give the actual arrival globe a finer scale cue.
  // Only reflectance varies; the original desert, water and light fields stay.
  const along=x*.72+y*.37-z*.59,cross=x*.29-y*.91+z*.28;
  const warp=Math.sin(cross*14+along*5)+.43*Math.sin(along*21-cross*12);
  const phase=along*64+warp*3.2;
  const dune=.7*Math.sin(phase+.35*Math.sin(phase))+.3*Math.sin(phase*1.43+Math.sin(cross*17));
  const cuts=Math.sin(cross*48+Math.sin(along*19)*2.5+warp*1.8);
  const dryWeight=.5+.5*Math.sin(cross*8+along*11+.6*warp);
  const sandShade=1+(.18+.25*dryWeight)*dune*.80+.115*(1-dryWeight)*cuts;
  c.multiplyScalar(1+(sandShade-1)*(1-g));
 }
 if(g>.01){const t=.65+.35*Math.sin(x*91+z*73+y*45);c.lerp(greenColor.copy(greenDark).lerp(greenLight,t),g*.88);}
 return light+g*.12;
}
// The active approach disc is much larger than its remote sibling. Its
// local texture now reaches the remote High width and is still lazy/disposed.
paintKharuun.orbitalArt=Object.freeze({width:512,localDetail:Object.freeze({relief:1.25,grain:.55,clouds:Object.freeze([.33,.32,2,.0022]),color:0xedd0a4})});
function globe(quality,paint=paintKharuun){return createLocalGlobe(KR,center,{paint,air:[.86,.62,.42],dusk:[.82,.3,.14],glow:[1.1,.7,.36]},quality);}
// The film owns this globe and shares it between its two views. Preserve
// its exact original paint, 256px map and geometry (no approach-map preload).
const paintKharuunFilm=(x,y,z,c)=>paintKharuun(x,y,z,c,false);
export function makeKharuunBackdrop() {
  const backdrop = globe(undefined,paintKharuunFilm); backdrop.position.set(0, 0, 0); return backdrop;
}
registerKharuunOrbit(globe, { populate });   // own orbit globe; shared sky draws remote planets
registerWaterlineOperation();

export const pad = () => V3(SITES.pad.x, 0, SITES.pad.z);
export const spawn = () => V3(SITES.spawn.x, 0, SITES.spawn.z);

function chart() {
  const places = [['ashwater', 'Ashwater', 'The spaceport, the well and the people.', SITES.well], ['wreck', 'The Broken Back', 'A hauler that came down in two pieces.', SITES.wreck], ['mast', 'Condenser Mast', 'A water tower with a Dominion meter on it.', SITES.mast], ['needle', 'The Needle', 'A rock spire with a listening dish.', SITES.needle], ['wells', 'Verdant Wells', 'Terraces, flumes and a steward who counts every drop.', SITES.wells], ['tap', 'The North Weir', 'The end of the north canal, where the water goes missing.', SITES.tap], ['reach','Forgotten Reach','The Wind Ledger and its ancient stone courts.', REACH.square], ...FRONTIER.map(r=>[r.id,r.name,r.blurb,r.square])].map(([id, name, blurb, q]) => { const y = height(q.x, q.z); return { id, name, x: q.x, z: q.z, y, layer: 'surface', blurb, kind: 'place', p: V3(q.x, y, q.z) }; });
  const ir=FRONTIER.find(r=>r.id==='irongrave'),x=ir.x-24,z=ir.z+40,y=height(x,z);places.push({id:'irongrave-reclamation',name:'Public Reclamation Hall',blurb:'The yard stores sorted fittings for public maintenance.',x,y,z,layer:'surface',kind:'place',noTaxi:true,p:V3(x,y,z)});
  const gl=FRONTIER.find(r=>r.id==='glass'),gx=gl.x+42,gz=gl.z+39,gy=height(gx,gz);places.push({id:'glass-sorting-shelter',name:'Salvage Sorting Shelter',blurb:'Returned fragments are sorted and recorded before collection.',x:gx,y:gy,z:gz,layer:'surface',kind:'place',noTaxi:true,p:V3(gx,gy,gz)});
  const rd=FRONTIER.find(r=>r.id==='redscar'),rx=rd.x+39,rz=rd.z-33,ry=height(rx,rz);places.push({id:'redscar-wash-shelter',name:'Public Wash Watch Shelter',blurb:'A shaded public pause for local road conditions.',x:rx,y:ry,z:rz,layer:'surface',kind:'place',noTaxi:true,p:V3(rx,ry,rz)});
  const [ox,oz]=ASHWATER.services.find(s=>s.kind==='board').wall,oy=height(ox,oz);places.push({id:'ashwater-crew-office',name:'Water Crew Office',blurb:'The daily upkeep round for Ashwater\'s pumps and tanks.',x:ox+2.7,y:oy,z:oz,layer:'surface',kind:'place',noTaxi:true,p:V3(ox+2.7,oy,oz)});
  for(const q of GREEN){const p=V3(q.x,q.y,q.z);places.push({id:q.id,name:q.name,blurb:q.blurb,x:p.x,y:p.y,z:p.z,p,layer:'surface',kind:'place',noTaxi:true});}
  // The important-NPC map supplies this contact once its registered handle
  // is available. Keep the dispatch discoverable on older map builds too.
  if (G.flags.kharuun?.step >= 5 && !G.handles?.some(h => h.zone === 'kharuun' && h.mapNpc?.id === 'hadda')) {
    const p = waterlineCommanderPosition();
    places.push({ id: 'waterline-commander', name: WATERLINE_COMMANDER, x: p.x, y: p.y, z: p.z, p,
      layer: 'surface', kind: 'place', noTaxi: true, blurb: 'Ashwater well. Ask about the water convoy.' });
  }
  const air = waterline.airContact();
  if (air) places.push(air);
  const battle = waterline.marker('kharuun');
  if (battle && !['Ashwater launch pad', WATERLINE_COMMANDER].includes(battle.label)) places.push({ ...battle, id: 'waterline-mast', name: battle.label,
    x: battle.pos.x, y: battle.pos.y, z: battle.pos.z, p: battle.pos, layer: 'surface', kind: 'place', noTaxi: true });
  const rover = LIVE.rover;
  if (rover?.parked) places.push({ id: 'ground:dustrunner', name: 'Your Dustrunner', x: rover.pos.x, y: rover.pos.y,
    z: rover.pos.z, layer: 'surface', blurb: 'Your parked ground vehicle.', kind: 'place', noTaxi: true, p: rover.pos.clone() });
  places.push(...tierGroundMap());
  return { places, geo: { ground: kharuunGround(), roads: ROADS, mesas: MESAS.map(m => ({ x: m.x, z: m.z, r: m.tiers[0][0] })) } };
}

function regions() {
  const place = (id, name, blurb, pos, pad, spawn, seed) => ({
    id, name, blurb, zone: 'kharuun', x: pos.x, y: pos.y, z: pos.z, pos,
    pads: [pad], spots: { spawn }, nodes: [], links: [], boxes: [], npcs: [], lamps: [], seed,
  });
  const kp = pad();
  return [
    place('ashwater', 'Ashwater', 'A frontier spaceport on a thirsty world.', kp.clone(), kp, spawn(), 909),
    place('wells', 'Verdant Wells', 'Terraced farms fed by one spring, and the steward who counts the water.',
      V3(SITES.wells.x, 0, SITES.wells.z), V3(SITES.wpad.x, 0, SITES.wpad.z), V3(SITES.wspawn.x, 0, SITES.wspawn.z), 910),
    place('reach', 'Forgotten Reach', 'Wind Ledger keepers, survey records and old stone under the dunes.',
      V3(REACH.square.x,0,REACH.square.z),V3(REACH.pad.x,0,REACH.pad.z),V3(REACH.spawn.x,0,REACH.spawn.z),911),
    ...FRONTIER.map((r,i)=>place(r.id,r.name,r.blurb,V3(r.x,0,r.z),V3(r.pad.x,0,r.pad.z),V3(r.spawn.x,0,r.spawn.z),912+i)),
    ...GREEN.map((r,i)=>({...place(r.id,r.name,r.blurb,V3(r.x,r.y,r.z),V3(r.pad.x,r.y,r.pad.z),V3(r.spawn.x,r.y,r.spawn.z),920+i),reach:68})),
  ];
}
