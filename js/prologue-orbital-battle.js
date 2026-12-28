// Historical Kharuun orbital ambush. All motion, losses and ship positions are
// authored render-only cues. They never mount live combat or alter fleet/save state.
import { THREE, V3, Kit, mats } from './core.js';
import { buildShip } from './ships.js';
import { HULLS, PAINT } from './fleet-detail-data.js';
import { mergeDetail } from './fleet-detail.js';
export const BATTLE_SCRIPT = Object.freeze([
  {shot:'battle-open',who:'Kharuun · High orbit',line:'The Kindling ships answer the distress call. Malek’s waiting Dominion formation emerges against Kharuun. The Long Patience has civilians aboard; its crew watches the other lights disappear.',action:'Watch the confrontation'},
  {shot:'battle-cross',who:'Mara Tesk · Relief channel',line:'Harbor Thread is gone. Stillwater’s escort is breaking apart. Quay Relay has fallen silent. The Long Patience keeps the surviving names aboard; only a handful of craft remain.',action:'Follow the receipt'},
  {shot:'battle-break',who:'Ivo Serrat · Private transmission',line:'Long Patience, do you read? A single reply reaches Ashwater. They have escaped, but not everyone is with them. Carry their names. Do not let the Dominion turn them into an empty mark.',action:'Watch the relief approach'},
].map(Object.freeze));

// Local cinematic LOD, derived from the native Iron Meridian and Long Patience
// dimensions and palettes. No full interior, turret, physics, or native hull
// allocations: these are original simplified hulls at real fitting coordinates.
function dominionHull(){
  const k=new Kit(), p=PAINT.dominion;
  k.wedge(0,0,-22,182,115,1400,.48,.58,p.hull);
  k.wedge(0,0,183,238,75,1020,.82,.82,p.shadow);
  k.box(0,52,-360,94,25,410,p.plate);
  k.box(0,-50,-277,92,22,575,p.shadow);
  for(const s of [-1,1]){
    k.wedge(s*83,-7,55,82,76,1275,.5,.72,p.plate);
    k.box(s*93,-11,315,44,32,520,p.hull);
    for(let j=0;j<12;j++)k.box(s*68,47,-545+j*90,13,4,32,p.shadow);
    for(let j=0;j<17;j++)k.box(s*75,14,-620+j*70,2,4,12,p.window,{glow:1.1});
    for(let j=0;j<3;j++){const x=s*(30+j*19);
      k.cyl(x,0,682,16,14,35,p.shadow,{rx:Math.PI/2,seg:12});
      k.cyl(x,0,702,12,12,3,p.accent,{rx:Math.PI/2,seg:12,glow:2});
    }
  }
  k.box(0,67,-385,58,18,88,p.shadow);k.box(0,75,-430,44,5,3,p.window,{glow:1.3});
  return k.build({cast:false,mat:mats.hull});
}
function patienceHull(){
  const k=new Kit(),p=PAINT.kindling;
  // Open spine, stacked habitat drums, rugged cargo and four rear drives:
  // recognizable Long Patience converted-hauler profile from capitals.js.
  for(const x of [-18,18])for(const y of [-18,18])k.box(x,y,0,6,6,500,p.shadow);
  for(let z=-225;z<250;z+=50){
    for(const s of [-1,1]){k.box(s*18,0,z,5,36,5,p.plate);k.box(0,s*18,z,36,5,5,p.plate);
      k.box(s*43,2,z,22,36,42,(z%100===25)?p.trim:p.hull);
      k.box(s*62,10,z,17,28,35,p.plate);
      k.box(s*70,17,z,2,3,13,p.accent,{glow:1.4});
    }
    k.box(0,37,z,42,16,40,p.hull);
  }
  for(const [z,r,d] of [[-325,39,30],[-300,65,30],[-268,69,34],[-242,37,18]]) {
    k.cyl(0,0,z,r,r,d,p.hull,{rx:Math.PI/2,seg:16});
    k.cyl(0,0,z+3,r+1,r+1,3,p.shadow,{rx:Math.PI/2,seg:16});
    for(let j=0;j<8;j++){const a=j*Math.PI/4;k.box(Math.sin(a)*r,Math.cos(a)*r,z+8,4,4,7,p.window,{glow:1.3});}
  }
  k.box(0,43,260,136,128,113,p.plate);
  k.box(0,108,268,48,12,48,p.shadow);
  for(const s of [-1,1])for(const y of [6,82]){k.cyl(s*40,y,314,20,20,42,p.shadow,{rx:Math.PI/2,seg:12});k.cyl(s*40,y,337,15,15,3,p.accent,{rx:Math.PI/2,seg:12,glow:2.2});}
  return k.build({cast:false,mat:mats.hull});
}
// A selected authentic exterior-detail LOD: each hull keeps only six
// high-value native placements. Identical IDs, transforms and palette roles
// use the production merge helper; leased GLBs never become scene ownership.
function detailLod(type,keys) {
  const h=HULLS[type];
  return {...h,rows:keys.flatMap(id=>h.rows.filter(r=>r[0]===id).slice(0,id==='fleet-drive-cowl'?2:1))};
}
const DETAIL=[detailLod('dreadnought',['fleet-bridge-tower','fleet-armour-bay','fleet-radiator','fleet-sensor-mast','fleet-drive-cowl']),detailLod('carrier',['fleet-bridge-tower','fleet-sensor-mast','fleet-dish','zenith-wing','fleet-drive-cowl'])];
export function mountOpeningBattle({loadExterior}={}) {
  const group=new THREE.Group();group.name='kharuun-opening-confrontation';
  const owned=[], detailMeshes=[];
  const own=(model)=>{model.traverse(o=>{if(o.isMesh)owned.push(o.geometry);});return model;};
  const capitals=[
    {m:own(dominionHull()),anchor:V3(-53,10,7),yaw:.46,scale:.095,name:'dominion-capital'},
    {m:own(patienceHull()),anchor:V3(43,0,2),yaw:-.65,scale:.142,name:'long-patience'}
  ];
  capitals.forEach(q=>{q.m.name=q.name;q.m.scale.setScalar(q.scale);group.add(q.m);});
  const ships=[
    ['lancet',[-24,16,-37],1.65,.85,'dominion-escort'],
    ['lancet',[-66,-5,-45],1.55,.85,'dominion-escort-two'],
    ['heron',[4,-11,26],2.15,-.8,'harbor-thread'],
    ['mule',[15,8,-49],2.45,-.65,'stillwater-escort'],
    ['finch',[63,7,33],1.5,-.65,'escaping-finch'],
    ['finch',[29,-14,-26],1.2,-.8,'quay-relay'],
  ].map(([type,p,s,y,name])=>{
    const m=buildShip(type);m.name=name;m.position.fromArray(p);m.scale.setScalar(s);m.rotation.y=y;group.add(m);
    return {m,anchor:V3(...p),yaw:y,name,lost:['harbor-thread','stillwater-escort','quay-relay'].includes(name)};
  });
  const geo=new THREE.BoxGeometry(.16,.16,12), colors=[0xb780ff,0xffb365].map(color=>new THREE.MeshBasicMaterial({color}));
  const streaks=Array.from({length:4},(_,i)=>{const m=new THREE.Mesh(geo,colors[i%2]);m.rotation.y=i%2?-.8:.8;group.add(m);return m;});
  const flareGeo=new THREE.IcosahedronGeometry(1,1),flareMat=new THREE.MeshBasicMaterial({color:0xffbd79,transparent:true,opacity:.78,depthWrite:false});
  const flares=ships.filter(q=>q.lost).map(q=>{const m=new THREE.Mesh(flareGeo,flareMat);m.name=q.name+'-loss';group.add(m);return {m,q};});
  // Restrained tumbling fragments and soft, non-flashing aftermath glow.
  const debris=own(new Kit().box(0,0,0,1.6,.7,.8,0xa49a86).box(1.2,.5,-1,1,.3,.4,0x635c55).box(-1.3,-.3,1,.5,.7,1.2,0x88828a).build({cast:false}));
  const debrisFields=ships.filter(q=>q.lost).map((q,i)=>{const m=i?debris.clone():debris;group.add(m);m.name=q.name+'-debris';return {m,q};});
  const lossAt=q=>q.name==='harbor-thread'?.34:q.name==='stillwater-escort'?.62:.83;
  let finished=false,staged=null,mounted=false;
  const ready=loadExterior? (async()=>{
    const names=[...new Set(DETAIL.flatMap(h=>h.rows.map(r=>r[0])))], scenes=new Map(),leases=[];
    try{
      const loaded=await Promise.allSettled(names.map(id=>Promise.resolve().then(()=>loadExterior(id))));
      loaded.forEach((r,i)=>{if(r.status==='fulfilled'){leases.push(r.value);scenes.set(names[i],r.value.scene);}});
      if(finished||scenes.size!==names.length)return false;
      staged=DETAIL.map(h=>mergeDetail(h,scenes));
      return true;
    }finally{leases.forEach(l=>l.release());}
  })().catch(()=>false):Promise.resolve(false);
  function cut(){
    if(finished||mounted||!staged)return;
    staged.forEach((parts,i)=>{for(const q of Object.values(parts))for(const [kind,g] of Object.entries(q)){
      const m=new THREE.Mesh(g,kind==='glow'?mats.glow:mats.hull);m.name='native-fleet-fitting';m.castShadow=false;capitals[i].m.add(m);detailMeshes.push(m);
    }});
    mounted=true;staged=null;
  }
  return {group,ready,cut,get fitted(){return detailMeshes.length;}, update(shot,t,progress,reduced){
    const escape=shot==='battle-break', clash=shot==='battle-cross', event=reduced?1:Math.min(1,t/3.3);
    capitals.forEach((q,i)=>{
      q.m.position.copy(q.anchor);
      if(i===1){q.m.position.x+=escape?24+progress*19:0;q.m.position.z+=escape?14-progress*30:0;q.m.rotation.y=q.yaw-(escape?.33:0);}
      else {q.m.position.x-=escape?8:0;q.m.rotation.y=q.yaw;}
    });
    ships.forEach((q,i)=>{
      q.m.position.copy(q.anchor);q.m.rotation.y=q.yaw;
      const death=lossAt(q);
      q.m.visible=!q.lost||(!escape&&(!clash||event<death));
      if(escape&&q.name==='escaping-finch'){q.m.position.x+=25+progress*21;q.m.position.z-=progress*20;}
      q.m.position.y+=reduced?0:Math.sin(t*.65+i)*1.5;
    });
    streaks.forEach((m,i)=>{const k=reduced?.48:(t*.58+i*.23)%1;m.position.set((k-.5)*62,(i%3-1)*6,-17+i*12);m.visible=clash&&!reduced&&k<.7;});
    flares.forEach(({m,q},i)=>{const a=(event-lossAt(q))/.24;m.position.copy(q.anchor);m.visible=clash&&!reduced&&a>=0&&a<1;m.scale.setScalar(1+Math.max(0,a)*6);});
    debrisFields.forEach(({m,q},i)=>{m.visible=escape||(clash&&event>=lossAt(q));m.position.copy(q.anchor);m.rotation.set(0,reduced?.7:t*.16+i,.5);});
  },dispose(){if(finished)return;finished=true;group.removeFromParent();
    if(staged)for(const parts of staged)for(const q of Object.values(parts))for(const g of Object.values(q))g.dispose();staged=null;
    detailMeshes.forEach(m=>m.geometry.dispose());group.clear();owned.forEach(g=>g.dispose());geo.dispose();colors.forEach(m=>m.dispose());flareGeo.dispose();flareMat.dispose();}};
}
