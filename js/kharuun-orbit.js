// An independent orbital environment for Kharuun. Places, docks and collision
// are registered at boot for save recovery and the shared hangar; hulls,
// activity meshes and handles mount for this orbit only.
import { G, THREE, V3, Kit, rng } from './core.js';
import { zoneRoot, addProvider } from './world.js';
import { createOrbitFacilities } from './orbit-stream.js';
import { registerOrbit } from './universe.js';
import { mountOrbitGlobe } from './celestial-view.js';
import { chartFacility, orbitalCapitalVisible } from './orbit-facilities.js';
import { createOrbitalOperations } from './orbital-activities.js';
import { createBoardingSite } from './orbital-boarding.js';
import { KPOS, KR } from './khland.js';
import { registerMerchant } from './merchants.js';
import { ui } from './ui.js';
import { operationStage, advanceOperation } from './orbital-ledger.js';
import { orbitDressing } from './orbit-dressing.js';
import { acquireRegional } from './asset-library.js';
import { KHARUUN_VARIANTS } from './regional-asset-variants.js';
import { KHARUUN_ORBIT_PLACES } from './khdressing.js';
import { buildingSite, COPPER_LEDGER_INTERIOR } from './kharuun-buildings.js';
import { note } from './journal.js';
import { createWitnessRoute, REFINERY } from './kharuun-orbit-survey.js';
import { addXp } from './rpg.js';
import { waterline } from './kharuun-operation.js';

export const KHARUUN_ORBIT = 'kharuun-orbit';
export const WAYSTATION_CONTACT = 'kharuun-waystation-contact';
const WAYSTATION_NAME = 'Kharuun waystation';
const WAYSTATION_NOTICE = 'No public docking or hangar service here. Working public counters are at Dry Measure, Copper Ledger and Sundial Works.';
// Identify the already-authored station from its exact hub placement. The
// chart marks a clear observation point above the docking arms, not a pad.
export function createWaystationContact(getPlaced) {
  const hub=KHARUUN_ORBIT_PLACES.find(row=>row.id==='station-hub');
  const center=V3(hub.at[0],hub.y,hub.at[1]), point=center.clone().add(V3(0,140,170));
  let handle=null;
  const recorded=()=>operationStage(G.flags,KHARUUN_ORBIT,WAYSTATION_CONTACT)===4;
  const inFlight=()=>!G.prologueActive&&G.zone===KHARUUN_ORBIT&&G.mode==='fly'&&G.player?.alive&&G.veh?.zone===KHARUUN_ORBIT&&G.veh.D?.space&&!G.crossing&&!G.skip;
  const visible=()=>!!getPlaced()?.group?.children.some(m=>m.visible&&m.userData.placementId==='station-hub'&&m.position.equals(center));
  const canRead=()=>inFlight()&&visible();
  function read(current){
    if(handle!==current||!canRead())return;
    if(G.veh.pos.distanceToSquared(point)>=90**2||G.veh.vel.length()>48)return ui.toast('Slow to 48 m/s or less within 90 m of the marked observation point.','info');
    if(recorded())return G.api.radio(WAYSTATION_NAME,WAYSTATION_NOTICE);
    if(!advanceOperation(G.flags,KHARUUN_ORBIT,WAYSTATION_CONTACT,'collect'))return;
    const {gained}=addXp(40,WAYSTATION_NAME);note(`${WAYSTATION_NAME}: observed the station exterior. ${WAYSTATION_NOTICE}`);
    G.api.save();ui.banner('Waystation observed',gained?`+${gained} XP · Public services elsewhere`:'Public services elsewhere');
  }
  function update(){if(handle){handle.zone=canRead()?KHARUUN_ORBIT:'';handle.label=recorded()?'Review waystation observation':'Observe the waystation';}}
  return {load(){if(handle)return;const current=G.api.interact({zone:'',pos:point.clone(),r:90,label:'Observe the waystation',f:()=>read(current)});handle=current;update();},update,
    unload(){handle?.remove();handle=null;},chart(){return{id:WAYSTATION_CONTACT,name:WAYSTATION_NAME,x:point.x,y:point.y,z:point.z,p:point.clone(),layer:'orbit',kind:'place',noTaxi:true,
      what:recorded()?'Observation recorded':'Observation point',blurb:`${recorded()?'Observation recorded in your journal.':'Approach the marked stand-off point in normal spaceflight; hold within 90 m at 48 m/s or less to observe.'} ${WAYSTATION_NOTICE}`};}};
}
const at = (x, y, z) => [KPOS.x + x, KPOS.y + y, KPOS.z + z];
const P = V3(...at(-1550, 420, 5600)), CENTER = V3(...at(0, 0, 0));
export const COPPER_STATION = 'copper-ledger';
const COPPER = V3(...at(-5300, 1000, 4300)), COPPER_FLOOR = COPPER.y - 49;
const COUNTER = V3(COPPER.x + 8, COPPER_FLOOR, COPPER.z - 59);
const ARCHIVE = V3(COPPER.x - 5, COPPER_FLOOR, COPPER.z - 68);
const copper = { blurb: 'Independent orbital exchange. Copper radiators shelter its public hangar, salvage shop and water-record desk.' };
registerMerchant({ id: 'copper_ledger_stores', who: 'copper_ledger_stores', name: 'Copper Ledger Stores', spec: 'orbital', place: COPPER_STATION,
  zone: KHARUUN_ORBIT, world: 'kharuun', spot: COUNTER.toArray(), faction: 'traders', mul: 1.03,
  purse: 1600, buys: ['material', 'component', 'salvage', 'utility'], stock: [['repair_kit', 5], ['shield_cell', 3], ['boost_charge', 4], ['circuit', 6], ['dock_resin', 5]], services: ['repair', 'craft'] });
const SUNDIAL=V3(...at(7550,1150,12500));
const sundial={blurb:'Public ore and water transfer works. A spindle station with a shipyard, supply counter and independent witness service.'};
registerMerchant({ id:'sundial_supply',who:'sundial_supply',name:'Sundial Supply',spec:'orbital',place:REFINERY,zone:KHARUUN_ORBIT,world:'kharuun',
  spot:[SUNDIAL.x-9,SUNDIAL.y-160,SUNDIAL.z+20-87],faction:'traders',mul:1.01,purse:1200,
  buys:['material','component','salvage','utility'], stock:[['repair_kit',4],['shield_cell',4],['boost_charge',3],['circuit',4]],services:['repair','craft'] });
const witnesses=createWitnessRoute(KHARUUN_ORBIT,at);
const wreck = { blurb: 'Disabled ore lighter. Its dark service bay is still pressurized; the cargo lockbox is inside.', noHangar: true };
const dry = { blurb: 'Free Traders water tender. Public hangar, independent contracts and local prospecting charts.',
  shipyard: { heron: { factor: .88, operation: [KHARUUN_ORBIT, 'water-manifest'] } } };
const ops = createOrbitalOperations({
  zone: KHARUUN_ORBIT,
  dock: 'dry-measure',
  counter: p => V3(p.pos.x - 6, p.y, p.pos.z - 59),
  desk: 'Dry Measure',
  contract: { id: 'water-manifest', title: 'Water Manifest', name: 'Spent Water Canister', p: at(-3600, 650, 8850) },
  sites: [
    { id: 'talc-seam', name: 'Talc Seam', p: at(3200, 240, 7450), verb: 'Core the Talc Seam', material: 'ore', units: 3, xp: 40, discovery: 'A bright mineral seam between two dust-bound fragments.' },
    { id: 'last-gauge', name: 'Last Gauge', p: at(4950, -250, 5120), verb: 'Read the Last Gauge', xp: 55, discovery: 'The old shipping gauge is still ticking without a receiver.' },
  ],
  reward: { credits: 850, xp: 120, faction: 'traders', standing: 3, module: 'surveyCradle' },
  briefing: 'Someone cut a licensed canister loose and sold the water twice. Bring us the manifest. We need the serial, not a fight.',
});

// A separate ordinary commercial dispatch, independent of the existing tender
// encounter or the local campaign. Progress stays in the shared orbital ledger.
const copperOps = createOrbitalOperations({
  zone: KHARUUN_ORBIT, dock: COPPER_STATION, desk: 'Copper Ledger',
  counter: p => V3(p.pos.x - 6, p.y, p.pos.z - 59),
  contract: { id: 'counterweight-manifest', title: 'Counterweight Manifest', name: 'Lost Ore Receipt', p: at(-7300, 900, 6200) },
  sites: [
    { id: 'copper-drift', name: 'Copper Drift', p: at(-6000, 500, 8300), verb: 'Survey Copper Drift', material: 'ore', units: 3, xp: 50, discovery: 'A broken stream of mineral fragments, catalogued by the station.' },
    { id: 'silent-hauler', name: 'Silent Hauler', p: at(-4100, 850, 2150), verb: 'Read the Silent Hauler log', xp: 65, discovery: 'An abandoned cargo frame. Its receipt lists three separate water consignments.' },
    { id: 'relay-clock', name: 'Relay Clock', p: at(-1700, 1300, 10600), verb: 'Read the Relay Clock', xp: 50, discovery: 'An ordinary transit witness clock, still registering receipts in orbital time.' },
  ],
  reward: { credits: 620, xp: 100, faction: 'traders', standing: 2 },
  briefing: 'A mining charter lost its ore receipt. Dry Measure has its own accounts; we need ours returned before the next loading window.',
});

function industrialField() {
  const group = new THREE.Group(), random = rng(68104); group.name='Kharuun industrial field';
  const rocks = [];
  // Fixed sparse fragments leave the marked seam and all approaches clear.
  for (let i = 0; i < 36; i++) {
    const a = i * Math.PI * 2 / 36, distance = 410 + random() * 680;
    const [x,y,z] = at(-6000 + Math.cos(a) * distance, 500 + (random() - .5) * 410, 8300 + Math.sin(a) * distance);
    const r=12+random()*38;
    // Reject fragments that could obstruct the chart's +Z recovery approach,
    // including its side clearance; never route through a generated boulder.
    if (Math.abs(x-(KPOS.x-6000))<140+r && z>=KPOS.z+8300-r && z<=KPOS.z+9000+r) continue;
    rocks.push({x,y,z,r});
  }
  const geo = new THREE.IcosahedronGeometry(1, 1), mat = new THREE.MeshStandardMaterial({ color:0x8b7260, roughness: 1, flatShading:true });
  const mesh = new THREE.InstancedMesh(geo, mat, rocks.length), dummy = new THREE.Object3D();
  rocks.forEach(({x,y,z,r},i)=>{dummy.position.set(x,y,z);dummy.rotation.set(random()*3,random()*3,random()*3);dummy.scale.set(r,r*.72,r*1.1);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);});
  mesh.instanceMatrix.needsUpdate = true; group.add(mesh);
  const K = new Kit(), plain = {flat:true}, glow = {flat:true,glow:1.4};
  // A visible, non-boardable abandoned cargo frame away from its reading point.
  const hauler = V3(...at(-4100,850,2150)).add(V3(160,0,-110));
  K.box(hauler.x,hauler.y,hauler.z,80,12,105,0x756c5f,plain);
  for (const s of [-1,1]) {
    K.box(hauler.x+s*32,hauler.y+12,hauler.z-12,8,22,56,0x524b42,plain);
    K.box(hauler.x+s*35,hauler.y+26,hauler.z+15,4,4,4,0xc79158,glow);
  }
  const clock = V3(...at(-1700,1300,10600)).add(V3(125,0,-100));
  K.box(clock.x,clock.y,clock.z,14,48,14,0x797e77,plain);
  K.tor(clock.x,clock.y+22,clock.z,33,2,0x84dfce,{seg:24,rs:5,flat:true});
  group.add(K.build({cast:false,receive:false}));
  const boxes = rocks.map(({x,y,z,r})=>({x0:x-r*.7,x1:x+r*.7,y0:y-r*.5,y1:y+r*.5,z0:z-r*.7,z1:z+r*.7}));
  const cube=(q,x,y,z)=>({x0:q.x-x,x1:q.x+x,y0:q.y-y,y1:q.y+y,z0:q.z-z,z1:q.z+z});
  boxes.push(cube(hauler,40,6,52),cube(clock,7,24,7));
  return {group,boxes,dispose(){group.removeFromParent();geo.dispose();mat.dispose();group.children.slice(1).forEach(g=>g.traverse(m=>m.geometry?.dispose()));}};
}
function copperExterior({ kit: k, boxes }) {
  const plain={flat:true};
  for (const side of [-1, 1]) {
    // Broad upright louvers and orange radiators distinguish this fixed station
    // from the six-tank Dry Measure tender while reusing the proven dock floor.
    const x=side*125;
    k.box(x,65,-55,5,100,155,0x7b533d,plain);
    for(let j=0;j<9;j++) k.box(x+side*1.5,20+j*11,-55,2,1.1,151,0xc58d65,plain);
    k.box(side*100,17,-55,48,7,8,0x545b56,plain);
    k.box(x,117,-55,8,3,60,0x9ee3d0,{flat:true,glow:1.4});
    boxes.push({x0:COPPER.x+x-3,x1:COPPER.x+x+3,y0:COPPER.y+15,y1:COPPER.y+115,z0:COPPER.z-133,z1:COPPER.z+23});
  }
}
// The shared station's visual ring has no model boxes. Supply bounded
// local collision coverage, well above the public docking approach.
function ringCollision({ boxes, pos }) {
  for(let i=0;i<48;i++){
    const a=i*Math.PI/24,x=pos.x+215*Math.cos(a),z=pos.z+215*Math.sin(a);
    boxes.push({x0:x-17,x1:x+17,y0:pos.y+20,y1:pos.y+60,z0:z-17,z1:z+17});
  }
}

const boarding = createBoardingSite({ zone: KHARUUN_ORBIT, id:'red-lintel', title:'Red Lintel', loot:'spent_core', xp:90,
  guards:[[-7,-78],[8,-93]], locker:[-2,-91] });

export function registerKharuunOrbit(makeGlobe, options = {}) {
  const root = zoneRoot(KHARUUN_ORBIT), facilities = createOrbitFacilities({ zone: KHARUUN_ORBIT, root }), assets = facilities.capitals, globe = mountOrbitGlobe(root, makeGlobe);
  let ring, field, removeField, extraHandles = [], traffic = [], laneNext = 0;
  const acquire = acquireRegional(KHARUUN_VARIANTS);
  const dressing = orbitDressing(KHARUUN_ORBIT, KHARUUN_ORBIT_PLACES, {acquire});
  const waystationContact=createWaystationContact(()=>dressing.placed);
  const copperInterior = buildingSite(COPPER_LEDGER_INTERIOR, {acquire});
  function init({ linkNodes } = {}) {
    if (assets['dry-measure']) return;
    const facility = (id, name, type, pos, data, radius, lampColor, extra = {}) => facilities.define({
      id, name, type, pos, data, radius, lampColor, reach: [Math.max(220, radius), Math.max(250, radius)],
      links: linkNodes, populate: options.populate, place: { folk: 0 }, ...extra });
    facility('dry-measure', 'Dry Measure', 'tender', P, dry, 205, 0x86dacc);
    facility('red-lintel', 'Red Lintel', 'lighter', V3(...at(4250, 740, 9500)), wreck, 150, 0xb89469);
    facility(COPPER_STATION, 'Copper Ledger Station', 'tender', COPPER, copper, 240, 0x90e2d2,
      { place: { folk: 10 }, dress: copperExterior, kit: { cast: false, receive: false } });
    facility(REFINERY, 'Sundial Works', 'station', SUNDIAL, sundial, 520, 0xe9bd84,
      { place: { folk: 12 }, dress: ringCollision, npcs: [] }); // generic station IDs belong to Veyra
  }
  function load() {
    if (ring) return;
    facilities.load();
    globe.load();
    const geometry = new THREE.RingGeometry(KR * 1.31, KR * 1.49, 96);
    const material = new THREE.MeshBasicMaterial({ color: 0xc19270, transparent: true, opacity: .17, side: THREE.DoubleSide, depthWrite: false });
    ring = new THREE.Mesh(geometry, material);
    ring.position.copy(CENTER); ring.rotation.set(-Math.PI / 2, .35, .17); root.add(ring);
    field = industrialField(); root.add(field.group);
    removeField = addProvider(KHARUUN_ORBIT, (x,z,r,out) => { for (const box of field.boxes) if(box.x0<x+r && box.x1>x-r && box.z0<z+r && box.z1>z-r) out.push(box); });
    ops.load(); copperOps.load(); witnesses.load(); dressing.load(); waystationContact.load(); copperInterior.load();
    const dock = () => !G.prologueActive && G.zone === KHARUUN_ORBIT && G.mode === 'foot' && G.api.dockedAt() === COPPER_STATION;
    extraHandles = [
      G.api.interact({zone:KHARUUN_ORBIT, footOnly:true,pos:COUNTER,r:3.3,label:'Browse Copper Ledger Stores',f:()=>{if(dock() && G.player?.alive && G.player.pos.distanceTo(COUNTER)<3.6)G.api.shop('copper_ledger_stores');}}),
      G.api.interact({zone:KHARUUN_ORBIT,footOnly:true,pos:ARCHIVE,r:3.3,label:'Check the water-witness ledger',f:()=>{
        if(!dock() || !G.player?.alive || G.player.pos.distanceTo(ARCHIVE)>=3.6)return;
        if(!(G.flags.kharuun?.step>=5)){G.api.radio('Copper Ledger','Hadda’s surface account is open. These copies must wait for her witness receipt.');return;}
        if(advanceOperation(G.flags, KHARUUN_ORBIT, 'water-witness', 'collect')){
          note('Copper Ledger checked Ashwater’s closed water account against an ordinary orbital transit copy.');
          addXp(40,'Water witness');G.api.save();ui.banner('Water witness','+40 XP');
        } else G.api.radio('Copper Ledger','Your witness copy is already on record.');
      }}),
    ];
    boarding.load();
  }
  function unload() {
    waterline.unload();
    boarding.unload(); witnesses.unload(); copperOps.unload(); ops.unload(); waystationContact.unload(); dressing.unload(); copperInterior.unload();
    extraHandles.forEach(h=>h.remove()); extraHandles=[];
    if(traffic.length)G.api.removeEnts(traffic);traffic=[];laneNext=0;
    removeField?.();removeField=null;field?.dispose();field=null;
    facilities.unload();
    globe.unload();
    ring?.removeFromParent(); ring?.geometry.dispose(); ring?.material.dispose(); ring = null;
  }
  function chart() {
    const battle = waterline.marker(KHARUUN_ORBIT);
    const operation = battle && { ...battle, id: 'waterline-picket', name: battle.label,
      x: battle.pos.x, y: battle.pos.y, z: battle.pos.z, p: battle.pos, layer: 'orbit', kind: 'place', noTaxi: true };
    return { places: [chartFacility('dry-measure', assets['dry-measure'], dry), chartFacility('red-lintel', assets['red-lintel'], wreck), chartFacility(COPPER_STATION, assets[COPPER_STATION], copper), chartFacility(REFINERY, assets[REFINERY], sundial), ...ops.chart(), ...copperOps.chart(), ...witnesses.chart(), waystationContact.chart(), operation, waterline.capitalContact()].filter(Boolean),
      geo: { lanes: [
        [at(-1550,420,6300),at(-900,100,5750),at(0,0,4200)],
        [at(-5300,1000,4900),at(-4900,900,6500),at(-1550,420,6300)],
        [at(-5300,1000,4900),at(-5800,500,7400),at(-6000,500,8300)],
        [at(4250,740,10100),at(7550,1150,13100)], [at(7100,1050,3500),at(7800,650,6900),at(7550,1150,13100)]
      ].map(lane=>lane.map(([x,,z])=>[x,z])) } };
  }
  function ambient(p, civ) {
    if (G.prologueActive) return;
    traffic = traffic.filter(e => e.alive && (!G.ents || G.ents.includes(e)) && !e.arrived);
    if (civ.length >= 5 || traffic.length >= 5) return;
    const anchors = [P,COPPER,SUNDIAL,V3(...at(-6000,500,8300)),V3(...at(4250,740,9500))];
    const nearby = anchors.find(a => p.distanceToSquared(a) < 3300 ** 2);
    if (!nearby) return;
    const types=['freighter','barge','shuttle','finch','freighter'], names=['Water freighter','Copper ore barge','Ledger shuttle','Survey patrol','Charter freighter'], i=laneNext++%types.length;
    const dir=i%2?1:-1;
    // Public civilian transit and survey escort; passive and never mission actors.
    const src=nearby.clone().add(V3(dir*1600,550+i*105,850)), dst=nearby.clone().add(V3(-dir*2300,550+i*105,850));
    for (const e of G.api.spawnShips(types[i], 'civil', 1, src, {spread:0,dest:dst,passive:true,name:names[i],face:dst})) {e.mission=false;traffic.push(e);}
  }
  registerOrbit({ zone: KHARUUN_ORBIT, name: 'Kharuun orbit', updateGlobeQuality: globe.updateQuality, setGlobePresentation:globe.setPresentation, clearHeat: true, chartTitle: 'Space above Kharuun',
    init, load, unload, update(_dt, cam) {
      if (cam) for (const c of Object.values(assets)) c.group.visible = orbitalCapitalVisible(c,cam,4200);
      if(field && cam)field.group.visible=cam.distanceToSquared(V3(...at(-5500,800,5800)))<7800**2;
      waterline.update(_dt);
      ops.update(); copperOps.update(); witnesses.update(); boarding.update(); dressing.update(_dt, cam); waystationContact.update(); copperInterior.update(_dt, cam);
    }, refresh() { waterline.unload(); ops.refresh(); copperOps.refresh(); boarding.refresh(); if(traffic.length)G.api.removeEnts(traffic);traffic=[]; },
    chart, ambient, capitals: () => assets, operations: { objective: waterline.objective, marker: () => {
      const board=boarding.marker();if(board)return board;
      const battle=waterline.marker(KHARUUN_ORBIT);if(battle)return battle;
      const marks=[ops.marker(),copperOps.marker(),witnesses.marker()].filter(Boolean),p=G.player?.pos;
      if(p)marks.sort((a,b)=>a.pos.distanceToSquared(p)-b.pos.distanceToSquared(p));
      return marks[0] || null;
    } } });
}
