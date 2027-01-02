import { PAVILION_POINTS } from './zenith-pavilions.js';
import { exhibitGeometry } from './zenith-exhibits.js';
import { ZENITH_DECK_STYLE } from './zenith-visuals.js';
// Zenith gameplay hub: point, geometry, lift and coverage data are authored once.
// No gameplay simulation is copied; every live station invokes an existing API.
// The five bands are local to the single registered Zenith orbital facility.
export const HUB_DISTRICTS=Object.freeze([
  {id:'undercurrent',name:'The Undercurrent',y:-24,color:ZENITH_DECK_STYLE.undercurrent.accent,blurb:'Copper and amber market halls, real provisions, fabrication, loadout and safe practice.'},
  {id:'meridian',name:'The Meridian',y:-12,color:ZENITH_DECK_STYLE.meridian.accent,blurb:'Electric arcade and entertainment rooms, public contracts, affiliations and journal.'},
  {id:'exchange',name:'The Exchange',y:0,color:ZENITH_DECK_STYLE.exchange.accent,blurb:'Silver technology concourse, eleven inward-facing merchants and workshop destinations, flight and real hangar access.'},
  {id:'crown',name:'The Crown',y:12,color:ZENITH_DECK_STYLE.crown.accent,blurb:'Jade and ivory residential salons, luxury goods, leisure, private berth and Crown Suite.'},
  {id:'grand',name:'The Grand Concourse',y:60,color:ZENITH_DECK_STYLE.grand.accent,blurb:'Royal-blue observation gallery, expedition contracts, cultural displays and extensible integration desks.'},
]);
const district=id=>HUB_DISTRICTS.find(d=>d.id===id);
export const HUB_DESKS=Object.freeze([
  {id:'bench',district:'undercurrent',x:0,z:-36,label:'Development bench (isolated fixture)',action:'sandbox'},
  {id:'loadout',district:'undercurrent',x:-22,z:-32,label:'Character equipment and inventory',action:'gear'},
  {id:'skills',district:'undercurrent',x:22,z:-32,label:'Character progression and skills',action:'skills'},
  {id:'pack',district:'undercurrent',x:-22,z:-4,label:'Inventory and consumables',action:'inventory'},
  {id:'status',district:'undercurrent',x:22,z:-4,label:'Character status and attributes',action:'hero'},
  {id:'contracts',district:'meridian',x:0,z:-36,label:'Public daily and weekly contracts',action:'contracts'},
  {id:'affiliations',district:'meridian',x:22,z:-32,label:'Factions and relationships',action:'factions'},
  {id:'records',district:'meridian',x:-22,z:-32,label:'Campaign journal and codex',action:'journal'},
  {id:'chart',district:'meridian',x:22,z:-4,label:'Galactic navigation chart',action:'map'},
  {id:'directory',district:'grand',x:0,z:-36,label:'Zenith visitor directory',action:'directory'},
  {id:'coverage',district:'grand',x:-22,z:-32,label:'Gameplay integration index',action:'coverage'},
  {id:'observatory',district:'grand',x:22,z:-32,label:'Galactic navigation chart',action:'map'},
  {id:'practice',district:'grand',x:-22,z:-4,label:'Disposable practice bench',action:'sandbox'},
]);
export const HUB_POINTS=Object.freeze(Object.fromEntries([
  ...Object.entries(PAVILION_POINTS),
  ...HUB_DESKS.flatMap(d=>[['hub-'+d.id,[d.x,district(d.district).y,d.z]],['hub-'+d.id+'-approach',[10,district(d.district).y,d.z]]]),
  ...HUB_DISTRICTS.flatMap(d=>[['hub-'+d.id+'-aisle',[10,d.y,-68]],['hub-'+d.id+'-directory',[12,d.y,-72]],['hub-'+d.id+'-front',[15,d.y,10]],['hub-'+d.id+'-up',[5,d.y,-76]],['hub-'+d.id+'-down',[-5,d.y,-76]]]),
]));
// Opposite doors form adjacent pairs, not global teleport links.
export const HUB_LIFTS=Object.freeze(HUB_DISTRICTS.slice(0,-1).flatMap((d,i)=>{
  const next=HUB_DISTRICTS[i+1],up='hub-'+d.id+'-up',down='hub-'+next.id+'-down';
  return [{from:up,to:down,label:'Lift: '+next.name},{from:down,to:up,label:'Lift: '+d.name}];
}));
export function hubLiftAllowed(from,{zone,mode,alive,frozen,busy,point}){
  const at=HUB_POINTS[from];
  return !!at&&zone==='space'&&mode==='foot'&&alive&&!frozen&&!busy&&Array.isArray(point)&&Math.hypot(...at.map((v,i)=>v-point[i]))<=3.8&&HUB_LIFTS.some(l=>l.from===from);
}
// The express lift uses the same station, registered floors and existing
// physical hangar. It moves only the player; parked ships never move or clone.
export const HUB_EXPRESS_TARGETS=Object.freeze([
  ...HUB_DISTRICTS.map(d=>Object.freeze({id:d.id,label:d.name,point:HUB_POINTS['hub-'+d.id+'-directory']})),
  Object.freeze({id:'hangar',label:'Hangar — proceed to your ship',point:Object.freeze([0,0,30])})
]);
export function hubExpressDestination(from,to,{zone,mode,alive,frozen,busy,point},bank='rear'){
  if(bank!=='front'&&bank!=='rear')return null;
  const at=HUB_POINTS['hub-'+from+(bank==='front'?'-front':'-directory')];
  if(!at||zone!=='space'||mode!=='foot'||!alive||frozen||busy||!Array.isArray(point)||point.length!==3||!point.every(Number.isFinite)||Math.hypot(...at.map((v,i)=>v-point[i]))>3.8)return null;
  if(from===to)return null;
  return bank==='front'&&to!=='hangar'?HUB_POINTS['hub-'+to+'-front']||null:HUB_EXPRESS_TARGETS.find(t=>t.id===to)?.point||null;
}
export const hubDistrictAt=y=>HUB_DISTRICTS.find(d=>Math.abs(d.y-y)<5)||null;
export function hubRoutePoint(fromY,toY,local=null){
  const a=hubDistrictAt(fromY),b=hubDistrictAt(toY);if(!a||!b||a===b)return null;
  if(Array.isArray(local)&&local.length===3&&local.every(Number.isFinite)){
    const bank=['front','directory'].map(suffix=>{const point='hub-'+a.id+'-'+suffix,p=HUB_POINTS[point];return {point,dist:Math.hypot(local[0]-p[0],local[2]-p[2])};}).sort((a,b)=>a.dist-b.dist)[0];
    return {point:bank.point,label:'Express lift: '+b.name};
  }
  const from='hub-'+a.id+(b.y>a.y?'-up':'-down'),link=HUB_LIFTS.find(l=>l.from===from);
  return link?{point:from,label:link.label}:null;
}
export const hubContains=(x,y,z)=>Math.abs(x)<44&&z>-86&&z<14&&[-24,-12,60].some(h=>y>=h-1&&y<h+11);
// Existing lower and upper floors are retained; the two service decks and
// rooftop gallery use the same shell/box primitives as the original station.
export function hubGeometry(box,glow,glass){
  const dark=0x242135,trim=0x86779b,floor=0x39354c;
  for(const d of HUB_DISTRICTS.filter(d=>[-24,-12,60].includes(d.y))){
    const y=d.y,style=ZENITH_DECK_STYLE[d.id];box(0,y-1,-36,88,2,100,style.floor);
    for(const x of [-44,44])if(y===60){
      box(x,y+1,-36,2,2,100,dark);box(x,y+9.5,-36,2,3,100,dark);
      for(const z of [-85,-60,-35,-10,13])box(x,y+5,z,2,6,1.2,trim);
      glass({x0:x-.4,x1:x+.4,y0:y+2,y1:y+8,z0:-85,z1:13});
    }else box(x,y+5.5,-36,2,11,100,style.metal);
    for(const z of [-86,14])box(0,y+5.5,z,88,11,2,style.metal);
    if(y===60)box(0,y+11.5,-36,88,1,100,dark);
    for(const x of [-32,32])for(const z of [-70,-42,-14,8]){box(x,y+5.25,z,.8,10.5,.8,trim);glow(x,y+9.4,z,.9,1.5,.9,d.color);}
    for(const z of [-60,-20,2])glow(0,y+.04,z,12,.05,.32,d.color);
    for(const desk of HUB_DESKS.filter(q=>q.district===d.id)){
      box(desk.x,y+.65,desk.z-4,6,1.3,2,trim);glow(desk.x,y+1.35,desk.z-3,5,.12,.1,d.color);
    }
  }
  exhibitGeometry(box,glow);
  // Continuous enclosed elevator spine behind the deck portals. No path,
  // ship pad or old cabin interaction is cut to mount this extension.
  box(0,18,-84,20,84,6,dark);
  for(const d of HUB_DISTRICTS){
    // Front public express bank, within the entrance, clear of center aisle.
    box(15,d.y+1.95,13,5.4,3.9,.6,ZENITH_DECK_STYLE[d.id].metal);
    // Pair of recessed elevator doors in a shared vestibule.
    box(15,d.y+1.8,12.67,4.8,3.5,.06,dark,false);
    glow(15,d.y+1.8,12.62,.16,3.4,.05,d.color);
    // Express directory: a small illuminated terminal alongside the lift bank.
    box(12,d.y+1.05,-75.2,1.7,2.1,.45,dark);
    glow(12,d.y+1.5,-74.94,1.4,.8,.05,d.color);
    for(const x of [-5,5]){
      box(x,d.y+2.2,-80.8,4,4.4,.4,trim);glow(x,d.y+3.7,-80.5,3,.4,.1,d.color);
    }
  }
}
export const hubNodes=()=>HUB_DISTRICTS.filter(d=>[-24,-12,60].includes(d.y)).flatMap(d=>[[-5,-76],[5,-76],[0,-60],[-14,-50],[14,-50],[-14,-46],[14,-46],[0,-20],[-18,-16],[18,-16],[0,3]].map(([x,z])=>[x,d.y,z]));
// Only the three nearest are lit, so extra entries even out a dark deck at no cost.
// A fill lamp carries its deck's floor height and counts only while that deck is
// walked, so it never takes a lit slot from the concourse through a floor.
const FILL_LIGHT={undercurrent:0xffc98a,meridian:0xc9a0ff,crown:0xffefd2,grand:0xbcd2ff};
export const hubLamps=()=>HUB_DISTRICTS.flatMap(d=>[[-16,d.y+5,-36,d.color],[16,d.y+5,-10,d.id==='meridian'?0x429dff:d.id==='crown'?0xffefd2:d.id==='grand'?0xe6e5ed:d.color],
  ...(FILL_LIGHT[d.id]?[[0,d.y+6,-62,FILL_LIGHT[d.id],d.y],[0,d.y+6,2,FILL_LIGHT[d.id],d.y]]:[])]);
// Registry for production mechanics: live means an actual existing production
// entry point; fixture is explicit-state practice only; external means location,
// canon, quest or reward authority must remain where it is implemented.
const live=(id,source,district,test,prereq='ordinary station access')=>({id,source,district,status:'live',prereq,test});
const fixture=(id,source,district,test,prereq='disposable fixture; no live payout')=>({id,source,district,status:'fixture',prereq,test});
const external=(id,source,district,prereq,test)=>({id,source,district,status:'external',prereq,test});
export const HUB_COVERAGE=Object.freeze([
  live('lift-nine-manifest','first-watch.js / zenith-ui.js','grand','first-watch.cjs','Halden fountain rubbing • visitor directory • Cinder settlement'),
  live('walk-and-interact','player.js / input.js / world.js','exchange','zenith.mjs'),
  live('npc-dialogue','crowd.js / missions.js','meridian','zenith-commercial.cjs'),
  live('desktop-touch-gamepad','input.js / sheet.js','grand','zenith-commercial.cjs, mobile-flight-layout.cjs'),
  live('lift-and-docking','orbital-boarding.js / orbit-facilities.js','exchange','zenith.mjs, zenith.mjs'),
  live('planet-transit-and-chart','universe.js / orbit-facilities.js','meridian','five-worlds.mjs','first orbit for Spindle; fly to travel'),
  live('merchant-commerce','merchants.js / commerce.js / shop.js','exchange','commerce.mjs, zenith.mjs'),
  live('craft-and-upgrade','rpg.js / shop.js','exchange','zenith.mjs, commerce.mjs'),
  live('inventory-and-consumables','inventory.js / invui.js / rpgui.js','undercurrent','items.mjs, commerce.mjs'),
  live('gear-and-outfits','rpg.js / rpgui.js / catalog.js','undercurrent','items.mjs, zenith.mjs'),
  live('xp-and-skills','rpg.js / rpgui.js','undercurrent','items.mjs','earned points only'),
  live('faction-and-relationships','factions.js / relations.js / rpgui.js','meridian','factions.mjs, relations.mjs','earned standing and contact history'),
  live('journal-and-codex','journal.js / rpgui.js','meridian','mission-cues.mjs','earned discoveries only'),
  live('daily-weekly-contracts','contracts.js','meridian','contracts.mjs','global earned progress; no synthetic claims'),
  live('commodity-price-board','orbitmarket.js / economy.js','exchange','orbital.mjs'),
  live('ship-purchase-fitting-repair','fleet.js / hangar.js / commerce.js','exchange','fleet.mjs, hangar.mjs'),
  live('garage-purchase-customization','garage.js / hangar.js','exchange','vehicle-state.mjs, zenith.mjs','stored vehicles delivered on Veyra'),
  live('property-stash-wardrobe-trophies','safehouse.js','crown','zenith.mjs','existing Crown Suite ownership'),
  live('rest-and-food','commerce.js / safehouse.js','crown','zenith.mjs','ordinary cost and needs'),
  live('cards-and-table-games','cards.js / zenith-games.js','crown','cards.mjs, zenith.mjs'),
  live('arcade-flight-and-race','zenith-sim.js / zenith-sim-ui.js','crown','zenith.mjs'),
  live('arcade-reflex','zenith-sim.js / zenith-sim-ui.js','crown','zenith.mjs'),
  live('save-and-recovery','saves.js / main.js','exchange','saves.mjs, zenith.mjs','existing Format-2 station ID'),
  live('photo-mode','photo.js / main.js','grand','photo.cjs','normal pause menu'),
  live('public-exhibit-interpretation','zenith-exhibits.js / zenith-ui.js / asset-library.js','grand','zenith.mjs, zenith-pavilions.cjs','physical public model; no story unlock'),
  external('nine-hole-minigolf','mini-golf.js / mini-golf-ui.js','meridian','Braxton and first-win reward belong to the Footings; use the native course','mini-golf.mjs'),
  live('asset-streaming','asset-library.js / zenith-commercial.js','exchange','zenith.mjs, asset-library.mjs'),
  fixture('fixture-commerce-and-progression','zenith-sandbox.js / inventory.js / rpg.js','undercurrent','zenith.mjs'),
  fixture('fixture-companions-and-affiliations','zenith-sandbox.js / relations.js / factions.js','undercurrent','zenith.mjs'),
  fixture('fixture-vehicle-and-fleet','zenith-sandbox.js / garage.js / fleet.js','grand','zenith.mjs'),
  fixture('fixture-racing-and-cards','zenith-sandbox.js / trials.js / cards.js','grand','zenith.mjs'),
  live('build-techniques-and-signature-gear','signatures.js / rpg.js / rpgui.js','undercurrent','signatures.mjs','earned points and pieces; shown on the character and gear screens'),
  external('ground-driving-parking','ground.js / garage.js / surface-network.js','exchange','vehicle recall and roads require registered surface; showroom stays live','surface-transport.mjs'),
  external('surface-public-transport','apron-transit.js / surface-road-plan.js','exchange','actual bus, road, lifts remain local surface; station has own registered lifts','surface-play.mjs'),
  external('surface-races','trials.js / surface-path.js','crown','physical courses require native collision routes; arcade available','zenith.mjs'),
  external('combat-and-arena','combat.js / melee.js / arena.js','undercurrent','station is civil public space; existing arcade reflex activity only','existing local arena tests'),
  external('bounties-and-quest-encounters','bounties.js / quests.js / encounters.js','meridian','assigned targets and missions retain original registered locations','jobplay.mjs'),
  external('orbital-contracts-and-discoveries','orbital-activities.js / orbital-ledger.js','meridian','existing native orbital facilities own starts/rewards; map points visitors there','orbital-expansion.mjs'),
  external('salvage-and-mining','space.js / orbital-activities.js / commerce.js','exchange','salvage field and mining require real orbit; retail exchange remains live','orbital.mjs'),
  external('faction-membership-and-local-reputation','factionlife.js / factions.js','meridian','joining/promoting via existing representatives, no station privilege shortcut','factions.mjs'),
  external('live-companion-and-campaign-decisions','veyra-campaign.js / relations.js / mission-cues.js','meridian','story-local earned progression, no duplicated companion or ending','veyra-campaign.mjs'),
  external('planetary-campaigns','khstory.js / khact2.js / khact3.js / elyndra.js / chandra-campaign.js / habes-story.js','meridian','each world retains original story and prerequisites','five-worlds.mjs'),
  external('hush-and-underground','powers.js / underground.js / veyra-underground.js / deeplevels.js','undercurrent','protected reveals and world-specific unlocks','veyra-campaign.mjs'),
  external('liberation-and-world-activity','liberation.js / activities.js / tierjobs.js','meridian','regional flags, jobs and rewards bound to original districts','jobplay.mjs'),
  external('finds-and-exploration','finds.js / wildlife.js / checks.js','grand','unearned discoveries remain native; normal journal reflects earned data','five-worlds.mjs'),
  external('cinematic-and-prologue','prologue.js / campaign-cinematics.js / mission-cues.js','grand','earned triggers and story-local checkpoints; no replay bypass','campaign-cinematics.mjs'),
  external('physical-air-and-orbit-flight','ships.js / player.js / universe.js','crown','real ship flight via existing station hangar; no ground flight shortcut','planet-travel.cjs'),
  external('stealth-and-alerts','encounters.js / access.js / silencer.js','undercurrent','native pursuit/mission state and encounter constraints','existing local encounter tests'),
  external('ground-movement-and-special-traversal','player.js / road.js / bridge-collision.js','undercurrent','wall/terrain/traversal features depend on original surfaces','surface-play.mjs'),
  external('native-delivery-and-trade-jobs','trade.js / economy.js / aloftjobs.js','exchange','actual route and cargo validation retained; not an instant reward terminal','jobflight.mjs, commerce.mjs'),
  external('dialogue-checks-and-branching','checks.js / quests.js / missions.js','meridian','checks require the existing originating dialogue; fixture support response is not a quest','jobplay.mjs'),
  external('regional-ambient-simulation','city.js / weather.js / orbittraffic.js / deeplife.js / footlife.js / siltlife.js / interiorlife.js','grand','weather, traffic and regional events stay contextual to their registered zones','five-worlds.mjs'),
  external('native-boardable-capitals','capitals.js / orbital-boarding.js / veyra-orbit-ops.js','grand','other registered capital layouts and their access rules unchanged','orbit-facilities.mjs'),
  external('world-specific-vehicle-and-transport','khrover.js / khwells.js / aloft.js / apron-transit.js','exchange','local rover and route ownership must stay native','surface-transport.mjs'),
  external('field-companions','companions.js / relations.js','meridian','friends join at their own posts on Veyra and are earned; the relationship fixture shows stages only','companions.mjs'),
  external('orbital-battles','orbit-battles.js','grand','fought in open orbit with real ships; flown to from the station berth','orbit-battles.mjs'),
  external('cross-world-delivery-campaign','open-road.js','meridian','starts with Ngozi and ends on Kharuun; earned choices, no replay','open-road.mjs'),
  external('other-interiors-and-residences','interiors.js / safehouse.js','crown','native dwelling ownership not teleported across planets','interiors.mjs'),
]);
