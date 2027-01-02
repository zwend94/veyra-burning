// The native cargo-dispatch kiosks use the existing courier authority.
// No new merchant, job generator, cargo, payout, geometry or save fields.
import { G, V3 } from './core.js';
import { haldenServiceApi } from './halden-service-api.js';

export function initHaldenCargoKiosks() {
  const pl=G.places.find(p=>p.id==='halden'&&p.zone==='city');
  if(!pl)return [];
  const out=[];
  for(const site of pl.nativeCargoKiosks||[]){
    const old=G.handles.find(h=>h.cargoKiosk===site.id);
    if(old){out.push(old);continue;}
    const pos=V3(site.front.x,site.front.y,site.front.z),r=2.1;
    const h={cargoKiosk:site.id,get zone(){return G.mode==='foot'?'city':'';},footOnly:true,pos,r,label:'Use cargo dispatch',
      f(){
        const session=G.flags;
        const nearby=()=>G.flags===session&&G.handles.includes(h)&&G.zone==='city'&&G.mode==='foot'&&G.player?.alive!==false&&!!G.player?.pos&&!G.prologueActive&&!G.crossing&&!(G.heat>=1)&&Math.abs((G.player.body?.p?.y??G.player.pos.y)-pos.y)<=3.2&&Math.hypot(G.player.pos.x-pos.x,G.player.pos.z-pos.z)<=r;
        if(!nearby())return false;
        return haldenServiceApi.offerCourier?.('Cargo dispatch', 'Halden freight kiosk', nearby)??false;
      },
      remove(){const i=G.handles.indexOf(h);if(i>=0)G.handles.splice(i,1);}
    };
    G.handles.push(h);out.push(h);
  }
  return out;
}

// Only the existing variant-1 cell charger/comms cabinet has this genuine
// service. Drinks/noodles and transit terminals retain their distinct
// authored identities; neither is presented as a charger or new merchant.
export function initHaldenCellCabinets() {
  const pl=G.places.find(p=>p.id==='halden'&&p.zone==='city');
  if(!pl)return [];
  const out=[];
  for(const site of (pl.nativeVending||[]).filter(s=>s.variant===1)){
    const old=G.handles.find(h=>h.cellCabinet===site.id);
    if(old){out.push(old);continue;}
    const pos=V3(site.front.x,site.front.y,site.front.z),r=1.75;
    const h={cellCabinet:site.id,get zone(){return G.mode==='foot'?'city':'';},footOnly:true,pos,r,label:'Use cell charger',
      f(){
        const session=G.flags;
        const nearby=()=>G.flags===session&&G.handles.includes(h)&&G.zone==='city'&&G.mode==='foot'&&G.player?.alive!==false&&!!G.player?.pos&&!G.prologueActive&&!G.crossing&&!(G.heat>=1)&&Math.abs((G.player.body?.p?.y??G.player.pos.y)-pos.y)<=3.2&&Math.hypot(G.player.pos.x-pos.x,G.player.pos.z-pos.z)<=r;
        if(!nearby())return false;
        return haldenServiceApi.offerCabinetCellCharge?.(nearby)??false;
      },
      remove(){const i=G.handles.indexOf(h);if(i>=0)G.handles.splice(i,1);}
    };
    G.handles.push(h);out.push(h);
  }
  return out;
}

// The four existing type-0 dispensers share the real supplier stock. Capture
// an offer generation per handle so reopening invalidates old callbacks.
export function initHaldenFoodDispensers(){
  const pl=G.places.find(p=>p.id==='halden'&&p.zone==='city');
  if(!pl)return [];
  const out=[];
  for(const site of (pl.nativeVending||[]).filter(s=>s.variant===0)){
    const old=G.handles.find(h=>h.foodDispenser===site.id);
    if(old){out.push(old);continue;}
    const pos=V3(site.front.x,site.front.y,site.front.z),r=1.75;let epoch=0;
    const h={foodDispenser:site.id,get zone(){return G.mode==='foot'?'city':'';},footOnly:true,pos,r,label:'Use food dispenser',
      f(){
        const session=G.flags,valid=()=>G.flags===session&&G.handles.includes(h)&&G.zone==='city'&&G.mode==='foot'&&G.player?.alive!==false&&!!G.player?.pos&&!G.prologueActive&&!G.crossing&&!(G.heat>=1)&&Math.abs((G.player.body?.p?.y??G.player.pos.y)-pos.y)<=3.2&&Math.hypot(G.player.pos.x-pos.x,G.player.pos.z-pos.z)<=r;
        if(!valid())return false;
        const own=++epoch;return haldenServiceApi.offerVendingFood?.(()=>own===epoch&&valid())??false;
      },
      remove(){epoch++;const i=G.handles.indexOf(h);if(i>=0)G.handles.splice(i,1);}
    };
    G.handles.push(h);out.push(h);
  }
  return out;
}

// Variant 2 is information/wayfinding only. It never starts travel or sells
// a fictitious advance ticket; actual payment/boarding remains at the stop.
export function initHaldenTransitCabinets(){
  const pl=G.places.find(p=>p.id==='halden'&&p.zone==='city');
  if(!pl)return [];
  const out=[];
  for(const site of (pl.nativeVending||[]).filter(s=>s.variant===2)){
    const old=G.handles.find(h=>h.transitCabinet===site.id);
    if(old){out.push(old);continue;}
    const pos=V3(site.front.x,site.front.y,site.front.z),r=1.75;let epoch=0;
    const h={transitCabinet:site.id,get zone(){return G.mode==='foot'?'city':'';},footOnly:true,pos,r,label:'Use transit information',
      f(){
        const session=G.flags,valid=()=>G.flags===session&&G.handles.includes(h)&&G.zone==='city'&&G.mode==='foot'&&G.player?.alive!==false&&!!G.player?.pos&&!G.prologueActive&&!G.crossing&&!(G.heat>=1)&&Math.abs((G.player.body?.p?.y??G.player.pos.y)-pos.y)<=3.2&&Math.hypot(G.player.pos.x-pos.x,G.player.pos.z-pos.z)<=r;
        if(!valid())return false;
        const own=++epoch;return haldenServiceApi.offerTransitInformation?.(pos,()=>own===epoch&&valid())??false;
      },
      remove(){epoch++;const i=G.handles.indexOf(h);if(i>=0)G.handles.splice(i,1);}
    };
    G.handles.push(h);out.push(h);
  }
  return out;
}
