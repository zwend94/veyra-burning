// Everything on Chandra that exists only while its surface is mounted. Chart,
// places and save-facing records stay in chandra.js and its catalogues.
import {G,V3,THREE} from './core.js';
import {addProvider,setFloor} from './world.js';
import {makeOwnedGround,recallOwnedGround} from './ground.js';
import {claimGround,groundRecord} from './vehicle-state.js';
import {enterRover,removeVehicle} from './player.js';
import {placeAssets} from './asset-places.js';
import {mountTransport} from './transport-runtime.js';
import {assetManifest} from './asset-library.js';
import {qualityAssetId,compatibleQualityAsset} from './asset-quality.js';
import {CERAMIC_PROP_ROWS,NORTH_PROP_ROWS,WILD_PROP_ROWS,CULTURAL_PROP_ROWS} from './chandra-asset-catalog.js';
import {CHANDRA_CRAFT} from './craft-places.js';
import {createChandraCampaign} from './chandra-campaign.js';
import {createNorthernActivities} from './chandra-northern-activities.js';
import {ZONE,SITES,DISPLAYS,COLONNADE,height,inBounds,waterAt} from './chandra-data.js';
const point=([x,z])=>V3(x,height(x,z),z);
const owner={planet:ZONE,id:'civic-carriage'},home={pos:[-27,.74,112],yaw:0};

export function mount({scope,root,acquire:acquireSurface,catalog,parts}){
  let scene=null,carriage=null,board=null,recall=null;
  function claim(){claimGround(G.flags,owner.planet,owner.id,'civic-carriage');}
  function dropCarriagePrompts(){board?.remove();recall?.remove();board=recall=null;}
  function mountCarriage(){
    if(carriage||groundRecord(G.flags,ZONE,owner.id)?.type!=='civic-carriage')return;
    carriage=makeOwnedGround('civic-carriage',ZONE,owner,home);if(!carriage)return;
    board=G.api.interact({zone:ZONE,footOnly:true,pos:carriage.pos,r:4,label:'Board your Civic Carriage',f:()=>enterRover(carriage)});
    recall=G.api.interact({zone:ZONE,footOnly:true,pos:V3(-33,0,112),r:3.5,label:'Recall Civic Carriage',f:()=>{if(recallOwnedGround(carriage,home))G.api.save();}});
  }
  const civicCentres={votive:V3(0,0,40),orchard:V3(-330,0,185),lakecrest:V3(325,0,-248)};
  const civicSets=new Map();
  function releaseCivic(region){
    const ticket=civicSets.get(region);if(!ticket)return;
    civicSets.delete(region);for(const l of ticket.leases)l.release();
    if(scene?.civicFallbacks[region])scene.civicFallbacks[region].visible=true;
  }
  // Only the actual Votive residence building uses this existing tier
  // resolver. Keep the other three civic models and the original group
  // fallback intact; collision remains the authored scene boxes.
  function syncResidenceDetail(ticket,cam){
    const r=ticket.residence;if(!r)return;
    const id=r.slot.id;
    const desired=qualityAssetId(id,G.quality,Math.hypot(cam.x-r.slot.x,cam.y-r.slot.y,cam.z-r.slot.z),r.wanted);
    if(desired===r.wanted)return;
    r.wanted=desired;const generation=++r.generation;
    if(desired===r.selected)return;
    const valid=()=>scene&&civicSets.get('votive')===ticket&&r.generation===generation;
    assetManifest([id,desired]).then(entries=>{
      if(!valid())return null;
      const profile=entries.find(a=>a.id===desired),base=entries.find(a=>a.id===id);
      if(!profile||!base||(desired!==id&&!compatibleQualityAsset(base,profile)))return null;
      return acquireSurface(profile.id);
    }).then(lease=>{
      if(!lease)return;
      if(!valid()){lease.release();return;}
      const old=r.lease,index=ticket.leases.indexOf(old);
      if(index<0){lease.release();return;}
      lease.scene.position.copy(old.scene.position);lease.scene.scale.copy(old.scene.scale);
      lease.scene.userData.assetVariantId=desired;
      root.add(lease.scene);ticket.leases[index]=lease;r.lease=lease;r.selected=desired;
      old.release();
    }).catch(()=>{}); // Existing visible building remains if a variant is refused.
  }
  function syncCivicAssets(cam){
    if(!scene||!cam)return;
    for(const [region,centre] of Object.entries(civicCentres)){
      const d=cam.distanceTo(centre);
      if(d>240){releaseCivic(region);continue;}
      const existing=civicSets.get(region);
      if(existing){if(region==='votive')syncResidenceDetail(existing,cam);continue;}
      if(d>190)continue;
      const slots=scene.visualSlots.filter(q=>q.region===region),ticket={leases:[]};
      civicSets.set(region,ticket);
      Promise.allSettled(slots.map(async slot=>({slot,lease:await acquireSurface(slot.id)}))).then(results=>{
        const good=results.filter(r=>r.status==='fulfilled').map(r=>r.value);
        if(!scene||civicSets.get(region)!==ticket||good.length!==slots.length){for(const {lease} of good)lease.release();return;}
        for(const {slot,lease} of good){
          ticket.leases.push(lease);lease.scene.position.set(slot.x,slot.y,slot.z);lease.scene.scale.setScalar(slot.scale);root.add(lease.scene);
          if(region==='votive'&&slot.id==='residence-stack'){
            lease.scene.userData.assetVariantId=slot.id;ticket.residence={slot,lease,selected:slot.id,wanted:slot.id,generation:0};
          }
        }
        scene.civicFallbacks[region].visible=false;
      });
    }
  }
  let seven=null,towns=null;
  scene=parts.scene.buildChandraScene();scope.own(()=>{const last=scene;scene=null;last.dispose();});root.add(scene.group);
  scope.own(addProvider(ZONE,(x,z,r,out)=>{for(const b of scene.boxes)if(b.x0<x+r&&b.x1>x-r&&b.z0<z+r&&b.z1>z-r)out.push(b);seven?.provide(x,z,r,out);towns?.provide(x,z,r,out);}));
  scope.own(setFloor(ZONE,height));
  scope.own(()=>{for(const region of [...civicSets.keys()])releaseCivic(region);});
  const transport=scope.own(mountTransport({zone:ZONE,rows:CHANDRA_CRAFT,ground:height,support:(x,z)=>inBounds(x,z)&&!waterAt(x,z)?height(x,z):null,acquire:acquireSurface}));
  const wildProps=scope.own(placeAssets({parent:root,zone:ZONE,rows:[...WILD_PROP_ROWS,...CERAMIC_PROP_ROWS,...NORTH_PROP_ROWS,...CULTURAL_PROP_ROWS,...CHANDRA_CRAFT],ground:height,acquire:acquireSurface}));
  // West orchard trees: the same positions the natural kit used, as Kenney Nature Kit models (one lease each, no collision).
  // The Kenney colours are teal and orange; Chandra's canopies are violet ink (js/natural-habitats.js). One shared material, owned here.
  const orchardInk=new THREE.MeshStandardMaterial({color:0x3a3558,roughness:.9,metalness:0});scope.own(()=>orchardInk.dispose());
  const inkTree=t=>({id:t.id,at:[t.x,t.z],y:t.y,scale:t.s,turn:t.yaw/(Math.PI/2),solid:false,range:150,onMount:lease=>lease.traverse(o=>{if(o.isMesh)o.material=orchardInk;})});
  const orchardTrees=scope.own(placeAssets({parent:root,zone:ZONE,rows:scene.orchardTrees.map(inkTree),ground:height,acquire:acquireSurface}));
  const campaign=scope.own(createChandraCampaign(parts.fold.createFold,{claimCarriage:()=>{claim();mountCarriage();}}));
  const northern=scope.own(createNorthernActivities(root));
  seven=scope.own(parts.seven.createSevenbridge(root),q=>{seven=null;q.dispose();});
  // Shops, homes, townspeople and daily work in the capital and its towns.
  towns=scope.own(parts.towns.createChandraTowns(root),q=>{towns=null;q.dispose();});
  scope.own(()=>{dropCarriagePrompts();if(carriage)removeVehicle(carriage);carriage=null;});
  mountCarriage();
  // Approved modular models supplement the physical furnishing geometry; they
  // are visual only, mounted behind established collision volumes. A failure
  // or budget refusal leaves the procedural architecture fully playable.
  for(const [id,x,z,y,_w,h] of DISPLAYS)scope.adopt(catalog.acquire(id)).then(l=>{if(l){l.scene.position.set(x,y+h,z);root.add(l.scene);}}).catch(()=>{});
  syncCivicAssets(point(SITES.arrival));
  scope.adopt(acquireSurface('metro-civic-colonnade')).then(l=>{
    if(l){l.scene.position.set(COLONNADE.x,0,COLONNADE.z);root.add(l.scene);scene.colonnadeFallback.visible=false;}
  }).catch(()=>{});
  const nearSeven=()=>seven?.near&&seven.objective();
  return {
    update(dt,cam){
      scene.update(cam);syncCivicAssets(cam);wildProps.update(dt,cam);orchardTrees.update(dt,cam);transport.update(dt,cam);campaign.update(dt);northern.update(dt);seven.update(dt);towns.update(dt);
      if(carriage&&!G.vehicles.includes(carriage)){dropCarriagePrompts();carriage=null;}
      mountCarriage();
      if(board)board.pos.copy(carriage.parked?carriage.pos:V3(1e6,0,1e6));
    },
    // A town errand leads only beside its next stop; otherwise the civic
    // campaigns keep the tracker, and it returns when they have nothing to say.
    objective:()=>nearSeven()||towns.objective(true)||campaign.objective()||northern.objective()||seven.objective()||towns.objective(),
    marker:()=>(nearSeven()?seven.marker():null)||towns.marker(true)||campaign.marker()||northern.marker()||seven.marker()||towns.marker(),
    relight(env,lights,s){seven.light(env);towns.light(env);return scene.light(env,lights,s)??1;},
  };
}
