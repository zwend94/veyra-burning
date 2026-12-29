import { acquireRegional } from './asset-library.js';
import { KHARUUN_VARIANTS } from './regional-asset-variants.js';
// Ordinary civilian contract: collect sealed survey receipts from two distinct
// orbital sites, then return to the exchange. Scoped ledger records survive
// travel and death; nothing is written into surface campaign progress.
import { G, V3, Kit, THREE } from './core.js';
import { missionCueOption } from './mission-cues.js';
import { zoneRoot, addProvider } from './world.js';
import { advanceOperation, operationStage } from './orbital-ledger.js';
import { addXp, stand } from './rpg.js';
import { bump, note } from './journal.js';
import { ui } from './ui.js';

export const SURVEY = 'three-witnesses';
export const REFINERY = 'sundial-works';

export function createWitnessRoute(zone, at, acquire = acquireRegional(KHARUUN_VARIANTS)) {
  const points = [
    {id:'dustward-beacon',name:'Dustward Beacon',pos:V3(...at(7100,1050,3500)),description:'A civilian approach clock recording water deliveries.'},
    {id:'pale-derrick',name:'Pale Derrick',pos:V3(...at(7800,650,6900)),description:'A retired mineral sampler; its service register is still readable.'},
  ];
  let group, handles=[], leases=[], generation=0, office, clerk, merchant, removeBoxes;
  const stage=()=>operationStage(G.flags,zone,SURVEY);
  const advance=a=>advanceOperation(G.flags,zone,SURVEY,a);
  const near=(a,b,r)=>a?.distanceToSquared(b)<r*r;
  const atDesk=p=>!G.prologueActive&&G.zone===zone&&G.mode==='foot'&&G.player?.alive&&G.api.dockedAt()===REFINERY&&near(G.player.pos,p,3.8);
  const atSite=p=>!G.prologueActive&&G.zone===zone&&G.player?.alive&&G.mode==='fly'&&G.veh?.zone===zone&&G.veh.D.space&&!G.skip&&!G.crossing&&near(G.veh.pos,p,90)&&G.veh.vel.length()<=48;
  const say=t=>G.api.radio('Nessa Venn · Sundial Works',t);
  function dispatch(){
    if(!atDesk(office))return;
    if(!stage()){
      if(advance('accept')){G.api.save();say('The ground sends water by one clock and ore by another. Read Dustward Beacon, then Pale Derrick. Bring back both witnesses. No cargo, just a fair count.');}
    }else if(stage()===3&&advance('turnIn')){
      G.credits+=480;addXp(85,'Three Witnesses');stand('traders',2);bump('jobs');bump('earned',480);
      note('Sundial Works reconciled the ordinary beacon and mineral sampler receipts.');G.api.save();ui.banner('Three Witnesses · settled','+480 credits');
    }else if(stage()===4){
      const options=missionCueOption('orbit:'+SURVEY,G);
      if(options.length)ui.choose({name:'Nessa Venn',sub:'Sundial Works',text:'The witnesses agree. We have no further claim on your time.',opts:[...options,{t:'Leave'}]});
      else say('The witnesses agree. We have no further claim on your time.');
    }else say('Follow the indicated witness, then return here.');
    sync();
  }
  function read(i){
    if(stage()!==i+1)return;
    if(!atSite(points[i].pos))return ui.toast('Slow to 48 m/s or less beside the witness.', 'info');
    if(advance(i?'recover':'secure')){note(points[i].description);G.api.save();say(i?'Both witnesses are on record. Return to Sundial Works.':'First witness recorded. Read the Pale Derrick sampler next.');sync();}
  }
  function record(){
    if(!atDesk(clerk))return;
    if(G.flags.kharuun?.act3?.step!==6)return say('The Reach keeper has not closed that account. We will not second-guess the ground.');
    const final=G.flags.kharuun?.act5;
    if(operationStage(G.flags,zone,'reach-transit-copy')===4&&final?.step===4&&!final.orbitReceipt&&['metered','brokered','freed'].includes(final.choice)){
      final.orbitReceipt=true;note('Sundial Works acknowledged the final local water settlement without changing its jurisdiction.');
      say({metered:'The meter is subject to local review. Our freight ledger will honor corrections from the public sitting.',brokered:'The witnessed term governs the ground. The exchange records only delivery receipts.',freed:'Community maintenance belongs to the ground. Our freighters will record deliveries without levying a water claim.'}[final.choice]);G.api.save();return;
    }

    if(!advanceOperation(G.flags,zone,'reach-transit-copy','collect'))return say('Your Reach transit copy is already filed.');
    const choice=G.flags.kharuun.act3.choice;
    note('Sundial Works filed the Reach closing receipt under its existing custody terms. No new claim on the ruins was made.');
    say(choice==='local'?'The keeper decides who can read the record. We file only the transit receipt.':'We file a transit receipt, not a new claim. The record remains under the terms you settled.');
    addXp(45,'Reach transit copy');G.api.save();
  }
  function sync(){
    if(!group)return;
    points.forEach((_,i)=>{handles[3+i].zone=stage()===i+1&&G.mode==='fly'&&!G.prologueActive?zone:'';});
    handles[0].label=stage()===3?'Turn in both witnesses':'Speak to Nessa · Three Witnesses';
    handles[1].label=operationStage(G.flags,zone,'reach-transit-copy')===4&&G.flags.kharuun?.act5?.step===4&&!G.flags.kharuun.act5.orbitReceipt?'File the final water settlement receipt':'File the Reach transit copy';
  }
  function load(){
    if(group)return;
    const p=G.places.find(q=>q.zone===zone&&q.id===REFINERY);if(!p)return;
    const z=p.pos.z+p.cap.dock.mouth[2]-35; // dock offset is encoded in the mouth, not a hardcoded world coordinate
    // Dispatch belongs beside the arrival hangar; its existing model, fallback,
    // collision and marker derive from this single station-local anchor.
    office=V3(p.x-15,p.y,p.pos.z+18); clerk=V3(p.x+7,p.y,z-91); merchant=V3(p.x-9,p.y,z-87);
    group=new THREE.Group();zoneRoot(zone).add(group);
    // Native fallback stays in the scene if the optional model fails. The
    // asset has no gameplay collision; it sits behind the marked read point.
    const k=new Kit();
    for(let i=0;i<points.length;i++){
      const {x,y,z}=points[i].pos;
      k.tor(x,y,z,19,.65,0x7cdbeb,{seg:20,rs:5,flat:true,glow:2});
      k.tor(x,y,z,19,.65,0x7cdbeb,{ry:Math.PI/2,seg:20,rs:5,flat:true,glow:2});
      k.box(x,y+25,z-115,24,35,25,0x847463,{flat:true});
      k.box(x,y+45,z-115,62,3,13,0xc2a27d,{flat:true});
    }
    k.box(office.x+2,office.y+.45,office.z-2,.85,.9,.7,0x665a4e,{flat:true});
    group.add(k.build({cast:false,receive:false}));
    const boxes=points.flatMap(({pos:{x,y,z}})=>[
      {x0:x-12,x1:x+12,y0:y+7,y1:y+43,z0:z-128,z1:z-102},
      {x0:x-31,x1:x+31,y0:y+43,y1:y+47,z0:z-122,z1:z-108},
    ]);
    boxes.push({x0:office.x+1.5,x1:office.x+2.5,y0:office.y,y1:office.y+1,z0:office.z-2.5,z1:office.z-1.5});
    removeBoxes=addProvider(zone,(x,z,r,out)=>{for(const b of boxes)if(b.x0<x+r&&b.x1>x-r&&b.z0<z+r&&b.z1>z-r)out.push(b);});
    const current=++generation;
    if(typeof document!=='undefined')for(const [id,pos,scale] of [
      ['witness-terminal',office.clone().add(V3(2,0,-2)),1],
      ['receipt-returns',office.clone().add(V3(2,.9,-2)),.65],
      ['pump-skid',points[1].pos.clone().add(V3(0,20,-115)),8],
    ])acquire(id).then(lease=>{
      if(!group||current!==generation){lease.release();return;}
      lease.scene.position.copy(pos);lease.scene.scale.setScalar(scale);group.add(lease.scene);leases.push(lease);
    }).catch(()=>{});
    const live=f=>()=>{if(group&&current===generation)return f();};
    handles=[
      G.api.interact({zone,footOnly:true,pos:office,r:3.4,label:'Speak to Nessa · Three Witnesses',f:live(dispatch)}),
      G.api.interact({zone,footOnly:true,pos:clerk,r:3.4,label:'File the Reach transit copy',f:live(record)}),
      G.api.interact({zone,footOnly:true,pos:merchant,r:3.4,label:'Browse Sundial Supply',f:live(()=>{if(atDesk(merchant))G.api.shop('sundial_supply');})}),
      ...points.map((q,i)=>G.api.interact({zone:'',pos:q.pos,r:90,label:'Read '+q.name,f:live(()=>read(i))})),
    ];sync();
  }
  function unload(){generation++;removeBoxes?.();removeBoxes=null;handles.forEach(h=>h.remove());handles=[];leases.forEach(l=>l.release());leases=[];group?.removeFromParent();group?.traverse(o=>o.geometry?.dispose());group=null;}
  return {load,unload,update:sync,marker(){
    const n=stage();if(!group||!office||G.prologueActive||n===0||n===4)return null;
    return {pos:n===3?office:points[n-1].pos,zone,kind:'job',title:'Three Witnesses',label:n===3?'Return to Sundial Works':'Read '+points[n-1].name};
  },chart(){
    const n=stage();
    // Both witnesses remain real selectable navigation points even when
    // their ordinary witness interactions are not offered.
    const dustCopy=n===0?'A civilian approach clock recording water deliveries. Speak to Nessa at Sundial Works to begin Three Witnesses.':
      n===1?'A civilian approach clock. In a space-capable ship, read its delivery record when within 90 m and at 48 m/s or less.':
      n===2?'Dustward Beacon is recorded. Read Pale Derrick next.':
      n===3?'Dustward Beacon is recorded. Return to Sundial Works with both witnesses.':
      'Dustward Beacon is recorded; the Three Witnesses account is settled.';
    const paleCopy=n===0?'A retired mineral sampler. Speak to Nessa at Sundial Works to begin Three Witnesses.':
      n===1?'A retired mineral sampler. Read Dustward Beacon first.':
      n===2?'A retired mineral sampler. In a space-capable ship, read its service register when within 90 m and at 48 m/s or less.':
      n===3?'Pale Derrick is recorded. Return to Sundial Works with both witnesses.':
      'Pale Derrick is recorded; the Three Witnesses account is settled.';
    return points.map(q=>({id:q.id,name:q.name,x:q.pos.x,y:q.pos.y,z:q.pos.z,p:q.pos,layer:'orbit',kind:'place',
      blurb:q.id==='pale-derrick'?paleCopy:dustCopy,skipRadius:150,arrival:q.pos.clone().add(V3(0,18,570)),heading:q.pos}));
  }};
}
