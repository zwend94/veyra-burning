// Real counters inside existing signed, open-front native halls. Anchor names
// follow the authored district frame; no independent coordinates, new inventory
// system, or new save schema. Keepers lease a native shared figure only nearby.
import {G, V3} from './core.js';
import {roots} from './world.js';
import {LOOKS, makePerson, animatePerson} from './people.js';
import {merchant, registerMerchant} from './merchants.js';
import {ui} from './ui.js';

export const HALL_SHOPS = [
  {id:'s_silk_spice', anchor:'shopSilkSpice', place:'glass', name:'Silk and Spice', keeper:'Sela Renn', look:'pim', spec:'boutique', mul:1.15, purse:900, buys:['apparel','trinket','food'], stock:[['look_orchid',1],['weave_fibre',8],['duster',1],['sunfruit',6]], greeting:'The fabric comes by cargo lift and the spices by hand. Take a look; everything on this counter is for sale.'},
  {id:'s_prism_salvage', anchor:'shopPrismSalvage', place:'glass', name:'Prism Salvage', keeper:'Daro Vell', look:'cobb', spec:'salvage', mul:1, purse:1200, buys:['salvage','material','component'], stock:[['circuit',6],['scrap',12],['dock_resin',4],['weave_fibre',6]], greeting:'If it can be repaired, it belongs on a shelf instead of in the street. I buy useful salvage as well as selling it.'},
  {id:'s_aureline_teas', anchor:'shopAurelineTeas', place:'canopy', name:'Aureline Teas', keeper:'Iria Venn', look:'marsh', spec:'food', mul:1.05, purse:400, buys:['food','drink'], stock:[['bitterleaf',8],['culvert_tea',8],['sunfruit',5],['glass_candy',6]], services:['food'], greeting:'The gardens are quiet this morning. Sit a while, or take a little of their warmth with you.'},
  {id:'s_the_drip', anchor:'shopTheDrip', place:'sump', name:'The Drip', keeper:'Tavi Rook', look:'brisk', spec:'food', mul:.95, purse:350, buys:['food','drink'], stock:[['smoked_eel',8],['dock_stout',8],['noodle_bowl',6],['night_coffee',6]], services:['food'], greeting:'Long shift? The hot food and bitter coffee are cheap today. No questions asked.'}
];
const halls = [];
const vector = p => V3(p.x,p.y,p.z);
function inReach(row) {
  const p=G.player?.pos;
  return G.mode==='foot' && G.zone===row.zone && G.player?.alive!==false && p &&
    Math.hypot(p.x-row.front.x,p.z-row.front.z)<=3 && Math.abs((G.player.body?.p?.y??p.y)-row.front.y)<=3.2;
}
function release(row) {
  if (!row.rig) return;
  // Static body buffers/materials belong to people.js's shared figure cache.
  // The native moving coat is the only geometry uniquely owned by this rig.
  if(row.rig.userData.cloth) row.rig.userData.j.hips.children[0]?.geometry?.dispose();
  row.rig.removeFromParent();
  row.rig=null;
}
export function initHallShops(open, choose=opts=>ui.choose(opts)) {
  for(const def of HALL_SHOPS) {
    if(halls.some(row=>row.id===def.id)) continue;
    const pl=G.places.find(p=>p.id===def.place);
    const front=pl?.spots?.[def.anchor], keeper=pl?.spots?.[def.anchor+'Keeper'], door=pl?.spots?.[def.anchor+'Door'];
    if(!front||!keeper||!door) continue; // never register a shop with no actual hall
    const row={id:def.id, def, zone:pl.zone, front:vector(front), keeper:vector(keeper), door:vector(door), rig:null};
    const {anchor,look,greeting,...data}=def;
    if(!merchant(def.id)) registerMerchant({...data, who:def.id, faction:'traders', world:'veyra', zone:pl.zone, stall:true, spot:[front.x,front.y,front.z]});
    const handle={get zone(){return G.mode==='foot'?row.zone:'';}, pos:row.front,r:3,footOnly:true,label:'Talk to '+def.keeper,
      f(){if(!inReach(row))return;choose({name:def.keeper,sub:def.name,text:def.greeting,opts:[
        {t:'Browse wares',f:()=>{if(inReach(row))open(def.id);}},
        {t:'Goodbye'}
      ]});}, remove(){release(row);const i=G.handles.indexOf(handle);if(i>=0)G.handles.splice(i,1);}};
    row.handle=handle; G.handles.push(handle); halls.push(row);
  }
}
export function updateHallShops(eye,dt) {
  for(const row of halls) {
    const distance=row.keeper.distanceTo(eye);
    const near=G.zone===row.zone && G.mode==='foot' && distance<(row.rig?55:40);
    if(!near){release(row);continue;}
    if(!row.rig){
      const rig=makePerson(LOOKS[row.def.look]);rig.position.copy(row.keeper);
      rig.rotation.y=Math.atan2(row.front.x-row.keeper.x,row.front.z-row.keeper.z);
      roots[row.zone].add(rig);row.rig=rig;
    }
    animatePerson(row.rig,{},dt);
  }
}
// Diagnostics reflect actual registered native handles rather than advertised content.
export const hallShopCoverage=()=>halls.map(row=>({id:row.id,zone:row.zone,front:row.front,keeper:row.keeper,door:row.door,loaded:!!row.rig,handle:row.handle}));
