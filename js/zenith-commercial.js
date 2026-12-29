import { ZENITH_LANDMARKS } from './zenith-furnishings.js';
import { ZENITH_PAVILIONS, PAVILION_POINTS } from './zenith-pavilions.js';
// Zenith's interior retail hall; the original Spindle price boards are separate.
// All coordinates are Zenith-local. The orbital price board remains separate.
import { THREE, V3 } from './core.js';
import { HUB_DISTRICTS,HUB_DESKS } from './zenith-hub.js';
import { EXHIBITS,nearestExhibit } from './zenith-exhibits.js';
import { acquireSpacecraftDemonstration } from './spacecraft-demonstrations.js';
import { acquireAsset } from './asset-library.js';
export const MARKET_X = Object.freeze(Array.from({length:6},(_,i)=>(i-2.5)*95-150));
const MID=0x39354c, DARK=0x151222, TRIM=0x86779b, VIOLET=0x792ce8, CYAN=0x35d9ef;
// All eleven merchants occupy the ground-floor interior sidewalls. Model +Z
// faces the aisle after rotation; the customer and keeper share a clear apron.
export const RETAIL_BAYS=Object.freeze([
  ...['provisions','market0','market1','market2','market3','dining'].map((point,i)=>({point,side:-1,z:8-i*14})),
  ...['salvage','outfitter','market4','market5','atelier'].map((point,i)=>({point,side:1,z:[8,-5,-33,-46,-59][i]})),
]);
export const RETAIL_POINTS=Object.freeze(Object.fromEntries(RETAIL_BAYS.map(({point,side,z})=>[point,[side*31,0,z]])));
export const MARKET_POINTS=Object.freeze(Object.fromEntries(RETAIL_BAYS.filter(b=>b.point.startsWith('market')).map(b=>[b.point,RETAIL_POINTS[b.point]])));
export const MARKET_SHOPS=[
  ['provisions','Spindle Pantry','food',['noodle_bowl','dock_stout','sunfruit'],['food','drink'],['food']],
  ['clinic','Skyline Clinic','medical',['coag_spray','knit_gel','nerve_patch'],['medical'],[]],
  ['workshop','Tether Fabrication','workshop',['scrap','gun_coil','dock_resin'],['material','component'],['craft']],
  ['chandler','Orbital Chandlery','mechanic',['yard_patch','missile_pod','shield_relay'],['module','ship','material'],['repair','hangar']],
  ['vehicle','Horizon Motor Gallery','dealer',['sprint','vanes','scanner'],['module','ship'],['hangar','vehicles']],
  ['collectibles','Nocturne Collectibles','boutique',['look_vermilion','pilot_visor','lucky_chit'],['collectible','apparel','trinket'],[]],
].map(([suffix,name,spec,stock,buys,services],i)=>({id:'s_zenith_market_'+suffix,name,spec,faction:'traders',stock:stock.map(id=>[id,4]),buys,services,keeper:name+' attendant',point:'market'+i,...(suffix==='workshop'?{recipes:['press_plate','patch_kits','medkits']}:{} )}));
export const COMMERCIAL_POINTS=Object.freeze({...RETAIL_POINTS,marketGate:[0,0,12],marketCorner:[0,0,-17],marketTurn:[0,0,-48],marketDirectory:[12,0,-17],galleryDirectory:[10,12,-65],fitting:[31,0,-54],undertow:[-30,12,-40]});
export const marketContains=(x,y,z)=>y>=-2&&y<27&&(
  (x>=44&&x<=134&&z>=-26&&z<=-8) ||
  (x>=116&&x<=134&&z>=-26&&z<=224) ||
  (x>=-420&&x<=134&&z>=205&&z<=224) ||
  MARKET_X.some(cx=>Math.abs(x-cx)<32&&z>=175&&z<=205));
export const MARKET_PATH=[[0,54],[0,30],[0,12],[0,-17],[0,-48],[0,-65]];
// One bounded static kit for the real walking route, furnishings and authored
// collision. The bay mouth is never crossed by this route.
export function commercialGeometry(box,glow){
  const deck=(x,z,w,d)=>box(x,-1,z,w,2,d,MID);
  const rail=(x,z,w,d)=>{box(x,1.5,z,w,3,d,DARK);glow(x,3.05,z,w,.12,d,CYAN);};
  deck(90,-17,90,18); deck(125,103,18,240); deck(-143,214.5,554,19);
  rail(90,-26,90,.5);rail(81,-8,72,.5);
  rail(134,99, .5,250);rail(116,98.5,.5,213);
  rail(-143,224,554,.55);rail(-420,214.5,.55,19);
  // The historic external commodity information platforms remain intact;
  // no shops, keepers or retail interaction targets live there.
  for(let i=0;i<MARKET_X.length;i++){
    const x=MARKET_X[i];
    rail(x-32,190,.5,30);rail(x+32,190,.5,30);
    if(i<5)rail(x+47.5,205,31,.6);
  }
  for(let x=-405;x<130;x+=24){
    glow(x,.06,217,8,.1,.3,VIOLET);
    box(x,6,223,.45,12,.45,DARK);box(x,11.8,214.5,.45,.6,19,TRIM);glow(x,11.45,214.5,.35,.12,17,VIOLET);
  }
  for(let z=6;z<205;z+=24){box(133.75,6,z,.45,12,.45,DARK);box(125,11.8,z,18,.6,.45,TRIM);}

  for(let z=8;z<205;z+=22)glow(125,.06,z,.3,.1,8,CYAN);
  // Gate piers match the optional modular visual's open central aperture.
  for(const z of [-20.46,-13.54]){box(46,2.5,z,1.61,5,1.08,DARK);glow(45.2,4.8,z,.1,.35,.9,VIOLET);}
  // Recessed retail bays. The shell and counter always exist; leased models
  // are ornamentation only. Counters face the central aisle and permit
  // unobstructed customer/keeper positions on the continuous existing floor.
  for(const {side,z} of RETAIL_BAYS){
    box(side*43,2.3,z,.8,4.6,10.5,0x314d54);
    for(const dz of [-5.1,5.1])box(side*40,2.3,z+dz,6,4.6,.35,0xc0cbd0);
    box(side*40,4.6,z,6,.3,10.5,0xc0cbd0);
    box(side*40,.65,z,3.8,1.3,8.5,0x6b9299);
    glow(side*37.95,1.35,z,.12,.14,8.5,0xe6f3ef);
    glow(side*37,4.35,z,.15,.2,9,CYAN);
  }
  // Upper gallery furniture is preserved for leisure; no retail detours.
  for(const x of [-31,31]){
    box(x,12.55,-17,10,1.1,6,0x42685b);
    box(x,12.6,-5,10,1.2,5,0x42685b);glow(x,13.25,-5,9,.1,.3,0xffefd2);
  }
  box(-15,12.6,-22,7,1.2,4,0x42685b);box(15,12.6,-22,7,1.2,4,0x42685b);
  // Two differentiated lounge rooms, wide open doors and no obstruction of
  // the lift, game tables, existing suite or the lower public concourse.
  for(const sign of [-1,1]){
    const x=sign*22;
    for(const z of [-27,4]){box(x,15.5,z,1,7,10,0x42685b);glow(x,19.05,z,1.1,.14,10,0xffefd2);}
    box(sign*39,15.5,-32,12,7,1,0xe3debd);
    for(const z of [-12,10]){box(sign*40,12.6,z,5,1.2,5,0x42685b);box(sign*42,13.4,z,1.1,1.6,5,0xe3debd);}
    for(const z of [30,38])box(sign*41,1.2,z,3,2.4,4,TRIM);
    box(sign*42,1.8,-56,3,3.6,4,DARK);glow(sign*42,3.65,-56,2,.12,3,CYAN);
  }
  box(-41,12.6,-68,3,1.2,2,0x42685b); // suite console has its own approach marker

  for(const x of [-38,38])for(const z of [-13,-3])glow(x,15,z,.25,3,.25,0xffefd2);
}
// Visual dressing uses the existing asset registry. At most four model leases,
// only the nearest gallery/row on foot; late promises release on zone exit.
export const COMMERCIAL_MODELS=Object.freeze([
  ...HUB_DESKS.map(d=>{const y=HUB_DISTRICTS.find(q=>q.id===d.district).y;const preferred=d.id==='observatory'?'zenith-hub-observatory-console':d.id==='bench'?'zenith-hub-maintenance-console':undefined;return {id:'station-compact',at:[d.x,y+1.3,d.z-4],scale:.6,rot:0,preferred,preferredAt:[d.x,y+1.3,d.z-4],preferredScale:.58};}),
  ...RETAIL_BAYS.map(({side,z})=>({id:null,at:[side*40,0,z],scale:.92,rot:-side*Math.PI/2,preferred:'zenith-retail-counter'})),
  {id:'tavern-bar',at:[-31,13.1,-17],scale:1.4,rot:0,preferred:'zenith-restaurant-bar',preferredAt:[-31,12.05,-17],preferredScale:1.3},
  {id:'holo-table',at:[31,13.1,-17],scale:1.7,rot:0},
  {id:'table-set',at:[-31,13.2,-5],scale:1.25,rot:0,preferred:'zenith-dining-booth',preferredAt:[-31,12.05,-5],preferredScale:1.5},
  {id:'table-set',at:[31,13.2,-5],scale:1.25,rot:0,preferred:'zenith-dining-booth',preferredAt:[31,12.05,-5],preferredScale:1.5},
  {id:'command-chair',at:[-15,13.2,-22],scale:1.4,rot:0},
  {id:'station-compact',at:[15,13.2,-22],scale:1.4,rot:0,preferred:'zenith-game-console',preferredAt:[15,12.05,-22],preferredScale:1.4},
  {id:'cargo-crate',at:[41,2.4,30],scale:1.6,rot:0},
  {id:'deck-lamp',at:[-41,2.4,38],scale:1.3,rot:0},
  {id:'station-compact',at:[-41,13.2,-68],scale:1.2,rot:0},
  {id:null,at:[-34,12.05,-82],scale:1,rot:0,preferred:'zenith-berth-suite'},
  {id:null,at:[46,0,-17],scale:1,rot:Math.PI/2,preferred:'zenith-gallery-gate'},
  {id:null,at:[133.75,0,215],scale:1,rot:Math.PI/2,preferred:'zenith-concourse-barrier'},
  // New public counters lease from the same four-slot pool; native furniture
  // remains complete on a failed load. Scales fit within counter depth.
  ...ZENITH_PAVILIONS.map(a=>{
    const [x,y,z]=PAVILION_POINTS['pavilion-'+a.id],at=[x,y+1.42,z-2.25];
    // Distinct reusable models: actual regional miniature exhibits in the
    // Crown and Grand rooms, goods in the pantry, games and technical desks.
    const curated={
      'market-pack':['cargo-crate',1.05],'garden-table':['holo-table',.52],
      'flight-bench':['zenith-game-console',.65],'crown-codex':['chandra-garden-arcade',.28],
      'grand-atlas':['habes-reception-terrace',.42],'grand-reflex':['zenith-game-console',.65]
    }[a.id],preferred=curated?.[0]||{undercurrent:'zenith-hub-maintenance-console',meridian:'zenith-game-console',exchange:'zenith-hub-maintenance-console',crown:'holo-table',grand:'zenith-hub-observatory-console'}[a.deck];
    return {id:'station-compact',at,scale:.65,rot:0,preferred,preferredAt:at,preferredScale:curated?.[1]||(a.deck==='crown'?.52:.65)};
  }),
  ...ZENITH_LANDMARKS.map(a=>{const [x,y,z]=a.center,at=[x,y+(a.model==='relay-courier'?1.43:1.24),z];return {id:'station-compact',at,scale:.55,rot:0,preferred:a.model,preferredAt:at,preferredScale:a.scale};}),

]);
// All eleven retail bays share one existing 810-triangle/3-draw catalog GLB.
// Render the visible floor with one leased model and one InstancedMesh per
// primitive; leave the other three model slots and all exhibit bounds intact.
const RETAIL_GROUP_ID=COMMERCIAL_MODELS.length+EXHIBITS.length;
const RETAIL_MODELS=COMMERCIAL_MODELS.filter(m=>m.preferred==='zenith-retail-counter');
export function commercialModelSlots(p){
  const ex=nearestExhibit(p);
  if(ex)return [{m:ex.m,i:COMMERCIAL_MODELS.length+ex.i}];
  const nearby=COMMERCIAL_MODELS.map((m,i)=>({m,i,d:p.distanceTo(V3(...m.at))})).filter(q=>q.d<38&&Math.abs(p.y-q.m.at[1])<6).sort((a,b)=>a.d-b.d);
  // The broad concourse is 80m wide; the old 38m radius hid every
  // storefront from its central aisle. Only the existing Exchange deck
  // may activate the grouped retail visual, capped at a 65m first-bay range.
  const first=Math.abs(p.y)<5?RETAIL_MODELS.map(m=>({m,d:p.distanceTo(V3(...m.at))})).filter(q=>q.d<65).sort((a,b)=>a.d-b.d)[0]:null;
  const unique=nearby.filter(q=>q.m.preferred!=='zenith-retail-counter');
  if(first)return [{i:RETAIL_GROUP_ID,d:first.d,m:{...first.m,batch:RETAIL_MODELS}},...unique.slice(0,3)];
  return unique.slice(0,4);
}
function retailInstances(scene,models){
  scene.updateMatrixWorld(true);
  const group=new THREE.Group(),mx=new THREE.Matrix4(),q=new THREE.Quaternion(),up=V3(0,1,0),scale=V3();
  group.name='Zenith retail batched displays';
  scene.traverse(o=>{
    if(!o.isMesh)return;
    const inst=new THREE.InstancedMesh(o.geometry,o.material,models.length);
    models.forEach((m,i)=>{
      const s=m.preferredScale||m.scale;
      q.setFromAxisAngle(up,m.rot);mx.compose(V3(...(m.preferredAt||m.at)),q,scale.setScalar(s)).multiply(o.matrixWorld);
      inst.setMatrixAt(i,mx);
    });
    inst.computeBoundingSphere();inst.castShadow=false;inst.receiveShadow=false;group.add(inst);
  });
  return group;
}
async function acquireExhibit(id, acquire) {
  const lease = await acquireSpacecraftDemonstration(id, { acquireAsset: acquire });
  try {
    const bounds = new THREE.Box3().setFromObject(lease.group);
    const size = bounds.getSize(V3());
    const origin = bounds.getCenter(V3());
    origin.y = bounds.min.y;
    const scale = 2.5 / Math.max(size.x,size.y,size.z);
    lease.group.position.copy(origin).multiplyScalar(-scale);
    lease.group.scale.setScalar(scale);
    const scene = new THREE.Group();
    scene.add(lease.group);
    return {scene,release(){scene.removeFromParent();lease.release();}};
  } catch (error) {
    lease.release();
    throw error;
  }
}

export function createCommercialDressing(parent, acquire=acquireAsset){
  const slots=new Map();let generation=0,pending=0;
  function drop(s){
    if(s.group){s.group.removeFromParent();s.group.traverse(o=>{if(o.isInstancedMesh)o.dispose();});s.group=null;}
    s.lease?.release();
  }
  function clear(){if(!slots.size)return;generation++;for(const s of slots.values())drop(s);slots.clear();}
  function update(p,enabled){
    if(!enabled){if(slots.size)clear();return;}
    const wanted=commercialModelSlots(p);
    const keep=new Set(wanted.map(q=>q.i));
    for(const [i,s] of slots)if(!keep.has(i)){drop(s);slots.delete(i);}
    for(const {i,m} of wanted)if(!slots.has(i)&&pending<4){
      const s={lease:null,group:null},g=generation;slots.set(i,s);pending++;
      Promise.resolve().then(async()=>{
        if(m.demonstration)return {lease:await acquireExhibit(m.demonstration, acquire),preferred:false};
        if(m.preferred){try{return {lease:await acquire(m.preferred),preferred:true};}catch{}}
        if(!m.id||g!==generation||slots.get(i)!==s)return null;
        return {lease:await acquire(m.id),preferred:false};
      }).then(result=>{
        if(!result)return;const {lease,preferred}=result;
        if(g!==generation||slots.get(i)!==s){lease.release();return;}
        s.lease=lease;
        if(m.batch&&preferred){
          s.group=retailInstances(lease.scene,m.batch);parent.add(s.group);
        }else{
          lease.scene.position.set(...(preferred?m.preferredAt||m.at:m.at));lease.scene.rotation.y=m.rot;lease.scene.scale.setScalar(preferred?m.preferredScale||m.scale:m.scale);
          lease.scene.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false;}});parent.add(lease.scene);
        }
      }).catch(()=>{}).finally(()=>pending--);
    }
  }
  return {update,clear,count:()=>slots.size};
}

export function commercialSigns(){
  const names={provisions:'Arrival Provisions',outfitter:'Gallery Outfitters',salvage:'Tether Salvage Exchange',atelier:'Violet Atelier',dining:'Horizon Table',...Object.fromEntries(MARKET_SHOPS.map(m=>[m.point,m.name]))};
  const labels=[...RETAIL_BAYS.map(({point,side,z})=>[side*36.8,3.6,z,names[point],side]),[0,26.25,89.55,'ZENITH EXCHANGE  •  ARRIVALS',0,48,2.5],[0,9,16.8,'ARRIVAL CONCOURSE  •  SHOPS & LIFTS',0,27,1.8],[0,5,-65,'ZENITH • GALLERY LIFT →',0],[0,17,-65,'GALLERY • GAMES • LOUNGE',0],...HUB_DISTRICTS.map(d=>[0,d.y+4.8,-80.4,(d.name+' · EXPRESS LIFT →').toUpperCase(),0]),...HUB_DESKS.map(d=>[d.x,HUB_DISTRICTS.find(q=>q.id===d.district).y+2.25,d.z-3,d.label,0,5.4,.74]),...EXHIBITS.map(e=>[e.side*41.5,e.y+(e.demonstration?2.3:3),e.z,e.title,e.side,6,.8]),...HUB_DISTRICTS.map(d=>[15,d.y+4.15,12.62,'ENTRANCE LIFT • '+d.name,0,6,1]),...ZENITH_PAVILIONS.map(a=>[a.x,PAVILION_POINTS['pavilion-'+a.id][1]+2.25,a.z-1.27,a.label,0,5.4,.7]),...ZENITH_LANDMARKS.map(a=>[a.center[0],a.center[1]+2.45,a.center[2]+1.62,a.label,0,5,.7])];
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=64*Math.ceil(labels.length/2);const ctx=canvas.getContext('2d');
  const positions=[],uv=[],idx=[];
  labels.forEach(([x,y,z,name,side,width,height],i)=>{
    const col=i%2,row=Math.floor(i/2),px=col*512,py=row*64;
    ctx.fillStyle='#080810';ctx.fillRect(px,py,512,64);const deck=HUB_DISTRICTS.find(d=>Math.abs(y-d.y-3)<5);ctx.strokeStyle=deck?'#'+deck.color.toString(16).padStart(6,'0'):'#87dce1';ctx.strokeRect(px+1,py+1,510,62);
    ctx.fillStyle='#edeaf7';ctx.font='bold 36px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(name,px+256,py+32,484);
    const w=width||(side?9:12),h=height||1.4,b=i*4,t=1-py/canvas.height,bot=1-(py+64)/canvas.height,l=col/2,r=(col+1)/2;
    if(side)positions.push(x,y-h/2,z-side*w/2,x,y-h/2,z+side*w/2,x,y+h/2,z+side*w/2,x,y+h/2,z-side*w/2);
    else positions.push(x-w/2,y-h/2,z,x+w/2,y-h/2,z,x+w/2,y+h/2,z,x-w/2,y+h/2,z);
    uv.push(l,bot,r,bot,r,t,l,t);idx.push(b,b+1,b+2,b,b+2,b+3);
  });
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);
  const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;
  const sign=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide}));sign.userData.noShadow=true;return sign;
}

// A shared, unlit low-opacity canopy: one mesh, one material, no textures.
export function commercialCanopy(paneMat){
  const p=[],ix=[];for(const [x0,x1,z0,z1] of [[-420,134,205,224],[116,134,-17,205],[46,125,-26,-8]]){
    const i=p.length/3;p.push(x0,12,z0,x1,12,z0,x1,12,z1,x0,12,z1);ix.push(i,i+1,i+2,i,i+2,i+3);
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);
  const mesh=new THREE.Mesh(g,paneMat);mesh.userData.noShadow=true;return mesh;
}
