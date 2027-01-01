import {G,THREE,V3,Kit} from './core.js';
import {zoneRoot,addProvider} from './world.js';
import {createOrbitFacilities} from './orbit-stream.js';
import {orbitalServiceRooms} from './orbital-service-rooms.js';
import {mountOrbitGlobe} from './celestial-view.js';
import {registerOrbit} from './universe.js';
import {chartFacility,orbitalCapitalVisible} from './orbit-facilities.js';
import {registerMerchant} from './merchants.js';
import {grant} from './commerce.js';
import {addXp,stand} from './rpg.js';
import {note} from './journal.js';
import {advanceOperation,operationStage} from './orbital-ledger.js';
import {ui} from './ui.js';
import {RESEARCH,PARALLAX_CHANDLERY,civicDressing,mountCivicModels,civicFlotilla} from './chandra-orbit-civic.js';
import {KITE,dressKiteHarbour,createKiteHarbour} from './chandra-kite-harbour.js';
import {CENTER,ORBIT,STATION,ZONE} from './chandra-data.js';
const at=(x,y,z)=>V3(CENTER[0]+x,CENTER[1]+y,CENTER[2]+z);
const stationPos=at(-5200,650,5300), floor=stationPos.y-49;
const desk=V3(stationPos.x-6,floor,stationPos.z-62);
const counter=V3(stationPos.x+PARALLAX_CHANDLERY.service[0],floor+PARALLAX_CHANDLERY.service[1],stationPos.z+PARALLAX_CHANDLERY.service[2]);
const witness=at(-7300,450,8200), relay=at(3600,800,6200);
const researchPos=at(4900,1200,-5700), researchDesk=researchPos.clone().add(V3(0,-49,-76));
const observatory={blurb:'Commonwater Observatory: a public register of shoreline and orbital research.'};
const researchLog='commonwater-register';
const data={blurb:'A public passenger and diplomatic terminal with a bonded manifest desk, concourse and civic gallery.'};
const contract='transit-witness', discovery='parallax-relay';
registerMerchant({id:'chandra-parallax-store',who:'chandra-parallax-store',name:'Parallax Chandlery',spec:'orbital',place:STATION,zone:ORBIT,world:ZONE,faction:'traders',spot:counter.toArray(),mul:1,purse:1400,buys:['utility','component','material'],stock:[['repair_kit',5],['shield_cell',4],['boost_charge',4],['circuit',8],['dock_resin',5]],services:['repair','craft']});

export function setupChandraOrbit(makeGlobe,populate){
  const root=zoneRoot(ORBIT),facilities=createOrbitFacilities({zone:ORBIT,root}),assets=facilities.capitals;const harbour=createKiteHarbour(),globe=mountOrbitGlobe(root,makeGlobe);let handles=[],ships=[],models=[],next=0,generation=0,witnessHandle=null,relayHandle=null;
  const rooms=orbitalServiceRooms(ORBIT,[[STATION,stationPos],[RESEARCH,researchPos]]);
  const stage=()=>operationStage(G.flags,ORBIT,contract);
  const action=(a,id=contract)=>advanceOperation(G.flags,ORBIT,id,a);
  function init({linkNodes}={}){
    if(assets[STATION])return;
    let flotillaBoxes;
    for(const [id,name,p,def,research] of [
      [STATION,'Parallax Station',stationPos,data,false],
      [RESEARCH,'Commonwater Observatory',researchPos,observatory,true],
      [KITE.id,KITE.name,KITE.pos,KITE.desc,false]
    ]){
    let fixtures;
    const dress=id===KITE.id?({kit,boxes,pos})=>{
      const solid=[],put=q=>boxes.push({x0:pos.x+q.x0,x1:pos.x+q.x1,y0:pos.y+q.y0,y1:pos.y+q.y1,z0:pos.z+q.z0,z1:pos.z+q.z1});
      dressKiteHarbour(kit,(x,y,z,w,h,d,c)=>{kit.box(x,y,z,w,h,d,c,{flat:true});solid.push({x0:x-w/2,x1:x+w/2,y0:y-h/2,y1:y+h/2,z0:z-d/2,z1:z+d/2});},solid);solid.forEach(put);
    }:({group,pos,boxes})=>{
      const drawRoom=boxes.length===0;fixtures=civicDressing({group,pos,boxes,research});rooms.dress(id,{group,pos,boxes,draw:drawRoom});
      if(id!==RESEARCH)return;
      // Scenery beside the observatory; its boxes have their own provider below.
      const flotilla=civicFlotilla(pos);flotilla.group.position.set(0,0,0);group.add(flotilla.group);flotillaBoxes??=flotilla.boxes;
    };
    const {cap}=facilities.define({id,name,type:'tender',pos:p,data:def,radius:240,reach:[240,250],dress,kit:{compact:true,cast:false},
      links:linkNodes,populate,place:{folk:research?6:12,lampColor:0xb0e4d9}});
    cap.fixtures=fixtures;
    }
    addProvider(ORBIT,(x,z,r,out)=>{for(const b of flotillaBoxes)if(b.x1>x-r&&b.x0<x+r&&b.z1>z-r&&b.z0<z+r)out.push(b);});
  }
  const activeFoot=(p,id=STATION)=>!G.prologueActive&&G.zone===ORBIT&&G.mode==='foot'&&G.player?.alive&&G.api.playerPos().distanceTo(p)<4.2&&G.api.dockedAt()===id;
  const flying=()=>!G.prologueActive&&G.zone===ORBIT&&G.mode==='fly'&&G.player?.alive&&G.veh?.zone===ORBIT&&G.veh.D?.space&&!G.skip&&!G.crossing;
  const activeFly=p=>flying()&&G.veh.pos.distanceTo(p)<90&&G.veh.vel.length()<=48;
  const witnessOpen=()=>stage()===1||stage()===2;
  const relayOpen=()=>operationStage(G.flags,ORBIT,discovery)===0;
  function syncPrompts(){
    if(witnessHandle)witnessHandle.zone=flying()&&witnessOpen()?ORBIT:'';
    if(relayHandle)relayHandle.zone=flying()&&relayOpen()?ORBIT:'';
  }
  function office(){
    if(!activeFoot(desk))return;
    if(stage()===0){action('accept');G.api.save();G.api.radio('Parallax clerk','The courier lost its arrival receipt. Read the transit witness, not the private cargo.');}
    else if(stage()===3&&action('turnIn')){
      grant({credits:410},'chandra-transit-witness');addXp(70,'Transit witness');stand('traders',2);note('Parallax entered the recovered arrival receipt in the public log.');G.api.save();ui.toast('Transit witness entered. +410 credits','good');
    }else ui.toast(stage()===4?'The transit receipt is already entered.':'Survey the marked witness and return here.','info');
    syncPrompts();
  }
  function load(){
    if(!globe.load())return;facilities.load();rooms.load();harbour.load();const current=++generation;
    // Private owned capital berths share the chart/docking registry, but
    // civic dressing belongs only to native facilities with authored fixtures.
    models=Object.values(assets).filter(cap=>Array.isArray(cap.fixtures)).map(cap=>mountCivicModels(cap.group,cap.fixtures));
    const marker=(p,label,footOnly,f)=>{const h=G.api.interact({zone:footOnly?ORBIT:'',pos:p,footOnly,r:footOnly?3.5:90,label,f:()=>{if(current===generation)return f();}});handles.push(h);return h;};
    marker(desk,'Parallax public manifest desk',true,office);
    marker(counter,'Browse Parallax Chandlery',true,()=>{if(activeFoot(counter))G.api.shop('chandra-parallax-store');});
    marker(desk.clone().add(V3(6,0,-14)),'Read the civic gallery register',true,()=>{
      if(activeFoot(desk.clone().add(V3(6,0,-14))))G.api.radio('Public gallery','The republic keeps five separate records of every public expenditure. The passenger archive is one; the Commonwater Observatory measures what the capital cannot see from the ground.');
    });
    marker(researchDesk,'Compare Commonwater orbital survey',true,()=>{
      if(!activeFoot(researchDesk,RESEARCH))return;
      if(action('collect',researchLog)){grant({credits:160},'chandra-commonwater-register');addXp(35,'Commonwater survey');note('The public orbital survey records seasonal water levels without claiming to explain the Hush.');G.api.save();ui.toast('Commonwater survey entered. +160 credits','good');}
      else ui.toast('Commonwater survey already entered.','info');
    });
    witnessHandle=marker(witness,'Read transit witness',false,()=>{
      if(!witnessOpen()||!flying())return;
      if(!activeFly(witness))return ui.toast('Slow to 48 m/s or less and approach within 90 m.','info');
      // The normal scan advances 1→2→3 atomically; a valid older saved
      // stage 2 has already secured the record and may complete recovery.
      if(stage()===1&&!action('secure'))return;
      if(action('recover')){G.api.save();ui.toast('Arrival receipt captured. Return to Parallax.','good');syncPrompts();}
    });
    relayHandle=marker(relay,'Check the independent relay',false,()=>{
      if(!relayOpen()||!flying())return;
      if(!activeFly(relay))return ui.toast('Slow to 48 m/s or less and approach within 90 m.','info');
      if(action('collect',discovery)){addXp(40,'Parallax relay');note('Relay registry records ordinary passenger traffic.');G.api.save();ui.toast('Relay catalogued.','good');syncPrompts();}
    });
    syncPrompts();
    // Physical glint markers, clear of the player's acquisition volume.
    const k=new Kit();for(const p of [witness,relay]){
      k.box(p.x+135,p.y,p.z,24,12,18,0xe1d9bf,{flat:true});
      k.box(p.x+135,p.y+10,p.z,2,12,2,0x8ee2d5,{flat:true,glow:1.5});
    }
    markerGroup=k.build({compact:true,cast:false});root.add(markerGroup);
  }
  let markerGroup;
  function unload(){generation++;witnessHandle=relayHandle=null;harbour.unload();for(const m of models)m.dispose();models=[];for(const h of handles)h.remove();handles=[];if(ships.length)G.api.removeEnts(ships);ships=[];next=0;
    rooms.unload();facilities.unload();globe.unload();
    markerGroup?.removeFromParent();markerGroup?.traverse(o=>o.geometry?.dispose());markerGroup=null;
  }
  const site=(id,name,p,blurb)=>({id,name,x:p.x,y:p.y,z:p.z,p,layer:'orbit',kind:'place',ship:true,blurb,skipRadius:80,arrival:p.clone().add(V3(0,0,700))});
  function chart(){return {places:[chartFacility(STATION,assets[STATION],data),chartFacility(RESEARCH,assets[RESEARCH],observatory),chartFacility(KITE.id,assets[KITE.id],KITE.desc),...harbour.chart(),site('chandra-witness','Transit Witness',witness,stage()===0?'Public arrival log. Accept the manifest at Parallax Station first.':witnessOpen()?'Read the public arrival log in a space-capable ship; hold within 90 m at 48 m/s or less.':stage()===3?'The receipt is aboard. Return to the Parallax public manifest desk.':'The transit receipt is settled. No additional reward is available.'),site('chandra-relay','Parallax Relay',relay,relayOpen()?'Independent traffic witness. Hold within 90 m at 48 m/s or less to catalogue the relay.':'The independent relay is recorded; no additional reward is available.')].filter(Boolean),geo:{lanes:[[[stationPos.x,stationPos.z],[witness.x,witness.z]],[[stationPos.x,stationPos.z],[relay.x,relay.z]],[[stationPos.x,stationPos.z],[researchPos.x,researchPos.z]],[[stationPos.x,stationPos.z],[KITE.pos.x,KITE.pos.z]]]}};}
  function ambient(p,civ){
    if(G.prologueActive)return;ships=ships.filter(e=>e.alive&&G.ents.includes(e)&&!e.arrived);
    const hub=[stationPos,researchPos,KITE.pos].sort((a,b)=>p.distanceToSquared(a)-p.distanceToSquared(b))[0];
    if(civ.length>=4||ships.length>=4||p.distanceToSquared(hub)>3600**2)return;
    const i=next++%4,side=i%2?1:-1;
    // The public passenger terminal has an existing liaison shuttle. Give
    // it a side-on transit corridor above the hull and well clear of the
    // dock mouth rather than sending every role behind the approach.
    const liaison=hub===stationPos&&i===0;
    const src=hub.clone().add(liaison?V3(700,210,250):V3(side*1700,460+i*100,950));
    const dst=hub.clone().add(liaison?V3(-1100,210,250):V3(-side*2400,460+i*100,950));
    for(const e of G.api.spawnShips(['shuttle','freighter','shuttle','barge'][i],'civil',1,src,{spread:0,dest:dst,passive:true,name:['Liaison shuttle','Ceramic freighter','Passenger shuttle','Embassy stores'][i],face:dst})){e.mission=false;ships.push(e);}
  }
  registerOrbit({zone:ORBIT,name:'Chandra orbit',updateGlobeQuality:globe.updateQuality, setGlobePresentation:globe.setPresentation,clearHeat:true,chartTitle:'Space above Chandra',init,load,unload,chart,ambient,capitals:()=>assets,
    update(_dt,cam){harbour.update(_dt);rooms.update(_dt,cam);syncPrompts();if(cam)for(const cap of Object.values(assets))cap.group.visible=orbitalCapitalVisible(cap,cam,4400);},
    refresh(){harbour.refresh();if(ships.length)G.api.removeEnts(ships);ships=[];},
    operations:{marker(){if(!markerGroup||G.prologueActive)return null;return harbour.raceMarker() ?? (witnessOpen()?{pos:witness,zone:ORBIT,kind:'job',title:'Transit Witness',label:'Transit witness'}:stage()===3?{pos:desk,zone:ORBIT,kind:'job',title:'Transit Witness',label:'Parallax manifest desk'}:harbour.marker());}}});
}
