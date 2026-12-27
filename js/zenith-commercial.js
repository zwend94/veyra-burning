// Commerce and visitor amenities at the Spindle's six existing canopy decks.
// All coordinates are Zenith-local. The orbital price board remains separate.
import { THREE, V3 } from './core.js';
import { acquireAsset } from './asset-library.js';
export const MARKET_X = Object.freeze(Array.from({length:6},(_,i)=>(i-2.5)*95-150));
const MID=0x39354c, DARK=0x151222, TRIM=0x86779b, VIOLET=0x792ce8, CYAN=0x35d9ef;
export const MARKET_POINTS=Object.fromEntries(MARKET_X.map((x,i)=>['market'+i,[x,0,212]]));
export const MARKET_SHOPS=[
  ['provisions','Spindle Pantry','food',['noodle_bowl','dock_stout','sunfruit'],['food','drink'],['food']],
  ['clinic','Skyline Clinic','medical',['coag_spray','knit_gel','nerve_patch'],['medical'],[]],
  ['workshop','Tether Fabrication','workshop',['scrap','gun_coil','dock_resin'],['material','component'],['craft']],
  ['chandler','Orbital Chandlery','mechanic',['yard_patch','missile_pod','shield_relay'],['module','ship','material'],['repair','hangar']],
  ['vehicle','Horizon Motor Gallery','dealer',['sprint','vanes','scanner'],['module','ship'],['hangar','vehicles']],
  ['collectibles','Nocturne Collectibles','boutique',['look_vermilion','pilot_visor','lucky_chit'],['collectible','apparel','trinket'],[]],
].map(([suffix,name,spec,stock,buys,services],i)=>({id:'s_zenith_market_'+suffix,name,spec,faction:'traders',stock:stock.map(id=>[id,4]),buys,services,keeper:name+' attendant',point:'market'+i,...(suffix==='workshop'?{recipes:['press_plate','patch_kits','medkits']}:{} )}));
export const COMMERCIAL_POINTS=Object.freeze({...MARKET_POINTS,marketGate:[39,0,-17],marketCorner:[125,0,-17],marketTurn:[125,0,215],marketDirectory:[111,0,215],galleryDirectory:[10,12,-65],fitting:[31,0,-54]});
export const marketContains=(x,y,z)=>y>=-2&&y<27&&(
  (x>=44&&x<=134&&z>=-26&&z<=-8) ||
  (x>=116&&x<=134&&z>=-26&&z<=224) ||
  (x>=-420&&x<=134&&z>=205&&z<=224) ||
  MARKET_X.some(cx=>Math.abs(x-cx)<32&&z>=175&&z<=205));
export const MARKET_PATH=[[39,-17],[125,-17],[125,215],...MARKET_X.slice().reverse().map(x=>[x,215])];
// One bounded static kit for the real walking route, furnishings and authored
// collision. The bay mouth is never crossed by this route.
export function commercialGeometry(box,glow){
  const deck=(x,z,w,d)=>box(x,-1,z,w,2,d,MID);
  const rail=(x,z,w,d)=>{box(x,1.5,z,w,3,d,DARK);glow(x,3.05,z,w,.12,d,CYAN);};
  deck(90,-17,90,18); deck(125,103,18,240); deck(-143,214.5,554,19);
  rail(90,-26,90,.5);rail(81,-8,72,.5);
  rail(134,99, .5,250);rail(116,98.5,.5,213);
  rail(-143,224,554,.55);rail(-420,214.5,.55,19);
  // Fill only the spaces between the original canopy fronts. Each stall still
  // opens onto the passage from its original platform.
  for(let i=0;i<MARKET_X.length;i++){
    const x=MARKET_X[i];
    rail(x-32,190,.5,30);rail(x+32,190,.5,30);
    box(x,.6,204.6,9,1.2,4,TRIM);glow(x,1.25,206.55,9,.15,.25,VIOLET);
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
  // Additional interior facilities. Models sit on these durable plinths and
  // never determine the collision; the procedural counter remains on failure.
  for(const x of [-31,31]){
    box(x,.6,-48,12,1.2,5,DARK);glow(x,1.25,-48,12,.12,.3,VIOLET);
    box(x,12.55,-17,10,1.1,6,TRIM);
    box(x,12.6,-5,10,1.2,5,DARK);glow(x,13.25,-5,9,.1,.3,VIOLET);
  }
  box(-15,12.6,-22,7,1.2,4,DARK);box(15,12.6,-22,7,1.2,4,DARK);
  // Two differentiated lounge rooms, wide open doors and no obstruction of
  // the lift, game tables, existing suite or the lower public concourse.
  for(const sign of [-1,1]){
    const x=sign*22;
    for(const z of [-27,4]){box(x,15.5,z,1,7,10,DARK);glow(x,19.05,z,1.1,.14,10,VIOLET);}
    box(sign*39,15.5,-32,12,7,1,DARK);
    for(const z of [-12,10]){box(sign*40,12.6,z,5,1.2,5,TRIM);box(sign*42,13.4,z,1.1,1.6,5,VIOLET);}
    for(const z of [30,38])box(sign*41,1.2,z,3,2.4,4,TRIM);
    box(sign*42,1.8,-56,3,3.6,4,DARK);glow(sign*42,3.65,-56,2,.12,3,CYAN);
  }
  box(-41,12.6,-68,3,1.2,2,DARK); // suite console has its own approach marker

  for(const x of [-38,38])for(const z of [-13,-3])glow(x,15,z,.25,3,.25,VIOLET);
}
// Visual dressing uses the existing asset registry. At most four model leases,
// only the nearest gallery/row on foot; late promises release on zone exit.
export const COMMERCIAL_MODELS=Object.freeze([
  ...MARKET_X.map((x,i)=>({id:i===3?'station-helm':i===4?'station-twin':i===5?'storefront-provisions':'exchange-storefront',at:[x,1.2,204.6],scale:.8,rot:0,preferred:'zenith-retail-counter',preferredAt:[x,.05,204.6],preferredScale:.92})),
  {id:'cargo-crate',at:[-31,1.2,-48],scale:2,rot:0},
  {id:'pump-skid',at:[31,1.2,-48],scale:1.5,rot:0},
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
]);
export function createCommercialDressing(parent, acquire=acquireAsset){
  const slots=new Map();let generation=0,pending=0;
  function clear(){if(!slots.size)return;generation++;for(const s of slots.values())s.lease?.release();slots.clear();}
  function update(p,enabled){
    if(!enabled){if(slots.size)clear();return;}
    const wanted=COMMERCIAL_MODELS.map((m,i)=>({m,i,d:p.distanceTo(V3(...m.at))}))
      .filter(q=>q.d<38).sort((a,b)=>a.d-b.d).slice(0,4);
    const keep=new Set(wanted.map(q=>q.i));
    for(const [i,s] of slots)if(!keep.has(i)){s.lease?.release();slots.delete(i);}
    for(const {i,m} of wanted)if(!slots.has(i)&&pending<4){
      const s={lease:null},g=generation;slots.set(i,s);pending++;
      Promise.resolve().then(async()=>{
        if(m.preferred){try{return {lease:await acquire(m.preferred),preferred:true};}catch{}}
        if(!m.id||g!==generation||slots.get(i)!==s)return null;
        return {lease:await acquire(m.id),preferred:false};
      }).then(result=>{
        if(!result)return;const {lease,preferred}=result;
        if(g!==generation||slots.get(i)!==s){lease.release();return;}
        s.lease=lease;lease.scene.position.set(...(preferred?m.preferredAt||m.at:m.at));lease.scene.rotation.y=m.rot;lease.scene.scale.setScalar(preferred?m.preferredScale||m.scale:m.scale);
        lease.scene.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false;}});parent.add(lease.scene);
      }).catch(()=>{}).finally(()=>pending--); // durable procedural fallback; retry only after leaving the cluster
    }
  }
  return {update,clear,count:()=>slots.size};
}

export function commercialSigns(){
  const labels=[...MARKET_SHOPS.map((m,i)=>[MARKET_X[i],4.5,208,m.name]),[39,4,-17,'SPINDLE MARKET →'],[125,4,215,'← MARKET • ZENITH →'],[0,5,-65,'ZENITH • GALLERY LIFT →'],[0,17,-65,'GALLERY • GAMES • DINING']];
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=64*labels.length;const ctx=canvas.getContext('2d');
  const positions=[],uv=[],idx=[];
  labels.forEach(([x,y,z,name],i)=>{
    ctx.fillStyle='#080810';ctx.fillRect(0,i*64,512,64);ctx.strokeStyle='#792ce8';ctx.strokeRect(1,i*64+1,510,62);
    ctx.fillStyle='#edeaf7';ctx.font='bold 36px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(name,256,i*64+32,484);
    const w=i===6?7:12,h=1.6,b=i*4,t=1-i/labels.length,bot=1-(i+1)/labels.length;
    if(i===6)positions.push(x,y-h/2,z-w/2,x,y-h/2,z+w/2,x,y+h/2,z+w/2,x,y+h/2,z-w/2);
    else positions.push(x-w/2,y-h/2,z,x+w/2,y-h/2,z,x+w/2,y+h/2,z,x-w/2,y+h/2,z);
    uv.push(0,bot,1,bot,1,t,0,t);idx.push(b,b+1,b+2,b,b+2,b+3);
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
