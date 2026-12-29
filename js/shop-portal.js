// One bounded prototype for an actual closed decorated native storefront.
// The exterior shutter and collision remain unchanged: normal interaction
// uses the established on-demand interior fade and safe district recovery.
import {G,V3} from './core.js';
import {merchant,registerMerchant} from './merchants.js';
import {openCommerceInterior,commerceInteriorView} from './interiors.js';
import {ui} from './ui.js';
export const PORTAL_SHOP='s_halden_grease_gasket';
let handle=null;
const near=(pos,r)=>G.zone==='city'&&G.mode==='foot'&&G.player?.alive!==false&&G.player?.pos&&Math.hypot(G.player.pos.x-pos.x,G.player.pos.z-pos.z)<=r&&Math.abs((G.player.body?.p?.y??G.player.pos.y)-pos.y)<=3.2;
export function initPortalPrototype(open,choose=o=>ui.choose(o)){
  if(handle)return handle;
  const pl=G.places.find(p=>p.id==='halden'&&p.zone==='city');
  const site=pl?.nativePortals?.find(s=>s.lot===0&&s.face===0&&s.label==='GREASE & GASKET');
  if(!site)return null;
  const front=V3(site.front.x,site.front.y,site.front.z),name='Grease & Gasket',keeper='Nell Arven';
  const m=merchant(PORTAL_SHOP)||registerMerchant({id:PORTAL_SHOP,who:PORTAL_SHOP,world:'veyra',zone:'city',place:'halden',name,keeper,spec:'salvage',stall:true,spot:[front.x,front.y,front.z],faction:'traders',mul:1.05,purse:800,buys:['material','salvage','utility','component'],stock:[['scrap',8],['dock_resin',6],['repair_kit',4],['circuit',5],['boost_charge',3]]});
  const door={front,ox:Math.sin(site.yaw),oz:Math.cos(site.yaw)};
  handle={get zone(){return G.mode==='foot'?'city':'';},footOnly:true,pos:front,r:2.4,label:'Enter '+name,async f(){
    if(!near(front,2.4))return false;
    return openCommerceInterior({...m,look:'cobb'},door,rm=>{
      const counter=rm.uses.find(u=>u.label==='Talk to '+keeper);
      if(!counter||commerceInteriorView()!==rm||!near(counter.pos,counter.r))return;
      choose({name:keeper,sub:name,text:'These are inspected parts from the local dock shops. If you have usable scrap, I can take that as well.',opts:[
        {t:'Browse wares',f:()=>{if(commerceInteriorView()===rm&&near(counter.pos,counter.r))open(m.id);}},
        {t:'Goodbye'}
      ]});
    });
  },remove(){}};
  G.handles.push(handle);return handle;
}
