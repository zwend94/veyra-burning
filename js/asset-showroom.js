import * as T from './vendor/three/build/three.module.min.js';
import {acquireAsset,assetManifest,setAssetRenderer} from './asset-library.js';
import {fullManifest} from './character-shard.js';
import {assetCatalogue,browseAssets,ASSET_CATEGORIES} from './asset-index.js';
import {SETS,walkAssetRoom} from './asset-showroom-sets.js';

const canvas=document.querySelector('#view'),detail=document.querySelector('#detail'),notice=document.querySelector('#error');
const settings=new URLSearchParams(location.search);
const assetRoot=new URL('../',import.meta.url);
const keys=new Set();
let renderer,camera,world,active,frame=0,generation=0,pose,heldPointer=null,before=settings.get('mode')==='before',dead=false;
let name=Object.hasOwn(SETS,settings.get('scene'))?settings.get('scene'):'bridge';
const metrics={frames:0,draws:0,triangles:0,geometry:0,textures:0,fallbacks:0,x:0,z:0,scene:null,mode:null};
const disposers=[];
let inspection=null,index=[],shown=[];const category=document.querySelector('#asset-category'),subtype=document.querySelector('#asset-subtype'),modelSelect=document.querySelector('#asset-model'),metadata=document.querySelector('#metadata');
const motion={ArrowUp:'w',ArrowDown:'s',ArrowLeft:'a',ArrowRight:'d'};
const modeButton=document.querySelector('#compare');
const controller=new AbortController();
const listen=(t,e,f,opts)=>t.addEventListener(e,f,{...opts,signal:controller.signal});
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x));
function panel(parent,geo,material,position=[0,0,0],ry=0){
  const m=new T.Mesh(geo,material);m.position.fromArray(position);m.rotation.y=ry;parent.add(m);return m;
}
// Veyra from orbit: a lit planet-city with a teal-to-ember rim (art bible,
// "Orbit and space"). Drawn into a canvas, so it costs no download.
function planetMap() {
  const c=document.createElement('canvas');c.width=1024;c.height=512;
  const g=c.getContext('2d');let seed=7;const rnd=()=>(seed=(seed*48271)%2147483647)/2147483647;
  const base=g.createLinearGradient(0,0,0,512);base.addColorStop(0,'#24505c');base.addColorStop(.5,'#2b3d45');base.addColorStop(1,'#46302a');
  g.fillStyle=base;g.fillRect(0,0,1024,512);
  // Districts as clusters of light, joined by arteries, never a regular net.
  const hubs=Array.from({length:120},()=>[rnd()*1024,40+rnd()*432,10+rnd()*30]);
  g.strokeStyle='rgba(255,176,90,.75)';g.lineWidth=2.2;
  hubs.forEach(([x,y],i)=>{const [u,v]=hubs[(i*7+3)%hubs.length];if(Math.abs(u-x)<190){g.beginPath();g.moveTo(x,y);g.quadraticCurveTo((x+u)/2+rnd()*50-25,(y+v)/2+rnd()*50-25,u,v);g.stroke();}});
  for(const [x,y,r] of hubs){const glow=g.createRadialGradient(x,y,0,x,y,r*1.6);glow.addColorStop(0,'rgba(255,150,70,.4)');glow.addColorStop(1,'rgba(255,150,70,0)');g.fillStyle=glow;g.fillRect(x-r*1.6,y-r*1.6,r*3.2,r*3.2);}
  for(const [x,y,r] of hubs)for(let i=0;i<r*9;i++){
    const a=rnd()*Math.PI*2,d=rnd()*rnd()*r*1.8;
    g.fillStyle=rnd()>.86?'#9fe6e0':rnd()>.5?'#ffd79a':'#e8904a';
    g.fillRect(x+Math.cos(a)*d,y+Math.sin(a)*d*.6,2.8,2.8);
  }
  return c;
}
function planet(scene,owns) {
  const map=owns(new T.CanvasTexture(planetMap()));map.colorSpace=T.SRGBColorSpace;
  const world=panel(scene,owns(new T.SphereGeometry(36,40,24)),owns(new T.MeshBasicMaterial({map,fog:false})),[8,-27,-106]);
  world.rotation.set(.35,2.2,.1);
  for(const [r,colour,opacity] of [[36.5,0x6fd8d0,.34],[37.6,0xff8a4a,.12]])
    panel(scene,owns(new T.SphereGeometry(r,32,18)),owns(new T.MeshBasicMaterial({color:colour,transparent:true,opacity,side:T.BackSide,blending:T.AdditiveBlending,depthWrite:false,fog:false})),[8,-27,-106]);
}
function baseSet(scene,spec,self) {
  const owns=o=>{self.push(()=>o.dispose());return o;};
  const material=(color)=>owns(new T.MeshStandardMaterial({color,roughness:.84}));
  const floor=material(spec.sky==='kharuun'?0xb7784d:spec.sky==='veyra'||spec.sky==='skyline'?0x303e42:0x314852);
  if(spec!==SETS.bridge&&spec.floor!==false)panel(scene,owns(spec.sky==='skyline'?new T.BoxGeometry(260,.17,260):new T.BoxGeometry(40,.17,38)),floor,[0,-.09,0]);
  scene.add(new T.HemisphereLight(spec.sky==='kharuun'?0xffd0a2:0xa2cbd5,0x4c3632,2.1));
  const sun=new T.DirectionalLight(spec.sky==='kharuun'?0xffd3ad:0xc8e4ec,2.1);sun.position.set(-7,8,-6);scene.add(sun);
  const fill=new T.DirectionalLight(0xffb680,1.25);fill.position.set(5,3,9);scene.add(fill);
  for(const [x,y,z,colour,intensity,range] of spec.lights??[]){
    const lamp=new T.PointLight(colour,intensity,range,1.6);lamp.position.set(x,y,z);scene.add(lamp);
  }
  if(spec.sky==='orbit') {
    scene.background=new T.Color(0x080e19);
    const starGeo=owns(new T.BufferGeometry()),pts=[];
    for(let i=0;i<420;i++){
      const phase=i*2.399963,y=1-2*(i+.5)/420,r=Math.sqrt(1-y*y);
      pts.push(Math.cos(phase)*r*1080,y*1080,Math.sin(phase)*r*1080);
    }
    starGeo.setAttribute('position',new T.Float32BufferAttribute(pts,3));
    scene.add(new T.Points(starGeo,owns(new T.PointsMaterial({color:0xe6eeff,size:1.4,sizeAttenuation:false}))));
    planet(scene,owns);
  } else if(spec.sky==='studio') {
    scene.background=new T.Color(0x151f27);
    const key=new T.DirectionalLight(0xffe8cf,1.9);key.position.set(-3,6,9);scene.add(key);
  } else if(spec.sky==='skyline') {
    // Longer haze than the street sets, so whole towers read.
    scene.background=new T.Color(0x5f8494);scene.fog=new T.Fog(0x5f8494,60,210);
  } else {
    const sky=spec.sky==='veyra'?0x799eab:0xcfa07e;
    scene.background=new T.Color(sky);scene.fog=new T.Fog(sky,21,90);
    if(spec.sky==='veyra'){
      const towers=owns(new T.BoxGeometry(2,1,2)),stone=material(0x526972);
      const batch=new T.InstancedMesh(towers,stone,26),o=new T.Object3D();
      for(let i=0;i<26;i++){
        const h=5+(i*13)%17;o.position.set(i%13*4.3-26,h*.5,-14-(i>=13?10:0));o.scale.set(1+(i%3)*.3,h,1);o.updateMatrix();batch.setMatrixAt(i,o.matrix);
      }
      scene.add(batch);
    }
  }
  if(spec===SETS.cast){ // a plain plinth under the two returns
    panel(scene,owns(new T.BoxGeometry(1.1,.92,.46)),material(0x2b3a41),[.05,.46,.75]);
  }
  if(spec===SETS.fleet){
    const strips=owns(new T.MeshBasicMaterial({color:0x81caaf})),geo=owns(new T.BoxGeometry(.095,.016,17));
    for(const x of [-9,-6,6,9])panel(scene,geo,strips,[x,.008,-1]);
  }
  return material;
}
function proxy(scene,spec,entry,owner) {
  const [id,p,rotation,scale,d]=entry;
  const basic=(geo,color,pos,ry=0)=>{
    const m=new T.MeshStandardMaterial({color,roughness:.82});
    owner.push(()=>{geo.dispose();m.dispose();});panel(scene,geo,m,pos,ry);
  };
  if(id==='horizon-bridge'){
    basic(new T.BoxGeometry(20,.3,16),0x304048,[0,-.15,0]);
    for(const x of [-9.82,9.82])basic(new T.BoxGeometry(.36,4.7,16),0x44535c,[x,2.35,0]);
    basic(new T.BoxGeometry(20,.2,16),0x303f46,[0,4.8,0]);
    basic(new T.BoxGeometry(20,.92,.24),0x34424a,[0,.46,-7.9]);
    return;
  }
  // The furnishings stand in as the boxes a player collides with.
  if(id==='bridge-dressing'){
    for(const [l,r,t,b] of spec.blocks)basic(new T.BoxGeometry(r-l,.85,b-t),0x54636a,[(l+r)/2,.425,(b+t)/2]);
    return;
  }
  const center=id==='measured-horizon'||id==='relay-courier'?p:[p[0],p[1]+d[1]*scale/2,p[2]];
  basic(new T.BoxGeometry(...d.map(n=>n*scale)),0x697d81,center,rotation);
}
async function show(next=name,compare=before) {
  const spec=SETS[next],ticket=++generation;
  name=next;before=compare;inspection=null;metadata.hidden=true;if(modelSelect)modelSelect.value='';
  document.body.dataset.ready='false';
  detail.textContent='Loading '+spec.name+'…';
  for(const b of document.querySelectorAll('[data-set]'))b.setAttribute('aria-pressed',String(b.dataset.set===name));
  modeButton.textContent=before?'Before: show assets':'After: show blockout';modeButton.setAttribute('aria-pressed',String(before));
  const scene=new T.Scene(),releases=[],mixers=[];
  let fallbacks=0;
  baseSet(scene,spec,releases);
  const slots=spec.assets.map(async entry=>{
    const [id,position,rotation,scale,_,clip]=entry;
    if(before){proxy(scene,spec,entry,releases);return;}
    try{
      const loaded=await acquireAsset(id);
      loaded.scene.position.fromArray(position);loaded.scene.rotation.y=rotation;loaded.scene.scale.setScalar(scale);
      scene.add(loaded.scene);
      const action=loaded.animations.find(a=>a.name===clip);
      if(action){const mixer=new T.AnimationMixer(loaded.scene);mixer.clipAction(action).play();mixers.push(mixer);
        releases.push(()=>{mixer.stopAllAction();mixer.uncacheRoot(loaded.scene);});}
      releases.push(loaded.release);
    }catch{
      fallbacks++;proxy(scene,spec,entry,releases);
    }
  });
  if(spec.texture&&!before)slots.push((async()=>{
    let map;
    try{
      const row=(await assetManifest()).find(a=>a.id===spec.texture&&a.format==='webp');
      if(!row||!/^assets\/textures\/[a-z0-9-]+\.webp$/.test(row.path))throw Error('texture not in manifest');
      map=await new T.TextureLoader().loadAsync(new URL(row.path,assetRoot).href);
      map.colorSpace=T.SRGBColorSpace;
      const desert=spec.sky==='kharuun',tiles=desert?16:2;
      map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(tiles,tiles);
      const g=new T.PlaneGeometry(desert?24:3.82,desert?24:3.54),m=new T.MeshStandardMaterial({map,color:desert?0xb88761:0x86989c,roughness:.81});
      const insert=panel(scene,g,m,[0,.013,desert?0:2.7]);insert.rotation.x=-Math.PI/2;
      releases.push(()=>{g.dispose();m.dispose();map.dispose();});
    }catch{map?.dispose();fallbacks++;}
  })());
  await Promise.all(slots);
  if(ticket!==generation||dead){releases.forEach(f=>f());return;}
  disposers.splice(0).forEach(f=>f());disposers.push(...releases);
  world=scene;active=mixers;pose=[...spec.camera];keys.clear();metrics.fallbacks=fallbacks;
  detail.textContent=(before?'Blockout':'Asset set')+' · '+spec.name+(fallbacks?' · '+fallbacks+' unavailable; safe blockout shown':'');
  document.body.dataset.scene=name;document.body.dataset.mode=before?'before':'after';document.body.dataset.ready='true';
}
function info(entry){
  metadata.replaceChildren();metadata.hidden=false;
  for(const [label,value] of [['Model',entry.title],['Category',entry.category+' / '+entry.subtype],['Creator',entry.creator],['License',entry.license],['Attribution',entry.attribution],['Gameplay',entry.status],['Locations',entry.locations],['Use',entry.use],['Budget',entry.triangles+' triangles · '+entry.draws+' draws']]){
    const p=document.createElement('p'),b=document.createElement('b');b.textContent=label+': ';p.append(b,document.createTextNode(String(value||'Not recorded')));metadata.append(p);
  }
  if(/^https:\/\//.test(entry.sourceUrl||'')){const a=document.createElement('a');a.href=entry.sourceUrl;a.target='_blank';a.rel='noopener noreferrer';a.textContent='Source and provenance';metadata.append(a);}
}
async function inspectModel(entry){
  if(!entry)return;
  const ticket=++generation;document.body.dataset.ready='false';keys.clear();detail.textContent='Loading '+entry.title+'…';
  const scene=new T.Scene();scene.background=new T.Color(0x17242d);scene.add(new T.HemisphereLight(0xdbe6e8,0x70594b,2.4));
  const light=new T.DirectionalLight(0xffe4c2,2.3);light.position.set(3,5,4);scene.add(light);
  let lease;try{lease=await acquireAsset(entry.id);}catch{detail.textContent='Model unavailable: '+entry.title;document.body.dataset.ready='true';return;}
  if(ticket!==generation||dead){lease.release();return;}
  disposers.splice(0).forEach(f=>f());disposers.push(lease.release);scene.add(lease.scene);
  const bounds=new T.Box3().setFromObject(lease.scene),ctr=bounds.getCenter(new T.Vector3()),dim=bounds.getSize(new T.Vector3());
  const span=Math.max(.1,dim.length());inspection={entry,ctr,span,yaw:.65,pitch:.16,distance:span*1.35};
  world=scene;active=[];pose=null;metrics.fallbacks=0;detail.textContent='Inspect · '+entry.title;info(entry);
  document.body.dataset.scene='model-'+entry.id;document.body.dataset.mode='inspect';document.body.dataset.ready='true';
}
const updateOptions=(el,rows,allLabel)=>{el.replaceChildren(new Option(allLabel,'all'));for(const v of rows)el.add(new Option(v,v));};
function options(keep=false){
  const previous=keep?subtype.value:'all',matches=browseAssets(index,category.value);
  updateOptions(subtype,[...new Set(matches.map(x=>x.subtype))].sort(),'All subtypes');if([...subtype.options].some(o=>o.value===previous))subtype.value=previous;
  shown=browseAssets(index,category.value,subtype.value);modelSelect.replaceChildren(new Option('Select a model',''));for(const x of shown)modelSelect.add(new Option(x.title,x.id));
}
async function setupCatalogue(){
  const [{rows,complete},ledger]=await Promise.all([fullManifest(),fetch(new URL('js/asset-utilization.json',assetRoot)).then(r=>r.ok?r.json():{}).catch(()=>({}))]);
  document.body.dataset.catalogue=complete?'complete':'base-only';
  index=assetCatalogue(rows,ledger);updateOptions(category,ASSET_CATEGORIES.filter(c=>browseAssets(index,c).length),'All categories');
  const requested=settings.get('category');if(requested&&ASSET_CATEGORIES.includes(requested))category.value=requested;
  options();
  listen(category,'change',()=>{options();if(shown.length){modelSelect.value=shown[0].id;inspectModel(shown[0]);}});
  listen(subtype,'change',()=>{shown=browseAssets(index,category.value,subtype.value);modelSelect.replaceChildren(new Option('Select a model',''));for(const x of shown)modelSelect.add(new Option(x.title,x.id));if(shown.length){modelSelect.value=shown[0].id;inspectModel(shown[0]);}});
  listen(modelSelect,'change',()=>inspectModel(index.find(x=>x.id===modelSelect.value)));
  for(const [id,d] of [['asset-prev',-1],['asset-next',1]])listen(document.querySelector('#'+id),'click',()=>{if(!shown.length)return;const at=shown.findIndex(x=>x.id===modelSelect.value),row=shown[(at+d+shown.length)%shown.length];modelSelect.value=row.id;inspectModel(row);});
  for(const [id,mul] of [['zoom-in',.8],['zoom-out',1.25]])listen(document.querySelector('#'+id),'click',()=>zoom(mul));
  if(requested&&shown.length){modelSelect.value=shown[0].id;inspectModel(shown[0]);}
}
function zoom(mul){if(inspection)inspection.distance=clamp(inspection.distance*mul,inspection.span*.6,inspection.span*4);}
function measure(){
  const width=Math.max(1,canvas.clientWidth),height=Math.max(1,canvas.clientHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
  renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix();
}
function start(){
  renderer=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'low-power'}); setAssetRenderer(renderer);
  renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1;
  camera=new T.PerspectiveCamera(61,1,.07,1300);camera.rotation.order='YXZ';
  measure();listen(window,'resize',measure);
  let prev=performance.now();
  const tick=t=>{
    if(dead)return;
    const dt=Math.min(.048,(t-prev)/1000);prev=t;
    if(world&&inspection){
      const {ctr,span,yaw,pitch,distance}=inspection;camera.near=Math.max(.02,span*.001);camera.far=Math.max(1300,span*10);camera.updateProjectionMatrix();camera.position.set(ctr.x+Math.sin(yaw)*Math.cos(pitch)*distance,ctr.y+Math.sin(pitch)*distance,ctr.z+Math.cos(yaw)*Math.cos(pitch)*distance);camera.lookAt(ctr);renderer.render(world,camera);Object.assign(metrics,{frames:metrics.frames+1,draws:renderer.info.render.calls,triangles:renderer.info.render.triangles,geometry:renderer.info.memory.geometries,textures:renderer.info.memory.textures,scene:document.body.dataset.scene,mode:'inspect',yaw,pitch,distance});
    }else if(world&&pose){
      if(camera.far!==1300||camera.near!==.07){camera.far=1300;camera.near=.07;camera.updateProjectionMatrix();}
      const s=(keys.has('w')?1:0)-(keys.has('s')?1:0),d=(keys.has('d')?1:0)-(keys.has('a')?1:0);
      if(s||d){
        const m=3.5*dt/Math.max(1,Math.hypot(s,d)),[sin,cos]=[Math.sin(pose[2]),Math.cos(pose[2])];
        [pose[0],pose[1]]=walkAssetRoom(SETS[document.body.dataset.scene],pose[0],pose[1],(-s*sin+d*cos)*m,(-s*cos-d*sin)*m);
      }
      camera.position.set(pose[0],SETS[document.body.dataset.scene].eye??1.67,pose[1]);camera.rotation.set(pose[3],pose[2],0);
      for(const mixer of active)mixer.update(dt);
      renderer.render(world,camera);
      Object.assign(metrics,{frames:metrics.frames+1,draws:renderer.info.render.calls,triangles:renderer.info.render.triangles,
        geometry:renderer.info.memory.geometries,textures:renderer.info.memory.textures,x:pose[0],z:pose[1],scene:document.body.dataset.scene,mode:document.body.dataset.mode});
    }
    frame=requestAnimationFrame(tick);
  };
  frame=requestAnimationFrame(tick);
  for(const b of document.querySelectorAll('[data-set]'))listen(b,'click',()=>{show(b.dataset.set);canvas.focus();});
  listen(modeButton,'click',()=>{show(name,!before);canvas.focus();});
  listen(window,'keydown',e=>{
    const key=motion[e.key]??e.key.toLowerCase();if(!['w','a','s','d'].includes(key)||e.altKey||e.ctrlKey||e.metaKey)return;
    e.preventDefault();keys.add(key);
  });
  listen(window,'keyup',e=>keys.delete(motion[e.key]??e.key.toLowerCase()));
  listen(window,'blur',()=>keys.clear());
  listen(canvas,'pointerdown',e=>{e.preventDefault();canvas.focus({preventScroll:true});heldPointer=[e.pointerId,e.clientX,e.clientY];canvas.setPointerCapture?.(e.pointerId);});
  listen(canvas,'pointermove',e=>{
    if(heldPointer?.[0]!==e.pointerId)return;
    if(inspection){inspection.yaw-=(e.clientX-heldPointer[1])*.008;inspection.pitch=clamp(inspection.pitch+(e.clientY-heldPointer[2])*.008,-1.2,1.2);heldPointer=[e.pointerId,e.clientX,e.clientY];return;}
    if(!pose)return;
    pose[2]-=(e.clientX-heldPointer[1])*.005;
    pose[3]=clamp(pose[3]-(e.clientY-heldPointer[2])*.005,-1.05,1.05);
    heldPointer=[e.pointerId,e.clientX,e.clientY];
  });
  const stop=()=>{heldPointer=null;};
  listen(canvas,'wheel',e=>{if(inspection){e.preventDefault();zoom(e.deltaY>0?1.15:.87);}},{passive:false});
  listen(canvas,'pointerup',stop);listen(canvas,'pointercancel',stop);listen(canvas,'lostpointercapture',stop);
  for(const b of document.querySelectorAll('[data-key]')){
    listen(b,'pointerdown',e=>{b.setPointerCapture(e.pointerId);keys.add(b.dataset.key);e.preventDefault();});
    for(const event of ['pointerup','pointercancel','lostpointercapture'])listen(b,event,()=>keys.delete(b.dataset.key));
  }
  listen(window,'pagehide',e=>{if(e.persisted){keys.clear();return;}dead=true;generation++;cancelAnimationFrame(frame);
    controller.abort();disposers.splice(0).forEach(f=>f());renderer.dispose();});
  // Test harness reads metrics from the actual rendered scene, not estimates.
  window.assetShowroom={metrics:()=>({...metrics}),hardware:()=>{
    const gl=renderer.getContext(),ex=gl.getExtension('WEBGL_debug_renderer_info');return ex?gl.getParameter(ex.UNMASKED_RENDERER_WEBGL):null;
  }};
  show();setupCatalogue().catch(e=>{console.warn('Asset catalogue unavailable',e);});
}
try{start();}catch{
  notice.hidden=false;notice.textContent='The asset workbench requires WebGL 2. The manifest and credits remain available.';
  detail.textContent='3D display unavailable';
}
