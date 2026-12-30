import { paintDesert as orbitalPaint } from './planet-art.js';
import { createLocalGlobe } from './celestial-view.js';
import {GREEN} from './khgreen-data.js';
import './kharuun-catalog.js';
import {createGreenCampaign} from './khgreen-campaign.js';
import { FRONTIER } from './khfrontier-data.js';
import { createAct45 } from './khact45.js';
// Kharuun, the desert frontier world: the one thing main.js imports to use it. Builds the ground scene and its story
// lazily on arrival, tears both down on departure, and answers the handful of questions the engine needs about it.
import * as THREE from 'three';
import { G, V3 } from './core.js';
import { roots, addProvider, setFloor } from './world.js';
import { height, noise, SITES, KPOS, KR, KTOP, fence, ROADS, MESAS } from './khland.js';
import { createStory } from './khstory.js';
import { createAct3 } from './khact3.js';
import { REACH_SITES as REACH } from './khreach-data.js';
import { createAct2 } from './khact2.js';
import { enterRover, removeVehicle } from './player.js';
import { makeOwnedGround, recallOwnedGround } from './ground.js';
import { claimGround, groundRecord } from './vehicle-state.js';
import { ROVER_HOME } from './khrover.js';
import {createTierGroundDealer,tierGroundMap} from './vehicle-tier-ground.js';
let tierGroundDealer=null;
import { registerPlanet, registerZoneRuntime } from './universe.js';
import { acquireRegional } from './asset-library.js';
import { KHARUUN_VARIANTS } from './regional-asset-variants.js';
import { placeAssets } from './asset-places.js';
import { buildingSite, ASHWATER_HAB, KHARUUN_OPEN_PLACES } from './kharuun-buildings.js';
import { kharuunGround } from './mapdata.js';
import { ui } from './ui.js';
import { populate,linkNodes } from './crowd.js';
import { KHARUUN_ORBIT, registerKharuunOrbit } from './kharuun-orbit.js';

let boxes = [], scene = null, story = null, act2 = null, act3 = null, act45 = null, greenCampaign=null, built = false, rover = null, boardHandle = null, recallHandle = null;
const ROVER_OWNER = { planet: 'kharuun', id: 'dustrunner' };
let removeBoxes, removeFloor, models = null, habitat = null;

// The story modules register save records, so they load with the game. The
// scene code is fetched on the first descent, or behind the prologue briefing.
let buildScene = null;
const runtime = registerZoneRuntime('kharuun', async attempt => {
  ({ buildScene } = await (attempt ? import(`./khscene.js?vb-retry=${attempt}`) : import('./khscene.js')));
  return { load: ensureBuilt, unload: teardown };
});
const center = V3(KPOS.x, KPOS.y, KPOS.z);
registerPlanet({
  id: 'kharuun', name: 'Kharuun', zone: 'kharuun', orbit: KHARUUN_ORBIT, top: KTOP, terrain: height, fence, localSky: true, flightHandles: false,
  center, entryRadius: KR + 500, point: center, skipRadius: KR + 900,
  orbitArrival: V3(KPOS.x, KPOS.y, KPOS.z + KR + 1550),
  body: { x: KPOS.x, z: KPOS.z, r: KR, color: 'rgba(214,170,110,.42)' },
  celestial: { position: center, radius: KR, air: [.86, .62, .42], dusk: [.82, .3, .14], glow: [1.1, .7, .36], paint: paintKharuun },
  blurb: 'A dry frontier world. Skip to the edge of the air, then dive.',
  load: runtime.load, unload: runtime.unload, regions, chart,
  campaign: { update, objective, marker }, relight,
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
function paintKharuun(x,y,z,c){
 const light=orbitalPaint(x,y,z,c);
 // The existing ochre desert remains the world identity. A narrow,
 // unmistakably spring-fed green watershed follows one original local
 // geological bowl rather than importing an Earth continent.
 const a=x*.69+y*.49+z*.53,b=x*.24-y*.85+z*.47;
 const creek=(1-Math.min(1,Math.abs(b*.81+Math.sin(a*13)*.055)*11));
 const gate=Math.max(0,Math.min(1,(a-.88)*11)),g=creek*gate;
 if(g>.01){const t=.65+.35*Math.sin(x*91+z*73+y*45);c.lerp(greenColor.copy(greenDark).lerp(greenLight,t),g*.88);}
 return light+g*.12;
}
function globe(quality){return createLocalGlobe(KR,center,{paint:paintKharuun,air:[.86,.62,.42],dusk:[.82,.3,.14],glow:[1.1,.7,.36]},quality);}
// The film owns this globe and shares it between its two views.
export function makeKharuunBackdrop() {
  const backdrop = globe(); backdrop.position.set(0, 0, 0); return backdrop;
}
registerKharuunOrbit(globe, { populate });   // own orbit globe; shared sky draws remote planets

export const pad = () => V3(SITES.pad.x, 0, SITES.pad.z);
export const spawn = () => V3(SITES.spawn.x, 0, SITES.spawn.z);

function chart() {
  const places = [['ashwater', 'Ashwater', 'The spaceport, the well and the people.', SITES.well], ['wreck', 'The Broken Back', 'A hauler that came down in two pieces.', SITES.wreck], ['mast', 'Condenser Mast', 'A water tower with a Dominion meter on it.', SITES.mast], ['needle', 'The Needle', 'A rock spire with a listening dish.', SITES.needle], ['wells', 'Verdant Wells', 'Terraces, flumes and a steward who counts every drop.', SITES.wells], ['tap', 'The North Weir', 'The end of the north canal, where the water goes missing.', SITES.tap], ['reach','Forgotten Reach','The Wind Ledger and its ancient stone courts.', REACH.square], ...FRONTIER.map(r=>[r.id,r.name,r.blurb,r.square])].map(([id, name, blurb, q]) => { const y = height(q.x, q.z); return { id, name, x: q.x, z: q.z, y, layer: 'surface', blurb, kind: 'place', p: V3(q.x, y, q.z) }; });
  const ir=FRONTIER.find(r=>r.id==='irongrave'),x=ir.x-24,z=ir.z+40,y=height(x,z);places.push({id:'irongrave-reclamation',name:'Public Reclamation Hall',blurb:'The yard stores sorted fittings for public maintenance.',x,y,z,layer:'surface',kind:'place',noTaxi:true,p:V3(x,y,z)});
  const gl=FRONTIER.find(r=>r.id==='glass'),gx=gl.x+42,gz=gl.z+39,gy=height(gx,gz);places.push({id:'glass-sorting-shelter',name:'Salvage Sorting Shelter',blurb:'Returned fragments are sorted and recorded before collection.',x:gx,y:gy,z:gz,layer:'surface',kind:'place',noTaxi:true,p:V3(gx,gy,gz)});
  const rd=FRONTIER.find(r=>r.id==='redscar'),rx=rd.x+39,rz=rd.z-33,ry=height(rx,rz);places.push({id:'redscar-wash-shelter',name:'Public Wash Watch Shelter',blurb:'A shaded public pause for local road conditions.',x:rx,y:ry,z:rz,layer:'surface',kind:'place',noTaxi:true,p:V3(rx,ry,rz)});
  for(const q of GREEN){const p=V3(q.x,q.y,q.z);places.push({id:q.id,name:q.name,blurb:q.blurb,x:p.x,y:p.y,z:p.z,p,layer:'surface',kind:'place',noTaxi:true});}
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

function spawnRover() {
  claimGround(G.flags, ROVER_OWNER.planet, ROVER_OWNER.id, 'rover');
  rover = makeOwnedGround('rover', 'kharuun', ROVER_OWNER, ROVER_HOME);
  if (!rover) return;
  G.flags.kharuun.rover = true; // earlier format-2 saves still understand the key
  rover.rover = true;
  boardHandle = G.api.interact({ zone: 'kharuun', pos: rover.pos.clone(), r: rover.D.r * .7 + 2.6,
    label: 'Board the Dustrunner', f: () => enterRover(rover) });
  recallHandle = G.api.interact({ zone: 'kharuun', pos: V3(22, 0, -24), r: 3.3,
    label: 'Recall your ground vehicle', f: () => {
      if (recallOwnedGround(rover, ROVER_HOME)) { G.api.save(); ui.toast('Dustrunner returned to the yard.', 'good'); }
      else ui.toast('The yard is not clear yet.', 'info');
    } });
}
const hasRover = F => F.rover === true || groundRecord(G.flags, ROVER_OWNER.planet, ROVER_OWNER.id)?.type === 'rover';
function syncRoverPrompts() {
  if (!rover || !boardHandle || !recallHandle) return;
  if (rover.parked) boardHandle.pos.copy(rover.pos); else boardHandle.pos.set(1e6, 0, 1e6);
  if (rover.parked && Math.hypot(rover.pos.x - ROVER_HOME.pos[0], rover.pos.z - ROVER_HOME.pos[2]) > 8) recallHandle.pos.set(22, 0, -24);
  else recallHandle.pos.set(1e6, 0, 1e6);
}
export function ensureBuilt() {
  if (built) return; built = true;
  scene = buildScene(); roots.kharuun.add(scene.group); boxes = scene.boxes;
  removeBoxes = addProvider('kharuun', (x, z, r, out) => {
    for (const b of boxes) if (b.x1 > x - r && b.x0 < x + r && b.z1 > z - r && b.z0 < z + r) out.push(b);
  });
  removeFloor = setFloor('kharuun', height);
  const acquire = acquireRegional(KHARUUN_VARIANTS);
  models = placeAssets({ parent: roots.kharuun, zone: 'kharuun', rows: KHARUUN_OPEN_PLACES, ground: height, acquire });
  habitat = buildingSite(ASHWATER_HAB, { parent: () => roots.kharuun, ground: height, acquire }); habitat.load();
  greenCampaign=createGreenCampaign();
  act2 = createAct2(); act3 = createAct3(); act45=createAct45(); story = createStory({ hadda: () => {const prev=act3?.hadda() || act2?.hadda(), next=act45?.hadda();return next?{text:next.text,opts:[...next.opts,...(prev?.opts||[])]}:prev;} });
  for(const id of ['irongrave','glass','redscar']){const town=G.places.find(q=>q.zone==='kharuun'&&q.id===id);if(!town)continue;const r=FRONTIER.find(q=>q.id===id),nodes=[];for(let x=id==='redscar'?18:id==='glass'?12:-24;x<=(id==='redscar'?42:id==='glass'?42:12);x+=6)for(let z=id==='redscar'?-37:22;z<=(id==='redscar'?-13:46);z+=6){const a=r.x+x,b=r.z+z,y=height(a,b);if(!boxes.some(q=>a>=q.x0-.9&&a<=q.x1+.9&&b>=q.z0-.9&&b<=q.z1+.9&&q.y0<y+1.4&&q.y1>y+.1))nodes.push([a,y,b]);}town.nodes=nodes;town.links=linkNodes(nodes,boxes,13);town.folk=3;populate(town);}
  for(const r of GREEN){const t=G.places.find(q=>q.id===r.id&&q.zone==='kharuun');if(!t)continue;const nodes=[];for(let x=-18;x<=18;x+=6)for(let z=-8;z<=25;z+=6){const a=r.x+x,b=r.z+z,y=height(a,b);if(!boxes.some(q=>a>=q.x0-.85&&a<=q.x1+.85&&b>=q.z0-.85&&b<=q.z1+.85&&q.y0<y+1.4&&q.y1>y+.1))nodes.push([a,y,b]);}t.nodes=nodes;t.links=linkNodes(nodes,boxes,13);t.folk=3;populate(t);}
  const F = G.flags.kharuun ||= { step: 0 };
  tierGroundDealer=createTierGroundDealer();tierGroundDealer.update();
  if (hasRover(F)) { spawnRover(); syncRoverPrompts(); }
}
export function teardown() {
  if (!built) return; built = false;
  for(const p of G.places.filter(q=>q.zone==='kharuun')){p.people=[];p.nodes=[];p.links=[];}
  tierGroundDealer?.dispose();tierGroundDealer=null;
  removeBoxes(); removeFloor(); models?.dispose(); models = null; habitat?.unload(); habitat = null;
  greenCampaign?.dispose();greenCampaign=null;
  story?.dispose(); story = null; act2?.dispose(); act2 = null; act3?.dispose(); act3 = null; act45?.dispose(); act45=null; scene?.dispose(); scene = null; boxes = [];
  boardHandle?.remove(); boardHandle = null; recallHandle?.remove(); recallHandle = null; if (rover) { removeVehicle(rover); rover = null; }
}
export function update(dt, cam) {
  if (!built) return;
  models.update(dt, cam); habitat.update(dt, cam); scene.update(dt, cam, G.time, G.quality); scene.water.visible = G.flags.kharuun?.step >= 5; // the line runs again
  tierGroundDealer?.update();
  if (G.prologueActive) return; // the earlier relay scene owns progression, not today's local campaign
  story.update(dt); act2.update(dt); act3.update(dt); act45.update(dt);greenCampaign?.update(dt,cam);
  const F = G.flags.kharuun;
  if (hasRover(F) && (!rover || !G.vehicles.includes(rover))) { boardHandle?.remove(); recallHandle?.remove(); spawnRover(); }
  syncRoverPrompts();
}
// Sun, fog and sky for the hour; returns the exposure to use. Shares env (city.js) so day and night stay one clock.
export function relight(env, lights, scene3, low) { return built ? scene.light(env, lights, scene3, low) : 1; }
export function objective() { return built ? story.objective() || act2.objective() || act45.objective() || act3.objective() || greenCampaign?.objective() : null; }
export function marker() { return built ? story.marker() || act2.marker() || act45.marker() || act3.marker() || greenCampaign?.marker() : null; }
export function lamps() { return scene ? scene.lamps : []; }
