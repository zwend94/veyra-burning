// One short, authored memory before Halden: no new planet, factions, controls or campaign state.
import { G, V3, Kit } from './core.js';
import { roots, addProvider } from './world.js';
import { height } from './khland.js';
import { P, makeRover, enterRover, exitRover, hardFoot, removeVehicle } from './player.js';
import { groundFor, validGroundParking } from './ground.js';
import { ui } from './ui.js';
import { makePerson, animatePerson, disposeHeroBlade, LOOKS } from './people.js';
import { device } from './hints.js';
import { BLADE_SLOT, swinging, stowBlade } from './melee.js';
import { MALEK_LOOK } from './act1-canon.js';
import { aimKeyLabel } from './input.js';
import { on as onCombatEvent } from './combat-events.js';
import { bolts } from './fx.js';
import { FLAGSHIP, VALECH, bridgeScript } from './prologue-bridge.js';
import { mountAshwaterPresentation } from './prologue-ground-film.js';
import { PROLOGUE_TITLE, STAGES, validCheckpoint, advancePrologue, defeated, memoryGroundStage, RELIEF_STAGES, FOOTWORK_STAGES, HUSH_STAGES, TRANSPORT_STAGE, PROJECTILE_GUARD_STAGES, FLIGHT_PRACTICE_STAGES, NAVIGATION_STAGE, isShipboardStage, isShipboardPractice, nextShipboardStage, validShipboardReceipt } from './prologue-state.js';

const SPACE_START = [4210, -2940, 1890];
const GATES = [[4210, -2970, 1590], [4260, -2993, 1310]];
// All points are south of Ashwater’s radius-68 perimeter wall.
const GROUND_START = [22, 112], RENDEZVOUS = [22, 96], SIGNAL = [22, 86], TALLY = [17, 98], MALEK = [31, 101], AID = [9, 110], AID_RETURN = [25, 85];
const ground = ([x, z]) => V3(x, height(x, z), z);
const landingMark = () => ground(GROUND_START).add(V3(0, 20, 0));
const landingNear = p => Math.hypot(p.x - GROUND_START[0], p.z - GROUND_START[1]) < 16;
const GUIDE = 'Mara Tesk', PILOT = 'Ivo Serrat';
export { PROLOGUE_PILOT_LOOK } from './prologue-bridge.js';
const TEXT = {
  flightPracticeView: ['Try the cockpit and chase views.', 'Switch to the cockpit, then back to chase. Neither view changes who owns this borrowed Finch. Leave flight practice with Use if desired.', 'More → View · Use to leave', 'V · E to leave', 'Right stick click · X to leave', 'view'],
  flightPracticeManeuver: ['Practise a barrel roll, then boost.', 'Use the native roll to move sideways, then boost to accelerate. Leave flight practice with Use if desired.', 'More → Roll · Boost', 'Double tap A or D · Hold Shift', 'D-pad down · Hold RB', 'roll boost'],
  flightPracticeGates: ['Follow the two guide rings.', 'Mara: keep the relay shuttle in sight. The first ring is marked on your view.', 'Speed slider, left thumb', 'W / S, mouse', 'Left stick up/down, right stick', 'thr'],
  flightPracticeSecondary: ['Lock the raider and fire a missile.', 'Target the marked raider, hold your nose on it until lock is complete, then launch a real secondary missile. Leave flight practice with Use if desired.', 'Target · wait for lock · Missile', 'R · wait for lock · Q', 'Y · wait for lock · LT', 'target missile'],
  flight: ['Follow the two guide rings.', 'Mara: keep the relay shuttle in sight. The first ring is marked on your view.', 'Speed slider, left thumb', 'W / S, mouse', 'Left stick up/down, right stick', 'thr'],
  battle: ['Defend the relay shuttle.', 'Take your time lining up the lone raider.', 'Target, Fire, Boost', 'R, Ctrl or left click, Shift', 'Y, RT, RB', 'target fire boost'],
  chart: ['Open the chart and skip to Kharuun.', 'Kharuun is the destination for this relay run. Select its chart entry, then Skip drive.', 'Map → Kharuun → Skip drive', 'M or J → Kharuun → Skip drive', 'Back → Kharuun → Skip drive', 'map'],
  jumping: ['Skip drive to Kharuun in progress.', 'Wait for arrival in Kharuun orbit; the next leg is flown normally.'],
  approach: ['Fly toward Kharuun to enter its atmosphere.', 'Jump complete. Steer toward the planet marker and keep flying forward; descent starts automatically as you approach. No second jump is needed.', 'Speed slider, left thumb', 'W / S, mouse', 'Left stick up/down, right stick', 'thr'],
  landing: ['Approach Ashwater’s marked flats.', 'Slow down and fly toward the open sand south of Ashwater with a shallow forward descent. Use Land once the prompt appears.', 'Speed slider, Down, Land', 'S, C, E', 'Left stick down, B, X', 'thr down act'],
  touchdown: ['Wait for touchdown on Ashwater’s flats.', 'The landing computer is bringing the ship down. You will disembark once safely on the sand.'],
  walk: ['Cross the sand to the relay.', 'Mara’s loaned stillblade is in your hand. The quiet answers for a moment. Follow the amber marker.', 'Left thumb, drag to look', 'W A S D, mouse', 'Left stick, right stick', ''],
  survey: ['Inspect the erased passenger tally.', 'The evacuation record has an erased arrival mark. Check the well keeper’s slate to see what is missing.', 'Use', 'E', 'X', 'act'],
  reliefCollect: ['Recover the relief supplies.', 'Follow the marker back toward the landing flats. Use the sealed aid crate.', 'Use', 'E', 'X', 'act'],
  reliefDeliver: ['Deliver the supplies to the relay.', 'Carry the sealed medical pack to the relay handover point. This is borrowed historical cargo, not campaign inventory.', 'Use', 'E', 'X', 'act'],
  reliefDodge: ['Practise a defensive dash.', 'Move across the open sand and dodge at least a metre. Use the ordinary dash control while facing clear ground.', 'Left thumb + More → Down', 'W A S D + C', 'Left stick + B', 'down'],
  reliefGuard: ['Raise the borrowed stillblade guard.', 'Equip Mara’s ribbon if needed, then hold the guard stance steadily. This is a practice stance, not a blocked attack.', 'Swap if needed · Hold Aim', 'Q if needed · Hold keyboard aim / right mouse', 'LB if needed · Hold LT', 'aim missile'],
  reliefBlockShot: ['Stop an incoming shot with the borrowed ribbon.', 'Face an attacker and hold the stillblade guard until it actually stops a shot. A stance alone is not a block. You may return to the tally to leave this optional practice.', 'Hold Aim', 'Hold keyboard aim / right mouse', 'Hold LT', 'aim'],
  reliefDeflectShot: ['Deflect an incoming shot with a timely guard.', 'Release the guard, watch the next shot and raise it just before impact. A reflected shot is different from a held block. Return to the tally to leave practice if needed.', 'Release · Tap and hold Aim', 'Release · press keyboard aim / right mouse', 'Release · press LT', 'aim'],
  reliefRover: ['Bring the borrowed Dustrunner to the relay.', 'Board the marked relief runabout. Drive toward the marked unloading flats, slow down and dismount safely. This historical vehicle is not yours to keep.', 'Use · Left thumb · Speed slider', 'E · W/S · A/D', 'X · Left stick', 'act'],
  reliefPull: ['Draw the relay raider closer with Pull.', 'Face a marked relay attacker within reach. Borrow the quiet to draw that enemy toward you; an empty gesture will not count.', 'More → Pull', 'R', 'Right stick click', 'pull'],
  reliefPush: ['Move a relay attacker back with Push.', 'Face a living marked attacker. Push it back to make space, then clear the relay. Stay away from the wall.', 'More → Push', 'F', 'Y', 'push'],
  confront: ['Speak to Lord Malek.', 'The old master has come for the manifest. Approach him to answer.', 'Use', 'E', 'X', 'act'],
  duel: ['Hold out against Lord Malek.', 'Defend the civilian copy. Block and strike to buy Mara time, even against a superior opponent.', 'Swap, Aim, Fire', 'Q, keyboard aim / right mouse, Fire', 'LB, LT, RT', 'aim fire'],
  defend: ['Clear the ground raider and the gun drone.', 'The relay cannot answer while the raider and drone are jamming it.', 'Fire, Swap, Push, Pull', 'Q: swap, F/R: Push/Pull, Aim/Fire', 'LB: swap, Y / right stick click, LT / RT', 'aim fire down'],
  listen: ['Transmit the refugee manifest.', 'Get close to the relay console, then use it.', 'Use', 'E', 'X', 'act'],
};
// The first minutes on foot: what is in your hand and what the two Hush controls do, per device.
const KIT_TIP = {
  touch: [['Swap', 'Stillblade or gun'], ['Push', 'Throws enemies back'], ['Pull', 'Draws one to you']],
  keys: [['Q', 'Swap: stillblade or gun'], ['F', 'Push: throws enemies back'], ['R', 'Pull: draws one to you']],
  pad: [['LB', 'Swap: stillblade or gun'], ['Y', 'Push: throws enemies back'], ['R3', 'Pull: draws one to you']],
};

export function createPrologue(engine) {
  let stage = null, shipboard = null, ships = [], targets = [], rings = null, relay = null, operator = null, groundFilm = null, removeCollision = null, promptOpen = false, origin, outbound = false, closeFilm = null, landingCraft = null, landingAdvice = false, visitor = null, duelTime=0, duelContacts=0, defeatTime=0, footwork=null, hushWitness=null, stopHushWitness=null, rover=null, roverRoute=null, roverDriven=false, shotWitness=null, stopShotWitness=null, flightWitness=null;
  const clearVisitor = () => { if (!visitor) return; visitor.removeFromParent(); disposeHeroBlade(visitor); if (visitor.userData.cloth) visitor.userData.j.hips.children[0]?.geometry.dispose(); visitor = null; };
  const dispose = () => {
    shipboard?.dispose(); shipboard = null; footwork=null; stopHushWitness?.(); stopHushWitness=null; hushWitness=null; stopShotWitness?.();stopShotWitness=null;shotWitness=null;flightWitness=null;releaseBorrowedRover();
    duelTime=duelContacts=defeatTime=0; clearVisitor(); closeFilm?.(); closeFilm = null;
    if (ships.length || targets.length) G.api.removeEnts([...ships, ...targets]);
    ships = []; targets = []; rings?.remove(); rings = null; promptOpen = false; outbound = false; landingCraft = null; landingAdvice = false;
    removeCollision?.(); removeCollision = null;
    groundFilm?.dispose(); groundFilm = null;
    if (operator) { operator.removeFromParent(); disposeHeroBlade(operator); if (operator.userData.cloth) operator.userData.j.hips.children[0].geometry.dispose(); operator = null; }
    if (relay) { relay.removeFromParent(); relay.traverse(m => { if (m.isMesh) m.geometry.dispose(); }); relay = null; }
  };
  function setupRelay() {
    if (relay) return;
    const K = new Kit(), p = ground(SIGNAL), y = p.y;
    const tally = ground(TALLY);
    // Physical witnesses, not a second objective engine: a broken count board
    // and the empty relief crates stay visible beside the path.
    K.box(tally.x, tally.y+.31, tally.z-.65, .92,.62,.62,0x64594b);
    K.box(tally.x,tally.y+.68,tally.z-.65,1.1,.12,.76,0xb5a088);
    for (let i=0;i<5;i++) K.box(tally.x-.38+i*.19,tally.y+.75,tally.z-.65,.08,.028,.36,i===3?0x5b423d:0x8de6ce,{glow:i===3?0:.65});
    // Reuse the authored relief crates, placed by the evacuation approach.
    for(const x of [8.5,9.5]) K.box(x,height(x,109)+.24,109,.72,.48,.72,0x85715e);
    const aidY=height(AID[0],109);
    const aidBox={x0:8.14,x1:9.86,y0:aidY-.04,y1:aidY+.53,z0:108.64,z1:109.36};
    K.box(p.x, y + .48, p.z - .72, 1.55, .96, .8, 0x6b6c60);
    K.box(p.x, y + 1.03, p.z - .65, 1.22, .16, .48, 0xb5a088);
    K.box(p.x, y + 1.12, p.z - .58, .65, .026, .18, 0x273a38);
    K.cyl(p.x + .5, y + 1.74, p.z - .88, .038, .064, 1.74, 0x69685b, { seg: 8 });
    K.box(p.x + .5, y + 2.63, p.z - .88, .11, .18, .11, 0xffbd66, { glow: 1.7 });
    const tallyBox = {x0:tally.x-.55,x1:tally.x+.55,y0:tally.y-.04,y1:tally.y+.81,z0:tally.z-1.03,z1:tally.z-.27};
    const box = { x0: p.x - .775, x1: p.x + .775, y0: y - .04, y1: y + 1.1, z0: p.z - 1.12, z1: p.z - .32 };
    relay = K.build({ cast: false }); roots.kharuun.add(relay);
    operator = makePerson(LOOKS.mara); // Mara Tesk
    operator.rotation.y = -.32; roots.kharuun.add(operator);
    groundFilm = mountAshwaterPresentation(relay, operator, p, height, stage === 'chart' ? 'landing' : stage);
    removeCollision = addProvider('kharuun', (x, z, r, out) => {
      for(const b of [box,tallyBox,aidBox])if (x + r > b.x0 && x - r < b.x1 && z + r > b.z0 && z - r < b.z1) out.push(b);
    });
  }
  const radio = (speaker, line) => G.api.radio(speaker, line);
  const checkpoint = () => { G.flags.prologue = stage; G.api.save(); };
  // Witness the real movement/melee controller, not a pressed key or extra
  // combat system. A new checkpoint owns fresh transient observation state;
  // a dash or guard already underway when it begins must be released/reset.
  function beginFootwork(){
    footwork=FOOTWORK_STAGES.includes(stage)?{armed:false,last:P.pos.clone(),start:null,held:0}:null;
  }
  function footworkEvent(dt){
    if(!footwork||G.zone!=='kharuun'||G.mode!=='foot')return null;
    if(stage==='reliefDodge'){
      if(P.dodge>0){
        if(footwork.armed){
          footwork.start??=footwork.last.clone();
          if(Math.hypot(P.pos.x-footwork.start.x,P.pos.z-footwork.start.z)>=1)return 'movedDuringDodge';
        }
      }else{footwork.armed=true;footwork.start=null;}
      footwork.last.copy(P.pos);
    }else if(stage==='reliefGuard'){
      if(!P.blocking||P.weapon!==BLADE_SLOT){footwork.armed=true;footwork.held=0;}
      else if(footwork.armed&&P.block>=.8){
        footwork.held+=Math.min(.1,Math.max(0,dt));
        if(footwork.held>=.3)return 'heldBladeGuard';
      }else footwork.held=0;
    }
    return null;
  }

  // Observe actual displacement of one of this checkpoint's original actors.
  // Power success alone is insufficient: a blocked fling, empty cast, stale
  // actor, modal or wrong power cannot complete a historical exercise.
  function beginHushWitness() {
    stopHushWitness?.(); stopHushWitness=null; hushWitness=null;
    if (!HUSH_STAGES.includes(stage)) return;
    const expected = stage === 'reliefPull' ? 'pull' : 'push';
    stopHushWitness = onCombatEvent('memory-displacement', ({id,e,x,z}) => {
      if(id!==expected || G.safe || G.crossing || G.zone!=='kharuun' || G.mode!=='foot' || !P.alive || !targets.includes(e) || !e.alive || e.removed) return;
      if(!Number.isFinite(x) || !Number.isFinite(z) || Math.hypot(x,z)<.99) return;
      hushWitness={e,x,z,start:e.pos.clone(),elapsed:0};
    });
  }
  function hushEvent(dt) {
    if (!hushWitness) return null;
    const w=hushWitness; w.elapsed+=Math.max(0,dt);
    if(w.elapsed>1.25 || !w.e.alive || w.e.removed || !targets.includes(w.e) || !(w.e.type==='wisp'?w.e.stag>0:w.e.thrown>0)) {hushWitness=null;return null;}
    const displacement=(w.e.pos.x-w.start.x)*w.x+(w.e.pos.z-w.start.z)*w.z;
    if(displacement>=.6) return stage==='reliefPull'?'enemyPulled':'enemyPushed';
    return null;
  }
  // The native guardBolt controller has already stopped or reflected the
  // real incoming projectile before its historical-only event is delivered.
  // Keep advancement outside updateCombat's bolt iteration.
  function beginShotWitness(){
    stopShotWitness?.();stopShotWitness=null;shotWitness=null;
    if(!PROJECTILE_GUARD_STAGES.includes(stage))return;
    const expected=stage==='reliefBlockShot'?'block':'deflect';
    stopShotWitness=onCombatEvent('memory-projectile-guard',({id,owner,bolt})=>{
      if(id!==expected||!P.alive||G.safe||G.crossing||G.mode!=='foot'||G.zone!=='kharuun'||!targets.includes(owner)||owner.removed)return;
      if(id==='block'&&bolt.on===false||id==='deflect'&&bolt.on&&bolt.own===P&&bolt.fac==='player')shotWitness=id==='block'?'shotBlocked':'shotDeflected';
    });
  }
  // One ownerless relief runabout, built and driven by the existing native
  // Kharuun ground-vehicle controller. No permanent parking record or yard.
  function releaseBorrowedRover() {
    const v=rover; rover=null;roverRoute=null;roverDriven=false;
    if(!v)return;
    if(G.veh===v) { if(P.rig.parent===v.group)G.sceneAdd(P.rig);hardFoot(); }
    removeVehicle(v);
  }
  function setupBorrowedRover() {
    if(rover)return;
    const def=groundFor('kharuun','rover');if(!def)return;
    const pose=(x,z)=>ground([x,z]).add(V3(0,def.spec.rest,0));
    // Use existing support and actual mounted colliders (including the
    // landed Finch and relay crates), not a hard-coded clear-route claim.
    for(const x of [28,32,36,40]){
      const start=pose(x,112),end=pose(x,92);
      if(!Array.from({length:21},(_,i)=>pose(x,112-i)).every(p=>validGroundParking(def,'kharuun',{pos:p.toArray(),yaw:0})))continue;
      rover=makeRover(start,0);rover.prologue=true;roverRoute={start,end};roverDriven=false;return;
    }
  }
  function roverInteraction() {
    if(stage!==TRANSPORT_STAGE||G.zone!=='kharuun'||!P.alive||G.crossing)return null;
    if(!rover){
      if(G.mode!=='foot'||P.pos.distanceTo(ground(TALLY))>3.6)return null;
      return {t:'Continue without rover rehearsal',f:()=>{if(stage===TRANSPORT_STAGE&&!rover&&G.mode==='foot'&&P.alive&&P.pos.distanceTo(ground(TALLY))<=3.6)check('roverUnavailable');}};
    }
    const v=rover;
    if(G.mode==='drive'&&G.veh===v)return {t:'Get out',f(){
      if(stage!==TRANSPORT_STAGE||rover!==v||G.veh!==v||!P.alive)return;
      const atDestination=roverDriven&&Math.hypot(v.pos.x-roverRoute.end.x,v.pos.z-roverRoute.end.z)<=6&&v.vel.length()<=3;
      exitRover();
      if(atDestination&&G.mode==='foot'&&G.veh===null&&v.parked&&P.alive&&P.pos.distanceTo(v.pos)<10)check('roverDelivered');
    }};
    const boardNear=()=>G.mode==='foot'&&v.parked&&Math.hypot(P.pos.x-v.pos.x,P.pos.z-v.pos.z)<=v.D.r*.6+2.6&&Math.abs(P.body.p.y-v.pos.y)<=3.2;
    if(boardNear())return {t:'Board borrowed Dustrunner',f(){if(stage===TRANSPORT_STAGE&&rover===v&&P.alive&&boardNear())enterRover(v);}};
    return null;
  }
  function spawnRelayDefense() {
    if(targets.length) return;
    const points = [[10, 90], [36, 94]].map(ground);
    targets = G.api.spawnTroops(['thug', 'wisp'], 'pirate', points, { alert: false });
    for (const e of targets) { e.prologue = true; e.tutorialEase = true; e.hull = e.hullMax = 24; e.cd = 6; }
    targets[0].name = 'Relay raider';
  }
  // Measure native controller output on the single borrowed Finch. No key
  // press itself completes a lesson, and no permanent input flag is needed.
  function beginFlightWitness(){
    const v=G.veh;flightWitness=FLIGHT_PRACTICE_STAGES.includes(stage)&&v?.type==='finch'&&!v.owned?
      {v,seenCockpit:false,armedRoll:!(v.roll>0),rolled:false,rollStart:null,boostStart:null,last:v.pos.clone(),boost:v.boost,ammo:v.missiles}:null;
  }
  function flightEvent(dt){
    const w=flightWitness,v=G.veh;
    if(!w||w.v!==v||G.mode!=='fly'||G.zone!=='space'||!P.alive||G.skip)return null;
    if(stage==='flightPracticeView'){
      if(v.group.visible===false&&G.cam?.near<=.09)w.seenCockpit=true;
      if(w.seenCockpit&&v.group.visible===true&&G.cam?.near>=.3)return 'viewsWitnessed';
    }else if(stage==='flightPracticeManeuver'){
      if(!w.rolled){
        if(!(v.roll>0)){w.armedRoll=true;w.rollStart=null;}
        else if(w.armedRoll){
          w.rollStart??=w.last.clone();
          if(Math.abs(v.pos.clone().sub(w.rollStart).dot(V3(1,0,0).applyQuaternion(v.q)))>=4)w.rolled=true;
        }
      }
      if(w.rolled&&v.boost<w.boost){
        w.boostStart??=w.last.clone();
        if(v.pos.distanceTo(w.boostStart)>=20&&v.vel.length()>v.D.max*2)return 'maneuversWitnessed';
      }else w.boostStart=null;
      w.last.copy(v.pos);w.boost=v.boost;
    }else if(stage==='flightPracticeSecondary'){
      // A real locked launch spends rack ammo, clears lock, and spawns a
      // new homing projectile via the ordinary Finch flight controller.
      if((v.missiles<w.ammo||v.mr===0)&&bolts.some(b=>b.own===P&&targets.includes(b.home)&&b.boom>0&&b.t>=0&&b.t<=Math.max(.1,dt+1e-5)))return 'lockedSecondary';
      w.ammo=v.missiles;
    }
    return null;
  }
  function shuttleAt(at, length) {
    const dest = at.clone().add(V3(0, -25, -length));
    const [shuttle] = G.api.spawnShips('shuttle', 'player', 1, at, { name: 'Ashwater relay shuttle', spread: 0, dest, face: dest, passive: true });
    // Same hostility team as the pilot; it is civilian cargo in the story.
    // It can genuinely go down, but the beginner has time to intercept.
    shuttle.prologue = true; shuttle.hull = shuttle.hullMax = 320;
    ships = [shuttle];
  }
  function beat() {
    if (stage === 'flightPracticeView') {
      radio(GUIDE,'Check the cockpit instruments and return to the chase view before we depart.');
    } else if(stage==='flightPracticeManeuver'){
      radio(GUIDE,'Make a quick roll to clear your flank, then use a short boost. Stay near the departure lane.');
    } else if (stage === 'flight' || stage==='flightPracticeGates') {
      rings = G.api.ringSet(GATES.map(q => V3(...q)));
      shuttleAt(V3(...GATES[0]).add(V3(-75, 6, -115)), 2050);
      ui.banner(PROLOGUE_TITLE, 'Veyra high orbit · An earlier run', 'narrative');
      radio(GUIDE, 'Ivo, Ashwater needs the refugee passenger list before dawn. Stay with the relay shuttle and follow the amber rings.');
    } else if (stage === 'battle' || stage==='flightPracticeSecondary') {
      if (!ships.length) shuttleAt(V3(...GATES[1]).add(V3(-74, 8, -160)), 2050);
      if(!targets.length){
        const v = G.veh;
        const at = V3(-14, 0, -205).applyQuaternion(v.q).add(v.pos);
        targets = G.api.spawnShips('scrapper', 'pirate', 1, at, { name: 'Rake One', spread: 0, skill: .05, target: ships[0], face: P.pos });
        for (const e of targets) { e.prologue = true; e.tutorialEase = true; e.ai.fire = 6; e.shield = e.shieldMax = 0; e.hull = e.hullMax = 32; }
      }
      radio(GUIDE, stage==='flightPracticeSecondary'?'One contact. Target that raider, wait for the lock and use the secondary launcher.':'One contact, no call sign. It’s between us and the drop. Take your time, then get it off our shuttle.');
    } else if (stage === 'chart') {
      G.api.removeEnts(ships); ships = []; G.target = null;
      radio(VALECH, 'A ready lamp means it can answer. It does not mean it answered. Keep the count open; use the chart to jump to Kharuun.');
    } else if (stage === 'landing') {
      ui.banner('Kharuun', 'South of Ashwater · Before dawn', 'narrative');
      radio(GUIDE, 'We’re south of Ashwater. Keep the nose toward the marked flats and come down gradually over the open sand. Slow for the landing prompt; the relay is just ahead.');
    } else if (stage === 'walk') {
      ui.banner('Kharuun', 'South of Ashwater · Before dawn', 'narrative');
      radio(GUIDE, 'We’re down. That’s my loaned ribbon in your hand. Try Push or Pull if the quiet answers; neither belongs to you yet.');
    } else if (stage === 'survey') {
      radio(GUIDE, 'The receiving slate is still here, Ivo. Someone erased an arrival mark. Come and look.');
    } else if (stage === 'reliefCollect') {
      radio(GUIDE, 'The sealed medical pack is still by the landing flats. Bring it here before we clear the relay. The names are not proof of reception.');
    } else if (stage === 'reliefDeliver') {
      radio(GUIDE, 'You have the pack. Bring it to me at the relay; the receiving crew needs those supplies.');
    } else if(stage==='reliefDodge'){
      radio(GUIDE, 'Ivo, before we draw their attention, take one step out of danger. Dash across the clear sand; keep away from the relay and the crates.');
    } else if(stage==='reliefGuard'){
      radio(GUIDE, 'Good. Now lift my ribbon and hold the guard. Keep steady. That is a stance; when the shooting starts, timing will matter.');
    } else if (stage === 'reliefBlockShot') {
      spawnRelayDefense();radio(GUIDE,'Face an attacker and hold my ribbon steady. Let the blade actually stop one incoming shot.');
    } else if (stage === 'reliefDeflectShot') {
      spawnRelayDefense();radio(GUIDE,'Now let the guard go. Watch a shot approach and lift the blade just before it reaches you. If you need to leave practice, return to the tally.');
    } else if (stage === TRANSPORT_STAGE) {
      setupBorrowedRover(); radio(GUIDE, rover ? 'Ivo, bring the relief runabout forward. Board, drive to the marked unloading flats and stop before getting out.' : 'The runabout cannot reach these flats safely. Leave it and keep the tally open.');
    } else if (stage === 'reliefPull') {
      spawnRelayDefense(); radio(GUIDE, 'Two attackers. Use that borrowed quiet to draw one out of position. Face it and pull.');
    } else if (stage === 'reliefPush') {
      spawnRelayDefense(); radio(GUIDE, 'Now make room in front of you. Push a living attacker away. Neither gift is yours to keep.');
    } else if (stage === 'defend') {
      spawnRelayDefense();
      radio(GUIDE, 'A raider and a gun drone. Find your feet, then clear both. I can’t send a thing through that noise.');
    } else if (stage === 'confront') {
      visitor = makePerson(MALEK_LOOK); visitor.position.copy(ground(MALEK)); visitor.rotation.y = -1.45; roots.kharuun.add(visitor);
      radio('Lord Malek', 'Serrat. I have come for the original, not another copy.');
    } else if (stage === 'duel') {
      clearVisitor(); G.api.removeEnts(targets);
      const [malek] = G.api.spawnTroops('duelist','dominion',[ground(MALEK)],{rank:0,act1Role:'memoryMalek',alert:true});
      malek.prologue = malek.tutorialEase = malek.angry = malek.missionAngry = true;
      duelTime=duelContacts=defeatTime=0;
      const hit = malek.hit; malek.hit = (damage, own, direction) => {
        if (own === P && P.weapon === BLADE_SLOT && swinging() && !defeatTime) {
          duelContacts++;
          // He can be struck, but this historical master cannot be defeated.
          hit(Math.min(damage,Math.max(0,malek.hull-malek.hullMax*.78)),own,direction);
        }
      };
      targets = [malek]; P.focus = P.focusMax; P.weapon = BLADE_SLOT;
      radio(GUIDE, 'Ivo, the ribbon. Hold him here. I have the civilian names.');
    } else if (stage === 'listen') {
      P.weapon=0; P.focus=0; stowBlade(.18); G.resetPowers?.();
      radio(GUIDE, 'Ivo, stay with me. He took the original, but not our copy. We can still send the names.');
    }
  }
  function showFilm(script) {
    const opening = stage === 'briefing', onEnd = reason => check(opening ? (engine.shipboard && reason === 'completed' ? 'shipboard' : 'launch') : 'close');
    if (opening && engine.shipboard) script=script.map((page,i)=>i===script.length-1?{...page,action:'Proceed to the flight deck'}:page);
    closeFilm = engine.film({
      title: FLAGSHIP, intro: opening ? 'Veyra high orbit · An earlier run' : 'Private log · After receipt',
      script, onEnd, skipLabel: opening ? 'Skip briefing' : 'Skip closing scene',
    });
  }
  function enterStage(next) {
    // Hand the existing orbit entry its normal starting state only after the
    // interactive launch cue. The relay completion similarly owns a closed cut.
    const fromFlightPractice=FLIGHT_PRACTICE_STAGES.includes(stage)&&G.mode==='fly';
    if ((next === 'flight' && (!fromFlightPractice||stage==='flightPracticeGates')) || next === 'debrief' || (isShipboardStage(next) && !shipboard) || (shipboard&&FLIGHT_PRACTICE_STAGES.includes(next))) return start(next);
    if(isShipboardStage(next)) { stage=next; promptOpen=false; checkpoint(); return true; }
    if(stage===TRANSPORT_STAGE&&next!==stage)releaseBorrowedRover();
    stage = next; G.flags.prologue = stage; promptOpen = false;
    // Physical touchdown: the borrowed blade comes out with the pilot.
    if (stage === 'walk') { G.resetPowers?.(); P.focus = P.focusMax; P.weapon = BLADE_SLOT; }
    beginFootwork();beat();beginHushWitness();beginShotWitness();beginFlightWitness();
    checkpoint();
  }
  function start(next) {
    if (!validCheckpoint(next)) return false;
    dispose();
    stage = next; G.prologueActive = true; G.flags.prologue = stage;
    const film = bridgeScript(next);
    if (film) { checkpoint(); showFilm(film); return true; }
    if(isShipboardStage(stage)) {
      shipboard=engine.shipboard?.({stage:()=>stage,advance:next=>stage==='bridgeManifest'&&next===NAVIGATION_STAGE?check('navigationMarker'):stage===NAVIGATION_STAGE&&next==='bridgeLift'?check('navigationConfirmed'):stage==='bridgeManifest'&&next==='bridgeInventory'?check('shipboardPractice'):stage==='bridgeDispatch'&&next===FLIGHT_PRACTICE_STAGES[0]?check('practiceLaunch'):next===nextShipboardStage(stage)&&check('shipboardComplete'),
        choose:config=>{ui.choose(config);document.exitPointerLock?.();}});
      if(!shipboard){ui.toast('The historical deck is unavailable. Restart or skip the briefing.','bad');return start('briefing');}
      origin=shipboard.spawn(stage); checkpoint(); return true;
    }
    const preGates=stage==='flight'||FLIGHT_PRACTICE_STAGES.slice(0,3).includes(stage);
    const orbit = preGates||['battle','chart','flightPracticeSecondary'].includes(stage);
    origin = orbit ? V3(...(preGates ? SPACE_START : GATES[1])) : ground(['landing', 'walk'].includes(stage) ? GROUND_START : RENDEZVOUS);
    if (orbit) engine.orbit(origin, preGates ? V3(...GATES[0]) : V3(...GATES[1]).add(V3(28, -8, -300)));
    else if (stage === 'landing') { engine.surfaceFlight(origin.clone().add(V3(0, 180, 230)), landingMark()); landingCraft = G.veh; setupRelay(); }
    else { engine.ground(origin); setupRelay(); if (memoryGroundStage(stage)) { G.resetPowers?.(); P.focus = P.focusMax; P.weapon = BLADE_SLOT; } }
    beginFootwork();beat();beginHushWitness();beginShotWitness();beginFlightWitness(); checkpoint();
    return true;
  }
  function finish() { if (!stage) return; dispose(); stage = null; G.prologueActive = false; engine.finish(); }
  function check(event) {
    const next = advancePrologue(stage, event);
    if (next === stage) return false;
    if (next === 'done') { G.api.metricMission?.('complete','prologue'); finish(); } else enterStage(next);
    return true;
  }
  return {
    get active() { return !!stage; }, get stage() { return stage; },
    get historicalDeck() { return shipboard; },
    get practiceStage() { return shipboard&&isShipboardPractice(stage)?stage:null; },
    practiceReceipt(receipt) { return !!shipboard&&validShipboardReceipt(stage,receipt)&&check(receipt); },
    start, finish, retry() { if (stage) start(stage); },
    permits(from, to) { return !stage || (stage === 'chart' && from === engine.destinationOrbit() && to === 'kharuun'); },
    // Called only after the registered Kharuun arrival succeeded. Fade is owned by crossing().
    arrived() {
      if (stage !== 'chart' || G.zone !== 'kharuun' || G.mode !== 'fly' || G.veh?.zone !== G.zone || !P.alive) return false;
      // Keep the registered crossing's actual aircraft and controls. Never
      // replace the pilot/vehicle or complete the touchdown under the fade.
      dispose();
      origin = ground(GROUND_START);
      landingCraft = G.veh;
      setupRelay();
      return check('arrival');
    },
    interaction() {
      if (shipboard) return shipboard.interaction(P);
      if(FLIGHT_PRACTICE_STAGES.includes(stage)&&G.mode==='fly'&&G.zone==='space'&&!G.skip&&P.alive){const at=stage,v=G.veh;return {t:'Leave optional flight practice',f:()=>{if(stage===at&&G.veh===v&&G.mode==='fly'&&G.zone==='space'&&!G.skip&&P.alive)check('leaveFlightPractice');}};}
      if (stage===TRANSPORT_STAGE)return roverInteraction();
      if(PROJECTILE_GUARD_STAGES.includes(stage)&&P.alive&&G.mode==='foot'&&G.zone==='kharuun'&&P.pos.distanceTo(ground(TALLY))<=3.6){const at=stage;return {t:'Leave projectile practice',f:()=>{if(stage===at&&P.alive&&G.mode==='foot'&&G.zone==='kharuun'&&P.pos.distanceTo(ground(TALLY))<=3.6)check('leaveProjectilePractice');}};}
      if (stage === 'landing' && !G.crossing && G.mode === 'fly' && landingCraft && G.veh === landingCraft && landingNear(landingCraft.pos)) {
        const it = engine.landingInteraction();
        if (it?.t === 'Land') return it; // shared player-controlled physical landing path
      }
      if (G.mode === 'foot' && RELIEF_STAGES.includes(stage)) {
        const collecting = stage === 'reliefCollect', at = ground(collecting ? AID : AID_RETURN);
        if (P.pos.distanceTo(at) > 3.2) return null;
        return { t: collecting ? 'Recover medical supplies' : 'Deliver medical supplies', f() {
          if (stage !== (collecting ? 'reliefCollect' : 'reliefDeliver') || P.pos.distanceTo(at) > 3.2) return;
          if (!collecting) radio(GUIDE, 'Pack received. I can pass it to the first receiving crew. It is not a passenger receipt, Ivo; keep the tally open.');
          check(collecting ? 'collectAid' : 'deliverAid');
        } };
      }
      if (G.mode === 'foot' && ['survey','confront'].includes(stage)) {
        const surveying = stage === 'survey', at = ground(surveying ? TALLY : MALEK);
        if (P.pos.distanceTo(at)>3.6) return null;
        return {t:surveying?'Inspect the tally':'Speak to Lord Malek',f(){
          if(promptOpen || stage !== (surveying?'survey':'confront'))return;
          promptOpen=true;
          ui.choose({name:surveying?GUIDE:'Lord Malek',sub:surveying?'Ashwater · An unanswered count':'Ashwater · An old debt',text:surveying?[
            'Mara turns the slate. Four arrival marks are visible; the fifth was rubbed out. The abandoned relief crates bear that mark. Nothing here tells us whether those families reached safety.',
            '“You left your old life, Ivo. Why risk so much for families you don’t even know?”',
            '“I used to obey the wrong people. I won’t pretend a family is safe until someone here says they are.”'
          ]:[
            '“Once you stood beside me and called restraint a weakness. I remember your talent, Serrat. Why waste it on strangers running from the Dominion?”',
            '“Because I learned what happens when people disappear and the orders still look tidy. Their families deserve an answer.”',
            'Malek draws his stillblade. “Then let us see whether that conviction has survived the years.” Mara moves the manifest behind the relay.'
          ],opts: surveying ? [
            {t:'Keep the tally open',f:()=>check('readTally')},
            {t:'Recover the medical supplies first',f:()=>check('aid')},
            {t:'Practise defensive footwork first',f:()=>check('practiceFootwork')},
            {t:'Practise the borrowed Hush first',f:()=>check('practiceHush')},
            {t:'Bring the relief runabout forward',f:()=>check('practiceRover')},
            {t:'Practise stopping incoming fire',f:()=>check('practiceProjectileGuard')},
          ] : [{t:'Stand between Malek and the relay',f:()=>check('challenge')}],onClose:()=>{promptOpen=false;}});
          document.exitPointerLock?.();
        }};
      }
      const p = ground(SIGNAL);
      if (stage !== 'listen' || G.mode !== 'foot' || P.pos.distanceTo(p) > 3.6) return null;
      return { t: 'Send the manifest', f() {
        if (promptOpen || stage !== 'listen') return;
        promptOpen = true; groundFilm?.beginListening();
        ui.choose({ name: GUIDE, sub: 'Ashwater relay', text: [
          'The green lamp stays dark, but a thin note hangs inside the casing. Your palm feels it before your ears do.',
          '“The well workers call that the Hush,” Mara says. “Don’t ask me what it is. We still have to tell the receiving crew which refugees set out.”',
          'You send the names from Mara’s copy. Each return lamp blinks. The borrowed ribbon is gone; the quiet has receded. Now every passenger is on the record, including those still waiting for confirmation.',
        ], opts: [{ t: 'Transmit and close the relay', f: () => check('transmit') }],
          onClose: () => { promptOpen = false; groundFilm?.cancelListening(); },
        });
        document.exitPointerLock?.();
      } };
    },
    update(dt) {
      shipboard?.update(dt,P.pos);
      if (visitor) animatePerson(visitor,{talk:promptOpen?1:0},dt);
      groundFilm?.update(dt, stage, P.pos, promptOpen);
      if(footwork&&(G.safe||G.crossing||G.mode!=='foot'))beginFootwork(); // paused/modal time and movement never accumulate a successful rehearsal
      if(hushWitness&&(G.safe||G.crossing||G.mode!=='foot'||G.zone!=='kharuun'||!P.alive))hushWitness=null;
      if(shotWitness&&(G.safe||G.crossing||G.mode!=='foot'||G.zone!=='kharuun'||!P.alive))shotWitness=null;
      if(flightWitness&&(G.safe||G.crossing||G.mode!=='fly'||G.zone!=='space'||!P.alive))beginFlightWitness();
      if (!stage || closeFilm || !P.alive || G.safe || G.crossing) return;
      if(FLIGHT_PRACTICE_STAGES.includes(stage)){const event=flightEvent(dt);if(event)return check(event);}
      if(PROJECTILE_GUARD_STAGES.includes(stage)){
        if(shotWitness){const event=shotWitness;shotWitness=null;return check(event);}
        if(defeated(targets)){ui.toast('The relay attackers are down. Retry the rehearsal or return to the tally to leave practice.','info');return start(stage);}
      }
      if(stage===TRANSPORT_STAGE&&G.mode==='drive'&&G.veh===rover&&roverRoute&&Math.hypot(rover.pos.x-roverRoute.start.x,rover.pos.z-roverRoute.start.z)>=12)roverDriven=true;
      if(HUSH_STAGES.includes(stage)) {
        if(G.mode!=='foot'||G.zone!=='kharuun')return;
        const event=hushEvent(dt);if(event)return check(event);
        if(defeated(targets)){ui.toast('Both attackers are down. Try the Hush rehearsal again, or restart at your checkpoint.','info');return start(stage);}
      }
      if(FOOTWORK_STAGES.includes(stage)){const event=footworkEvent(dt);if(event)return check(event);}
      if ((stage === 'flight'||stage==='flightPracticeGates') && rings?.done) { rings.remove(); rings = null; return check('gates'); }
      if ((stage === 'battle'||stage==='flightPracticeSecondary') && ships.some(s => !s.alive)) {
        ui.toast('The relay shuttle was lost. Back to the interception.', 'bad');
        start(stage);
        return;
      }
      if(stage==='flightPracticeSecondary'&&defeated(targets)){ui.toast('The raider fell before the locked-launch rehearsal. Retry or leave optional flight practice.','info');return start(stage);}
      if (stage === 'battle' && defeated(targets)) { targets = []; return check('raiders'); }
      if (stage === 'landing' && G.zone === 'kharuun' && G.mode === 'fly' && landingCraft && G.veh === landingCraft && !landingAdvice && G.hints !== false) {
        const p = landingCraft.pos;
        if (!landingNear(p) && p.y - height(p.x, p.z) <= 30) {
          landingAdvice = true;
          radio(GUIDE, 'Move closer to the Landing flats marker. Enter its 16 m circle and use Land when it appears.');
        }
      }
      if (stage === 'landing' && G.mode === 'foot' && landingCraft?.parked && G.veh == null && landingCraft.zone === G.zone && landingNear(landingCraft.pos)) {
        landingCraft = null;
        return check('landed');
      }
      if (stage === 'walk' && G.mode === 'foot' && P.pos.distanceTo(ground(RENDEZVOUS)) < 4) return check('atRelay');
      if (stage === 'defend' && defeated(targets)) {
        // Keep the defeated actor handles until cinematic cleanup; the ground
        // raider has a death animation that may still be present at receipt.
        return check('drones');
      }
      if(stage==='duel' && targets.length===1 && targets[0].alive && !targets[0].removed) {
        const malek=targets[0], near=P.pos.distanceTo(malek.pos)<6;
        if(defeatTime) {
          P.weapon=0; P.focus=0; stowBlade(dt); P.body.v.set(0,0,0);
          animatePerson(P.rig,{speed:0,blade:0,stagger:1},dt);
          if((defeatTime-=dt)<=0) {
            G.api.removeEnts(targets);targets=[];G.target=null;
            return check('overpowered');
          }
          return;
        }
        if(near) duelTime+=dt;
        // A real close-range exchange buys time. Skilled guarding/striking
        // cannot rewrite this memory, and standing within reach eventually
        // yields the same authored disarm; ordinary deaths still retry.
        if(near && duelTime>3 && ((duelContacts>=3)||(P.hp<=P.maxHp*.42)||duelTime>=13)) {
          defeatTime=1.05;
          malek.duel.kind='heavy';malek.duel.wind=.38;malek.duel.rest=0;malek.stag=0;
          P.hp=Math.min(P.hp,P.maxHp*.42);P.weapon=0;P.focus=0;stowBlade(.18);
          radio('Lord Malek','Enough. You held the ground, Serrat. You did not hold your blade.');
          ui.banner('Overpowered','Mara kept the civilian copy safe.','narrative');
          return;
        }
      }
      // Bound the chart too: only the ordinary Kharuun skip may move the
      // leash, from the interception to the destination's descent envelope.
      const jump = stage === 'chart' && G.skip?.name === 'Kharuun';
      if (jump && G.skip.done) outbound = true;
      const anchor = outbound ? engine.destination() : origin;
      const range = outbound ? engine.arrivalRadius() + 3500 : G.zone === 'space' ? 3800 : stage === 'landing' ? 1500 : 140;
      if (!jump && anchor && P.pos.distanceTo(anchor) > range) {
        ui.toast('Back to the prologue checkpoint', 'info');
        start(stage);
      }
    },
    tip() {
      if (!['walk','survey',...RELIEF_STAGES,...FOOTWORK_STAGES,...HUSH_STAGES,TRANSPORT_STAGE,...PROJECTILE_GUARD_STAGES,'defend','duel'].includes(stage) || G.hints === false || G.mode !== 'foot') return null;
      return { id: 'memory-kit', keys: KIT_TIP[device()], lit: '' };
    },
    markers() {
      if(shipboard){const m=shipboard.marker(stage);return m?[m]:[];}
      if(stage===TRANSPORT_STAGE)return [{pos:rover?(G.mode==='drive'&&G.veh===rover?roverRoute.end:rover.pos):ground(TALLY),label:rover?(G.mode==='drive'?'Relief unloading flats':'Borrowed Dustrunner'):'Continue the tally'}];
      if ((stage === 'flight'||stage==='flightPracticeGates') && rings) return [{ pos: rings.pts[Math.min(rings.next, rings.pts.length - 1)], label: 'Guide ring' }];
      if (stage === 'battle'||stage==='flightPracticeSecondary' || HUSH_STAGES.includes(stage) || PROJECTILE_GUARD_STAGES.includes(stage) || stage === 'defend' || stage === 'duel') {
        const markers=targets.filter(e=>e.alive&&!e.removed&&e.zone===G.zone).map(e=>({pos:e.pos,label:e.name,kind:'enemy',entity:e}));
        if(PROJECTILE_GUARD_STAGES.includes(stage))markers.push({pos:ground(TALLY),label:'Leave practice at tally'});
        return markers;
      }
      if (stage === 'chart') { const p = engine.destination(); return p ? [{ pos: p, label: 'Kharuun' }] : []; }
      if (stage === 'landing') return [{ pos: landingMark(), label: 'Landing flats' }];
      if (RELIEF_STAGES.includes(stage)) return [{pos:ground(stage==='reliefCollect'?AID:AID_RETURN),label:stage==='reliefCollect'?'Medical supplies':'Relief handover'}];
      if(stage==='survey'||stage==='confront')return [{pos:ground(stage==='survey'?TALLY:MALEK),label:stage==='survey'?'Unanswered tally':'Lord Malek'}];
      if (stage === 'walk' || stage === 'listen') return [{ pos: ground(stage === 'walk' ? RENDEZVOUS : SIGNAL), label: 'Ashwater relay' }];
      return [];
    },
    objective() {
      if(shipboard){const o=shipboard.objective(stage);return o?{title:FLAGSHIP,text:o.text,sub:o.sub,hint:G.hints===false?null:{keys:[[{touch:'Use',keys:'E',pad:'X'}[device()],'Interact']],coach:'act'}}:null;}
      if (!stage || !TEXT[stage]) return null;
      // The historical chart checkpoint spans the jump and the ordinary
      // approach. Describe the actual current leg rather than asking twice.
      const lesson = stage === 'chart' ? (G.skip?.name === 'Kharuun' ? 'jumping' : G.zone === engine.destinationOrbit() ? 'approach' : 'chart')
        : stage === 'landing' && G.mode === 'auto' ? 'touchdown' : stage;
      const [text, sub, touch, keys, pad, coach] = TEXT[lesson];
      let guidance = sub;
      if(stage==='flightPracticeManeuver'&&flightWitness?.rolled)guidance='Roll complete. Now hold Boost until the Finch accelerates and crosses open space. Use leaves practice.';
      if(stage==='flightPracticeSecondary'&&G.lock>=1&&targets.includes(G.target))guidance='Lock acquired. Launch the ordinary secondary missile now; Use leaves practice.';
      if(stage===TRANSPORT_STAGE)guidance=rover?(G.mode==='drive'?'Drive toward the unloading marker. Stop inside 6 m, then Get out.':'Walk to the marked Dustrunner and Board. This vehicle is borrowed for the memory only.'):'The runabout has no clear route. Return to the tally and choose Continue without rover rehearsal.';
      if (lesson === 'landing' && G.mode === 'fly' && !G.crossing && landingCraft && G.veh === landingCraft) {
        const p = landingCraft.pos, distance = Math.hypot(p.x - GROUND_START[0], p.z - GROUND_START[1]);
        if (!landingNear(p) && p.y - height(p.x, p.z) <= 30) guidance = `Move closer to the Landing flats marker (${Math.ceil(distance)} m away). Enter the 16 m landing circle; use Land when it appears.`;
      }
      const chapter = STAGES.indexOf(FLIGHT_PRACTICE_STAGES.includes(stage)?stage==='flightPracticeSecondary'?'battle':'flight':RELIEF_STAGES.includes(stage)||FOOTWORK_STAGES.includes(stage)||HUSH_STAGES.includes(stage)||stage===TRANSPORT_STAGE||PROJECTILE_GUARD_STAGES.includes(stage) ? 'survey' : stage);
      return { title: PROLOGUE_TITLE, text, sub: `Scene ${chapter + 1} of ${STAGES.length} · ${guidance}`, hint: G.hints === false || !keys ? null : {
        keys: [[({ touch, keys: keys.replace('keyboard aim', aimKeyLabel()), pad })[device()], lesson === 'chart' ? 'Chart and jump' : 'Controls']], coach,
      } };
    },
  };
}
