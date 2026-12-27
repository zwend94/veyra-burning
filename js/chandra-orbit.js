import {G,THREE,V3,Kit} from './core.js';
import {zoneRoot,addProvider} from './world.js';
import {buildCapital} from './capitals.js';
import {registerOrbit} from './universe.js';
import {makeDockPlace,chartFacility} from './orbit-facilities.js';
import {registerMerchant} from './merchants.js';
import {grant} from './commerce.js';
import {addXp,stand} from './rpg.js';
import {note} from './journal.js';
import {advanceOperation,operationStage} from './orbital-ledger.js';
import {ui} from './ui.js';
import {CENTER,ORBIT,STATION,ZONE} from './chandra-data.js';
const at=(x,y,z)=>V3(CENTER[0]+x,CENTER[1]+y,CENTER[2]+z);
const stationPos=at(-5200,650,5300), floor=stationPos.y-49;
const desk=V3(stationPos.x-6,floor,stationPos.z-62);
const counter=V3(stationPos.x+8,floor,stationPos.z-60);
const witness=at(-7300,450,8200), relay=at(3600,800,6200);
const data={blurb:'A public passenger and diplomatic terminal with a bonded manifest desk.'};
const contract='transit-witness', discovery='parallax-relay';
registerMerchant({id:'chandra-parallax-store',who:'chandra-parallax-store',name:'Parallax Chandlery',spec:'orbital',place:STATION,zone:ORBIT,world:ZONE,faction:'traders',spot:counter.toArray(),mul:1,purse:1400,buys:['utility','component','material'],stock:[['repair_kit',5],['shield_cell',4],['boost_charge',4],['circuit',8],['dock_resin',5]],services:['repair','craft']});

export function setupChandraOrbit(makeGlobe,populate){
  const assets={},root=zoneRoot(ORBIT);let globe=null,handles=[],ships=[],next=0;
  const stage=()=>operationStage(G.flags,ORBIT,contract);
  const action=(a,id=contract)=>advanceOperation(G.flags,ORBIT,id,a);
  function init({linkNodes}={}){
    if(assets[STATION])return;
    const b=buildCapital('tender'),group=new THREE.Group(),p=stationPos;
    group.position.copy(p);group.add(b.fore,b.aft);root.add(group);group.traverse(o=>o.castShadow=false);
    const boxes=b.boxes.map(q=>({...q,x0:q.x0+p.x,x1:q.x1+p.x,y0:q.y0+p.y,y1:q.y1+p.y,z0:q.z0+p.z,z1:q.z1+p.z}));
    const [mx,,mz]=b.dock.mouth,fy=b.dock.floorY;
    boxes.push({x0:p.x+mx-44,x1:p.x+mx+44,y0:p.y+fy-1,y1:p.y+fy+27,z0:p.z+mz,z1:p.z+mz+1.4,foot:true});
    // Original paired civic sails above the working passenger module; never intersect mouth/launch path.
    const k=new Kit();
    for(const s of [-1,1]){
      k.box(s*112,72,-50,4,82,140,0xe8dcc0,{flat:true});
      k.box(s*112,116,-50,18,7,140,0x2b6e73,{flat:true});
      for(let i=0;i<7;i++)k.box(s*115,39+i*11,-50,1.2,.3,130,0xb2dfd7,{flat:true,glow:1.2});
      boxes.push({x0:p.x+s*112-2,x1:p.x+s*112+2,y0:p.y+31,y1:p.y+120,z0:p.z-120,z1:p.z+20});
    }
    group.add(k.build({compact:true,cast:false,receive:false}));
    const cap=assets[STATION]={id:STATION,name:'Parallax Station',type:'tender',faction:'civil',group,pos:p,r:240,boxes,fore:b.fore,aft:b.aft,dock:b.dock,defs:[],subs:[],alive:true,dying:0};
    const pl=makeDockPlace(ORBIT,STATION,cap,data,{folk:12,lampColor:0xb0e4d9});
    pl.links=linkNodes?linkNodes(pl.nodes,boxes,90):pl.nodes.map(()=>[]);if(linkNodes)populate?.(pl);G.places.push(pl);
    addProvider(ORBIT,(x,z,r,out)=>{if(Math.abs(x-p.x)<240+r&&Math.abs(z-p.z)<250+r)out.push(...boxes);});
  }
  const activeFoot=p=>G.zone===ORBIT&&G.mode==='foot'&&G.player?.alive&&G.api.playerPos().distanceTo(p)<4.2&&G.api.dockedAt()===STATION;
  const activeFly=p=>G.zone===ORBIT&&G.mode==='fly'&&G.player?.alive&&G.veh?.zone===ORBIT&&G.veh.D.space&&!G.skip&&!G.crossing&&G.veh.pos.distanceTo(p)<90&&G.veh.vel.length()<=48;
  function office(){
    if(!activeFoot(desk))return;
    if(stage()===0){action('accept');G.api.save();G.api.radio('Parallax clerk','The courier lost its arrival receipt. Read the transit witness, not the private cargo.');}
    else if(stage()===3&&action('turnIn')){
      grant({credits:410},'chandra-transit-witness');addXp(70,'Transit witness');stand('traders',2);note('Parallax entered the recovered arrival receipt in the public log.');G.api.save();ui.toast('Transit witness entered. +410 credits','good');
    }else ui.toast(stage()===4?'The transit receipt is already entered.':'Survey the marked witness and return here.','info');
  }
  function load(){
    if(globe)return;globe=makeGlobe();root.add(globe);
    const marker=(p,label,footOnly,f)=>handles.push(G.api.interact({zone:ORBIT,pos:p,footOnly,r:footOnly?3.5:80,label,f}));
    marker(desk,'Parallax public manifest desk',true,office);
    marker(counter,'Browse Parallax Chandlery',true,()=>{if(activeFoot(counter))G.api.shop('chandra-parallax-store');});
    marker(witness,'Read transit witness',false,()=>{
      if(!activeFly(witness))return ui.toast('Slow below 48 m/s and approach within 90 m.','info');
      if(stage()===1&&action('secure')&&action('recover')){G.api.save();ui.toast('Arrival receipt captured. Return to Parallax.','good');}
    });
    marker(relay,'Check the independent relay',false,()=>{
      if(activeFly(relay)&&action('collect',discovery)){addXp(40,'Parallax relay');note('Relay registry records ordinary passenger traffic.');G.api.save();ui.toast('Relay catalogued.','good');}
    });
    // Physical glint markers, clear of the player's acquisition volume.
    const k=new Kit();for(const p of [witness,relay]){
      k.box(p.x+135,p.y,p.z,24,12,18,0xe1d9bf,{flat:true});
      k.box(p.x+135,p.y+10,p.z,2,12,2,0x8ee2d5,{flat:true,glow:1.5});
    }
    markerGroup=k.build({compact:true,cast:false});root.add(markerGroup);
  }
  let markerGroup;
  function unload(){for(const h of handles)h.remove();handles=[];if(ships.length)G.api.removeEnts(ships);ships=[];next=0;
    globe?.removeFromParent();globe?.geometry.dispose();globe?.material.dispose();globe=null;
    markerGroup?.removeFromParent();markerGroup?.traverse(o=>o.geometry?.dispose());markerGroup=null;
  }
  const site=(id,name,p,blurb)=>({id,name,x:p.x,y:p.y,z:p.z,p,layer:'orbit',kind:'place',ship:true,blurb,skipRadius:80,arrival:p.clone().add(V3(0,0,700))});
  function chart(){return {places:[chartFacility(STATION,assets[STATION],data),site('chandra-witness','Transit Witness',witness,'Public arrival log.'),site('chandra-relay','Parallax Relay',relay,'Independent traffic witness.')].filter(Boolean),geo:{lanes:[[[stationPos.x,stationPos.z],[witness.x,witness.z]],[[stationPos.x,stationPos.z],[relay.x,relay.z]]]}};}
  function ambient(p,civ){
    if(G.prologueActive)return;ships=ships.filter(e=>e.alive&&G.ents.includes(e)&&!e.arrived);
    if(civ.length>=4||ships.length>=4||p.distanceToSquared(stationPos)>3600**2)return;
    const i=next++%4,side=i%2?1:-1,src=stationPos.clone().add(V3(side*1700,460+i*100,950)),dst=stationPos.clone().add(V3(-side*2400,460+i*100,950));
    for(const e of G.api.spawnShips(['shuttle','freighter','shuttle','barge'][i],'civil',1,src,{spread:0,dest:dst,passive:true,name:['Liaison shuttle','Ceramic freighter','Passenger shuttle','Embassy stores'][i],face:dst})){e.mission=false;ships.push(e);}
  }
  registerOrbit({zone:ORBIT,name:'Chandra orbit',clearHeat:true,chartTitle:'Space above Chandra',init,load,unload,chart,ambient,capitals:()=>assets,
    update(_dt,cam){if(cam&&assets[STATION])assets[STATION].group.visible=cam.distanceToSquared(stationPos)<4400**2;},
    refresh(){if(ships.length)G.api.removeEnts(ships);ships=[];},
    operations:{marker(){return stage()===1?{pos:witness,label:'Transit witness'}:stage()===3?{pos:desk,label:'Parallax manifest desk'}:null;}}});
}
