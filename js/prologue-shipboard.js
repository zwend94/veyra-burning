// Historical deck exercise adapter. No purchasing, fleet registration, ordinary
// ship service, NPC identity, or save writes: createPrologue owns checkpoints.
// The existing capital deck kit supplies floor, collider, lift and fitted rooms;
// the actual Measured Horizon exterior remains in the already-authored film.
import { G, V3 } from './core.js';
import { addProvider, zoneRoot } from './world.js';
import { createCapitalBerth } from './capital-facility.js';
import { createCapitalInterior } from './capital-interior.js';
import { makePerson, animatePerson, disposeHeroBlade } from './people.js';
import { FLAGSHIP, VALECH } from './prologue-bridge.js';

import { SHIPBOARD_STAGES, SHIPBOARD_PRACTICE_STAGES, NAVIGATION_STAGE, FLIGHT_PRACTICE_STAGES, isShipboardPractice, isShipboardStage, nextShipboardStage } from './prologue-state.js';
import { createDeckMap } from './capital-minimap.js';
export { SHIPBOARD_STAGES, isShipboardStage, nextShipboardStage };
export const HISTORICAL_BERTH = 'memory-measured-horizon';
const lessons = Object.freeze({
  bridgeOrders: {spot:'briefCapitalNav',label:'Commander Edrin Valech',prompt:'Speak to Valech',next:'bridgeManifest',
    lines:['Serrat, the escorts can hold the lane only while it remains open. The relief commission has asked for a count.','We know who left. We do not know who reached safety. Take the open passenger record to the dispatch console.'], choice:'Accept the evacuation order'},
  bridgeManifest: {spot:'briefCapitalHelm',label:'Passenger record',prompt:'Review the passenger record',next:'bridgeLift',
    lines:['The tally records departures, not arrivals. The blank reception column belongs to the receiving crew at Ashwater.','Mara Tesk has the duplicate aboard the relay shuttle. Leave the record open until she can confirm receipt.'],choice:'Confirm the unclosed record'},
  bridgeNavigation: {spot:'briefCapitalNav',label:'Navigation console',prompt:'Review the convoy route',next:'bridgeLift',
    lines:['The route display carries the evacuation record from Veyra to the Ashwater receiving party on Kharuun. The passenger count remains open until Mara delivers it.','The Finch is assigned to the relay shuttle. Confirm the receiving destination, then mark the forward lift to reach the flight dispatch. This is a remembered route briefing; the flagship remains under Valech’s command.'],choice:'Confirm Ashwater on Kharuun and mark the lift'},
  bridgeInventory: {spot:'briefCapitalHelm',label:'Field kit review',prompt:'Review the field kit',instruction:'Open the real Inventory screen and select Gear or Consumables. Close when you have reviewed the filtered pack.'},
  bridgeJournal: {spot:'briefCapitalHelm',label:'Dispatch journal',prompt:'Open the mission journal',instruction:'Open the mission journal and select Show on map for the evacuation dispatch.'},
  bridgeChart: {spot:'briefCapitalHelm',label:'Historical deck plan',prompt:'Open the deck plan',instruction:'Set the marker on Lift (forward) in the real deck plan.'},
  bridgeLift: {spot:'briefCapitalTransitFore',label:'Aft deck lift',prompt:'Ride the lift aft',next:'bridgeDispatch'},
  bridgeDispatch: {spot:'briefCapitalHangar',label:'Relay shuttle dispatch',prompt:'Confirm the flight dispatch',next:'flight',
    lines:['Mara: Serrat, the families are aboard. I have the passenger list. Follow my shuttle through the departure rings; don’t let their names disappear between worlds.'],choice:'Launch the Finch'},
});
const safeUnder = (boxes,p) => boxes.some(b => !b.foot && !b.noland && p.x>b.x0+.35 && p.x<b.x1-.35 && p.z>b.z0+.35 && p.z<b.z1-.35 && Math.abs(b.y1-p.y)<.35);
const clearAt = (boxes,p) => !boxes.some(b => b.x1>p.x-.36 && b.x0<p.x+.36 && b.z1>p.z-.36 && b.z0<p.z+.36 && b.y1>p.y+.08 && b.y0<p.y+1.9);
function openFloor(berth,point) {
  if(!point)return null;
  const {boxes}=berth.cap;
  for(const [x,z] of [[0,0],[0,1],[0,-1],[1,0],[-1,0],[0,2],[2,0],[-2,0],[0,-2],[3,0],[-3,0],[0,3],[0,-3]]) {
    const p=point.clone().add(V3(x,0,z));
    if(safeUnder(boxes,p)&&clearAt(boxes,p))return p;
  }
  return null;
}
function removeActor(actor) {
  if(!actor)return;
  actor.removeFromParent(); disposeHeroBlade(actor);
  if(actor.userData.cloth)actor.userData.j.hips.children[0]?.geometry.dispose();
}

// All lifecycle dependencies are injected so native tests can exercise the
// actual berth and fit-out without loading a renderer or permanent services.
// stage()/advance() are owned by createPrologue; place() is the same runtime
// relocation callback used by the existing capital transit lift.
export function mountHistoricalShipboard({state=G,stage,advance,place,choose,root=zoneRoot('space'),
  practice,acquire,fitOut=createCapitalInterior,makeBerth=createCapitalBerth,renderActor=true}={}) {
  if(!state.prologueActive||state.zone!=='space'||!Array.isArray(state.places)||typeof stage!=='function'||typeof advance!=='function'||typeof place!=='function'||typeof choose!=='function')return null;
  // Reserved only for this memory, offset from the ordinary berth: never
  // publish to the campaign's orbital capital registry or assign ownership.
  let berth;
  try { berth=makeBerth('horizon','space',[15000,-16000]); } catch { return null; }
  if(!berth)return null;
  let fit=null, removeProvider=null, commander=null, disposed=false, opened=false;
  const {cap,pl}=berth;
  const dispose=()=>{
    if(disposed)return;disposed=true;opened=false;
    const i=state.places.indexOf(pl);if(i>=0)state.places.splice(i,1);
    removeProvider?.(); removeActor(commander); commander=null;fit?.dispose();berth.dispose();
  };
  try {
    cap.id=pl.id=HISTORICAL_BERTH; cap.name=pl.name=FLAGSHIP; cap.historical=true;
    // No ordinary crowd actors, world NPCs, shipyard, recruitment or trade
    // service registrations. The captain lives only inside this mount.
    pl.people=[];pl.npcs=[];pl.folk=0;pl.noHangar=true;
    pl.blurb='A remembered civilian relief flagship above Veyra';
    root.add(cap.group);
    fit=fitOut({berth,quality:()=>state.quality,...(acquire?{acquire}:{})});
    const points=Object.fromEntries([...SHIPBOARD_STAGES,...SHIPBOARD_PRACTICE_STAGES,NAVIGATION_STAGE].map(id=>[id,openFloor(berth,pl.spots[lessons[id].spot])]));
    const liftEnd=openFloor(berth,pl.spots.briefCapitalTransitAft);
    const start=openFloor(berth,points.bridgeOrders?.clone().add(V3(-4,0,3)));
    if(!liftEnd||!start||Object.values(points).some(p=>!p)){dispose();return null;}
    state.places.push(pl);
    removeProvider=addProvider('space',(x,z,r,out)=>{
      if(Math.abs(x-cap.pos.x)<cap.r+r&&Math.abs(z-cap.pos.z)<cap.r+r)out.push(...cap.boxes);
    });
    if(renderActor){
      // Original approved fallback palette from the opening film; this is a
      // named historical actor, not a campaign recruit or damageable entity.
      commander=makePerson({species:'crested',skin:0x527bb5,bone:0xae9472,crest:'ridge',hairStyle:-1,
        coat:0x20373b,coat2:0x7d8b79,trousers:0x263238,height:1.83,build:.94,scarf:0x857c62,sash:0xf0b87e});
      commander.position.copy(points.bridgeOrders);commander.rotation.y=Math.PI;root.add(commander);
    }
    const map=createDeckMap({berth:()=>disposed?null:berth});
    // Restore the physical checkpoint route, not a new orbital navigation order.
    if(stage()===NAVIGATION_STAGE&&!map.setTarget('briefCapitalNav')){dispose();return null;}
    const live=id=>!disposed&&state.prologueActive&&state.zone==='space'&&state.mode==='foot'&&stage()===id;
    const near=(id,p)=>points[id]&&p&&p.distanceTo(points[id])<=3.4;
    return {
      berth,points,start,liftEnd,map,dispose,
      get ready(){return fit.ready;},
      spawn(id){return (id==='bridgeOrders'?start:id==='bridgeDispatch'?liftEnd:id===NAVIGATION_STAGE?points.bridgeManifest:points[id])?.clone()||null;},
      marker(id){const p=points[id];return p?{pos:p,label:lessons[id].label}:null;},
      objective(id){const l=lessons[id];return l?{text:l.prompt+'.',sub:l.instruction|| (id==='bridgeLift'?'Use the existing aft deck lift to reach the dispatch bay.':'Follow the marker across the ship and use the interaction control.')}:null;},
      interaction(player){const id=stage(), l=lessons[id];if(!l||!live(id)||!near(id,player.pos))return null;
        return {t:l.prompt,f(){if(opened||!live(id)||!near(id,player.pos))return false;
          if(isShipboardPractice(id))return typeof practice==='function'&&practice(id)!==false;
          if(id==='bridgeLift'){if(place(liftEnd.clone())===false)return false;advance(l.next);return true;}
          opened=true;
          choose({name:id==='bridgeOrders'?VALECH:id==='bridgeDispatch'?'Mara Tesk · Shuttle comms':id===NAVIGATION_STAGE?'Measured Horizon · Navigation':'Measured Horizon · Manifest',sub:FLAGSHIP,text:l.lines,
            opts:[{t:l.choice,f:()=>{if(live(id)&&near(id,player.pos)&&(id!==NAVIGATION_STAGE||map.setTarget('briefCapitalTransitFore'))){opened=false;advance(l.next);}}},
              ...(id==='bridgeManifest'&&typeof practice==='function'?[{t:'Review the field kit and route first',f:()=>{if(live(id)&&near(id,player.pos)){opened=false;advance('bridgeInventory');}}}]:[]),
              ...(id==='bridgeManifest'?[{t:'Mark Navigation and review the convoy route',f:()=>{if(live(id)&&near(id,player.pos)&&map.setTarget('briefCapitalNav')){opened=false;advance(NAVIGATION_STAGE);}}}]:[]),
              ...(id===NAVIGATION_STAGE?[{t:'Keep the route open for another review',f:()=>{opened=false;}}]:[]),
              ...(id==='bridgeDispatch'?[{t:'Launch with optional flight practice',f:()=>{if(live(id)&&near(id,player.pos)){opened=false;advance(FLIGHT_PRACTICE_STAGES[0]);}}}]:[])],onClose:()=>{opened=false;}});
          return true;
        }};
      },
      update(dt,eye){if(disposed)return;fit.update(eye);if(commander)animatePerson(commander,{talk:opened?1:0},dt);},
    };
  } catch { dispose(); return null; } // existing briefing fallback keeps Skip available
}
