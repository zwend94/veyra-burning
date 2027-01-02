// Bounded, on-demand retail rooms for actual closed decorated Halden storefronts.
// The exterior shutter and collision remain unchanged: normal interaction
// uses the established on-demand interior fade and safe district recovery.
import {G,V3} from './core.js';
import {merchant,registerMerchant} from './merchants.js';
import {openCommerceInterior,commerceInteriorView} from './interiors.js';
import {ui} from './ui.js';
import {missions} from './missions.js';
import {NIGHT_BUNK_PRICE,offerApparelAlteration,offerCellCharge,offerNightBunkRest,makeKeysCutPortal,makeSteamWashPortal} from './halden-services.js';
export {NIGHT_BUNK_PRICE};
import {METROPOLITAN_PORTALS} from './metropolitan-plan.js';
export const PORTAL_SHOP='s_halden_grease_gasket';
const handles=new Map();
const profiles={
  'GREASE & GASKET':['Grease & Gasket','salvage','cobb',['scrap','dock_resin','repair_kit','circuit','boost_charge'],['material','salvage','utility','component'],'Inspected spares for local dock equipment.'],
  'HOT BROTH':['Hot Broth','food','brisk',['steam_bun','saltroot_stew','noodle_bowl','bitterleaf','dock_stout'],['food','drink'],'A warm bowl for a long shift.'],
  'RIVET ROW':['Rivet Row','salvage','cobb',['scrap','circuit','ore','dock_resin','repair_kit'],['material','salvage','utility','component'],'Sorted hardware, usable scrap and ordinary maintenance supplies.'],
  'SECOND-HAND HELMS':['Second-Hand Helms','boutique','pim',['dust_goggles','pilot_visor','work_coat','weave_fibre','work_boots'],['apparel','material','utility'],'Travel gear cleaned and inspected before resale.'],
  'BRASS KETTLE':['Brass Kettle','food','brisk',['culvert_tea','bitterleaf','night_coffee','compass_pie','steam_bun'],['food','drink'],'Fresh tea and hot food, ready to take away.'],
  'STITCH & PATCH':['Stitch & Patch','boutique','pim',['weave_fibre','duster','work_coat','soft_soles','runner_coat'],['apparel','material','utility'],'Workwear and fabric for sale. Bring your worn coat or boots for a quality alteration.'],
  'CELLS CHARGED':['Cells Charged','general','cobb',['shield_cell','boost_charge','circuit','repair_kit','dock_resin'],['utility','component','material'],'Ready-to-use supplies for sale, or charge a new shield cell with your own lumen and coolant.'],
  'HULL SEALANT':['Hull Sealant','salvage','cobb',['dock_resin','repair_kit','scrap','weave_fibre','circuit'],['material','salvage','utility','component'],'Sealant and maintenance supplies to take with you.'],
  'LANTERN OIL':['Lantern Oil','general','marsh',['bitterleaf','boost_charge','circuit','weave_fibre','repair_kit'],['utility','material','component','drink'],'Travel and lamp-maintenance supplies.'],
  'SALTROOT BY THE CRATE':['Saltroot by the Crate','food','brisk',['saltroot_stew','sunfruit','steam_bun','compass_pie','culvert_tea'],['food','drink'],'Provision parcels for crews and residents.'],
  'DOCK BOOTS':['Dock Boots','boutique','pim',['work_boots','mag_boots','soft_soles','dust_goggles','weave_fibre'],['apparel','material','utility'],'Footwear and work gear for the docks.']
};
// Signs promising services not supplied by the existing transaction system
// remain explicitly unactivated, rather than giving them unrelated fake wares.
export const SERVICE_SHUTTERS=['PAWN & LOAN'];
const first=['Lio','Kora','Tess','Pax','Tavin','Neri','Edda','Rin','Veni','Taro','Lena','Ila'];
const last=['Arven','Fen','Linn','Rook','Vell','Sorn','Vale','Renn','Oss'];
export const portalShopId=site=>site.id||(site.lot===0&&site.face===0?PORTAL_SHOP:'s_halden_shutter_'+site.lot+'_'+site.face);
const near=(pos,r)=>G.zone==='city'&&G.mode==='foot'&&G.player?.alive!==false&&G.player?.pos&&Math.hypot(G.player.pos.x-pos.x,G.player.pos.z-pos.z)<=r&&Math.abs((G.player.body?.p?.y??G.player.pos.y)-pos.y)<=3.2;
export function initPortalPrototype(open,choose=o=>ui.choose(o)){
  const pl=G.places.find(p=>p.id==='halden'&&p.zone==='city');
  const sites=[...(pl?.nativePortals||[]).map(site=>({...site,place:'halden'})),...METROPOLITAN_PORTALS];
  let keyVariant=0,washVariant=0;
  for(const site of sites){
    const profile=profiles[site.label],id=portalShopId(site);
    if(handles.has(id))continue;
    if(site.label==='NIGHT BUNKS'){
      initNightBunk(site,id,choose);continue;
    }
    if(site.label==='PELL FREIGHT'||site.label==='TARIFF FREIGHT'){
      initPellFreight(site,id);continue;
    }
    if(site.label==='KEYS CUT'){
      const h=makeKeysCutPortal(site,id,keyVariant++,choose,near);
      G.handles.push(h);handles.set(id,h);continue;
    }
    if(site.label==='STEAM WASH'){
      const h=makeSteamWashPortal(site,id,washVariant++,choose,near);
      G.handles.push(h);handles.set(id,h);continue;
    }
    if(!profile)continue;
    const [title,spec,look,items,buys,greeting]=profile;
    const front=V3(site.front.x,site.front.y,site.front.z),original=id===PORTAL_SHOP;
    const name=original?'Grease & Gasket':title+' · '+(site.lot+1)+'-'+(site.face+1);
    const n=site.lot*4+site.face,keeper=original?'Nell Arven':first[n%first.length]+' '+last[Math.floor(n/first.length)%last.length];
    const stock=original?[['scrap',8],['dock_resin',6],['repair_kit',4],['circuit',5],['boost_charge',3]]:items.map((sku,i)=>[sku,spec==='boutique'&&sku!=='weave_fibre'?1:3+(n+i)%5]);
    const m=merchant(id)||registerMerchant({id,who:id,world:'veyra',zone:'city',place:'halden',name,keeper,spec,stall:true,spot:[front.x,front.y,front.z],faction:'traders',mul:original?1.05:[.95,1,1.05,1.1][n%4],purse:original?800:spec==='food'?300:800,buys,stock,services:spec==='food'?['food']:[]});
    const door={front,ox:Math.sin(site.yaw),oz:Math.cos(site.yaw)};
    const handle={get zone(){return G.mode==='foot'?'city':'';},footOnly:true,pos:front,r:2.4,label:'Enter '+name,async f(){
      if(!near(front,2.4))return false;
      return openCommerceInterior({...m,look},door,rm=>{
        const counter=rm.uses.find(u=>u.label==='Talk to '+keeper);
        if(!counter||commerceInteriorView()!==rm||!near(counter.pos,counter.r))return;
        choose({name:keeper,sub:name,text:original?'These are inspected parts from the local dock shops. If you have usable scrap, I can take that as well.':greeting,opts:[
          {t:'Browse wares',f:()=>{if(commerceInteriorView()===rm&&near(counter.pos,counter.r))open(m.id);}},
          ...(site.label==='CELLS CHARGED'?[{t:'Cell charging service',f:()=>offerCellCharge(keeper,name,()=>commerceInteriorView()===rm&&near(counter.pos,counter.r)&&!G.crossing&&!G.prologueActive&&!(G.heat>=1),choose,m.mul)}]:[]),
          ...(site.label==='STITCH & PATCH'?[{t:'Coat and boots alterations',f:()=>offerApparelAlteration(keeper,name,()=>commerceInteriorView()===rm&&near(counter.pos,counter.r)&&!G.crossing&&!G.prologueActive&&!(G.heat>=1),choose)}]:[]),
          {t:'Goodbye'}
        ]});
      });
    },remove(){}};
    G.handles.push(handle);handles.set(id,handle);
  }
  initRowKiosks(open,choose);
  return handles.get(PORTAL_SHOP)||null;
}

// One paid rest grants no house ownership, storage or transport. It reuses
// ordinary game credits and private-berth/safehouse recovery, and saves via
// the existing campaign snapshot (time and credits, no new save schema).
function initNightBunk(site,id,choose){
  const front=V3(site.front.x,site.front.y,site.front.z),name='Night Bunks · '+(site.lot+1)+'-'+(site.face+1);
  const n=site.lot*4+site.face,keeper=first[n%first.length]+' '+last[Math.floor(n/first.length)%last.length];
  const door={front,ox:Math.sin(site.yaw),oz:Math.cos(site.yaw)};
  const handle={get zone(){return G.mode==='foot'?'city':'';},footOnly:true,pos:front,r:2.4,label:'Enter '+name,async f(){
    if(!near(front,2.4))return false;
    return openCommerceInterior({id,name,keeper,look:'marsh',lodging:true},door,(rm,service)=>{
      const label=service==='rest'?'Rest in a bunk':'Talk to '+keeper,point=rm.uses.find(u=>u.label===label);
      const available=()=>point&&commerceInteriorView()===rm&&near(point.pos,point.r)&&!G.crossing&&!G.prologueActive&&!(G.heat>=1);
      if(!available())return;
      if(service!=='rest'){
        choose({name:keeper,sub:name,text:'The bunks are shared, quiet and clean. Choose a bed; '+NIGHT_BUNK_PRICE+' credits pays for one rest until morning. No ownership, locker or travel privileges.',opts:[{t:'Thank you'}]});return;
      }
      offerNightBunkRest('Night Bunks',name,available,choose);
    });
  },remove(){}};
  G.handles.push(handle);handles.set(id,handle);
}

// The desk is an ordinary entry point to the real courier mission system.
// It does not sell, spawn or carry a second copy of fictional cargo.
function initPellFreight(site,id){
  const front=V3(site.front.x,site.front.y,site.front.z),name=site.name||'Pell Freight · '+(site.lot+1)+'-'+(site.face+1);
  const n=Number.isInteger(site.lot)&&Number.isInteger(site.face)?site.lot*4+site.face:0,keeper=site.keeper||first[n%first.length]+' '+last[Math.floor(n/first.length)%last.length];
  const door={front,ox:Math.sin(site.yaw),oz:Math.cos(site.yaw)};
  const handle={get zone(){return G.mode==='foot'?'city':'';},footOnly:true,pos:front,r:2.4,label:'Enter '+name,async f(){
    if(!near(front,2.4))return false;
    return openCommerceInterior({id,name,keeper,look:site.look||'cobb',place:site.place||'halden',dispatch:true},door,rm=>{
      const point=rm.uses.find(u=>u.label==='Talk to '+keeper);
      const available=()=>point&&commerceInteriorView()===rm&&near(point.pos,point.r)&&!G.crossing&&!G.prologueActive&&!(G.heat>=1);
      if(available())missions.offerCourier(keeper,name,available);
    });
  },remove(){}};
  G.handles.push(handle);handles.set(id,handle);
}


// Real corner-store shells independent of the five existing plaza
// counters. All stock and receipts use the established shared commerce
// registry, with the same bounded native portal room.
const rowKiosks={
 'rows-kettle':{
  west:{id:'s_rows_kettle_bakery',name:'Kettle Row Bakery',keeper:'Bren Hollin',look:'brisk',mul:.98,stock:[['steam_bun',8],['sunfruit',5],['glass_candy',5],['dock_stout',4]],greeting:'Hot buns and provisions for the climb. The Long Kettle serves a full meal in the plaza.'},
  east:{id:'s_rows_kettle_tea',name:'Kettle Row Tea & Provisions',keeper:'Mina Serel',look:'marsh',mul:1.05,stock:[['bitterleaf',8],['night_coffee',7],['culvert_tea',6],['compass_pie',4]],greeting:'Tea, coffee and something sweet for the road. All for sale, and I buy food and drink in return.'}
 },
 'rows-tally':{
  west:{id:'s_rows_tally_buns',name:'Tally Foot Buns & Parcels',keeper:'Jessa Norr',look:'brisk',mul:.97,stock:[['steam_bun',8],['smoked_eel',5],['sunfruit',6],['dock_stout',4]],greeting:'Provisions packed for an uphill shift. The breakfast counter in the plaza serves the early crews.'},
  east:{id:'s_rows_tally_pantry',name:'Tally Foot Road Pantry',keeper:'Liran Oss',look:'marsh',mul:1,stock:[['saltroot_stew',6],['night_coffee',8],['black_fizz',5],['bitterleaf',6]],greeting:'The next stretch is a long one. Take a drink, something warm or a sealed meal.'}
 },
 'rows-rivet':{
  west:{id:'s_rows_rivet_salvage',name:'Rivet Street Reclaimed Parts',keeper:'Ilen Doss',look:'cobb',mul:.98,spec:'salvage',purse:900,buys:['material','salvage','utility','component'],stock:[['scrap',9],['dock_resin',6],['ore',7],['repair_kit',4]],greeting:'Sorted material and durable maintenance supplies. Actual repair work stays at the yard stores.'},
  east:{id:'s_rows_rivet_supply',name:'Rivet Road Supply',keeper:'Ona Farrel',look:'cobb',mul:1.03,spec:'general',purse:850,buys:['material','component','utility'],stock:[['circuit',7],['weave_fibre',6],['boost_charge',4],['cool_gel',5]],greeting:'Tools and sealed supplies for the crews. Buy or sell parts here; no workshop service at this counter.'}
 },
 'rows-lamp':{
  west:{id:'s_rows_lamp_workwear',name:'Lampwright Workwear',keeper:'Reva Ell',look:'pim',mul:1.06,spec:'boutique',purse:1600,buys:['apparel','material','utility','trinket'],stock:[['work_boots',1],['dust_goggles',1],['weave_fibre',8],['lucky_chit',2]],greeting:'Practical footwear, goggles and fabric for the glassworkers.'},
  east:{id:'s_rows_lamp_outfitter',name:'Lampwright Road Outfitters',keeper:'Nilo Serr',look:'pim',mul:1.1,spec:'boutique',purse:1600,buys:['apparel','material','utility','drink'],stock:[['pilot_visor',1],['duster',1],['soft_soles',1],['bitterleaf',5]],greeting:'Travel clothing, a visor and something warm for the long walk home.'}
 },
 'rows-paper':{
  west:{id:'s_rows_paper_lunch',name:"Paper Mile Copyist's Lunch",keeper:'Sari Tann',look:'brisk',mul:1,stock:[['compass_pie',6],['sunfruit',5],['culvert_tea',8],['glass_candy',5]],greeting:'Lunch parcels and tea for the copyists, visitors and commuters.'},
  east:{id:'s_rows_paper_travel',name:'Paper Mile Traveller Supplies',keeper:'Oven Rell',look:'marsh',mul:1.04,spec:'general',purse:900,buys:['medical','utility','material','apparel'],stock:[['medkit',4],['cool_gel',5],['dust_goggles',1],['weave_fibre',6]],greeting:'Travel and first-aid supplies. Registration and legal forms are handled at the actual ministry, not here.'}
 }
};
function initRowKiosks(open,choose){
  for(const pl of G.places.filter(p=>p.zone==='city'&&rowKiosks[p.id])){
    for(const site of pl.nativeKiosks||[]){
      const profile=rowKiosks[pl.id][site.side];if(!profile||handles.has(profile.id))continue;
      const {id,name,keeper,look,mul,stock,greeting,spec='food',purse=350,buys=['food','drink']}=profile;
      const front=V3(site.front.x,site.front.y,site.front.z),door={front,ox:Math.sin(site.yaw),oz:Math.cos(site.yaw)};
      const m=merchant(id)||registerMerchant({id,who:id,world:'veyra',zone:'city',place:pl.id,name,keeper,spec,stall:true,spot:front.toArray(),faction:'traders',mul,purse,buys,stock,services:spec==='food'?['food']:[]});
      const handle={get zone(){return G.mode==='foot'?'city':'';},footOnly:true,pos:front,r:2.4,label:'Enter '+name,async f(){
        if(!near(front,2.4))return false;
        return openCommerceInterior({...m,look},door,rm=>{
          const counter=rm.uses.find(u=>u.label==='Talk to '+keeper);
          const available=()=>counter&&commerceInteriorView()===rm&&near(counter.pos,counter.r);
          if(!available())return;
          choose({name:keeper,sub:name,text:greeting,opts:[
            {t:'Browse wares',f:()=>{if(available())open(m.id);}},
            {t:'Goodbye'}
          ]});
        });
      },remove(){}};
      G.handles.push(handle);handles.set(id,handle);
    }
  }
}
