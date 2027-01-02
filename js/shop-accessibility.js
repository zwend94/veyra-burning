// Real counters inside existing signed, open-front native halls. Anchor names
// follow the authored district frame; no independent coordinates, new inventory
// system, or new save schema. Keepers lease a native shared figure only nearby.
import {G, V3} from './core.js';
import {roots} from './world.js';
import {LOOKS, makePerson, animatePerson} from './people.js';
import {merchant, merchants, registerMerchant} from './merchants.js';
import {ui} from './ui.js';
import {syncRigShadow, clearRigShadow} from './rig-shadow.js';
import {NIGHT_BUNK_PRICE,haldenServiceApi} from './halden-service-api.js';

export const HALL_SHOPS = [
  {id:'s_silk_spice', anchor:'shopSilkSpice', place:'glass', name:'Silk and Spice', keeper:'Sela Renn', look:'pim', spec:'boutique', mul:1.15, purse:900, buys:['apparel','trinket','food'], stock:[['look_orchid',1],['weave_fibre',8],['duster',1],['sunfruit',6]], greeting:'The fabric comes by cargo lift and the spices by hand. Take a look; everything on this counter is for sale.'},
  {id:'s_prism_salvage', anchor:'shopPrismSalvage', place:'glass', name:'Prism Salvage', keeper:'Daro Vell', look:'cobb', spec:'salvage', mul:1, purse:1200, buys:['salvage','material','component'], stock:[['circuit',6],['scrap',12],['dock_resin',4],['weave_fibre',6]], greeting:'If it can be repaired, it belongs on a shelf instead of in the street. I buy useful salvage as well as selling it.'},
  {id:'s_aureline_teas', anchor:'shopAurelineTeas', place:'canopy', name:'Aureline Teas', keeper:'Iria Venn', look:'marsh', spec:'food', mul:1.05, purse:400, buys:['food','drink'], stock:[['bitterleaf',8],['culvert_tea',8],['sunfruit',5],['glass_candy',6]], services:['food'], greeting:'The gardens are quiet this morning. Sit a while, or take a little of their warmth with you.'},
  {id:'s_the_drip', anchor:'shopTheDrip', place:'sump', name:'The Drip', keeper:'Tavi Rook', look:'brisk', spec:'food', mul:.95, purse:350, buys:['food','drink'], stock:[['smoked_eel',8],['dock_stout',8],['noodle_bowl',6],['night_coffee',6]], services:['food'], greeting:'Long shift? The hot food and bitter coffee are cheap today. No questions asked.'}
];
export const PIER_SHOPS=[
  {id:'s_pier_hearth',anchor:'shopPierHearth',place:'pier',name:'Harbour Hearth',keeper:'Anni Voss',look:'pim',spec:'food',mul:1,purse:250,buys:['food','drink'],stock:[['steam_bun',8],['saltroot_stew',6],['dock_stout',6],['bitterleaf',4]],services:['food'],greeting:'The pier is cold by the water. Take a hot bun or some stew before you head to the wheel.'},
  {id:'s_pier_fried',anchor:'shopPierFried',place:'pier',name:'Fried Things Griddle',keeper:'Jori Vale',look:'cobb',spec:'food',mul:.95,purse:280,buys:['food','drink'],stock:[['smoked_eel',6],['steam_bun',5],['black_fizz',8],['saltroot_stew',4]],services:['food'],greeting:'The griddle is hot, and the queue moves fast. No need to wait for the show to finish.'},
  {id:'s_pier_pantry',anchor:'shopPierPantry',place:'pier',name:'Fried Things Pantry',keeper:'Rin Hale',look:'marsh',spec:'food',mul:1.05,purse:280,buys:['food','drink'],stock:[['compass_pie',5],['noodle_bowl',7],['culvert_tea',6],['night_coffee',5]],services:['food'],greeting:'The griddle is next door; mine is the counter for a full meal and something warm to drink.'},
  {id:'s_pier_picnic',anchor:'shopPierPicnic',place:'pier',name:'Moonlight Picnic',keeper:'Vera Linn',look:'pim',spec:'food',mul:1.1,purse:260,buys:['food','drink'],stock:[['compass_pie',5],['glass_candy',8],['sunfruit',6],['black_fizz',4]],services:['food'],greeting:'Something sweet for the show? My parcels are made for the promenade.'},
  {id:'s_pier_ice',anchor:'shopPierIce',place:'pier',name:'Sweet Ice',keeper:'Eli Sorn',look:'cobb',spec:'food',mul:1.08,purse:260,buys:['food','drink'],stock:[['glass_candy',9],['black_fizz',6],['sunfruit',7],['culvert_tea',4]],services:['food'],greeting:'Chilled drinks and sweets, right here under the striped awning.'}
];
// Regional stalls carry the same stock authority as all other shops. The
// original visual sign is retained; its trade determines a themed assortment.
// Only existing ordinary items are used, without changing progression gates.
const MARKET_POOLS={
  food:{spec:'food',buys:['food','drink'],services:['food'],items:['steam_bun','sunfruit','compass_pie','saltroot_stew','smoked_eel','noodle_bowl','glass_candy','bitterleaf','black_fizz','culvert_tea','night_coffee','dock_stout'],line:'Fresh food and drinks from the market today.'},
  salvage:{spec:'salvage',buys:['material','salvage','component','utility'],items:['scrap','circuit','dock_resin','weave_fibre','botanicals','ore','repair_kit','boost_charge'],line:'Recovered parts and everyday repair supplies, all inspected here.'},
  textile:{spec:'boutique',buys:['apparel','material','trinket','utility'],items:['weave_fibre','dust_goggles','duster','work_coat','work_boots','soft_soles','runner_coat','lucky_chit'],line:'Cloth, workwear and useful things for the road.'},
  medical:{spec:'medical',buys:['medical','utility','food'],items:['medkit','coag_spray','knit_gel','nerve_patch','botanicals','sunfruit','bitterleaf','repair_kit'],line:'Ordinary first-aid and travel supplies; take only what you need.'},
  general:{spec:'general',buys:['utility','material','food','drink','trinket'],items:['steam_bun','bitterleaf','medkit','weave_fibre','scrap','glass_candy','lucky_chit','repair_kit','work_boots','sunfruit'],line:'Everyday things for the next shift or the next journey.'}
};
const FIRST=['Anni','Eli','Tavi','Rin','Daro','Iria','Sela','Neri','Pax','Jori','Nell','Joss','Meri','Edda','Oren','Ivo','Lena','Hale','Tess','Venn'];
const LAST=['Voss','Renn','Vell','Sorn','Hale','Linn','Rook','Marrow','Tann','Vale','Oss','Croy'];
function marketTheme(sign,slot){
  if(/BROTH|KETTLE|SALTROOT|ROSEWATER|SPICE|\bTEA\b|EEL|BOILED/.test(sign))return 'food';
  if(/GREASE|GASKET|RIVET|CELLS|KEYS|SEALANT|FREIGHT|PARTS|FILTERS|SCRAP|REPAIR|LENSES/.test(sign))return 'salvage';
  if(/HELM|STITCH|BOOTS|SILKS|PEARLS|GLASS/.test(sign))return 'textile';
  if(/WASH|MED|CLINIC/.test(sign))return 'medical';
  return ['food','salvage','textile','general','medical'][slot%5];
}
const COUNTER_SERVICE={
  'STITCH & PATCH':['alterations','Workwear and fabric for sale; quality alterations for a worn coat or boots.'],
  'CELLS CHARGED':['cells','Sealants and hardware for sale; charge a new shield cell with your own lumen and coolant.'],
  'PELL FREIGHT':['dispatch','Pell Freight courier dispatch and field maintenance supplies.'],
  'NIGHT BUNKS':['lodging','Night Bunks booking desk and overnight travel supplies.'],
  'KEYS CUT':['keys','Dockside key-cutting service and hardware spares.'],
  'STEAM WASH':['wash','Steam-wash drop-off and travel care supplies right at this counter.'],
};
export function marketShopDefinitions(places){
  const list=[], assortment=new Set([...merchants().filter(m=>m.world==='veyra'&&!m.id.startsWith('s_market_')),...HALL_SHOPS,...PIER_SHOPS].map(m=>m.stock.map(e=>e[0]).sort().join('|')));
  const keepers=new Set([...HALL_SHOPS,...PIER_SHOPS].map(m=>m.keeper));
  // Preserve the original Halden/Glass/Sump lot sequence exactly. Newly
  // attached special lots and other planets append, so existing sold-out
  // records, keeper identities and stock choices cannot move.
  const entries=places.flatMap(pl=>(pl.nativeCounters||[]).map(point=>({pl,point})));
  const stage=({pl,point})=>pl.zone!=='city'?2:point.lot<25?0:1;
  entries.sort((a,b)=>stage(a)-stage(b));
  let regional=false;
  for(const {pl,point} of entries){
    if(pl.zone!=='city'&&!regional){regional=true;for(const m of merchants().filter(m=>m.world!=='veyra'&&!m.id.startsWith('s_market_')))assortment.add(m.stock.map(e=>e[0]).sort().join('|'));}

    const world=pl.zone==='city'?'veyra':pl.zone, n=point.lot*5+point.slot, offset=world==='elyndra'?701:({halden:0,glass:131,sump:263}[pl.id]||0), k=n+offset, theme=point.theme||marketTheme(point.label||'',point.slot), pool=MARKET_POOLS[theme];
    const essential={food:'steam_bun',salvage:'scrap',textile:'weave_fibre',medical:'medkit',general:'bitterleaf'}[theme];
    const rest=pool.items.filter(item=>item!==essential), options=[];
    for(let a=0;a<rest.length;a++)for(let b=a+1;b<rest.length;b++)for(let c=b+1;c<rest.length;c++)options.push([essential,rest[a],rest[b],rest[c]]);
    let selected=null;
    for(let i=0;i<options.length;i++){
      const option=options[(k+i)%options.length],signature=option.slice().sort().join('|');
      if(!assortment.has(signature)){assortment.add(signature);selected=option;break;}
    }
    // Exhaustion would be a real catalogue failure, not a silently duplicated
    // or inaccessible outlet; this fixed 85-counter layout has ample combinations.
    if(!selected)throw Error('No distinct stock assortment for '+pl.id+' '+point.lot+' '+point.slot);
    const stock=selected.map((sku,i)=>[sku,theme==='textile'&&sku!=='weave_fibre'&&sku!=='lucky_chit'?1:3+(k+i)%5]);
    let keeper=FIRST[k%FIRST.length]+' '+LAST[Math.floor(k/FIRST.length)%LAST.length];
    for(let i=1;keepers.has(keeper);i++)keeper=FIRST[k%FIRST.length]+' '+LAST[(Math.floor(k/FIRST.length)+i)%LAST.length];
    keepers.add(keeper);
    const title=String(point.label||({food:'Provisions',salvage:'Parts',textile:'Workwear',medical:'Clinic',general:'General goods'}[theme])).toLowerCase().replace(/\b\w/g,c=>c.toUpperCase());
    const svc=world==='veyra'&&pl.id==='halden'?COUNTER_SERVICE[point.label]:null;
    list.push({id:'s_market_'+(world==='veyra'?'':world+'_')+pl.id+'_'+point.lot+'_'+point.slot,anchor:point.anchor,place:pl.id,world,name:world==='veyra'?title+' · '+(point.lot+1)+'-'+(point.slot+1):title,keeper,look:world==='elyndra'?'elyndra-clerk':['pim','cobb','marsh','brisk'][k%4],spec:pool.spec,mul:[.95,1,1.05,1.1][k%4],purse:theme==='textile'?750:400,buys:pool.buys,stock,services:pool.services||[],greeting:svc?svc[1]:pool.line,...(svc&&{serviceKind:svc[0]})});
  }
  return list;
}
// The original public Ceramic Exchange merchant Rill remains registered
// and accessible. These two real lateral back-wall counters sell distinct
// existing stock; append after historical markets to preserve their exact
// inventory and identity sequence.
export const CHANDRA_SHOPS=[
  {id:'s_chandra_ceramic_provisions',anchor:'ceramicWestRetail',place:'chandra-votive',world:'chandra',name:'Ceramic Exchange Provisions',keeper:'Tessa Korr',look:'marsh',spec:'food',mul:.98,purse:500,buys:['food','drink','utility'],stock:[['steam_bun',8],['sunfruit',7],['bitterleaf',6],['culvert_tea',5],['glass_candy',4]],services:['food'],greeting:'A little food and tea for the market visitors. Rill still handles the public repair and account desk.'},
  {id:'s_chandra_ceramic_household',anchor:'ceramicEastRetail',place:'chandra-votive',world:'chandra',name:'Ceramic Exchange Household Supplies',keeper:'Barel Sorn',look:'pim',spec:'general',mul:1.04,purse:800,buys:['material','salvage','component','utility'],stock:[['weave_fibre',8],['scrap',7],['dock_resin',5],['circuit',4],['ore',6]],greeting:'Ordinary household repair supplies and reclaimed materials, with the stock and receipts kept right here.'}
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
  clearRigShadow(row.rig);
  // Static body buffers/materials belong to people.js's shared figure cache.
  // The native moving coat is the only geometry uniquely owned by this rig.
  if(row.rig.userData.cloth) row.rig.userData.j.hips.children[0]?.geometry?.dispose();
  row.rig.removeFromParent();
  row.rig=null;
}
export function initHallShops(open, choose=opts=>ui.choose(opts)) {
  for(const def of [...HALL_SHOPS,...PIER_SHOPS,...marketShopDefinitions(G.places),...CHANDRA_SHOPS]) {
    if(halls.some(row=>row.id===def.id)) continue;
    const world=def.world||'veyra';
    const pl=G.places.find(p=>p.id===def.place&&(world==='veyra'?p.zone==='city':p.zone===world));
    const native=pl?.nativeCounters?.find(p=>p.anchor===def.anchor);
    const front=native?.front||pl?.spots?.[def.anchor], keeper=native?.keeper||pl?.spots?.[def.anchor+'Keeper'], door=native?.door||pl?.spots?.[def.anchor+'Door'];
    if(!front||!keeper||!door) continue; // never register a shop with no actual hall
    const row={id:def.id, def, zone:pl.zone, front:vector(front), keeper:vector(keeper), door:vector(door), rig:null};
    const {anchor,look,greeting,serviceKind,...data}=def;
    if(!merchant(def.id)) registerMerchant({...data, who:def.id, faction:'traders', world, zone:pl.zone, stall:true, spot:[front.x,front.y,front.z]});
    const serviceAvailable=()=>inReach(row)&&!G.crossing&&!G.prologueActive&&!(G.heat>=1);
    const serviceOpt=serviceKind==='dispatch'
      ?{t:'Courier dispatch',f:()=>{if(serviceAvailable())haldenServiceApi.offerCourier(def.keeper,def.name,serviceAvailable);}}
      :serviceKind==='lodging'
      ?{t:`Book Night Bunks rest (${NIGHT_BUNK_PRICE} cr)`,f:()=>{haldenServiceApi.offerNightBunkRest(def.keeper,def.name,serviceAvailable,choose);}}
      :serviceKind==='keys'
      ?{t:'Key-cutting service',f:()=>{haldenServiceApi.openKeysCutService(def.keeper,def.name,serviceAvailable,choose,'counter');}}
      :serviceKind==='alterations'
      ?{t:'Coat and boots alterations',f:()=>{haldenServiceApi.offerApparelAlteration(def.keeper,def.name,serviceAvailable,choose);}}
      :serviceKind==='cells'
      ?{t:'Cell charging service',f:()=>{haldenServiceApi.offerCellCharge(def.keeper,def.name,serviceAvailable,choose,def.mul);}}
      :serviceKind==='wash'
      ?{t:'Steam-wash service',f:()=>{haldenServiceApi.openSteamWashService(def.keeper,def.name,serviceAvailable,choose,'counter');}}
      :null;
    const handle={get zone(){return G.mode==='foot'?row.zone:'';}, pos:row.front,r:3,footOnly:true,label:'Talk to '+def.keeper,
      f(){if(!inReach(row))return;choose({name:def.keeper,sub:def.name,text:def.greeting,opts:[
        {t:'Browse wares',f:()=>{if(inReach(row))open(def.id);}},
        ...(serviceOpt?[serviceOpt]:[]),
        {t:'Goodbye'}
      ]});}, remove(){release(row);const i=G.handles.indexOf(handle);if(i>=0)G.handles.splice(i,1);}};
    row.handle=handle; G.handles.push(handle); halls.push(row);
  }
}
export function updateHallShops(eye,dt) {
  // No more than six extra animated rigs, even in the densest market.
  const p=G.player?.pos||eye;
  const active=G.mode==='foot'?halls.filter(r=>r.zone===G.zone&&r.keeper.distanceTo(p)<(r.rig?55:40)).sort((a,b)=>a.keeper.distanceToSquared(p)-b.keeper.distanceToSquared(p)).slice(0,6):[];
  for(const row of halls)if(row.rig&&!active.includes(row))release(row);
  for(const row of active){
    if(!row.rig){
      const look=row.def.look==='elyndra-clerk'?{...LOOKS.hero,coat:0xb1bcaa,coat2:0x4d797c,trousers:0x344c4a}:LOOKS[row.def.look];
      const rig=makePerson(look);rig.position.copy(row.keeper);
      rig.rotation.y=Math.atan2(row.front.x-row.keeper.x,row.front.z-row.keeper.z);
      roots[row.zone].add(rig);row.rig=rig;
    }
    animatePerson(row.rig,{},dt);
  }
}
// Reuse the exact posed rigid shadow mesh for the bounded active city
// keepers. Do this after animation, once per actual draw, never on catch-up
// simulation ticks. Other worlds and flight retain their prior behavior.
export function prepareHallShopShadows() {
  if(G.mode!=='foot'||G.zone!=='city')return;
  for(const row of halls)if(row.zone===G.zone&&row.rig?.visible)syncRigShadow(row.rig);
}
// Diagnostics reflect actual registered native handles rather than advertised content.
export const hallShopCoverage=()=>halls.map(row=>({id:row.id,zone:row.zone,front:row.front,keeper:row.keeper,door:row.door,loaded:!!row.rig,handle:row.handle}));
