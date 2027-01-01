import assert from 'node:assert/strict';
import {register} from 'node:module';
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,next){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:next(s,c)}`));
const noop=()=>{};
const ctx=new Proxy({},{get:(t,k)=>k in t?t[k]:k==='measureText'?()=>({width:10}):k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop:noop}):k==='getImageData'?()=>({data:new Uint8ClampedArray(4)}):noop,set:(t,k,v)=>(t[k]=v,true)});
globalThis.document={createElement:()=>({getContext:()=>ctx,style:{}})};globalThis.matchMedia=()=>({matches:false});globalThis.addEventListener=()=>{};
const {G,V3,THREE}=await import('../js/core.js');const {REGIONS,CAMPAIGN,CHARTER_FIELD,CHARTER_START,CHARTER_RECOMMENDATIONS,groundHeight,padPoint,spawnPoint,npcPoint,researchPoint,cleanElyndra,progress,dailySurvey,dailySurveyDue,rank,EORBIT,ELYNDRA}=await import('../js/elyndra-data.js');
const {sidePoint,studyFor,charterAftermath}=await import('../js/elyndra-studies.js');
const {buildElyndraPad,elyndraPadFamily}=await import('../js/elyndra-pad-kit.js');
assert.deepEqual(REGIONS.map(r=>elyndraPadFamily(r.kind)),['civic','survey','service','survey','survey','service']);
{const {Kit}=await import('../js/core.js'),layouts=new Map();
 for(const r of REGIONS){
  const k=new Kit();buildElyndraPad(k,0,0,0,r.kind,{trim:0x335b62,glow:0x74e2da});
  // The deck surface is every upward face between the joint depth and the finished level.
  const faces=[];let area=0;
  for(const {p} of k.l)for(let i=0;i<p.length;i+=9){
   const t=[[p[i],p[i+2]],[p[i+3],p[i+5]],[p[i+6],p[i+8]]],ys=[p[i+1],p[i+4],p[i+7]];
   const up=((t[1][1]-t[0][1])*(t[2][0]-t[0][0])-(t[1][0]-t[0][0])*(t[2][1]-t[0][1]))/2;
   if(up>0&&Math.min(...ys)>-.021&&Math.max(...ys)<.011){faces.push(t);area+=up;}}
  assert.ok(Math.abs(area-(34*34-30))<.5,`${r.id} deck covers its support up to the plaza: ${area}`);
  const side=(a,b,x,z)=>(b[0]-a[0])*(z-a[1])-(b[1]-a[1])*(x-a[0]);
  for(let x=-16.87;x<17;x+=1.31)for(let z=-16.83;z<17;z+=1.27){if(x>16&&Math.abs(z)<15)continue;
   const hits=faces.filter(([a,b,c])=>{const q=[side(a,b,x,z),side(b,c,x,z),side(c,a,x,z)];return q.every(v=>v>0)||q.every(v=>v<0);}).length;
   assert.equal(hits,1,`${r.id} deck at ${x.toFixed(2)},${z.toFixed(2)}`);}
  for(const {p} of [...k.l,...k.g])for(let i=1;i<p.length;i+=3)assert.ok(p[i]<.08,'nothing on the deck trips a walker');
  layouts.set(elyndraPadFamily(r.kind),faces.length);
 }
 assert.equal(new Set(layouts.values()).size,3);}
const {buildElyndraScene}=await import('../js/elyndra-scene.js');const {surfaceFor,orbitFor,registerOrbit,orbitJump,planetTransit,findPlace,savedPlace,prepareZone}=await import('../js/universe.js');
const {groundAt,solid,lineClear,addProvider,setFloor,moveBody}=await import('../js/world.js');const {merchant}=await import('../js/merchants.js');
await import('../js/veyra.js');await import('../js/kharuun.js');await import('../js/elyndra.js');
if(!orbitFor("space"))registerOrbit({zone:"space"});const p=surfaceFor(ELYNDRA),orb=orbitFor(EORBIT);assert.ok(p&&orb);assert.deepEqual(p.regions().slice(0,6).map(r=>r.id),REGIONS.map(r=>r.id));assert.equal(p.regions().length,7);const harbour=p.regions()[6];assert.equal(harbour.id,'emberstrand-harbour');assert.equal(harbour.home,'silent-basin');assert.equal(harbour.pads.length,0);assert.ok(harbour.contains(harbour.spots.spawn));assert.equal(planetTransit(EORBIT,p,'arrive').zone,ELYNDRA);assert.equal(planetTransit(ELYNDRA,p,'depart').zone,EORBIT);assert.ok(orbitJump('space',p));assert.ok(orbitJump(EORBIT,surfaceFor('kharuun')));
G.zone=ELYNDRA;const s=buildElyndraScene(),undo=setFloor(ELYNDRA,groundHeight),unbox=addProvider(ELYNDRA,(x,z,r,out)=>out.push(...s.boxes));
const terrain=s.group.children.find(o=>o.geometry?.parameters?.widthSegments===200).geometry,detail=s.group.children.find(o=>o.geometry?.parameters?.widthSegments!==200&&o.geometry?.type==='PlaneGeometry'&&o.geometry.parameters.widthSegments>1).geometry;
const bp=detail.attributes.position,cp=terrain.attributes.position,step=terrain.parameters.width/200,origin=-terrain.parameters.width/2,rows=detail.parameters.heightSegments+1,cols=detail.parameters.widthSegments+1;
let borderError=0;for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){if(i&&j&&i<cols-1&&j<rows-1)continue;const k=j*cols+i,u=(bp.getX(k)-origin)/step,v=(bp.getZ(k)-origin)/step;let h;if(i===0||i===cols-1){const x=Math.round(u),z=Math.floor(v+1e-6),f=Math.max(0,v-z);h=cp.getY(z*201+x)*(1-f)+cp.getY((z+1)*201+x)*f;}else{const z=Math.round(v),x=Math.floor(u+1e-6),f=Math.max(0,u-x);h=cp.getY(z*201+x)*(1-f)+cp.getY(z*201+x+1)*f;}borderError=Math.max(borderError,Math.abs(bp.getY(k)-h));}assert.ok(borderError<.001,'coarse-fine terrain pressure gallery seam '+borderError);
const sea=s.group.getObjectByName('Extended ocean horizon'),shelf=s.group.getObjectByName('Distant ocean shelf');assert.equal(sea.geometry.parameters.width,15000);assert.equal(shelf.geometry.parameters.width,15000);assert.equal(shelf.position.y,-30);assert.ok(shelf.geometry.index.count===6&&sea.geometry.index.count===6,'far ocean costs two tiny quads, no collision provider change');
const sky=s.group.children.find(o=>o.geometry?.type==='SphereGeometry');assert.match(sky.material.vertexShader,/gl_Position=p\.xyww/,'the sky is drawn at the far plane, so no clip distance cuts it');let skyFreed=0;sky.material.addEventListener('dispose',()=>skyFreed++);assert.equal(sky.material.fog,false);assert.equal(sky.material.depthWrite,false);
for(const r of REGIONS){for(const q of [padPoint(r),spawnPoint(r),npcPoint(r),researchPoint(r),sidePoint(r),[r.x+17,r.y,r.z-10]]){const [x,y,z]=q;assert.ok(Math.abs(groundAt(x,y+.5,z)-y)<.4,`${r.id} invalid floor ${q}`);assert.equal(solid(x,y+1,z,.35,.75).length,0,`${r.id} blocked ${q}`);}assert.equal(merchant(r.id+'-stores').world,'elyndra');}
// A clear pressure-gallery centerline from its entrance to the submerged witness.
const ar=REGIONS[5];for(let z=9;z<=38;z++){const x=ar.x+30,h=groundHeight(x,ar.z+z);assert.equal(solid(x,h+1,ar.z+z,.32,.72).length,0,`pressure passage blocked at ${z}`);}
assert.ok(researchPoint(ar)[1]<0);
const pressure={p:V3(676,6,615),v:V3(),w:.32,h:1.75,ground:true};for(let i=0;i<190;i++){pressure.v.set(0,-.8,5);moveBody(pressure,1/60);}assert.ok(pressure.p.z>630,'walk into coastal pressure shelter');
const high={p:V3(42,90,-1010),v:V3(),w:.32,h:1.75,ground:true};for(let i=0;i<250;i++){high.v.set(0,-.8,-5);moveBody(high,1/60);}assert.ok(high.p.z<-1030,'actual walker enters highland observation chamber');
const archivist={p:V3(-732,18,608),v:V3(),w:.32,h:1.75,ground:true};for(let i=0;i<220;i++){archivist.v.set(0,-.8,5);moveBody(archivist,1/60);}assert.ok(archivist.p.z>625,'walk into Silent Basin public survey shelter');
const observer={p:V3(-622,16,-441),v:V3(),w:.32,h:1.75,ground:true};for(let i=0;i<300;i++){observer.v.set(0,-.8,5);moveBody(observer,1/60);}assert.ok(observer.p.z>-417&&observer.p.y>=15.8,'walk into Verdant Reach conservation blind');assert.ok(p.chart().places.some(q=>q.id==='verdant-conservation-blind'));
const scholar={p:V3(0,8,-30),v:V3(),w:.32,h:1.75,ground:true};for(let i=0;i<370;i++){scholar.v.set(0,-.8,-5);moveBody(scholar,1/60);}assert.ok(scholar.p.z<-59&&scholar.p.y>=7.8,'walk through the public reading hall');assert.ok(p.chart().places.some(q=>q.id==='crownwater-reading-hall'));
const porter={p:V3(670,6,-470),v:V3(),w:.32,h:1.75,ground:true};for(let i=0;i<370;i++){porter.v.set(0,-.8,-5);moveBody(porter,1/60);}assert.ok(porter.p.z<-499&&porter.p.y>=5.8,'walk through the sorting hall');assert.ok(p.chart().places.some(q=>q.id==='shattered-coast-sorting-hall'));assert.equal(merchant('shattered-coast-stores').stock.find(q=>q[0]==='scrap')[1],12);

// New detailed frontage is sampled as actual public space. Use ordinary
// collision movement along the southern avenue and into a furnished annex.
const {SHIFT_SPOTS}=await import('../js/elyndra-shift.js');
for(const [key,[x,y,z]] of Object.entries(SHIFT_SPOTS)){assert.ok(Math.abs(groundAt(x,y+.5,z)-y)<.08,key+' physical working annex floor');assert.equal(solid(x,y+1,z,.35,.75).length,0,key+' physical contact clear');}
const publicAvenue={p:V3(98,groundAt(98,18,49),49),v:V3(),w:.32,h:1.75,ground:true};
function stroll(body,x,z){for(let i=0;i<1800;i++){const dx=x-body.p.x,dz=z-body.p.z,d=Math.hypot(dx,dz);if(d<.28)return;body.v.set(dx/d*4,-.25,dz/d*4);moveBody(body,Math.min(1/30,d/4));}assert.fail('Blocked Pelagic ordinary route '+x+','+z+' at '+body.p.x+','+body.p.z);}
stroll(publicAvenue,98,44);stroll(publicAvenue,117,44);stroll(publicAvenue,117,49);stroll(publicAvenue,117,69);stroll(publicAvenue,117,89);stroll(publicAvenue,117,111);stroll(publicAvenue,116,115);stroll(publicAvenue,94,115);stroll(publicAvenue,92,147);stroll(publicAvenue,94,115);stroll(publicAvenue,116,115);stroll(publicAvenue,116,138);
assert.ok(publicAvenue.p.y>=7.8,'new coastal working annex stands on actual terrain');
 // Actual body walks from the original coastal frontage into the newly
 // furnished lab, packing and rest rooms, preserving clear central aisles.
 stroll(publicAvenue,116,124);stroll(publicAvenue,116,115);stroll(publicAvenue,94,115);
 stroll(publicAvenue,94,116);stroll(publicAvenue,59,116);stroll(publicAvenue,59,122);
 stroll(publicAvenue,59,115.5);stroll(publicAvenue,72,115.5);stroll(publicAvenue,75,137);stroll(publicAvenue,63,137);stroll(publicAvenue,63,146);
 stroll(publicAvenue,63,139);stroll(publicAvenue,75,137);stroll(publicAvenue,94,137);stroll(publicAvenue,94,149);stroll(publicAvenue,131,149);stroll(publicAvenue,131,158);
// Actual new geographic land and the original floor sampler are one
// model. Sample all trails using shared movement in both directions,
// check native shoreline mesh against collision height, and test deck.
const {GEOGRAPHIC_TRAILS,GEOGRAPHIC_SITES,LAGOON_PLATFORM,ARCH_CALDERA}=await import('../js/elyndra-archipelago.js');
const ray=new THREE.Raycaster(),down=V3(0,-1,0);s.group.updateMatrixWorld(true);const meshLand=s.group.children.find(m=>m.geometry===terrain),groundMeshes=[meshLand,...s.finePatches];let visualWorst=0;
const geoWalk=(body,x,z)=>{for(let i=0;i<3500;i++){const dx=x-body.p.x,dz=z-body.p.z,d=Math.hypot(dx,dz),dt=1/30;if(d<.25&&body.ground)return;body.v.x=d>.25?dx/d*Math.min(4,d/dt):0;body.v.z=d>.25?dz/d*Math.min(4,d/dt):0;body.v.y=Math.max(-42,body.v.y-22*dt);moveBody(body,dt);}assert.fail('blocked geographic trail '+JSON.stringify({goal:[x,z],actual:body.p.toArray()}));};
const {boundedGroundPath}=await import('../js/surface-path.js');
const routeRecoveries=[['crownwater','crownwater-reef-trail'],['verdant-reach','verdant-headland-trail'],['shattered-coast','shattered-east-trail'],['silent-basin','cinder-saddle-trail']];
for(const [id,trailId] of routeRecoveries){
 const r=REGIONS.find(q=>q.id===id),trail=GEOGRAPHIC_TRAILS.find(q=>q.id===trailId),first=trail.points[0],start=spawnPoint(r);
 const clear=(x,z)=>groundHeight(x,z)>1&&!solid(x,groundHeight(x,z)+1.1,z,.52,.7).length;
 const route=boundedGroundPath([start[0],start[2]],[first[0],first[1]],{clear,center:[(start[0]+first[0])/2,(start[2]+first[1])/2],step:2,extent:180});
 assert.ok(route,id+' actual walkable recovery-to-geographic-trail connection');const body={p:V3(...start),v:V3(),w:.32,h:1.75,ground:true};for(const [x,z] of route.slice(1))geoWalk(body,x,z);
 console.log('Actual original recovery reaches geographic trail',id,route.length);
}
for(const q of GEOGRAPHIC_TRAILS){
 const first=q.points[0],body={p:V3(first[0],groundHeight(first[0],first[1]),first[1]),v:V3(),w:.32,h:1.75,ground:true};
 for(const route of [q.points,[...q.points].reverse()])for(const [x,z] of route){geoWalk(body,x,z);assert.ok(body.p.y>1,q.id+' actual playable dry route');assert.ok(Math.abs(body.p.y-groundHeight(body.p.x,body.p.z))<1.25,q.id+' actual support height '+JSON.stringify({actual:body.p.toArray(),floor:groundHeight(body.p.x,body.p.z),goal:[x,z]}));ray.set(V3(x,500,z),down);const hit=ray.intersectObjects(groundMeshes,false)[0];assert.ok(hit,'rendered native terrain exists at '+q.id);visualWorst=Math.max(visualWorst,Math.abs(hit.point.y-groundHeight(x,z)));}
}
const ribbon=s.group.getObjectByName('Native graded coastal and volcanic walking trails').geometry.attributes.position;
let ribbonError=0;
for(let i=0;i<ribbon.count;i+=17){const x=ribbon.getX(i),z=ribbon.getZ(i);ray.set(V3(x,500,z),down);const hit=ray.intersectObjects(groundMeshes,false)[0];assert.ok(hit,'real visible terrain under continuous dirt ribbon');ribbonError=Math.max(ribbonError,Math.abs(hit.point.y+.045-ribbon.getY(i)));assert.ok(Math.abs(hit.point.y-s.renderedHeight(x,z))<.003,'piecewise visual sampler agrees with native triangulation');}
assert.ok(ribbonError<.004,'ribbon is physically visually terrain-conforming: '+ribbonError);assert.equal(s.group.getObjectByName('Second caldera terrain-draped luminous rills'),undefined,'secondary lava is now evaluated directly on terrain, not a floating decal');console.log('Continuous trail visual alignment',ribbonError);
assert.ok(visualWorst<3,'fine native geographic route vs actual floor worst error '+visualWorst);console.log('Native trail visual/floor worst sampled error',visualWorst);
const dockWalker={p:V3(372,groundHeight(372,LAGOON_PLATFORM.z),LAGOON_PLATFORM.z),v:V3(),w:.32,h:1.75,ground:true};
for(const [x,z] of [371,367,363,359,355,350].map(x=>[x,LAGOON_PLATFORM.z])){geoWalk(dockWalker,x,z);assert.ok(dockWalker.p.y>1.6,'walkable physical offshore support');}
assert.ok(groundHeight(LAGOON_PLATFORM.x,LAGOON_PLATFORM.z)<0,'actual observation deck over water, not fake terrain island');assert.ok(Math.abs(groundAt(LAGOON_PLATFORM.x,2.2,LAGOON_PLATFORM.z)-LAGOON_PLATFORM.y)<.12,'real offshore deck top');
for(const q of GEOGRAPHIC_SITES){assert.ok(Math.abs(groundHeight(q.x,q.z)-q.y)<.1);assert.equal(solid(q.x,q.y+1,q.z,.35,.75).length,0,q.name+' physical contact clear');assert.ok(p.chart().places.some(a=>a.id===q.id&&a.noTaxi));}
assert.equal(p.landable(ARCH_CALDERA.x,ARCH_CALDERA.z,groundHeight(ARCH_CALDERA.x,ARCH_CALDERA.z)),false);
const {VILLAGE_SPOTS,VILLAGE_ROUTE}=await import('../js/elyndra-reef-village-data.js');
const terrace={p:V3(368,groundHeight(368,193),193),v:V3(),w:.32,h:1.75,ground:true};
const terraceRoute=[[367,207],[356,213],[356,226],[347,226],[356,226],[364,226],[369,222],[375,220],[381,220],[375,220],[369,222],[369,228],[369,232],[372,233],[372,241]];
for(const [x,z] of terraceRoute){geoWalk(terrace,x,z);assert.ok(terrace.p.y>18,'native elevated village route');}
for(const q of Object.values(VILLAGE_SPOTS)){assert.ok(Math.abs(groundHeight(q.x,q.z)-q.y)<.1,q.name+' actual datum');assert.equal(solid(q.x,q.y+1,q.z,.35,.75).length,0,q.name+' clear contact');assert.ok(p.chart().places.some(a=>a.id===q.id&&a.noTaxi));}
assert.ok(s.archipelago.village.detail.visible||s.archipelago.village.far.visible);
console.log('Real walking route from reef contact into all three village rooms');

assert.ok(p.chart().places.some(a=>a.id===LAGOON_PLATFORM.id&&a.noTaxi));
// Triangles a mesh draws. A batch is counted by the shapes its visible instances use, not by its stored pool.
const drawn=m=>{if(m.isBatchedMesh){let t=0;for(let i=0;i<m.instanceCount;i++)if(m.getVisibleAt(i))t+=m.getGeometryRangeAt(m.getGeometryIdAt(i)).count/3;return t;}return(m.geometry.index?.count??m.geometry.attributes.position.count)/3*(m.isInstancedMesh?m.count:1);};
for(const q of GEOGRAPHIC_SITES){s.update(V3(q.x,q.y,q.z));let draws=0,tris=0;s.group.traverseVisible(m=>{if(m.isMesh){draws++;tris+=drawn(m);}});assert.ok(draws<35&&tris<145000,JSON.stringify({site:q.id,draws,tris}));console.log('Native geographic static budget',q.id,draws,tris);}
assert.ok(s.group.getObjectByName('geothermal-steam'),'bounded native steam visual');
const walk={p:V3(94,groundAt(94,20,0),0),v:V3(),w:.32,h:1.75,ground:true};for(let i=0;i<1700;i++){walk.v.set(5,-.8,0);moveBody(walk,1/60);}assert.ok(walk.p.x>230&&walk.p.y>=7.9,JSON.stringify(walk.p));
const dive={p:V3(ar.x+30,groundHeight(ar.x+30,ar.z+9),ar.z+9),v:V3(),w:.32,h:1.75,ground:true};for(let i=0;i<420;i++){dive.v.set(0,-1,5);moveBody(dive,1/60);}assert.ok(dive.p.z>ar.z+40&&dive.p.y<-12,JSON.stringify(dive.p));let min=Infinity,max=0;for(const r of REGIONS){s.update(V3(r.x,r.y,r.z));let draws=0,tris=0;s.group.traverseVisible(m=>{if(m.isMesh){draws++;tris+=drawn(m);}});min=Math.min(min,draws);max=Math.max(max,tris);assert.ok(draws<35&&tris<145000,JSON.stringify({region:r.id,draws,tris}));}
s.update(V3(0,880,-500));assert.ok(s.regions.every(r=>r.local.visible!==r.far.visible),'every region retains either full detail or a lightweight visible landmark silhouette in flight');assert.ok(s.regions.some(r=>r.far.visible));assert.ok(s.regions.every(r=>r.far.children.length<=2),'far skyline is bounded to one kit');
const {createElyndraDressing}=await import('../js/elyndra-runtime.js');const tableFallback=s.fallbacks.get('crownwater-study-table');assert.ok(tableFallback.visible&&solid(-6,8.8,-48,.32,.5).length>0,'physical table fallback collision');
const galleryParent=new THREE.Group(),leased=[];let releases=0;const dressing=createElyndraDressing(galleryParent,s,async id=>{leased.push(id);return {scene:new THREE.Group(),release(){releases++;}};});const flush=()=>new Promise(r=>setImmediate(r));
dressing.update(V3(-6,8,-48));await flush();assert.equal(leased[0],'table-set');assert.equal(tableFallback.visible,false);assert.equal(galleryParent.children.length,1);
dressing.update(V3(-10,8,39));await flush();assert.equal(leased[1],'metro-transit-platform');assert.equal(tableFallback.visible,true);assert.equal(galleryParent.children.length,1);dressing.dispose();assert.equal(galleryParent.children.length,0);assert.equal(releases,2);
const refused=createElyndraDressing(galleryParent,s,async()=>{throw Error('offline');});refused.update(V3(-6,8,-48));await flush();assert.equal(tableFallback.visible,true);refused.dispose();
let respond;const pending=new Promise(r=>respond=r),lateDressing=createElyndraDressing(galleryParent,s,()=>pending);lateDressing.update(V3(-6,8,-48));await flush();lateDressing.dispose();respond({scene:new THREE.Group(),release(){releases++;}});await flush();assert.equal(releases,3);assert.equal(galleryParent.children.length,0);assert.equal(tableFallback.visible,true);
console.log(JSON.stringify({elyndraStaticMinimumDraws:min,elyndraStaticPeakTriangles:max,boxes:s.boxes.length}));s.dispose();assert.equal(skyFreed,1,'the sky material leaves with the world');undo();unbox();
// Landing-deck fittings, mounted from the real models at all six settlements.
{
 const {readFile:read}=await import('node:fs/promises'),{PAD_PROPS}=await import('../js/elyndra-asset-catalog.js'),{createAssetLibrary}=await import('../js/asset-library.js'),{placeAssets}=await import('../js/asset-places.js');
 const lib=createAssetLibrary({root:new URL('https://fixture.invalid/'),fetcher:async u=>{const f=await read(new URL(u.pathname.slice(1),new URL('../',import.meta.url)));return{ok:true,json:async()=>JSON.parse(f.toString()),arrayBuffer:async()=>f.buffer.slice(f.byteOffset,f.byteOffset+f.byteLength)};}});
 const original=buildElyndraScene(),unfloor=setFloor(ELYNDRA,groundHeight),unsolid=addProvider(ELYNDRA,(x,z,r,out)=>out.push(...original.boxes)),zone=G.zone;G.zone=ELYNDRA;
 for(const r of REGIONS){
  const [px,py,pz]=padPoint(r),near=PAD_PROPS.filter(q=>Math.hypot(q.at[0]-px,q.at[1]-pz)<40),parent=new THREE.Group(),clear=()=>{
   for(let u=-13;u<=16;u+=1)for(let v=-13;v<=13;v+=1)if(Math.hypot(u,v)<14||u>0)assert.equal(solid(px+u,py+1,pz+v,.35,.75).length,0,`${r.id} landing circle and approach at ${u},${v}`);};
  clear();for(const q of near)if(q.y===py)assert.equal(solid(q.at[0],py+.5,q.at[1],.2,.3).length,0,`${r.id} ${q.id} stands on free deck`);
  const placed=placeAssets({parent,zone:ELYNDRA,rows:near,ground:groundHeight,manifest:lib.listing,acquire:lib.get,quality:()=>0});
  placed.update(0,V3(px,py+1.7,pz));assert.equal(await placed.ready,near.length,r.id+' fittings mount');clear();
  for(const model of placed.group.children){const b=new THREE.Box3().setFromObject(model);assert.ok(b.min.x>px-17&&b.max.x<px+16&&b.min.z>pz-17&&b.max.z<pz+17,`${r.id} ${model.userData.placementId} stays on the deck`);assert.ok(Math.abs(b.min.y-py)<.02||b.min.y>py+.7,'rests on the deck or the crate below');}
  assert.ok(solid(px-13.6,py+.5,pz-15.6,.2,.3).length,'fuel skid is solid');
  placed.dispose();assert.equal(parent.children.length,0);assert.equal(solid(px-13.6,py+.5,pz-15.6,.2,.3).length,0,'colliders leave with the models');
 }
 original.dispose();unsolid();unfloor();G.zone=zone;
}
let f=cleanElyndra({step:-2,choice:'unknown'});assert.equal(f.step,0);assert.equal(f.choice,undefined);assert.equal(progress(f,'silent-basin'),false);for(let i=0;i<6;i++){assert.equal(progress(f,CAMPAIGN[i].region),true);assert.equal(dailySurvey(f,CAMPAIGN[i].region,200),true);assert.equal(dailySurvey(f,CAMPAIGN[i].region,200),false);}assert.equal(progress(f,'crownwater','invalid'),false);assert.equal(progress(f,'crownwater','sealed'),true);assert.equal(rank(f),'Charter keeper');assert.equal(progress(f,'crownwater','licensed'),false);assert.deepEqual(cleanElyndra(f),f);assert.equal(dailySurvey(f,'crownwater',201),true);assert.equal(dailySurvey(f,'crownwater',200),false);
G.places=[];orb.init({});assert.equal(G.places.length,2);for(const pl of G.places){assert.ok(pl.cap.alive&&pl.pads.length>0);assert.equal(savedPlace(G.places,pl.id,EORBIT),pl);assert.equal(merchant(pl.id+'-supply').zone,EORBIT);}
console.log('Elyndra registration, six physical sites, terrain budget, independent campaign and scoped orbit checks passed.');
// Drive the actual registered interactions and unload/reload lifecycle. Not a browser input or GPU check.
const {ui}=await import('../js/ui.js');let options=[],dialogueText='',saved=0,shop='';ui.choose=({opts,text})=>{options=opts;dialogueText=text;};ui.banner=noop;ui.toast=noop;
const {rpgLoad}=await import('../js/rpg.js');const {upgrade}=await import('../js/saves.js');const {VEH}=await import('../js/ships.js');
G.flags={hush:false,kharuun:{step:5}};G.story=0;G.credits=2000;G.zone=ELYNDRA;G.mode='foot';G.handles=[];G.vehicles=[];G.player={alive:true,pos:V3()};rpgLoad();
G.api={interact(h){const hh={...h,remove(){G.handles.splice(G.handles.indexOf(hh),1);}};G.handles.push(hh);return hh;},save(){saved++;},radio:noop,heal:noop,shop:id=>shop=id};
G.places.push(...p.regions());await prepareZone('elyndra');p.load();
{
 // Deep water and both calderas put a walker back on safe ground and say why.
 const said=[];ui.toast=t=>said.push(t);const fence=(x,y,z)=>{const at=V3(x,y,z);surfaceFor('elyndra').fence(at);return at;};
 let sea;for(let x=0;x<3000&&!sea;x+=50)if(groundHeight(x,-3000+x)<-12)sea=[x,groundHeight(x,-3000+x),-3000+x];assert.ok(sea);
 for(const at of [[-875,groundHeight(-875,792),792],[-1110,groundHeight(-1110,1030),1030],sea]){const n=said.length,to=fence(...at);assert.equal(said.length,n+1,'one notice at '+at);assert.ok(to.distanceTo(V3(...at))>1&&groundHeight(to.x,to.z)>0,'returned to ground from '+at);}
 ui.toast=noop;
}
assert.equal(G.handles.length,84);/* 60 plus Emberstrand: 18 places and 6 residents */for(const label of ['Observe the eastern practice court','Observe the western chime','File a Cinder practice observation'])assert.ok(G.handles.some(h=>h.label===label));for(const label of ['Talk to Cartographer Ria Lom','Talk to Warden Tal Vesk','Talk to Surveyor Ivo Sel','Talk to Thermal Keeper Dana Myr','Record the lagoon depth'])assert.ok(G.handles.some(h=>h.label===label));const crown=G.places.find(q=>q.id==='crownwater');assert.ok(crown.people.length>0&&crown.people.length<=15&&crown.links.some(l=>l.length),'bounded live civilian walk graph');const seen=new Set([crown.nodes.findIndex(q=>q[0]===18&&q[2]===23)]),todo=[...seen];assert.ok(todo[0]>=0);for(let i=0;i<todo.length;i++)for(const j of crown.links[todo[i]])if(!seen.has(j)){seen.add(j);todo.push(j);}assert.ok([...seen].some(j=>Math.hypot(crown.nodes[j][0]-59,crown.nodes[j][2]-122)<6),'shared graph connects specimen annex');assert.ok([...seen].some(j=>Math.hypot(crown.nodes[j][0]-131,crown.nodes[j][2]-158)<6),'shared graph connects crew court');const portTown=G.places.find(q=>q.id==='shattered-coast');assert.ok(portTown.people.length>0&&portTown.people.length<=12,'working port civilian population');const quietTowns=G.places.filter(q=>q.zone===ELYNDRA&&!['crownwater','shattered-coast','emberstrand-harbour'].includes(q.id));assert.equal(quietTowns.length,4);for(const town of quietTowns){assert.ok(town.people.length>0&&town.people.length<=8&&town.links.some(l=>l.length),town.id+' has a small public-court crowd');for(const [i,links] of town.links.entries())for(const j of links){const a=town.nodes[i],b=town.nodes[j];assert.ok(links.length&&town.links[j].includes(i));for(let f=0;f<=1;f+=.25){const x=a[0]+(b[0]-a[0])*f,z=a[2]+(b[2]-a[2])*f;assert.ok(Math.abs(groundHeight(x,z)-a[1])<.08);assert.equal(solid(x,a[1]+1,z,1.8,.75).length,0);}}for(const q of town.people){assert.ok(Math.abs(groundHeight(q.x,q.z)-q.y)<.08);assert.ok(Math.hypot(q.x-(town.x-49),q.z-town.z)>24);}}const apply=(label,choice)=>{const h=G.handles.find(h=>h.label===label);assert.ok(h,label);G.player.pos.copy(h.pos).y+=1.1;options=[];h.f();if(choice){const c=options.find(q=>q.t===choice);assert.ok(c,`option ${choice}`);c.f();}};
// Skyroot's actual observation chamber now contains a separate instrument
// on each side of its existing notice. Mount through the same native surface
// placement resolver and walk the actual original route into the chamber.
{
 const {readFile:fixtureRead}=await import('node:fs/promises'),{COASTAL_PROPS:workProps}=await import('../js/elyndra.js'),{createAssetLibrary,acquireRegional}=await import('../js/asset-library.js'),{ELYNDRA_SURFACE_VARIANTS}=await import('../js/regional-asset-variants.js'),{placeAssets}=await import('../js/asset-places.js');
 const lib=createAssetLibrary({root:new URL('https://fixture.invalid/'),fetcher:async u=>{const f=await fixtureRead(new URL(u.pathname.slice(1),new URL('../',import.meta.url)));return{ok:true,json:async()=>JSON.parse(f.toString()),arrayBuffer:async()=>f.buffer.slice(f.byteOffset,f.byteOffset+f.byteLength)};}});
 const rows=workProps.filter(q=>q.id==='command-console'&&q.y===90);
 assert.deepEqual(rows.map(q=>[...q.at,q.turn,q.range]),[[36,-1026,1,24],[48,-1026,3,24]]);
 for(const row of rows){
  assert.equal(groundHeight(...row.at),90);
  assert.equal(solid(row.at[0],91,row.at[1],.36,.75).length,0,'original console site is collision-clear');
 }
 const parent=new THREE.Group(),regional=acquireRegional(ELYNDRA_SURFACE_VARIANTS,lib.get,{listing:lib.listing});
 const actual=placeAssets({parent,zone:ELYNDRA,rows,ground:groundHeight,manifest:lib.listing,acquire:async id=>{const lease=await regional(id);assert.equal(lease.variant.id,ELYNDRA_SURFACE_VARIANTS[id]);lease.scene.userData.testVariant=lease.variant.id;return lease;}});
 actual.update(0,V3(42,91.7,-1027));assert.equal(await actual.ready,2);
 const models=actual.group.children;assert.equal(models.length,2);assert.ok(models.every(m=>m.visible&&m.userData.placementId==='command-console'&&m.userData.testVariant===ELYNDRA_SURFACE_VARIANTS['command-console']));
 const meshes=models.map(m=>{const out=[];m.traverse(o=>{if(o.isMesh)out.push(o);});return out;});
 let tris=0,draws=0;for(const list of meshes)for(const m of list){draws++;tris+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3;}
 assert.equal(draws,6);assert.equal(tris,2008);assert.equal(meshes[0].length,meshes[1].length);
 for(let i=0;i<meshes[0].length;i++)assert.equal(meshes[0][i].geometry,meshes[1][i].geometry,'both consoles lease one source geometry');
 assert.equal(lib.usage().bytes,40172);assert.equal(lib.usage().triangles,1004);
 for(const row of rows)assert.ok(solid(row.at[0],90.5,row.at[1],.2,.5).length>0,'actual console collision');
 assert.equal(solid(42,91,-1027,.32,.75).length,0,'original central notice aisle remains clear');
 const walker={p:V3(42,90,-1009),v:V3(),w:.32,h:1.75,ground:true};
 for(const [x,z] of [[42,-1017],[42,-1022],[42,-1027],[38,-1027],[42,-1027],[46,-1027],[42,-1027]])stroll(walker,x,z);
 const notice=G.handles.find(h=>h.label==='Read the highland instrument notice');assert.ok(notice);
 G.player.pos.copy(walker.p);assert.ok(G.player.pos.distanceTo(notice.pos)<.4);
 notice.f();assert.match(dialogueText,/upper basin records.*lower basin keeps a separate account/);
 actual.update(0,V3(2500,500,2500));assert.equal(actual.mounted,0);assert.equal(lib.usage().bytes,0);assert.equal(lib.usage().triangles,0);
 for(const row of rows)assert.equal(solid(row.at[0],91,row.at[1],.36,.75).length,0,'console footprint released');
 actual.dispose();assert.equal(parent.children.length,0);
 console.log('Skyroot actual paired console fixtures: walked original notice and both alcoves, 2008 triangles / 6 draws / 40172 shared source bytes, complete eviction');
}
// The existing Drowned Archive notice cites two independent pressure
// witnesses. Show both on their original surveyed benches without adding
// any new collider, interaction, stock or progression authority.
{
 const {readFile:fixtureRead}=await import('node:fs/promises'),{COASTAL_PROPS:workProps}=await import('../js/elyndra.js'),{createAssetLibrary,acquireRegional}=await import('../js/asset-library.js'),{ELYNDRA_SURFACE_VARIANTS}=await import('../js/regional-asset-variants.js'),{placeAssets,placedBoxes}=await import('../js/asset-places.js');
 const lib=createAssetLibrary({root:new URL('https://fixture.invalid/'),fetcher:async u=>{const f=await fixtureRead(new URL(u.pathname.slice(1),new URL('../',import.meta.url)));return{ok:true,json:async()=>JSON.parse(f.toString()),arrayBuffer:async()=>f.buffer.slice(f.byteOffset,f.byteOffset+f.byteLength)};}});
 const rows=workProps.filter(q=>q.id==='command-console'&&q.y===7.42);
 assert.deepEqual(rows.map(q=>[...q.at,q.turn,q.range,q.solid]),[[671,632,2,24,false],[681,632,2,24,false]]);
 const manifest=await lib.listing(),profile=manifest.find(a=>a.id==='command-console');
 const original=buildElyndraScene(),parent=new THREE.Group(),regional=acquireRegional(ELYNDRA_SURFACE_VARIANTS,lib.get,{listing:lib.listing});
 const boxesAt=()=>rows.flatMap(q=>solid(q.at[0],q.y+.7,q.at[1],.36,.65));
 const beforeCollision=boxesAt();assert.equal(beforeCollision.length,0,'console envelopes clear of original collision');
 for(const row of rows){
  const [x,z]=row.at,[b]=placedBoxes([[...profile.boundsM[0],...profile.boundsM[1]]],[x,row.y,z],row.turn);
  assert.ok(!original.boxes.some(o=>o.x0<b.x1&&o.x1>b.x0&&o.y0<b.y1&&o.y1>b.y0&&o.z0<b.z1&&o.z1>b.z0));
  assert.ok(original.boxes.some(o=>o.x0<b.x0&&o.x1>b.x1&&o.z0<b.z0&&o.z1>b.z1&&o.y1>7&&o.y1<row.y),'original physical bench under this model');
  assert.ok(b.y1<10.7);assert.equal(solid(x,7,629.6,.35,.85).length,0);
 }
 const actual=placeAssets({parent,zone:ELYNDRA,rows,ground:groundHeight,manifest:lib.listing,acquire:async id=>{const l=await regional(id);assert.equal(l.sourceId,id);assert.equal(l.variant.id,ELYNDRA_SURFACE_VARIANTS[id]);l.scene.userData.testVariant=l.variant.id;return l;}});
 const nearestRoot=new THREE.Group(),nearest=createElyndraDressing(nearestRoot,original,regional),eye=V3(676,7.7,629);
 original.update(eye);nearest.update(eye);actual.update(0,eye);assert.equal(await actual.ready,2);
 for(let i=0;i<100&&!nearestRoot.children.length;i++)await new Promise(r=>setTimeout(r,10));assert.equal(nearestRoot.children.length,1);
 const models=[...actual.group.children],geos=new Set(),materials=new Set();let draws=0,tris=0;
 for(const model of models){
  const q=rows.find(r=>r.at[0]===model.position.x);assert.ok(q&&model.visible&&model.position.y===q.y&&model.position.z===q.at[1]);
  assert.equal(model.userData.testVariant,ELYNDRA_SURFACE_VARIANTS['command-console']);
  const src=await lib.get('command-console'),native=[];model.traverse(o=>{if(o.isMesh){native.push(o);draws++;tris+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;geos.add(o.geometry);}});
  let changed=0;src.scene.traverse(o=>{if(o.isMesh){const m=native.find(n=>n.geometry===o.geometry&&n.material.name===o.material.name);assert.ok(m);if(m.material!==o.material){changed++;materials.add(m.material);}}});assert.ok(changed);src.release();
 }
 assert.equal(draws,6);assert.equal(tris,2008);assert.equal(geos.size,3);assert.equal(lib.usage().bytes,40172+manifest.find(a=>a.id==='pump-skid').bytes);
 let staticDraws=0,staticTris=0;original.group.traverseVisible(o=>{if(o.isMesh){staticDraws++;staticTris+=drawn(o);}});
 let nearestDraws=0,nearestTris=0;nearestRoot.traverseVisible(o=>{if(o.isMesh){nearestDraws++;nearestTris+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;}});
 assert.equal(staticDraws,24);assert.equal(staticTris,67742);/* includes the always-drawn Emberstrand terrain patch (1 draw, 1,456 triangles), the plants and the ground cover (1 draw each); the level sea floor is drawn as large quads */assert.equal(nearestDraws,3);assert.equal(nearestTris,556);
 assert.ok(staticDraws+draws+nearestDraws<35&&staticTris+tris+nearestTris<145000,'complete local region and both existing lease streams within previous limits');
 assert.deepEqual(boxesAt(),beforeCollision);
 const walker={p:V3(676,6,615),v:V3(),w:.32,h:1.75,ground:true};
 for(const pos of [[676,629],[671,629.6],[676,629],[681,629.6],[676,630]])stroll(walker,...pos);
 const notice=G.handles.find(h=>h.label==='Read the coastal pressure register');assert.ok(notice);
 G.player.pos.copy(walker.p);assert.ok(G.player.pos.distanceTo(notice.pos)<.4);
 const previous=JSON.stringify(G.flags),beforeCredits=G.credits,beforeSaves=saved;
 notice.f();assert.match(dialogueText,/two pressure witnesses are logged separately.*not to assign an ancient cause/);
 assert.equal(JSON.stringify(G.flags),previous);assert.equal(G.credits,beforeCredits);assert.equal(saved,beforeSaves);
 let gd=0,md=0;for(const g of geos)g.addEventListener('dispose',()=>gd++);for(const m of materials)m.addEventListener('dispose',()=>md++);
 actual.update(0,V3(2500,500,2500));assert.equal(actual.mounted,0);assert.ok(models.every(o=>o.parent===null));assert.equal(gd,geos.size);assert.equal(md,materials.size);
 nearest.update(V3(2500,500,2500));assert.equal(nearestRoot.children.length,0);assert.equal(lib.usage().bytes,0);assert.equal(lib.usage().triangles,0);
 assert.deepEqual(boxesAt(),beforeCollision);actual.dispose();nearest.dispose();original.dispose();
 assert.equal(parent.children.length,0);console.log('Drowned Archive actual two pressure witness consoles '+JSON.stringify({draws,tris,sharedBytes:profile.bytes,combinedDraws:staticDraws+draws+nearestDraws,combinedTris:staticTris+tris+nearestTris}));
}
apply('Talk to '+REGIONS[0].person);assert.equal(dialogueText,CHARTER_START.text);
const oldAccept=options.find(q=>q.t==='Accept the open charter');G.player.pos.x+=100;oldAccept.f();assert.equal(G.flags.elyndra.step,0);
apply('Talk to '+REGIONS[0].person,'Accept the open charter');assert.equal(G.flags.elyndra.step,1);assert.ok(G.flags.elyndra.ground['tide-runner']);
const uniqueReadings=new Set();
for(const r of REGIONS.slice(1)){
 const record=CHARTER_FIELD[r.id],credit=G.credits;
 assert.deepEqual(p.campaign.objective(),{title:CAMPAIGN[r.act].title,text:CAMPAIGN[r.act].text});
 apply('Talk to '+r.person);assert.ok(dialogueText.includes(record.greeting));
 apply(r.task);assert.equal(dialogueText,record.observation);uniqueReadings.add(dialogueText);
 const old=options.find(q=>q.t==='Enter the observation');G.player.pos.x+=100;old.f();assert.equal(G.flags.elyndra.step,r.act);assert.equal(G.credits,credit);
 apply(r.task,'Enter the observation');assert.equal(G.flags.elyndra.step,r.act+1);assert.equal(G.credits,credit+90);
 old.f();assert.equal(G.flags.elyndra.step,r.act+1);assert.equal(G.credits,credit+90);
}
assert.equal(uniqueReadings.size,5);assert.equal(G.flags.elyndra.step,6);
const beforeTerms=JSON.stringify(G.flags),beforeTermsFunds=G.credits,beforeTermsSave=saved;
apply('Talk to '+REGIONS[0].person,'Compare the consequences');assert.equal(dialogueText.length,3);
for(const [i,d] of Object.values(CHARTER_RECOMMENDATIONS).entries())assert.equal(dialogueText[i],d.label+': '+d.terms);
options.find(q=>q.t==='Return to the recommendation').f();assert.equal(JSON.stringify(G.flags),beforeTerms);assert.equal(G.credits,beforeTermsFunds);assert.equal(saved,beforeTermsSave);
assert.ok(Object.values(CHARTER_RECOMMENDATIONS).every(d=>options.some(q=>q.t===d.label)));
const obsoleteChoice=options.find(q=>q.t==='Preserve the sites in place'),originalElyndra=G.flags.elyndra;G.flags.elyndra=JSON.parse(JSON.stringify(originalElyndra));obsoleteChoice.f();assert.equal(G.flags.elyndra.step,6);assert.equal(G.credits,beforeTermsFunds);G.flags.elyndra=originalElyndra;
console.log('Five distinct live charter readings and optional consequence review; stale remote and replaced-record callbacks rejected.');
// Optional cross-world precedent never replaces the local decision, exposes
// witness names, or grants a reward. Test incomplete, invalid and all three earned outcomes.
const originalK=G.flags.kharuun, originalCredits=G.credits, originalSaves=saved;
for(const [record,expected] of [
 [{step:5},null],
 [{step:5,choice:'cut',act2:{step:6,choice:'deal'},act3:{evidence:7,step:5,choice:'local'}},null],
 [{step:5,choice:'cut',act2:{step:6,choice:'deal'},act3:{evidence:7,step:6,choice:'bogus'}},null],
 [{step:5,choice:'cut',act2:{step:6,choice:'deal'},act3:{evidence:7,step:6,choice:'local'}},'right to refuse'],
 [{step:5,choice:'cut',act2:{step:6,choice:'deal'},act3:{evidence:7,step:6,choice:'shared'}},'revocable loan'],
 [{step:5,choice:'cut',act2:{step:6,choice:'deal'},act3:{evidence:7,step:6,choice:'meter'}},'anonymous comparison'],
]){
 G.flags.kharuun=record;
 apply('Talk to '+REGIONS[0].person);
 const opt=options.find(q=>q.t==='Compare the Forgotten Reach hearing');
 assert.equal(!!opt,!!expected);
 if(expected){
  const previous=JSON.stringify(G.flags); G.player.pos.x+=100;opt.f();assert.ok(!dialogueText.includes(expected));G.player.pos.x-=100;
  opt.f();assert.ok(dialogueText.includes(expected));options.find(q=>q.t==='Return to the charter').f();
  assert.equal(JSON.stringify(G.flags),previous);assert.ok(options.some(q=>q.t==='Seal vulnerable locations, publish methods'));
 }
}
assert.equal(G.credits,originalCredits);assert.equal(saved,originalSaves);
G.flags.kharuun=originalK;
apply('Talk to '+REGIONS[0].person,'Seal vulnerable locations, publish methods');assert.equal(G.flags.elyndra.step,7);
G.flags.kharuun={step:5,choice:'cut',act2:{step:6,choice:'deal'},act3:{step:6,choice:'shared',evidence:7}};
const savedCrossworld=upgrade(JSON.parse(JSON.stringify({v:2,story:0,ship:'kestrel',last:'crownwater',lastZone:ELYNDRA,flags:G.flags})),VEH);
G.flags=savedCrossworld.flags;
apply('Talk to '+REGIONS[0].person,'Compare the Forgotten Reach hearing');
assert.ok(dialogueText.includes('revocable loan'));options.find(q=>q.t==='Return to the charter').f();
assert.equal(G.flags.elyndra.choice,'sealed');assert.equal(G.flags.kharuun.act3.choice,'shared');
G.flags.kharuun=originalK;
// The former empty public reading hall uses the actual study's existing
// evidence and single payout. Preserve the outside field station, and exercise
// the original entrance, native choices and Format-2 Continue transaction.
{
 const R=await import('../js/rpg.js'),J=await import('../js/journal.js'),{createSaves,stow,unstow}=await import('../js/saves.js');
 const prior={flags:G.flags,credits:G.credits,rpg:R.rpgSave(),journal:J.journalSave(),saved};
 G.flags=JSON.parse(JSON.stringify(prior.flags));G.flags.elyndra.sideRead=0;G.flags.elyndra.sideDone=0;
 const r=REGIONS[0],st=studyFor(r),hall=G.handles.find(h=>h.label==='Read the public study copy');
 assert.ok(hall,'walkable public reading hall offers its publication study');
 const outdoor=G.handles.find(h=>h.label==='Study: '+st.title);assert.ok(outdoor);assert.deepEqual(outdoor.pos.toArray(),sidePoint(r));
 const walker={p:V3(0,8,-30),v:V3(),w:.32,h:1.75,ground:true};
 for(let i=0;i<324;i++){walker.v.set(0,-.8,-5);moveBody(walker,1/60);}assert.ok(walker.p.distanceTo(hall.pos)<.2);
 apply('Talk to '+r.person);assert.ok(!options.some(q=>q.t==='Present field study: '+st.title),'reading prerequisite intact');
 G.player.pos.set(0,9.1,-30);hall.f();assert.equal(G.flags.elyndra.sideRead,0);G.player.pos.copy(walker.p).y+=1.1;G.player.alive=false;hall.f();assert.equal(G.flags.elyndra.sideRead,0);G.player.alive=true;
 hall.f();assert.match(dialogueText,/withheld permission/);assert.equal(G.flags.elyndra.sideRead,1);assert.equal(G.credits,prior.credits);
 const opt=options.find(o=>o.t==='Record this reading');assert.ok(opt);opt.f();
 const diskMap=new Map(),disk=createSaves({ls:{getItem:k=>diskMap.get(k)??null,setItem:(k,v)=>diskMap.set(k,v)},ships:VEH});
 const snapshot=()=>stow({v:2,story:1,ship:'kestrel',last:'crownwater',lastZone:ELYNDRA,credits:G.credits,flags:G.flags,rpgx:{rpg:R.rpgSave(),journal:J.journalSave()}});
 const restore=()=>{const v=unstow(disk.read(1),R.CAP,e=>R.def(e?.id)?.kind!=='quest');G.flags=v.flags;G.credits=v.credits;R.rpgLoad(v.rpgx.rpg);J.journalLoad(v.rpgx.journal);};
 assert.ok(disk.write(1,snapshot()));
 apply('Talk to '+r.person,'Present field study: '+st.title);let answer=options.find(o=>o.t===st.answers[st.right]);assert.ok(answer);const cr=G.credits,xp=R.rpgSave().xp,service=G.flags.elyndra.service;
 G.player.pos.x+=100;answer.f();assert.equal(G.flags.elyndra.sideDone,0);G.player.pos.x-=100;
 restore();answer.f();assert.equal(G.flags.elyndra.sideDone,0);assert.equal(G.credits,cr);
 apply('Talk to '+r.person,'Present field study: '+st.title);answer=options.find(o=>o.t===st.answers[st.right]);answer.f();assert.equal(G.flags.elyndra.sideDone,1);assert.equal(G.credits,cr+160);assert.equal(R.rpgSave().xp,xp+55);assert.equal(G.flags.elyndra.service,service+1);
 assert.ok(disk.write(1,snapshot()));restore();assert.equal(G.credits,cr+160);assert.equal(G.flags.elyndra.sideDone,1);assert.equal(G.flags.elyndra.service,service+1);
 apply('Study: '+st.title,'Record this reading');apply('Talk to '+r.person);assert.ok(!options.some(q=>q.t==='Present field study: '+st.title));answer.f();assert.equal(G.credits,cr+160);assert.equal(G.flags.elyndra.sideDone,1);
 G.flags=prior.flags;G.credits=prior.credits;R.rpgLoad(prior.rpg);J.journalLoad(prior.journal);saved=prior.saved;
 console.log('Crownwater public study copy: actual original door, physical evidence and single original keeper reward, Format-2 Continue and stale/dead/remote refusal passed');
}
// The physical sorting hall is a public collection counter, not a new
// vendor or a licence to move a protected hull. Use its real door and market.
{
 const C=await import('../js/commerce.js'),R=await import('../js/rpg.js'),J=await import('../js/journal.js'),{createSaves,stow,unstow}=await import('../js/saves.js');
 const prior={flags:G.flags,credits:G.credits,cargo:G.cargo,rpg:R.rpgSave(),journal:J.journalSave(),shop:G.api.shop,saved,pos:G.player.pos.clone()};
 G.flags=structuredClone(prior.flags);G.credits=2000;G.cargo={};R.rpgLoad(undefined);
 const originalStory=JSON.stringify(G.flags.elyndra),opened=[],mid='shattered-coast-stores';
 G.api.shop=id=>{opened.push(id);C.discover(id);};
 const hall=G.handles.find(h=>h.label==='Inspect the public sorting counter'),outdoor=G.handles.find(h=>h.label==='Browse Shattered Coast Stores');
 assert.ok(hall,'existing sorting hall has a real local collection service');assert.ok(outdoor);assert.deepEqual(hall.pos.toArray(),[670,6,-493]);
 const r=REGIONS.find(q=>q.id==='shattered-coast');assert.deepEqual(outdoor.pos.toArray(),[r.x+17,r.y,r.z-10]);
 const body={p:V3(670,6,-470),v:V3(),w:.32,h:1.75,ground:true};stroll(body,670,-493);
 G.player.pos.copy(body.p).y+=1.1;hall.f();assert.match(dialogueText,/detached salvage/);assert.match(dialogueText,/not a licence/);
 const offer=options.find(q=>q.t==='Browse the shared Shattered Coast supply register');assert.ok(offer);
 G.player.pos.copy(outdoor.pos).y+=1.1;offer.f();assert.equal(opened.length,0);
 G.player.pos.copy(body.p).y+=1.1;G.player.alive=false;offer.f();assert.equal(opened.length,0);G.player.alive=true;
 offer.f();assert.deepEqual(opened,[mid]);assert.equal(G.credits,2000);assert.equal(saved,prior.saved);
 const quote=()=>C.listing(mid).find(e=>e.id==='scrap'),first=quote();assert.ok(first.ok);
 const bought=C.buy(mid,first.key,1);assert.ok(bought.ok);assert.equal(bought.total,first.price);assert.equal(G.cargo.scrap,1);
 G.player.pos.copy(outdoor.pos).y+=1.1;outdoor.f();assert.deepEqual(opened,[mid,mid]);assert.equal(quote().left,first.left-1);
 const sell=C.offers(mid).find(e=>e.id==='scrap'&&e.ref.cargo==='scrap');assert.ok(sell?.ok);
 const sold=C.sell(mid,sell.ref,1);assert.ok(sold.ok);assert.equal(sold.total,sell.price);assert.equal(G.cargo.scrap,undefined);assert.equal(G.credits,2000-bought.total+sold.total);
 const last=quote(),map=new Map(),disk=createSaves({ls:{getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)},ships:VEH});
 assert.ok(disk.write(1,stow({v:2,story:1,ship:'kestrel',last:r.id,lastZone:ELYNDRA,credits:G.credits,cargo:G.cargo,flags:G.flags,rpgx:{rpg:R.rpgSave(),journal:J.journalSave()}})));
 const loaded=unstow(disk.read(1),R.CAP,e=>R.def(e?.id)?.kind!=='quest');assert.ok(loaded);G.flags=loaded.flags;G.credits=loaded.credits;G.cargo=loaded.cargo;R.rpgLoad(loaded.rpgx.rpg);J.journalLoad(loaded.rpgx.journal);
 assert.equal(quote().left,last.left);assert.equal(G.credits,2000-bought.total+sold.total);assert.equal(G.cargo.scrap,undefined);assert.equal(JSON.stringify(G.flags.elyndra),originalStory);
 G.player.pos.copy(body.p).y+=1.1;offer.f();assert.equal(opened.length,2,'old slot callback refused');hall.f();const fresh=options.find(q=>q.t===offer.t);fresh.f();assert.equal(opened.length,3);
 stroll(body,670,-470);G.player.pos.copy(body.p).y+=1.1;fresh.f();assert.equal(opened.length,3,'departed public hall callback refused');
 Object.assign(G,{flags:prior.flags,credits:prior.credits,cargo:prior.cargo});G.api.shop=prior.shop;G.player.pos.copy(prior.pos);R.rpgLoad(prior.rpg);J.journalLoad(prior.journal);saved=prior.saved;
 console.log('Shattered Coast sorting hall: native entrance/return, shared stock and exact buy/sell, Format-2 receipt and stale/dead/remote refusal passed');
}
for(const r of REGIONS){const st=studyFor(r);apply('Study: '+st.title,'Record this reading');apply('Talk to '+r.person,'Present field study: '+st.title);const bad=options.find(q=>q.t===st.answers[(st.right+1)%3]);assert.ok(bad);bad.f();assert.equal((G.flags.elyndra.sideDone>>r.act)&1,0);apply('Talk to '+r.person,'Present field study: '+st.title);options.find(q=>q.t===st.answers[st.right]).f();assert.equal((G.flags.elyndra.sideDone>>r.act)&1,1);}
// Native Verdant blind: the real notice and flock census use the same
// existing path and state, with two field-grade observation banks and the
// original public record now visible beside the visitor.
const {readFile:conservationRead}=await import('node:fs/promises'),{CONSERVATION_PROPS}=await import('../js/elyndra.js'),{createAssetLibrary:conservationLibrary,acquireRegional:conservationRegional}=await import('../js/asset-library.js'),{ELYNDRA_SURFACE_VARIANTS:conservationVariants}=await import('../js/regional-asset-variants.js'),{placeAssets:placeConservation,placedBoxes:conservationBoxes}=await import('../js/asset-places.js');
const blindLib=conservationLibrary({root:new URL('https://fixture.invalid/'),fetcher:async u=>{const f=await conservationRead(new URL(u.pathname.slice(1),new URL('../',import.meta.url)));return{ok:true,json:async()=>JSON.parse(f.toString()),arrayBuffer:async()=>f.buffer.slice(f.byteOffset,f.byteOffset+f.byteLength)};}});
const blindRows=CONSERVATION_PROPS,blindManifest=await blindLib.listing(),blindParent=new THREE.Group(),blindRegional=conservationRegional(conservationVariants,blindLib.get,{listing:blindLib.listing});
assert.equal(blindRows.length,3);
for(const row of blindRows){
 const profile=blindManifest.find(a=>a.id===row.id),[x,z]=row.at;
 const [box]=conservationBoxes([[...profile.boundsM[0],...profile.boundsM[1]]],[x,row.y,z],row.turn);
 for(let px=box.x0+.1;px<box.x1;px+=.25)for(let pz=box.z0+.1;pz<box.z1;pz+=.25){
  assert.equal(groundHeight(px,pz),16,'original level blind deck');
  assert.equal(solid(px,(box.y0+box.y1)/2,pz,.05,(box.y1-box.y0)/2-.015).length,0,'original bank/terminal envelope unobstructed');
 }
}
const blindAssets=placeConservation({parent:blindParent,zone:ELYNDRA,rows:blindRows,ground:groundHeight,manifest:blindLib.listing,acquire:async id=>{const l=await blindRegional(id);assert.equal(l.variant.id,conservationVariants[id]);assert.equal(l.sourceId,id);l.scene.userData.testVariant=l.variant.id;return l;}});
blindAssets.update(0,V3(-622,17.7,-414));assert.equal(await blindAssets.ready,3);
const blindModels=[...blindAssets.group.children],bankModels=blindModels.filter(o=>o.userData.placementId==='zenith-hub-observatory-console');
assert.equal(bankModels.length,2);
let blindTris=0,blindDraws=0;const blindGeos=new Set(),blindMaterials=new Set();
for(const row of blindRows){
 const [x,z]=row.at,o=blindModels.find(m=>m.position.x===x&&m.position.z===z);assert.ok(o?.visible);assert.equal(o.userData.assetVariantId,row.id);
 assert.equal(o.userData.testVariant,conservationVariants[row.id]);
 const source=await blindLib.get(row.id),native=[];o.traverse(m=>{if(m.isMesh){native.push(m);blindDraws++;blindTris+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3;blindGeos.add(m.geometry);}});
 let changed=0;source.scene.traverse(m=>{if(m.isMesh){const found=native.find(n=>n.geometry===m.geometry&&n.material.name===m.material.name);assert.ok(found,'shared original field instrument geometry');if(found.material!==m.material){changed++;blindMaterials.add(found.material);}}});assert.ok(changed);source.release();
 if(row.boxes)assert.ok(solid(x,16.5,z,.2,.5).length>0,'both banks have explicit low footprint collision');
}
assert.equal(blindTris,792);assert.equal(blindDraws,8);assert.equal(blindGeos.size,5);assert.equal(blindLib.usage().bytes,18976);assert.equal(blindLib.usage().triangles,444);
const blindWalker={p:V3(-622,16,-441),v:V3(),w:.32,h:1.75,ground:true};
for(const q of [[-622,-428],[-622,-420],[-627,-420],[-622,-420],[-617,-420],[-622,-420],[-622,-414]])stroll(blindWalker,...q);
const blindNotice=G.handles.find(h=>h.label==='Read the conservation blind register');assert.ok(blindNotice);
G.player.pos.copy(blindWalker.p);assert.ok(G.player.pos.distanceTo(blindNotice.pos)<.4);blindNotice.f();assert.match(dialogueText,/Young birds are recorded separately.*private nesting locations/);
const creditBeforeSurvey=G.credits;apply(REGIONS[1].task);const daily=options.find(q=>q.t==='Distinguish adults and young');assert.ok(daily);G.player.pos.x+=100;daily.f();assert.equal(G.credits,creditBeforeSurvey);G.player.pos.x-=100;daily.f();daily.f();assert.equal(G.credits,creditBeforeSurvey+65);assert.equal(dailySurveyDue(G.flags.elyndra,REGIONS[1].id,Math.floor(Date.now()/86400000)),false);const credits=G.credits;
const blindSaved=upgrade(JSON.parse(JSON.stringify({v:2,story:0,ship:'kestrel',last:'verdant-reach',lastZone:ELYNDRA,flags:G.flags})),VEH);
assert.equal(dailySurveyDue(blindSaved.flags.elyndra,REGIONS[1].id,Math.floor(Date.now()/86400000)),false,'actual census reward stays recorded after save roundtrip');
let blindGeoDisposed=0,blindMaterialDisposed=0;for(const g of blindGeos)g.addEventListener('dispose',()=>blindGeoDisposed++);for(const m of blindMaterials)m.addEventListener('dispose',()=>blindMaterialDisposed++);
blindAssets.update(0,V3(2500,500,2500));assert.equal(blindAssets.mounted,0);assert.ok(blindModels.every(o=>o.parent===null));assert.equal(blindLib.usage().bytes,0);assert.equal(blindLib.usage().triangles,0);assert.equal(blindGeoDisposed,blindGeos.size);assert.equal(blindMaterialDisposed,blindMaterials.size);
for(const row of blindRows.filter(q=>q.boxes))assert.equal(solid(row.at[0],16.5,row.at[1],.2,.5).length,0,'bank collider released with its lease');blindAssets.dispose();assert.equal(blindParent.children.length,0);
console.log('Verdant actual three native census instruments: 792 triangles / 8 draws / 18,976 shared source bytes; two viewer approaches, notice and one-time persisted census; complete eviction');
apply('Talk to '+REGIONS[0].person,'Invite Nevi as a field companion');assert.ok(G.flags.elyndra.companion);
apply('Crownwater residence','Lease this residence — 900 cr');assert.equal(G.credits,credits-900);assert.ok(G.flags.elyndra.residence);
apply('Crownwater residence','Rest and save');assert.equal(G.credits,credits-900);
apply('Read the conservation blind register');assert.match(dialogueText,/private nesting locations/);apply('Read the coastal pressure register');assert.match(dialogueText,/not to assign an ancient cause/);apply('Read the highland instrument notice');assert.match(dialogueText,/separate account/);apply('Read the public field shelter notice');assert.match(dialogueText,/not its author/);apply('Browse Crownwater Stores');assert.equal(shop,'crownwater-stores');assert.equal(G.flags.hush,false);assert.deepEqual(G.flags.kharuun,{step:5});assert.ok(saved>=9);
// Two real study-dependent witnesses and two durable philosophical resolutions.
const baseline=JSON.parse(JSON.stringify(G.flags)),funds=G.credits;
for(const choice of ['Publish the method and the uncertainty','Give the communities the first review']){
 G.flags=JSON.parse(JSON.stringify(baseline));G.flags.elyndra.sideRead&=~34;G.flags.elyndra.sideDone&=~34;
 apply('Talk to '+REGIONS[0].person,'Discuss the unpublished interval');assert.ok(options.find(q=>q.t==='Leave'));options.find(q=>q.t==='Hear their accounts').f();
 assert.equal(p.campaign.objective().title,'The Unpublished Interval');assert.deepEqual(p.campaign.marker().pos.toArray(),sidePoint(REGIONS[1]));
 apply('Talk to '+REGIONS[1].person);assert.ok(!options.some(q=>q.t==='Ask about the missing interval'));
 for(const r of [REGIONS[1],REGIONS[5]]){
  const st=studyFor(r);apply('Study: '+st.title,'Record this reading');
  assert.ok(p.campaign.marker().pos.equals(V3(...npcPoint(r))));
  apply('Talk to '+r.person,'Present field study: '+st.title);options.find(q=>q.t===st.answers[st.right]).f();
  apply('Talk to '+r.person,'Ask about the missing interval');assert.equal(G.flags.elyndra.testimony,r.act===1?1:3);
 }
 apply('Talk to '+REGIONS[0].person,'Present the two accounts');const resolve=options.find(q=>q.t===choice);
 const before=G.credits;G.player.pos.x+=100;resolve.f();assert.equal(G.flags.elyndra.consultationChoice,undefined);
 G.player.pos.set(...npcPoint(REGIONS[0]));G.player.pos.y+=1.1;resolve.f();resolve.f();assert.equal(G.credits,before);
 assert.equal(G.flags.elyndra.choice,'sealed');assert.equal(p.campaign.objective(),null);
 const expected=choice.startsWith('Publish')?'method':'community';assert.equal(G.flags.elyndra.consultationChoice,expected);
 const reloaded=upgrade(JSON.parse(JSON.stringify({v:2,story:0,ship:'kestrel',last:'crownwater',lastZone:ELYNDRA,flags:G.flags})),VEH);
 assert.equal(reloaded.flags.elyndra.consultationChoice,expected);G.flags=reloaded.flags;apply('Talk to '+REGIONS[0].person);assert.ok(!options.some(q=>q.t==='Present the two accounts'));
 // Restore the actual completed-study baseline so this independent fixture cannot double-pay existing surveys.
 G.credits=funds;
}
assert.equal(cleanElyndra({step:7,choice:'sealed',consultation:true,testimony:3,consultationChoice:'method'}).consultationChoice,undefined);
// Every existing charter disposition is reflected by each of the six actual
// keeper dialogue handles after reloading the saved state; no extra rewards.
const afterFlags=JSON.parse(JSON.stringify(G.flags)),afterFunds=G.credits,afterSaves=saved;
const responses=new Set();
for(const choice of ['preserve','licensed','sealed']){
 const raw={v:2,story:0,ship:'kestrel',last:'crownwater',lastZone:ELYNDRA,flags:{...afterFlags,elyndra:{...afterFlags.elyndra,step:7,choice}}};
 const restored=upgrade(raw,VEH);G.flags=restored.flags;
 for(const r of REGIONS){const line=charterAftermath(G.flags.elyndra,r.id);assert.ok(line);responses.add(line);apply('Talk to '+r.person);assert.ok(dialogueText.includes(line),r.id+' '+choice);assert.equal(G.flags.elyndra.choice,choice);}
}
assert.equal(responses.size,18);assert.equal(charterAftermath({step:6,choice:'sealed'},REGIONS[0].id),'');assert.equal(charterAftermath({step:7,choice:'unknown'},REGIONS[0].id),'');assert.equal(G.credits,afterFunds);assert.equal(saved,afterSaves);G.flags=afterFlags;

// Actual compact geometry, open doors, independent post-charter state and all
// three durable decision gates. The underlying region and old save contracts
// are unchanged; check physical walking rather than only target positions.
const {EXPEDITION_SPOTS,hotGround,EMBER}=await import('../js/elyndra-geography.js');
const {compactAct,cleanCompact}=await import('../js/elyndra-compact-state.js');
assert.equal(compactAct(undefined,'start',null,6),null);
assert.equal(cleanCompact({step:5,witness:'invalid',custody:'joint',accord:'publish'}).step,2);
for(const [key,[x,y,z]] of Object.entries(EXPEDITION_SPOTS)){
 assert.ok(Math.abs(groundHeight(x,z)-y)<.08,key+' floor');
 assert.equal(solid(x,y+1,z,.35,.75).length,0,key+' interaction clearance');
}
const ridge={p:V3(-700,18,632),v:V3(),w:.32,h:1.75,ground:true};
for(let i=0;i<1740;i++){ridge.v.set(0,-.8,5);moveBody(ridge,1/60);}
assert.ok(ridge.p.z>755&&ridge.p.y>=17.8,'continuous ordinary walker through Cinder Steps and Vesper Cells '+JSON.stringify(ridge.p));
assert.ok(hotGround(EMBER.coneX,EMBER.coneZ));assert.equal(p.landable(EMBER.coneX,EMBER.coneZ,groundHeight(EMBER.coneX,EMBER.coneZ)),false);
assert.ok(p.chart().places.some(q=>q.id==='elyndra-vesper-cells'));assert.equal(merchant('elyndra-pelagic-outfitters').zone,'elyndra');
const beforeCompact=JSON.parse(JSON.stringify(G.flags)),compactFunds=G.credits;
for(const [w,c,a] of [['Publish both readings and acknowledged testimony','Keep the primary account with local crews','Publish the comparison and separate corrections'],['Seal witness names, publish the two readings','Use a jointly inspected two-key ledger','Commission a protected paired review'],['Seal witness names, publish the two readings','Keep the primary account with local crews','Defer renewal without changing heat shares']]){
 G.flags=JSON.parse(JSON.stringify(beforeCompact));G.credits=compactFunds;
 apply('Talk to Hydrographer Mera Senn','Open The Heat Between');assert.equal(G.flags.elyndra.compact.step,1);
 assert.equal(p.campaign.objective().title,'The Heat Between · I');
 apply('Talk to Witness Iren Voss');assert.ok(!options.some(o=>o.t===w),'requires actual gauge');
 apply('Read the paired geothermal gauge','Record the difference and time stamps');assert.equal(G.flags.elyndra.compact.step,2);
 apply('Talk to Witness Iren Voss',w);assert.equal(G.flags.elyndra.compact.step,3);
 apply('Talk to Heat Steward Nera Aven',c);assert.equal(G.flags.elyndra.compact.step,4);
 apply('Talk to Hydrographer Mera Senn');const finish=options.find(o=>o.t===a);assert.ok(finish);
 G.player.pos.x+=100;finish.f();assert.equal(G.flags.elyndra.compact.step,4);
 G.player.pos.x-=100;finish.f();finish.f();assert.equal(G.flags.elyndra.compact.step,5);assert.equal(G.credits,compactFunds+650);
 assert.deepEqual(G.flags.elyndra.choice,beforeCompact.elyndra.choice);assert.equal(G.flags.hush,beforeCompact.hush);
 const saveCompact=upgrade(JSON.parse(JSON.stringify({v:2,story:0,ship:'kestrel',last:'crownwater',lastZone:ELYNDRA,flags:G.flags})),VEH);
 G.flags=saveCompact.flags;apply('Talk to Hydrographer Mera Senn');assert.ok(!options.some(o=>o.t===a),'saved ending does not reopen');
 assert.ok(G.flags.rel['elyndra-mera']?.seen['heat-accord']);
 const money=G.credits;apply('Talk to Heat Steward Nera Aven','Record the daily heat inspection');const paid=G.credits;assert.ok(paid>money);
 apply('Talk to Heat Steward Nera Aven');assert.ok(!options.some(o=>o.t==='Record the daily heat inspection'));
 apply('Read the sealed maintenance margin','Record the observation without an attribution');const treasure=G.credits;apply('Read the sealed maintenance margin');assert.equal(G.credits,treasure);assert.ok(G.flags.elyndra.compact.seen&1);
 apply('Read the overlook survey plate','Record the observation without an attribution');assert.equal(G.flags.elyndra.compact.seen,3);
 apply('Browse Pelagic Outfitters');assert.equal(shop,'elyndra-pelagic-outfitters');
}
G.flags=beforeCompact;G.credits=compactFunds;
console.log('New compact: physical coastal/volcanic interactions, continuous ridge walk, all three decisions, earned contacts, scoped save and repeat/reward gates passed.');
const shiftFunds=G.credits;
apply('Talk to Shift Lead Fara Menn','Accept the Pelagic working shift');
apply('Talk to Instrument Keeper Sal Tiran','Record both readings with their timestamps');
apply('Talk to Deck Dispatcher Orla Verr','Record two departed crates');assert.equal(G.flags.elyndra.coastalShift.step,2);assert.match(dialogueText,/duplicate/);
apply('Talk to Deck Dispatcher Orla Verr','Record one tagged departure');
apply('Talk to Shift Lead Fara Menn','File the working shift');assert.equal(G.credits,shiftFunds+140);assert.equal(G.flags.elyndra.coastalShift.visits,1);
apply('Talk to Shift Lead Fara Menn');assert.ok(!options.some(o=>o.t==='Accept the Pelagic working shift'));
const recoveredShift=upgrade(JSON.parse(JSON.stringify({v:2,story:0,ship:'kestrel',last:'crownwater',lastZone:ELYNDRA,flags:G.flags})),VEH);
assert.equal(recoveredShift.flags.elyndra.coastalShift.visits,1);assert.ok(recoveredShift.flags.rel['elyndra-fara'].seen['pelagic-shift-first-report']);assert.equal(recoveredShift.flags.elyndra.choice,'sealed');
// A working shift is optional, but should be possible to set aside without
// wiping completed shift history or farming payment/relationship points.
{
 const {createSaves,stow,unstow}=await import('../js/saves.js'),R=await import('../js/rpg.js'),J=await import('../js/journal.js');
 const base=G.flags.elyndra.coastalShift.last,now=Date.now,oldSave=G.api.save,initialFunds=G.credits,initialXp=R.rpgState().xp;
 const initialFlags=G.flags,initialRpg=R.rpgSave(),initialJournal=J.journalSave();G.flags=structuredClone(initialFlags);
 const store=new Map(),ls={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},slots=createSaves({ls,ships:VEH});
 const snap=()=>stow({v:2,story:1,ship:'kestrel',last:'crownwater',lastZone:ELYNDRA,flags:G.flags,credits:G.credits,rpgx:{rpg:R.rpgSave(),journal:J.journalSave()}});
 let slot=1;const reload=n=>{const s=unstow(createSaves({ls,ships:VEH}).read(n),R.CAP,e=>R.def(e?.id)?.kind!=='quest');slot=n;G.flags=s.flags;G.credits=s.credits;R.rpgLoad(s.rpgx.rpg);J.journalLoad(s.rpgx.journal);return s;};
 G.api.save=()=>{saved++;assert.ok(slots.write(slot,snap()));};
 const lead='Talk to Shift Lead Fara Menn',cancel='Set this shift aside',snapshot=()=>JSON.stringify({credits:G.credits,flags:G.flags,rpg:R.rpgSave(),journal:J.journalSave()});
 try {
  Date.now=()=>(base+1)*864e5+100;
  apply(lead,'Accept the Pelagic working shift');apply('Talk to Instrument Keeper Sal Tiran','Record both readings with their timestamps');
  apply(lead);const old=options.find(o=>o.t===cancel);assert.ok(old,'unfinished shift offers an explicit set-aside choice');
  assert.equal(G.flags.elyndra.coastalShift.step,2);assert.ok(p.campaign.objective()?.title==='Pelagic working shift' || p.campaign.objective()?.text?.includes('Dispatcher Orla'));
  assert.ok(slots.write(2,snap()));reload(2);
  const other=snapshot(),writes=saved;old.f();assert.equal(snapshot(),other);assert.equal(saved,writes,'old slot cannot cancel current work');
  apply(lead);const moved=options.find(o=>o.t===cancel);assert.ok(moved);G.player.pos.x+=100;moved.f();G.player.pos.x-=100;assert.equal(snapshot(),other);assert.equal(saved,writes);
  apply(lead,cancel);
  assert.deepEqual(G.flags.elyndra.coastalShift,{step:0,method:null,last:base,visits:1});
  assert.equal(G.credits,initialFunds);assert.equal(R.rpgState().xp,initialXp);assert.equal(saved,writes+1);
  const after=reload(2);assert.equal(after.flags.elyndra.coastalShift.step,0);assert.equal(after.flags.elyndra.coastalShift.last,base);assert.equal(after.flags.elyndra.coastalShift.visits,1);
  assert.equal(p.campaign.objective()?.title==='Pelagic working shift',false,'unfinished waypoint disappears on set-aside');
  const relation=JSON.stringify(G.flags.rel);
  apply(lead,'Accept the Pelagic working shift');apply('Talk to Instrument Keeper Sal Tiran','Record that the comparison has an unknown interval');moved.f();assert.equal(G.flags.elyndra.coastalShift.step,2);
  assert.equal(JSON.stringify(G.flags.rel),relation,'starting again cannot farm relation');
  apply('Talk to Deck Dispatcher Orla Verr','Record one tagged departure');apply(lead);assert.ok(options.some(o=>o.t===cancel));apply(lead,'File the working shift');
  assert.equal(G.credits,initialFunds+140);assert.equal(R.rpgState().xp,initialXp+30);
  assert.deepEqual(G.flags.elyndra.coastalShift,{step:0,method:null,last:base+1,visits:2});
  assert.equal(reload(1).credits,initialFunds);const done=reload(2);assert.equal(done.credits,initialFunds+140);assert.equal(done.flags.elyndra.coastalShift.last,base+1);
  apply(lead);assert.ok(!options.some(o=>o.t==='Accept the Pelagic working shift'||o.t===cancel),'completed day cannot be reopened by set-aside');
 }finally{Date.now=now;G.api.save=oldSave;G.flags=initialFlags;G.credits=initialFunds;R.rpgLoad(initialRpg);J.journalLoad(initialJournal);}
 console.log('Pelagic shift: native Fara set-aside, actual saved active slot, stale/departed choice refusal, no rewards or relation farm, natural restart and one paid next-day completion');
}
const {shiftAct}=await import('../js/elyndra-shift-state.js');
assert.equal(shiftAct({},'start',2,6),null);for(const method of ['compare','uncertain']){let s=shiftAct({},'start',10,7);s=shiftAct(s,'read',method,7);assert.equal(shiftAct(s,'check','two',7),null);s=shiftAct(s,'check','one',7);s=shiftAct(s,'report',10,7);assert.equal(s.visits,1);assert.equal(shiftAct(s,'start',10,7),null);assert.ok(shiftAct(s,'start',11,7));}
G.flags=beforeCompact;G.credits=compactFunds;
const {CINDER_PRACTICE,practiceAct,cleanCinderPractice}=await import('../js/elyndra-cinder-state.js');for(const q of Object.values(CINDER_PRACTICE)){assert.equal(solid(q[0],q[1]+1,q[2],.35,.75).length,0,'physical Cinder practice interaction clear');}
const cinderBody={p:V3(-700,18,720),v:V3(),w:.32,h:1.75,ground:true};for(const [x,z] of [[-700,738],[-685,737],[-700,738],[-713,728],[-713,733],[-711,740],[-714,740]])stroll(cinderBody,x,z);
G.flags.elyndra.step=7;G.flags.elyndra.choice='sealed';G.flags.elyndra.compact={step:5,witness:'redact',custody:'joint',accord:'review'};delete G.flags.elyndra.cinderPractice;
const practiceBefore=(G.rpg?.xp||0),practiceClock=Date.now,practiceDay=Math.floor(practiceClock()/86400000);
const CinderJournal=await import('../js/journal.js');
apply('Observe the eastern practice court');assert.match(dialogueText,/protects the testimony until paired review/);
const obsoleteOffer=options.find(o=>o.t==='Count the visible marker intervals'),cinderStartSaves=saved;
try{Date.now=()=>(practiceDay+1)*86400000+100;obsoleteOffer.f();assert.equal(saved,cinderStartSaves);assert.equal(G.flags.elyndra.cinderPractice,undefined);}finally{Date.now=practiceClock;}
apply('Observe the eastern practice court','Count the visible marker intervals');assert.equal(G.flags.elyndra.cinderPractice.step,1);
apply('Observe the western chime');assert.match(dialogueText,/counted the visible marker positions/);apply('Observe the western chime','Record the paired interval');assert.equal(G.flags.elyndra.cinderPractice.step,2);
apply('File a Cinder practice observation');assert.match(dialogueText,/Discipline: repeat a procedure.*Attention: remain open/);assert.ok(options.find(o=>o.t==='Keep the discipline interpretation').note.includes('not a historical claim'));const obsoleteFinal=options.find(o=>o.t==='Keep the attention interpretation'),priorRecord=G.flags.elyndra.cinderPractice;
G.flags.elyndra.cinderPractice={...priorRecord};obsoleteFinal.f();assert.equal(G.flags.elyndra.cinderPractice.step,2);assert.equal(G.rpg.xp,practiceBefore);
apply('File a Cinder practice observation','Keep the discipline interpretation');assert.equal(G.flags.elyndra.cinderPractice.visits,1);assert.equal(G.flags.elyndra.cinderPractice.interpretation,'discipline');assert.equal(G.rpg.xp,practiceBefore+35);assert.equal(G.flags.rel['elyndra-iren'].seen['cinder-practice-first'],1);
apply('Observe the eastern practice court');assert.ok(!options.some(o=>o.t==='Count the visible marker intervals'));assert.match(dialogueText,/Today’s observations are already filed.*Discipline: repeat/);assert.equal(G.rpg.xp,practiceBefore+35);assert.ok(CinderJournal.journalSave().log.some(e=>/contemporary discipline.*counted the visible marker positions/.test(e.text)));
assert.equal(practiceAct({step:2,method:'count'},'record','attention',5,false),null);assert.equal(cleanCinderPractice({step:2}).step,0);
const savedPractice=upgrade(JSON.parse(JSON.stringify({v:2,story:0,ship:'kestrel',last:'crownwater',lastZone:ELYNDRA,flags:G.flags})),VEH);assert.equal(savedPractice.flags.elyndra.cinderPractice.visits,1);assert.equal(savedPractice.flags.elyndra.cinderPractice.interpretation,'discipline');assert.equal(savedPractice.flags.elyndra.compact.accord,'review');
// A new UTC day uses the actual saved interpretation and can choose the
// other method and interpretation. It pays one existing reward, not a bonus.
G.flags=savedPractice.flags;
try{
 Date.now=()=>(practiceDay+1)*86400000+100;
 apply('Observe the eastern practice court');assert.match(dialogueText,/last filed interpretation.*Discipline/);apply('Observe the eastern practice court','Preserve an uncertain observation');
 apply('Observe the western chime');assert.match(dialogueText,/kept the uncertain marker interval/);apply('Observe the western chime','Record the paired interval');
 apply('File a Cinder practice observation','Keep the attention interpretation');
 assert.equal(G.flags.elyndra.cinderPractice.visits,2);assert.equal(G.flags.elyndra.cinderPractice.interpretation,'attention');assert.equal(G.rpg.xp,practiceBefore+70);
 assert.equal(G.flags.rel['elyndra-iren'].seen['cinder-practice-first'],1);assert.equal(G.flags.elyndra.compact.accord,'review');
 assert.ok(CinderJournal.journalSave().log.some(e=>/practice of attention to uncertainty.*uncertain marker interval/.test(e.text)));
 apply('File a Cinder practice observation');assert.match(dialogueText,/already filed.*Attention: remain open/);assert.ok(!options.some(o=>o.t==='Keep the attention interpretation'));
 Date.now=()=>practiceDay*86400000+100;apply('Observe the eastern practice court');assert.match(dialogueText,/latest filed date is ahead/);assert.ok(!options.some(o=>o.t==='Preserve an uncertain observation'));
}finally{Date.now=practiceClock;}
// Keep the current verified two-day outcome, not an obsolete saved slot.
console.log('Cinder narrative: two methods/interpretations and prior record on return, stale date/record and rollback refusal, exactly two existing rewards.');
const fieldCr=G.credits,fieldXP=G.rpg.xp;
// The registered public field places are earned journal entries, not map-only
// labels. Exercise the real authored handles and synchronous Format-2 saves.
const {CODEX,unlocked,journalSave,journalLoad}=await import('../js/journal.js');
const {rpgSave}=await import('../js/rpg.js'),{createSaves,stow,unstow}=await import('../js/saves.js'),{CAP,def}=await import('../js/inventory.js');
const fieldStorage=new Map(),fieldDisk=createSaves({ls:{getItem:k=>fieldStorage.get(k)??null,setItem:(k,v)=>fieldStorage.set(k,v)},ships:VEH});
const fieldSnapshot=()=>stow({v:2,story:0,ship:'kestrel',last:'crownwater',lastZone:ELYNDRA,credits:G.credits,flags:G.flags,rpgx:{rpg:rpgSave(),journal:journalSave()}});
const oldFieldSave=G.api.save;G.api.save=()=>{oldFieldSave();assert.ok(fieldDisk.write(1,fieldSnapshot()));};
const fieldIds=[...GEOGRAPHIC_SITES,LAGOON_PLATFORM].map(q=>q.id);
for(const id of fieldIds){assert.ok(CODEX[id]);assert.ok(!unlocked(id),id+' unobserved remains locked');}
const fieldChoices=[['Talk to Cartographer Ria Lom','Publish the deep route and mark the nursery for quiet observation'],['Talk to Warden Tal Vesk','Record only the habitat conditions'],['Talk to Surveyor Ivo Sel','Publish the marked hazard without asserting ownership'],['Talk to Thermal Keeper Dana Myr','Record the paired uncertainty and retain the warning']];
for(const [i,[label,choice]] of fieldChoices.entries()){
 const id=fieldIds[i],prior=saved;apply(label);assert.ok(!unlocked(id));assert.equal(saved,prior,'looking at an unobserved site does not earn a record');
 apply(label,choice);assert.ok(unlocked(id),id+' earned field observation unlocks registered Codex');
 const disk=fieldDisk.read(1);assert.ok(disk.rpgx.journal.codex.includes(id),id+' unlock saved with observation');assert.ok(disk.flags.elyndra.archipelagoSurvey.choices[id]);
 for(const other of fieldIds.slice(i+1))assert.ok(!unlocked(other),other+' remains locked until observed');
 const count=saved;apply(label);assert.ok(!options.some(o=>o.t===choice));assert.equal(saved,count,'complete field revisit does not save or pay again');
}
assert.equal(G.flags.elyndra.archipelagoSurvey.count,4);assert.equal(G.credits,fieldCr+260);assert.equal(G.rpg.xp,fieldXP+100);
apply('Record the lagoon depth');assert.ok(!unlocked(LAGOON_PLATFORM.id));
apply('Record the lagoon depth','Enter the tidal depth observation');assert.equal(G.flags.elyndra.archipelagoSurvey.platform,true);assert.ok(unlocked(LAGOON_PLATFORM.id));
assert.ok(fieldDisk.read(1).rpgx.journal.codex.includes(LAGOON_PLATFORM.id),'lagoon entry persists with observation');
// The real offshore platform may satisfy the existing daily Crownwater
// survey, never create another daily reward account.
{
 const {rpgLoad:loadRpg}=await import('../js/rpg.js');
 const initialFlags=G.flags,initialRpg=rpgSave(),initialJournal=journalSave(),initialCr=G.credits,oldSave=G.api.save,clock=Date.now;
 const oldZone=G.zone,initialXP=G.rpg.xp,service=G.flags.elyndra.service,day=Math.max(Math.floor(clock()/864e5),G.flags.elyndra.latestDay??0)+1;
 G.flags=structuredClone(initialFlags);
 const storage=new Map(),ls={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},disk=createSaves({ls,ships:VEH});let slot=1;
 const snap=()=>stow({v:2,story:1,ship:'kestrel',last:'crownwater',lastZone:ELYNDRA,credits:G.credits,flags:G.flags,rpgx:{rpg:rpgSave(),journal:journalSave()}});
 const reload=n=>{const s=unstow(createSaves({ls,ships:VEH}).read(n),CAP,e=>def(e?.id)?.kind!=='quest');slot=n;G.flags=s.flags;G.credits=s.credits;loadRpg(s.rpgx.rpg);journalLoad(s.rpgx.journal);return s;};
 const state=()=>JSON.stringify({credits:G.credits,flags:G.flags,rpg:rpgSave(),journal:journalSave()});
 const handle='Record the lagoon depth',method="Record today's lagoon survey method",consent="Record today's observation consent";
 G.api.save=()=>{saved++;assert.ok(disk.write(slot,snap()));};
 try{
  Date.now=()=>day*864e5+86399900;
  G.flags.elyndra.archipelagoSurvey.platform=false;apply(handle);assert.ok(!options.some(o=>o.t===method||o.t===consent),'initial discovery must precede recurring survey');
  G.flags.elyndra.archipelagoSurvey.platform=true;
  apply(handle);const stale=options.find(o=>o.t===method);assert.ok(stale,'earned physical lagoon platform offers daily regional survey');
  const previous=state(),writes=saved;Date.now=()=>(day+1)*864e5+100;stale.f();assert.equal(state(),previous);assert.equal(saved,writes,'old date cannot consume another day');
  apply(handle);const oldSlot=options.find(o=>o.t===method);assert.ok(oldSlot);assert.ok(disk.write(1,snap()));assert.ok(disk.write(2,snap()));reload(2);
  const other=state();oldSlot.f();assert.equal(state(),other);assert.equal(saved,writes,'old slot cannot award');
  apply(handle);const departed=options.find(o=>o.t===consent);assert.ok(departed);G.zone='space';departed.f();G.zone=ELYNDRA;assert.equal(state(),other);assert.equal(saved,writes);
  apply(handle,method);assert.equal(G.credits,initialCr+65);assert.equal(G.rpg.xp,initialXP+20);assert.equal(G.flags.elyndra.service,service+1);
  assert.ok(G.flags.elyndra.dailyMask&1);assert.equal(G.flags.elyndra.latestDay,day+1);assert.equal(saved,writes+1);
  apply(REGIONS[0].task);assert.ok(!options.some(o=>/Record how the tide reading/.test(o.t)),'platform survey consumes original academy slot');
  const completed=reload(2);assert.equal(completed.credits,initialCr+65);assert.equal(completed.flags.elyndra.latestDay,day+1);
  apply(handle);assert.ok(!options.some(o=>o.t===method||o.t===consent),'Continue does not reopen same-day reward');
  Date.now=()=>(day+2)*864e5+100;apply(REGIONS[0].task,'Record how the tide reading was collected');assert.equal(G.credits,initialCr+130);assert.equal(G.rpg.xp,initialXP+40);
  assert.equal(G.flags.elyndra.service,service+2);
  apply(handle);assert.ok(!options.some(o=>o.t===method||o.t===consent),'original academy survey consumes platform slot');
  Date.now=()=>day*864e5+100;apply(handle);assert.ok(!options.some(o=>o.t===method||o.t===consent),'clock rollback does not reopen a reward');
  assert.equal(reload(1).credits,initialCr);assert.equal(reload(2).credits,initialCr+130);
 }finally{Date.now=clock;G.api.save=oldSave;G.flags=initialFlags;G.credits=initialCr;loadRpg(initialRpg);journalLoad(initialJournal);G.zone=oldZone;}
 console.log('Lagoon daily survey: native earned platform and academy share the exact one-per-day slot, stale date/slot and departure refusal, legitimate daily payment and Format-2 persistence');
}
// Authentic legacy shape: physical observations and all one-time effects
// already saved, but two registered journal entries missing. Revisiting the
// corresponding real contacts must restore only those entries once.
const legacy=fieldDisk.read(1);legacy.rpgx.journal.codex=legacy.rpgx.journal.codex.filter(id=>![fieldIds[0],LAGOON_PLATFORM.id].includes(id));assert.ok(fieldDisk.write(1,legacy));
const restored=unstow(fieldDisk.read(1),CAP,e=>def(e?.id)?.kind!=='quest');G.flags=restored.flags;G.credits=restored.credits;rpgLoad(restored.rpgx.rpg);journalLoad(restored.rpgx.journal);
const originalField=JSON.stringify(G.flags.elyndra),originalRelations=JSON.stringify(G.flags.rel),originalItems=JSON.stringify(rpgSave().bag),originalGrants=JSON.stringify(G.flags.granted),legacyCr=G.credits,legacyXP=G.rpg.xp,legacySaves=saved;
assert.ok(!unlocked(fieldIds[0])&&!unlocked(LAGOON_PLATFORM.id));apply(fieldChoices[0][0]);assert.ok(unlocked(fieldIds[0]));assert.ok(fieldDisk.read(1).rpgx.journal.codex.includes(fieldIds[0]));assert.ok(!unlocked(LAGOON_PLATFORM.id));assert.equal(saved,legacySaves+1);
apply(fieldChoices[0][0]);assert.equal(saved,legacySaves+1);apply('Record the lagoon depth');assert.ok(unlocked(LAGOON_PLATFORM.id));assert.ok(fieldDisk.read(1).rpgx.journal.codex.includes(LAGOON_PLATFORM.id));assert.equal(saved,legacySaves+2);apply('Record the lagoon depth');assert.equal(saved,legacySaves+2);
assert.equal(G.credits,legacyCr);assert.equal(G.rpg.xp,legacyXP);assert.equal(JSON.stringify(G.flags.elyndra),originalField);assert.equal(JSON.stringify(G.flags.rel),originalRelations);assert.equal(JSON.stringify(rpgSave().bag),originalItems);assert.equal(JSON.stringify(G.flags.granted),originalGrants);
G.api.save=oldFieldSave;console.log('Elyndra five earned observation Codex entries, exact stored journal, legacy revisit recovery and reward guards passed.');
apply('Talk to Cartographer Ria Lom','File the four regional observations as a public field map');assert.equal(G.flags.elyndra.archipelagoSurvey.reported,true);assert.equal(G.credits,fieldCr+530);assert.equal(G.rpg.xp,fieldXP+195);apply('Talk to Cartographer Ria Lom');assert.ok(!options.some(o=>o.t.includes('File the four')));
const villageCr=G.credits,villageXP=G.rpg.xp;
apply('Talk to Assembly Keeper Nera Sen','Accept the terrace mooring duty');assert.equal(G.flags.elyndra.reefVillage.step,1);
apply('Talk to Instrument Attendant Tovin Arel','File the reading and retain calibration uncertainty');assert.equal(G.flags.elyndra.reefVillage.step,2);
apply('Talk to Kitchen Steward Mira Voss','Share dry lockers with residents and licensed boats');assert.equal(G.flags.elyndra.reefVillage.step,3);
apply('Talk to Assembly Keeper Nera Sen','File the terrace mooring duty');assert.equal(G.flags.elyndra.reefVillage.policy,'shared');assert.equal(G.flags.elyndra.reefVillage.visits,1);assert.equal(G.credits,villageCr+110);assert.equal(G.rpg.xp,villageXP+32);
apply('Talk to Kitchen Steward Mira Voss');assert.match(dialogueText,/shared dry lockers/);apply('Talk to Assembly Keeper Nera Sen');assert.ok(!options.some(o=>o.t==='Accept the terrace mooring duty'));
const {reefVillageAct}=await import('../js/elyndra-reef-village-state.js');let vr=reefVillageAct({},'start',null,20);vr=reefVillageAct(vr,'read','normal',20);vr=reefVillageAct(vr,'decide','reserved',20);vr=reefVillageAct(vr,'file',null,20);assert.equal(vr.policy,'reserved');assert.equal(reefVillageAct(vr,'start',null,20),null);assert.ok(reefVillageAct(vr,'start',null,21));assert.equal(reefVillageAct({},'file',null,20),null);
// The Second Tally extends actual existing contact callbacks with two
// independent evidence steps, a choice, and a single persistent reward.
const {SECOND_TALLY,tallyOrigin,tallyAct,cleanSecondTally,tallyBrief}=await import('../js/elyndra-second-tally.js');
assert.equal(tallyOrigin({convergence:{v:1,done:['cv_elyndra'],picks:{elyndra:'open'}}}),'local','incomplete Convergence record cannot supply precedent');
assert.equal(tallyAct({},'start',null,{observed:false}),null);
assert.equal(cleanSecondTally({step:4,origin:'local',observation:'correction'}).step,2);
for(const origin of ['local','open','sealed'])for(const ending of ['publish','protect']){
 let t=tallyAct({},'start',null,{observed:true,origin});
 assert.equal(t.origin,origin);assert.equal(tallyAct(t,'decide',ending),null);
 assert.equal(tallyAct(t,'read','two'),null);
 t=tallyAct(t,'read','uncertain');t=tallyAct(t,'witness','duplicate');t=tallyAct(t,'decide',ending);
 assert.equal(t.ending,ending);assert.equal(tallyAct(t,'decide',ending),null);
 assert.notEqual(tallyBrief('hall',t),'');
}
const tallyFunds=G.credits,tallyXP=G.rpg.xp;
G.flags.convergence={v:1,done:['cv_arrivals','cv_kharuun','cv_elyndra'],picks:{elyndra:'sealed'},heard:true};
const convergenceBefore=JSON.stringify(G.flags.convergence),archipelagoBefore=JSON.stringify(G.flags.elyndra.archipelagoSurvey),villageBefore=JSON.stringify(G.flags.elyndra.reefVillage);
apply('Talk to Cartographer Ria Lom');assert.match(dialogueText,/kept the observation sealed/);
apply('Talk to Cartographer Ria Lom',SECOND_TALLY.start);assert.equal(G.flags.elyndra.secondTally.origin,'sealed');
assert.equal(p.campaign.objective().title,SECOND_TALLY.title);
apply('Record the lagoon depth',SECOND_TALLY.badReading);assert.equal(G.flags.elyndra.secondTally.step,1);assert.match(dialogueText,/same source tag/);
apply('Record the lagoon depth',SECOND_TALLY.reading.uncertain);assert.equal(G.flags.elyndra.secondTally.step,2);
apply('Talk to Surveyor Ivo Sel',SECOND_TALLY.badWitness);assert.equal(G.flags.elyndra.secondTally.step,2);assert.match(dialogueText,/neither ownership/);
apply('Talk to Surveyor Ivo Sel',SECOND_TALLY.witness.restricted);assert.equal(G.flags.elyndra.secondTally.step,3);
apply('Talk to Assembly Keeper Nera Sen');assert.match(dialogueText,/uncertain interval/);assert.match(dialogueText,/without precise fragment coordinates/);
apply('Talk to Assembly Keeper Nera Sen',SECOND_TALLY.ending.protect);assert.equal(G.flags.elyndra.secondTally.ending,'protect');
assert.equal(G.credits,tallyFunds+180);assert.equal(G.rpg.xp,tallyXP+45);assert.ok(unlocked(SECOND_TALLY.codex.protect));assert.ok(!unlocked(SECOND_TALLY.codex.publish));
assert.equal(G.flags.rel['elyndra-ivo-sel'].seen['second-tally'],1);
apply('Talk to Surveyor Ivo Sel');assert.match(dialogueText,/sensitive fragment coordinates/);
apply('Talk to Cartographer Ria Lom');assert.match(dialogueText,/marked the correction/);assert.ok(!options.some(o=>o.t===SECOND_TALLY.start));
apply('Talk to Assembly Keeper Nera Sen');assert.ok(!options.some(o=>o.t===SECOND_TALLY.ending.protect));assert.equal(G.credits,tallyFunds+180);
assert.equal(JSON.stringify(G.flags.convergence),convergenceBefore);assert.equal(JSON.stringify(G.flags.elyndra.archipelagoSurvey),archipelagoBefore);assert.equal(JSON.stringify(G.flags.elyndra.reefVillage),villageBefore);
const tallySaved=upgrade(JSON.parse(JSON.stringify({v:2,story:1,ship:'kestrel',last:'crownwater',lastZone:ELYNDRA,flags:G.flags})),VEH);
assert.equal(tallySaved.flags.elyndra.secondTally.ending,'protect');assert.equal(tallySaved.flags.elyndra.secondTally.observation,'uncertain');
assert.equal(tallySaved.flags.elyndra.choice,'sealed');assert.ok(tallySaved.flags.convergence.done.includes('cv_elyndra'));
console.log('Second Tally actual callbacks: wrong inference rejected, distinct evidence and policy, once-only reward, Codex and contact memory, independent campaign state, Format-2 save passed.');
const fieldSaved=upgrade(JSON.parse(JSON.stringify({v:2,story:0,ship:'kestrel',last:'crownwater',lastZone:ELYNDRA,flags:G.flags})),VEH);assert.equal(fieldSaved.flags.elyndra.archipelagoSurvey.reported,true);assert.equal(fieldSaved.flags.elyndra.archipelagoSurvey.choices['pelagic-reef-overlook'],'protected');assert.equal(fieldSaved.flags.elyndra.compact.accord,'review');assert.equal(fieldSaved.flags.elyndra.reefVillage.policy,'shared');assert.equal(fieldSaved.flags.elyndra.reefVillage.visits,1);
// PT023: actual mounted surface lifecycle, not a new sky or traffic engine.
{const {ELYNDRA_AIR_ROUTES,elyndraAirRouteClear}=await import('../js/elyndra-air-traffic.js');
 const {spawnShips:nativeSpawn,removeEnts:nativeRemove,updateCombat:nativeTick}=await import('../js/combat.js');
 const oldEnts=G.ents,oldSpawn=G.api.spawnShips,oldRemove=G.api.removeEnts,oldSlow=G.slow,oldMode=G.mode,oldPos=G.player.pos.clone();
 const funds=G.credits,saveCount=saved,originalFlags=JSON.stringify(G.flags);
 G.ents=[];G.api.spawnShips=(...args)=>nativeSpawn(...args).map(e=>(e.mission=true,e));G.api.removeEnts=nativeRemove;G.slow=1;G.mode='foot';
 const crownCam=V3(0,15,0),highCam=V3(0,110,-1000);
 G.player.pos.copy(crownCam);
 assert.equal(ELYNDRA_AIR_ROUTES.length,6);for(const lane of ELYNDRA_AIR_ROUTES)assert.ok(elyndraAirRouteClear(lane),lane.id+' surveyed native terrain and solids');
 const tick=(cam,n=14)=>{G.player.pos.copy(cam);for(let i=0;i<n;i++)p.campaign.update(1,cam);};
 const owned=()=>G.ents.filter(e=>e.kind==='ship'&&e.faction==='civil'&&e.alive&&!e.mission);
 tick(crownCam);const first=owned();assert.equal(first.length,2,'actual mounted coastal surface has two passive public air routes');
 assert.deepEqual(new Set(first.map(e=>e.type)),new Set(['freighter','barge']));assert.ok(first.every(e=>e.passive&&!e.keep&&e.group.parent&&e.dest));
 const referenced=new Set();let draws=0,triangles=0;for(const e of first)e.group.traverse(o=>{if(o.isMesh){draws++;const g=o.geometry;referenced.add(g);triangles+=(g.index?.count??g.attributes.position.count)/3;}});
 const bytes=[...referenced].reduce((n,g)=>n+(g.index?.array.byteLength??0)+Object.values(g.attributes).reduce((x,a)=>x+a.array.byteLength,0),0);
 assert.ok(draws>0&&triangles>0&&bytes>0);assert.ok(G.ents.length<=5);
 let seconds=0;for(let i=0;i<1500&&!first.every(e=>e.arrived);i++){nativeTick(.2);seconds+=.2;}
 assert.ok(first.every(e=>e.arrived&&e.pos.distanceTo(e.dest)<80),'real native flight controllers reach both surface destinations');
 tick(crownCam,26);assert.ok(first.every(e=>!e.alive&&!e.group.parent));assert.equal(owned().length,2,'arrivals replaced within existing two 12-second posting intervals');
 const oldPair=owned();tick(highCam,16);assert.ok(oldPair.every(e=>!e.alive&&!e.group.parent));assert.equal(owned().length,1);assert.equal(owned()[0].type,'shuttle');assert.equal(owned()[0].name,'Skyroot research shuttle');
 const highFlight=owned()[0];let highSeconds=0;G.mode='fly';for(let i=0;i<1500&&!highFlight.arrived;i++){nativeTick(.2);highSeconds+=.2;}assert.ok(highFlight.arrived&&highFlight.pos.distanceTo(highFlight.dest)<80,'actual Skyroot shuttle arrives in atmosphere');
 tick(highCam,14);assert.ok(!highFlight.alive&&!highFlight.group.parent);assert.equal(owned().length,1);const oldSlotFlight=owned()[0];G.flags=JSON.parse(JSON.stringify(G.flags));tick(highCam,1);assert.ok(!oldSlotFlight.alive&&!oldSlotFlight.group.parent,'changing loaded slot retires previous traffic immediately');
 tick(highCam,14);assert.equal(owned().length,1);G.crossing=true;tick(highCam,1);assert.equal(owned().length,0,'crossing releases local traffic');G.crossing=false;tick(highCam,14);assert.equal(owned().length,1);p.refresh();assert.equal(G.ents.length,0,'refresh retires local surface ships');
 // Move from the already verified coastal pair into three underserved
 // regions, keeping suitable passing craft and admitting the local role
 // inside the same two-actor budget, with actual controller arrivals.
 const extraRegions=[
  [V3(-670,16,-460),'Verdant Reach conservation observer','shuttle'],
  [V3(670,6,-440),'Shattered Coast licensed salvage freighter','freighter'],
  [V3(-730,18,570),'Silent Basin site survey shuttle','shuttle']
 ],extraEvidence=[];
 let localPeak=0;
 for(const [cam,name,type] of extraRegions){
  tick(crownCam,26);assert.equal(owned().length,2);
  const previous=owned();tick(cam,26);
  const craft=owned().find(e=>e.name===name);assert.ok(craft&&craft.type===type&&craft.passive&&!craft.mission&&!craft.keep&&craft.group.parent,'regional native role appears on ordinary proximity transition: '+name);
  assert.ok(previous.some(e=>!e.alive&&!e.group.parent),'old distant route released on regional transition');localPeak=Math.max(localPeak,owned().length);
  let elapsed=0,meshDraws=0,pairTriangles=0;const geo=new Set();
  for(const e of owned())e.group.traverse(o=>{if(o.isMesh){meshDraws++;geo.add(o.geometry);pairTriangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;}});
  const pairBytes=[...geo].reduce((n,g)=>n+(g.index?.array.byteLength??0)+Object.values(g.attributes).reduce((x,a)=>x+a.array.byteLength,0),0),r=VEH[type].r+4;
  for(let i=0;i<1500&&!craft.arrived;i++){
   nativeTick(.2);elapsed+=.2;assert.ok(owned().length<=2);
   const pt=craft.pos;assert.equal(solid(pt.x,pt.y,pt.z,r,r).length,0,'actual regional AI aircraft clears authored solids');
   for(const [x,z] of [[0,0],[r,0],[-r,0],[0,r],[0,-r]])assert.ok(pt.y>groundHeight(pt.x+x,pt.z+z)+r,'actual regional AI aircraft clears terrain');
  }
  assert.ok(craft.arrived&&craft.pos.distanceTo(craft.dest)<80,'actual controller completes '+name);
  tick(cam,40);assert.ok(!craft.alive&&!craft.group.parent,'arrived regional craft detached');
  assert.ok(owned().some(e=>e.name===name&&e!==craft),'regional role replenishes: '+name);localPeak=Math.max(localPeak,owned().length);
  extraEvidence.push({name,type,seconds:elapsed,active:owned().length,pairDraws:meshDraws,pairTriangles,pairBytes});p.refresh();assert.equal(G.ents.length,0);
 }
 assert.equal(localPeak,2);console.log('Additional Elyndra regional air routes',JSON.stringify({extraEvidence,localPeak}));
 const foreigners=G.api.spawnShips('shuttle','civil',4,V3(0,500,0),{spread:0,passive:true});foreigners.forEach(e=>e.mission=true);
 tick(crownCam,20);assert.equal(G.ents.length,5);assert.equal(owned().length,1,'respects global civilian cap alongside unrelated actors');
 p.unload();assert.equal(G.handles.length,0);assert.deepEqual(G.ents,foreigners,'surface unload removes only its local traffic');nativeRemove(foreigners);assert.equal(G.ents.length,0);
 G.ents=oldEnts;G.api.spawnShips=oldSpawn;G.api.removeEnts=oldRemove;G.slow=oldSlow;G.mode=oldMode;G.player.pos.copy(oldPos);
 assert.equal(G.credits,funds);assert.equal(saved,saveCount);assert.equal(JSON.stringify(G.flags),originalFlags);
 console.log('Elyndra native air routes',JSON.stringify({lanes:ELYNDRA_AIR_ROUTES.length,peakLocal:2,peakGlobal:5,draws,triangles,referencedBytes:bytes,coastalArrivalSeconds:seconds,highlandArrivalSeconds:highSeconds}));
}
p.unload();assert.equal(G.handles.length,0);assert.equal(G.vehicles.length,0);assert.equal(crown.people.length,0);assert.equal(portTown.people.length,0);for(const town of quietTowns){assert.equal(town.people.length,0);assert.equal(town.links.length,0);}
const loaded=upgrade(JSON.parse(JSON.stringify({v:2,story:0,ship:'kestrel',last:'crownwater',lastZone:ELYNDRA,flags:G.flags})),VEH);assert.equal(loaded.flags.elyndra.step,7);assert.equal(loaded.flags.elyndra.choice,'sealed');assert.equal(loaded.lastZone,ELYNDRA);assert.equal(loaded.flags.hush,false);G.flags=loaded.flags;
p.load();assert.equal(G.handles.length,84);/* 60 plus Emberstrand: 18 places and 6 residents */assert.equal(p.campaign.objective(),null);G.mode='foot';G.zone=ELYNDRA;G.player.alive=true;apply('Inspect the public sorting counter');const disposedSorting=options.find(o=>o.t==='Browse the shared Shattered Coast supply register');assert.ok(disposedSorting);const previousShop=shop;p.unload();assert.equal(G.handles.length,0);disposedSorting.f();assert.equal(shop,previousShop,'old sorting callback cannot open after scene disposal');
assert.equal(p.landable(1300,1300,groundHeight(1300,1300)),false);assert.equal(p.landable(0,0,8),true);
console.log('Additional coastal shift callback, daily and relationship save guards, all four furnished annex routes and approved assets passed.');
console.log('Actual charter callbacks, local reward, companion, residence, merchants, unload/reload and format-2 recovery passed.');
// The registered orbital dispatcher uses the ordinary shared ledger but is
// peaceful: approach, recover when slow, return to a physical dock; no extra actors.
const {operationStage}=await import('../js/orbital-ledger.js');
G.zone=EORBIT;G.mode='foot';G.player.pos.set(0,0,0);G.api.removeEnts=noop;G.api.dockedAt=()=>G.docked;G.api.spawnShips=()=>{throw Error('Science contract unexpectedly spawned combat');};
for(const pl of G.places.filter(q=>q.zone===EORBIT)){const q=pl.spots.spawn;assert.equal(groundAt(q.x,q.y+.5,q.z),q.y);assert.equal(solid(q.x,q.y+1,q.z,.32,.75).length,0);}
// Both public tender hangars use the standard model-mouth pedestrian
// protection. Simulate normal side egress and gravity toward the mouth;
// native flight spheres must still pass through the same volume.
const {pushOut}=await import('../js/world.js');
const {dockDecision,orbitalFootDeck}=await import('../js/orbit-facilities.js');
const publicDocks=G.places.filter(q=>q.zone===EORBIT&&['open-water-station','chart-assembly'].includes(q.id));
assert.equal(publicDocks.length,2);
for(const place of publicDocks){
 const center=place.cap.pos,pad=place.pads[0],hull=VEH.kestrel,side=hull.r*.5+1.4;
 assert.deepEqual(place.pads.map(q=>[q.x-center.x,q.z-center.z]),[[0,40],[-24,35],[24,35]]);
 assert.ok(dockDecision(place,{zone:EORBIT}).ok);
 for(const q of place.pads){assert.equal(groundAt(q.x,q.y+.5,q.z),q.y);assert.equal(solid(q.x,q.y+1,q.z,.32,.75).length,0);}
 const field=place.boxes.filter(q=>q.foot);
 assert.equal(field.length,1);assert.equal(field[0].z0,place.mouth.z);assert.equal(field[0].z1,place.mouth.z+1.4);
 assert.equal(field[0].x0,center.x-44);assert.equal(field[0].x1,center.x+44);
 for(const x of [pad.x-side,place.pads[1].x-side,place.pads[2].x-side]){
  const exit=V3(x,groundAt(x,pad.y+hull.rest+1,pad.z)+.05,pad.z);
  const body={p:exit.clone(),v:V3(),w:.35,h:1.72,ground:true};
  let wall=false,minY=body.p.y;
  for(let i=0;i<600;i++){
   body.v.x=0;body.v.z=5;body.v.y=Math.max(-42,body.v.y-22/60);moveBody(body,1/60);
   minY=Math.min(minY,body.p.y);wall||=body.wall;
   assert.ok(body.p.z<place.mouth.z,'pedestrian cannot walk through hangar field');
   const deck=orbitalFootDeck(EORBIT,place,null);assert.ok(body.p.y>=deck.y-.1,'no fall below deck or recovery threshold');
  }
  assert.ok(wall&&body.ground&&Math.abs(body.p.z-(place.mouth.z-.351))<.01);
  assert.ok(minY>=place.y-.1);
 }
 // Sphere collision explicitly ignores the pedestrian field. Native
 // Kestrel-sized sphere at the centreline passes from inside to outside.
 for(let z=place.mouth.z-10;z<=place.mouth.z+10;z+=2){
  const point=V3(place.mouth.x,place.y+12,z),before=point.clone();
  assert.equal(pushOut(point,hull.r),null,'flight approach must not be obstructed');
  assert.ok(point.equals(before));
 }
 const chart=orb.chart().places.find(q=>q.id===place.id);
 assert.ok(chart?.arrival);assert.equal(chart.arrival.z,place.mouth.z+950);
 console.log('Elyndra native hangar foot-field',place.id,JSON.stringify({mouth:place.mouth.z-center.z,maxFoot:64.649,walkSeconds:10,flightSamples:11}));
}

orb.load();orb.refresh();
const observatory=G.places.find(q=>q.id==='open-water-station'&&q.zone===EORBIT),pad=observatory.pads[0],center=observatory.cap.pos;
assert.deepEqual(observatory.pads.map(q=>[q.x-center.x,q.z-center.z]),[[0,40],[-24,35],[24,35]]);
const officeHandle=()=>G.handles.find(h=>h.label.includes('dispatch')||h.label==='Turn in the manifest');
let office=officeHandle();assert.ok(office);
const positionCheck=()=>{
 assert.deepEqual([office.pos.x-center.x,office.pos.y,office.pos.z-center.z],[-10,observatory.y,25]);
 assert.equal(G.handles.filter(h=>h.pos.equals(office.pos)).length,1,'one relocated dispatch');
 assert.ok(!G.handles.some(h=>h.pos.x===center.x-6&&h.pos.z===center.z-59),'no stale old dispatch');
};
positionCheck();

// Chart Assembly's advertised public archive is independently reachable
// before accepting Ocean Drift and uses only existing earned prospect state.
const {CHART_ARCHIVE_ROW,CHART_SUPPLY_ROW}=await import('../js/elyndra-orbit.js');
const archiveId='chart-assembly-comparison',archivePlace=G.places.find(q=>q.zone===EORBIT&&q.id==='chart-assembly');
const archiveHandle=()=>G.handles.find(h=>h.label==='Read Chart Assembly public archive');
const archiveCenter=archivePlace.cap.pos,archivePad=archivePlace.pads[0],archiveHull=VEH.kestrel;
const archiveExit=V3(archivePad.x-archiveHull.r*.5-1.4,archivePad.y+.05,archivePad.z);
const archiveHalf=archiveHull.half??[archiveHull.r*.27,archiveHull.r*.7],archiveParked={x0:archivePad.x-archiveHalf[0],x1:archivePad.x+archiveHalf[0],y0:archivePad.y,y1:archivePad.y+archiveHull.rest+.5,z0:archivePad.z-archiveHalf[1],z1:archivePad.z+archiveHalf[1]};
const unparkArchive=addProvider(EORBIT,(x,z,r,out)=>{if(archiveParked.x1>x-r&&archiveParked.x0<x+r&&archiveParked.z1>z-r&&archiveParked.z0<z+r)out.push(archiveParked);});
function archiveWalk(start,target,radius=0){
 const body={p:start.clone(),v:V3(),w:.35,h:1.72,ground:true};let distance=0,time=0;
 for(let i=0;i<5000;i++){
  const dx=target.x-body.p.x,dz=target.z-body.p.z,rem=Math.hypot(dx,dz);if(rem<Math.max(.15,radius))return{body,distance,time};
  const dt=Math.min(.05,rem/5),prior=body.p.clone();body.v.set(dx/rem*5,-.2,dz/rem*5);moveBody(body,dt);
  distance+=Math.hypot(body.p.x-prior.x,body.p.z-prior.z);time+=dt;assert.ok(Math.abs(body.p.y-archivePlace.y)<.6);
 }
 assert.fail('blocked archive route');
}
const archiveContact=archiveHandle();
assert.ok(archiveContact);assert.equal(G.handles.filter(h=>h.label===archiveContact.label).length,1);
assert.deepEqual([archiveContact.pos.x-archiveCenter.x,archiveContact.pos.y,archiveContact.pos.z-archiveCenter.z],[-15,archivePlace.y,18]);
const archiveArrival=archiveWalk(archiveExit,archiveContact.pos,3),archiveReturn=archiveWalk(archiveArrival.body.p,archiveExit);
assert.ok(archiveArrival.distance<=21.3&&archiveArrival.time<=4.26&&archiveReturn.distance<=21.3&&archiveReturn.time<=4.26);
const archiveX=CHART_ARCHIVE_ROW.at[0],archiveZ=CHART_ARCHIVE_ROW.at[1],archiveY=CHART_ARCHIVE_ROW.y;
const archiveBox=q=>q.x0===archiveX-.7&&q.x1===archiveX+.7&&q.y0===archiveY&&q.y1===archiveY+1.4&&q.z0===archiveZ-.262&&q.z1===archiveZ+.366;
assert.equal(archivePlace.boxes.filter(archiveBox).length,1);
let archiveSamples=0;
for(let dx=-.75;dx<=.75;dx+=.125)for(let dz=-.3;dz<=.4+.001;dz+=.1){
 const x=archiveX+dx,z=archiveZ+dz;archiveSamples++;
 assert.equal(groundAt(x,archiveY+.5,z),archiveY);
 assert.ok(!solid(x,archiveY+.7,z,.25,.69).some(q=>q.y1>archiveY+.03&&!archiveBox(q)));
}
assert.equal(archiveSamples,104);
assert.ok(archivePlace.cap.group.getObjectByName('Chart Assembly archive fallback').visible);
const archiveBefore=saved,archiveCredits=G.credits,archiveXp=G.rpg.xp;
G.player.pos.copy(archiveArrival.body.p).y+=1.1;G.docked='open-water-station';options=[];
archiveContact.f();assert.equal(options.length,0,'cannot use the archive from another ship');G.docked='chart-assembly';
archiveContact.f();assert.equal(operationStage(G.flags,EORBIT,'ocean-drift'),0);
assert.ok(options.some(o=>o.t==='Mark Cloud Reading'));assert.ok(options.some(o=>o.t==='Mark Reef Lens'));assert.ok(!options.some(o=>o.t==='File the independent comparison'));
const staleMark=options.find(o=>o.t==='Mark Cloud Reading').f;G.docked='open-water-station';const oldWaypoint=G.waypoint;staleMark();assert.equal(G.waypoint,oldWaypoint);G.docked='chart-assembly';
archiveContact.f();options.find(o=>o.t==='Mark Cloud Reading').f();
assert.equal(G.waypoint.zone,EORBIT);assert.equal(G.waypoint.label,'Cloud Reading');assert.ok(G.waypoint.pos.equals(orb.chart().places.find(q=>q.id==='cloud-reading').p));
assert.equal(saved,archiveBefore);assert.equal(G.credits,archiveCredits);assert.equal(G.rpg.xp,archiveXp);assert.ok(!unlocked(archiveId));
// Chart Assembly's existing supply service uses the opposite arrival corner,
// matching the new registered Zenith module's native collider and shop spot.
const chartSupply=G.handles.find(h=>h.label==='Browse Chart Assembly Supply'),chartMerchant=merchant('chart-assembly-supply');
assert.ok(chartSupply&&chartMerchant);assert.deepEqual(chartMerchant.spot,chartSupply.pos.toArray());
assert.deepEqual([chartSupply.pos.x-archiveCenter.x,chartSupply.pos.y,chartSupply.pos.z-archiveCenter.z],[14,archivePlace.y,18]);
assert.deepEqual(chartMerchant.stock,[['repair_kit',5],['shield_cell',3],['boost_charge',4],['circuit',6]]);
assert.deepEqual(chartMerchant.services,['repair','craft']);assert.equal(chartMerchant.purse,1400);
assert.equal(G.handles.filter(h=>h.label===chartSupply.label).length,1);
assert.ok(!G.handles.some(h=>h.pos.x===archiveCenter.x+8&&h.pos.z===archiveCenter.z-59),'no stale old service handle');
const [supplyX,supplyZ]=CHART_SUPPLY_ROW.at,supplyY=CHART_SUPPLY_ROW.y;
const supplyBox=q=>q.x0===supplyX-4.5&&q.x1===supplyX+4.5&&q.y0===supplyY&&q.y1===supplyY+4&&q.z0===supplyZ-2&&q.z1===supplyZ+1.1;
assert.equal(archivePlace.boxes.filter(supplyBox).length,1);assert.ok(archivePlace.cap.group.getObjectByName('Chart Assembly supply fallback').visible);
let supplySamples=0;
for(let dx=-4.5;dx<=4.5;dx+=.5)for(let dz=-2;dz<=1.1;dz+=.5){
 const x=supplyX+dx,z=supplyZ+dz;supplySamples++;assert.equal(groundAt(x,supplyY+.2,z),supplyY);
 const solids=solid(x,supplyY+.5,z,.25,.49);
 assert.ok(solids.some(supplyBox));assert.ok(!solids.some(q=>q.y1>supplyY+.03&&!supplyBox(q)),'registered retail envelope has no overlap');
}
assert.equal(supplySamples,133);
const walkThrough=(start,parts,r=3)=>{let point=start,distance=0,time=0;for(let i=0;i<parts.length;i++){const [x,z]=parts[i],w=archiveWalk(point,V3(archiveCenter.x+x,archivePlace.y,archiveCenter.z+z),i===parts.length-1?r:0);point=w.body.p;distance+=w.distance;time+=w.time;}return{point,distance,time};};
const oldWay=walkThrough(archiveExit,[[-8,24],[0,20],[0,-46],[0,-59],[8,-59]]);
const newWay=walkThrough(archiveExit,[[-8,24],[14,18]]);
const returnWay=walkThrough(newWay.point,[[-8,24],[archiveExit.x-archiveCenter.x,archiveExit.z-archiveCenter.z]],0);
assert.ok(oldWay.distance>100&&newWay.distance<37&&returnWay.distance<37&&newWay.distance<oldWay.distance*.35);
G.player.pos.copy(newWay.point).y+=1.1;G.docked='open-water-station';shop=null;chartSupply.f();assert.equal(shop,null,'not on Chart Assembly');
G.docked='chart-assembly';chartSupply.f();assert.equal(shop,'chart-assembly-supply');
const {listing,buy}=await import('../js/commerce.js'),{itemCount}=await import('../js/rpg.js');
const quote=listing(shop).find(q=>q.id==='repair_kit'),supplyFunds=G.credits,supplyItems=itemCount('repair_kit');assert.ok(quote?.ok);
const gotBefore=G.flags.merch?.[shop]?.got?.[quote.key]??0,receipt=buy(shop,quote.key,1);assert.ok(receipt.ok);
assert.equal(G.credits,supplyFunds-receipt.total);assert.equal(itemCount('repair_kit'),supplyItems+1);assert.equal(G.flags.merch[shop].got[quote.key],gotBefore+1);
assert.ok(fieldDisk.write(2,stow({v:2,story:1,ship:'kestrel',last:'chart-assembly',lastZone:EORBIT,credits:G.credits,flags:G.flags,rpgx:{rpg:rpgSave(),journal:journalSave()}})));
const supplySave=unstow(fieldDisk.read(2),CAP,e=>def(e?.id)?.kind!=='quest');G.flags=supplySave.flags;G.credits=supplySave.credits;rpgLoad(supplySave.rpgx.rpg);journalLoad(supplySave.rpgx.journal);
assert.equal(supplySave.last,'chart-assembly');assert.equal(G.flags.merch[shop].got[quote.key],gotBefore+1);assert.equal(G.credits,supplyFunds-receipt.total);assert.equal(itemCount('repair_kit'),supplyItems+1);
console.log('Chart Assembly retail native walker',JSON.stringify({before:[oldWay.distance,oldWay.time],after:[newWay.distance,newWay.time],return:[returnWay.distance,returnWay.time],supplySamples}));
unparkArchive();
console.log('Chart Assembly native archive walker',JSON.stringify({walk:[archiveArrival.distance,archiveArrival.time],return:[archiveReturn.distance,archiveReturn.time],footprintSamples:archiveSamples}));
// This native walker uses the same first side exit formula and parked
// Kestrel footprint as leave(). Nominal 5m/s simulation, not browser timing.
const D=VEH.kestrel,R=D.r*.5+1.4;
const exit=V3(pad.x-R,groundAt(pad.x-R,pad.y+D.rest+1,pad.z)+.05,pad.z);
assert.ok(Math.abs(exit.y-pad.y)<.1);assert.equal(solid(exit.x,exit.y+1.3,exit.z,.4,.8).filter(q=>!q.foot).length,0);
const half=D.half??[D.r*.27,D.r*.7],parked={x0:pad.x-half[0],x1:pad.x+half[0],y0:pad.y,y1:pad.y+D.rest+.5,z0:pad.z-half[1],z1:pad.z+half[1]};
const removeParked=addProvider(EORBIT,(x,z,r,out)=>{if(parked.x1>x-r&&parked.x0<x+r&&parked.z1>z-r&&parked.z0<z+r)out.push(parked);});
function stationWalk(start,points,radius=0){
 const body={p:start.clone(),v:V3(),w:.35,h:1.72,ground:true};let distance=0,time=0;
 for(let k=0;k<points.length;k++){
  const [x,z]=points[k],target=V3(center.x+x,observatory.y,center.z+z),r=k===points.length-1?radius:0;
  for(let i=0;i<5000;i++){
   const dx=target.x-body.p.x,dz=target.z-body.p.z,rem=Math.hypot(dx,dz);if(rem<Math.max(.15,r))break;
   const dt=Math.min(.05,rem/5),prior=body.p.clone();body.v.set(dx/rem*5,-.2,dz/rem*5);moveBody(body,dt);
   time+=dt;distance+=Math.hypot(body.p.x-prior.x,body.p.z-prior.z);
   assert.ok(Math.abs(body.p.y-observatory.y)<.6&&i<4999,'clear grounded observatory route');
  }
 }
 return{body,distance,time};
}
// Existing dispatch console retains original non-solid semantics; the
// full visual footprint fits a clear patch of native flooring.
let sampleCount=0;
for(let x=-11.05;x<=-8.95+.001;x+=.25)for(let z=22.4;z<=23+.001;z+=.2){
 sampleCount++;assert.equal(groundAt(center.x+x,observatory.y+1,center.z+z),observatory.y);
 assert.ok(!solid(center.x+x,observatory.y+.7,center.z+z,.25,.69).some(b=>b.y1>observatory.y+.03),'dispatch console does not intersect existing solid geometry');
}
assert.equal(sampleCount,36);
const approach=stationWalk(exit,[[-10,25]],3);assert.ok(approach.distance<=13.1&&approach.time<=2.62);
const exitPoint=[exit.x-center.x,exit.z-center.z],returnRoute=stationWalk(approach.body.p,[exitPoint]);assert.ok(returnRoute.distance<=13.1&&returnRoute.time<=2.62);
G.docked='open-water-station';G.player.pos.copy(approach.body.p).y+=1.1;
const dispatchSaved=saved;office.f();assert.equal(operationStage(G.flags,EORBIT,'ocean-drift'),1);assert.equal(saved,dispatchSaved+1);
const dispatchReload=()=>upgrade(JSON.parse(JSON.stringify({v:2,story:1,ship:'kestrel',last:'open-water-station',lastZone:EORBIT,flags:G.flags})),VEH).flags;
G.flags=dispatchReload();assert.equal(operationStage(G.flags,EORBIT,'ocean-drift'),1);
orb.unload();assert.equal(G.handles.length,0);orb.load();orb.refresh();office=officeHandle();positionCheck();
const currentDeskPos=G.player.pos.clone(),currentDock=G.docked;G.docked='chart-assembly';G.player.pos.copy(chartSupply.pos);shop=null;chartSupply.f();assert.equal(shop,null,'retired store callback cannot open after remount');G.docked=currentDock;G.player.pos.copy(currentDeskPos);
const supply=G.handles.find(h=>h.label==='Browse Open Water Observatory Supply');
assert.deepEqual([supply.pos.x-center.x,supply.pos.z-center.z],[8,-59]);
const rearRoute=stationWalk(exit,[[0,-3],[0,-46],[0,-59],[8,-59]],3);assert.ok(rearRoute.distance<105);
G.player.pos.copy(rearRoute.body.p).y+=1.1;supply.f();assert.equal(shop,'open-water-station-supply');
assert.ok(G.handles.some(h=>h.label==='Browse Chart Assembly Supply'));
console.log('Open Water native dispatch walker',JSON.stringify({outgoing:[approach.distance,approach.time],return:[returnRoute.distance,returnRoute.time],rearSupply:rearRoute.distance,footprint:sampleCount}));
const sec=orb.chart().places.find(x=>x.id==='ocean-drift');G.mode='fly';G.veh={D:{space:true},zone:EORBIT,pos:sec.p.clone(),vel:V3()};G.player.pos.copy(sec.p);orb.update(.1,G.player.pos);assert.equal(operationStage(G.flags,EORBIT,'ocean-drift'),2);const recover=G.handles.find(h=>h.label==='Recover the manifest');assert.ok(recover);G.veh.vel.x=50;recover.f();assert.equal(operationStage(G.flags,EORBIT,'ocean-drift'),2);G.veh.vel.x=0;recover.f();assert.equal(operationStage(G.flags,EORBIT,'ocean-drift'),3);
G.mode='foot';G.player.pos.copy(approach.body.p).y+=1.1;const before=G.credits;office.f();office.f();assert.equal(G.credits,before+540);assert.equal(operationStage(G.flags,EORBIT,'ocean-drift'),4);G.flags=dispatchReload();assert.equal(operationStage(G.flags,EORBIT,'ocean-drift'),4);office.f();assert.equal(G.credits,before+540);removeParked();

// Earn each existing prospect through its original ordinary interaction.
// The new archive is read-only until both records exist; no new rewards
// or contract gating, only an explicit once-only journal comparison.
for(const [i,id] of ['cloud-reading','reef-lens'].entries()){
 const point=orb.chart().places.find(q=>q.id===id);
 G.mode='fly';G.veh={D:{space:true},zone:EORBIT,pos:point.p.clone(),vel:V3(50,0,0)};G.player.pos.copy(point.p);orb.update(.1,G.player.pos);
 const h=G.handles.find(q=>q.pos.equals(point.p));assert.ok(h);h.f();assert.equal(operationStage(G.flags,EORBIT,id),0,'too-fast reading still rejected');
 G.veh.vel.set(0,0,0);h.f();assert.equal(operationStage(G.flags,EORBIT,id),4);
 G.mode='foot';G.docked='chart-assembly';G.player.pos.copy(archiveArrival.body.p).y+=1.1;archiveHandle().f();
 assert.equal(options.some(q=>q.t==='File the independent comparison'),i===1);
 assert.ok(!options.some(q=>q.t==='Mark '+point.name));
}
const fileComparison=options.find(q=>q.t==='File the independent comparison').f;
const compareBefore=saved,compareCredits=G.credits,compareXp=G.rpg.xp;
G.mode='fly';fileComparison();assert.equal(saved,compareBefore);assert.ok(!unlocked(archiveId));G.mode='foot';
fileComparison();fileComparison();assert.equal(saved,compareBefore+1);assert.equal(G.credits,compareCredits);assert.equal(G.rpg.xp,compareXp);assert.ok(unlocked(archiveId));
assert.ok(!options.some(q=>q.t==='File the independent comparison'));
const archiveSnapshot=stow({v:2,story:1,ship:'kestrel',last:'chart-assembly',lastZone:EORBIT,credits:G.credits,flags:G.flags,rpgx:{rpg:rpgSave(),journal:journalSave()}});
assert.ok(fieldDisk.write(2,archiveSnapshot));const archiveSaved=unstow(fieldDisk.read(2),CAP,e=>def(e?.id)?.kind!=='quest');
G.flags=archiveSaved.flags;G.credits=archiveSaved.credits;rpgLoad(archiveSaved.rpgx.rpg);journalLoad(archiveSaved.rpgx.journal);
assert.equal(archiveSaved.last,'chart-assembly');assert.equal(operationStage(G.flags,EORBIT,'ocean-drift'),4);
assert.ok(unlocked(archiveId));archiveHandle().f();assert.equal(saved,compareBefore+1);assert.ok(!options.some(q=>q.t==='File the independent comparison'));
assert.equal(G.credits,compareCredits);assert.equal(G.rpg.xp,compareXp);
// Actual native ship AI and meshes, with the same mission-tagging wrapper
// and stale civilian input array used by main's shared ambient pass.
const {spawnShips:spawnNative,removeEnts:removeNative,updateCombat}=await import('../js/combat.js');
const oldEntities=G.ents,oldSpawn=G.api.spawnShips,oldRemove=G.api.removeEnts,oldSlow=G.slow;
const ambientFlags=JSON.stringify(G.flags),ambientFunds=G.credits,ambientSaves=saved;
G.ents=[];G.slow=1;G.mode='fly';G.docked=null;G.player.pos.copy(observatory.pos);
G.api.spawnShips=(...args)=>spawnNative(...args).map(e=>(e.mission=true,e));
G.api.removeEnts=removeNative;
const fill=()=>{for(let i=0;i<10;i++)orb.ambient(G.player.pos,[...G.ents]);assert.equal(G.ents.length,4,'four-civilian cap');};
const ambientCiv=()=>G.ents.filter(e=>e.faction==='civil'&&e.kind==='ship');
fill();const firstWave=ambientCiv();assert.equal(firstWave.length,4);
assert.ok(firstWave.every(e=>e.passive&&!e.mission&&e.dest&&e.group.parent),'native civilians must not retain default mission ownership');
assert.deepEqual(new Set(firstWave.map(e=>e.type)),new Set(['freighter','shuttle','barge']));
assert.equal(new Set(firstWave.map(e=>e.name)).size,4);assert.equal(new Set(firstWave.map(e=>e.pos.y)).size,4);
const sourceNames=new Set(firstWave.map(e=>e.name)),hullBounds=new Map();
for(const e of firstWave){
 hullBounds.set(e.type,new THREE.Box3().setFromObject(e.group).getSize(V3()).toArray().map(v=>Math.round(v)).join(','));
 for(let n=0;n<=12;n++){const p=e.pos.clone().lerp(e.dest,n/12);assert.equal(solid(p.x,p.y,p.z,e.r,e.r).length,0,'native ambient lane clears orbital solids');}
}
assert.equal(new Set(hullBounds.values()).size,3,'three existing visibly different hull envelopes');
let flightSeconds=0;
for(let i=0;i<1400&&!firstWave.every(e=>e.arrived);i++){updateCombat(.2);flightSeconds+=.2;}
assert.ok(firstWave.every(e=>e.arrived&&e.pos.distanceTo(e.dest)<80),'all four real passive ship controllers reach their destinations');
const staleCiv=[...ambientCiv()];orb.ambient(G.player.pos,staleCiv);
assert.ok(firstWave.every(e=>!e.alive&&!e.group.parent),'arrivals left in the local registry are retired');assert.equal(G.ents.length,1,'retired slots replenish even with a stale civilian snapshot');
fill();const secondWave=[...ambientCiv()];
for(let i=0;i<1400&&!secondWave.every(e=>e.arrived);i++)updateCombat(.2);
assert.ok(secondWave.every(e=>e.arrived));
const staleAfterMain=[...ambientCiv()];for(const e of staleAfterMain)if(e.arrived&&!e.mission)removeNative([e]);
orb.ambient(G.player.pos,staleAfterMain);assert.equal(G.ents.length,1,'shared ambient cleanup also frees the slot immediately');fill();
orb.refresh();assert.equal(G.ents.length,0,'refresh retires all local native civilians');
G.player.pos.copy(archivePlace.pos);fill();
assert.ok(ambientCiv().every(e=>!sourceNames.has(e.name)),'Chart Assembly has different civilian route labels');
assert.deepEqual(new Set(ambientCiv().map(e=>e.type)),new Set(['freighter','shuttle','barge']));
orb.refresh();assert.equal(G.ents.length,0);
const foreign=G.api.spawnShips('shuttle','civil',1,G.player.pos.clone().add(V3(0,700,900)),{spread:0,passive:true})[0];
foreign.arrived=true;fill();assert.ok(foreign.alive&&foreign.mission,'another system’s mission actor counts toward cap and is not retired');
orb.unload();assert.equal(G.handles.length,0);assert.deepEqual(G.ents,[foreign],'unload removes only Elyndra-owned traffic');removeNative([foreign]);assert.equal(G.ents.length,0);
orb.ambient(G.player.pos,[]);assert.equal(G.ents.length,0,'unloaded orbit cannot spawn traffic');
G.ents=oldEntities;G.api.spawnShips=oldSpawn;G.api.removeEnts=oldRemove;G.slow=oldSlow;
assert.equal(JSON.stringify(G.flags),ambientFlags);assert.equal(G.credits,ambientFunds);assert.equal(saved,ambientSaves);
console.log('Elyndra native civilian lanes',JSON.stringify({hullTypes:[...hullBounds.keys()],firstWaveTravelSeconds:flightSeconds,peak:4}));
// The actual catalog model IDs all decode in bounded local acquisition windows.
const {readFile}=await import('node:fs/promises');const {createAssetLibrary}=await import('../js/asset-library.js');const {props}=await import('../js/elyndra.js');const base=new URL('../',import.meta.url);const lib=createAssetLibrary({root:new URL('https://fixture.invalid/'),fetcher:async u=>{const file=await readFile(new URL(u.pathname.slice(1),base));return{ok:true,json:async()=>JSON.parse(file.toString()),arrayBuffer:async()=>file.buffer.slice(file.byteOffset,file.byteOffset+file.byteLength)};}});
const {COASTAL_PROPS,CINDER_PROPS}=await import('../js/elyndra.js'),{ARCHIPELAGO_PROPS}=await import('../js/elyndra-archipelago-scene.js');for(const q of [...props,...COASTAL_PROPS,...CINDER_PROPS,...ARCHIPELAGO_PROPS,...CONSERVATION_PROPS]){const lease=await lib.get(q.id);assert.ok(lease.triangles<10000);lease.release();assert.equal(lib.usage().bytes,0);}
const staffRoot=new THREE.Group(),{createCoastalShift}=await import('../js/elyndra-shift.js'),staff=createCoastalShift(staffRoot);assert.equal(staffRoot.children.length,0);staff.update(.15,V3(59,8,122));assert.ok(staffRoot.children.length>0&&staffRoot.children.length<=2);staff.update(.15,V3(-700,18,673));assert.equal(staffRoot.children.length,0);staff.update(.15,V3(131,8,158));assert.ok(staffRoot.children.length>0&&staffRoot.children.length<=2);staff.dispose();assert.equal(staffRoot.children.length,0);assert.equal(G.handles.length,0);
const {acquireRegional}=await import('../js/asset-library.js');
const {ELYNDRA_VARIANTS,ELYNDRA_SURFACE_VARIANTS}=await import('../js/regional-asset-variants.js');

// Use the same registered row and actual orbitDressing path with the
// fixture's local licensed GLB resolver; verify native mount and eviction.
const {orbitDressing:makeArchiveDressing}=await import('../js/orbit-dressing.js');
const archiveAcquire=acquireRegional(ELYNDRA_VARIANTS,lib.get,{listing:lib.listing});
// A quality tier keeps its family's regional finish, as acquireRegional does.
const {ASSET_QUALITY:tiers}=await import('../js/asset-quality.js'),familyOf=id=>Object.keys(tiers).find(k=>[tiers[k].medium,tiers[k].high].includes(id))??id;
const archiveNative=makeArchiveDressing(EORBIT,[CHART_ARCHIVE_ROW,CHART_SUPPLY_ROW],{acquire:async id=>{const l=await archiveAcquire(id);assert.equal(l.variant.id,ELYNDRA_VARIANTS[familyOf(id)]);l.scene.userData.testVariant=l.variant.id;return l;},manifest:lib.listing});
archiveNative.load();archiveNative.update(.1,V3((archiveX+supplyX)/2,archiveY,(archiveZ+supplyZ)/2));assert.equal(await archiveNative.placed.ready,2);
const actualArchive=archiveNative.placed.group.children.find(o=>o.userData.placementId==='command-console'),actualSupply=archiveNative.placed.group.children.find(o=>o.userData.placementId==='zenith-retail-counter');assert.ok(actualArchive&&actualSupply);assert.deepEqual(actualArchive.position.toArray(),[archiveX,archiveY,archiveZ]);assert.deepEqual(actualSupply.position.toArray(),[supplyX,supplyY,supplyZ]);assert.equal(actualSupply.userData.testVariant,ELYNDRA_VARIANTS['zenith-retail-counter']);
const supplyBounds=new THREE.Box3().setFromObject(actualSupply);assert.ok(supplyBounds.min.x>=supplyX-4.5001&&supplyBounds.max.x<=supplyX+4.5001&&supplyBounds.min.y>=supplyY-.0001&&supplyBounds.max.y<=supplyY+4.0001&&supplyBounds.min.z>=supplyZ-2.0001&&supplyBounds.max.z<=supplyZ+1.1001);
const supplyManifest=(await lib.listing()).find(a=>a.id==='zenith-retail-counter');assert.deepEqual([supplyManifest.triangles,supplyManifest.draws,supplyManifest.bytes],[810,3,16536]);assert.ok(lib.usage().bytes>0);
archiveNative.update(.1,V3(archiveX+80,archiveY,archiveZ));assert.equal(archiveNative.placed.mounted,0);assert.equal(lib.usage().bytes,0);assert.equal(actualArchive.parent,null);assert.equal(actualSupply.parent,null);archiveNative.unload();assert.equal(archiveNative.placed,null);
console.log('Chart Assembly: aboard-only public prospect waypoints, once-only persisted comparison, actual native console lease and eviction');

const acquireElyndraSurface=acquireRegional(ELYNDRA_SURFACE_VARIANTS,lib.get,{listing:lib.listing});
const {ASSET_QUALITY}=await import('../js/asset-quality.js');
const canopyId='elyndra-field-canopy',canopyFamily=ASSET_QUALITY[canopyId];
async function surfaceNative(id){const lease=await acquireElyndraSurface(id);const canonical=Object.keys(ASSET_QUALITY).find(key=>[ASSET_QUALITY[key].medium,ASSET_QUALITY[key].high].includes(id))??id;assert.equal(lease.variant?.id,ELYNDRA_SURFACE_VARIANTS[canonical]);if(ELYNDRA_SURFACE_VARIANTS[canonical]&&(canonical===canopyId||canonical==='table-set'))assert.equal(lease.sourceId,id);lease.scene.userData.testVariant=lease.variant?.id;return lease;}
const cinderRoot=new THREE.Group(),{placeAssets}=await import('../js/asset-places.js'),cinderProviders=new Set(),cinderAssets=placeAssets({parent:cinderRoot,zone:ELYNDRA,rows:CINDER_PROPS,ground:groundHeight,acquire:surfaceNative,manifest:lib.listing,provide:(_z,f)=>{cinderProviders.add(f);return()=>cinderProviders.delete(f);}});
cinderAssets.update(.1,V3(-700,18,730));assert.equal(await cinderAssets.ready,4);assert.deepEqual(cinderAssets.group.children.map(o=>o.userData.placementId).sort(),['listener-chime','listener-gate','listener-practice','table-set']);
for(const o of cinderAssets.group.children)assert.equal(o.userData.testVariant,o.userData.placementId==='table-set'?ELYNDRA_SURFACE_VARIANTS['table-set']:undefined,'sacred fixtures stay original');
const cinderColl=[];for(const f of cinderProviders)f(-713,731,.32,cinderColl);assert.ok(cinderColl.length>0,'registered real chime collider');cinderAssets.update(.1,V3(98,8,65));assert.equal(cinderAssets.mounted,0);assert.equal(lib.usage().bytes,0);cinderAssets.dispose();assert.equal(cinderRoot.children.length,0);assert.equal(cinderProviders.size,0);
let canopyQuality=0;
const geoRoot=new THREE.Group(),geoProviders=new Set(),geoAssets=placeAssets({parent:geoRoot,zone:ELYNDRA,rows:ARCHIPELAGO_PROPS,ground:groundHeight,acquire:surfaceNative,manifest:lib.listing,quality:()=>canopyQuality,provide:(_z,f)=>{geoProviders.add(f);return()=>geoProviders.delete(f);}});
const canopyProfiles=(await lib.listing()).filter(a=>[canopyId,canopyFamily.medium,canopyFamily.high].includes(a.id));
const sceneCanopy=()=>geoAssets.group.children.filter(o=>o.userData.placementId===canopyId);
for(const q of GEOGRAPHIC_SITES){
 const cam=V3(q.x,q.y,q.z);canopyQuality=0;geoAssets.update(.1,cam);await geoAssets.ready;
 assert.ok(geoAssets.mounted>=(q.kind==='reef'?3:2),'actual local field shelter, instrument and offshore skiff lease');
 const original=sceneCanopy()[0];assert.equal(sceneCanopy().length,1);assert.equal(original.userData.assetVariantId,canopyId);
 const at=original.position.clone(),initialBounds=new THREE.Box3().setFromObject(original);
 const resident=lib.usage().bytes;
 for(const [quality,id] of [[1,canopyFamily.medium],[2,canopyFamily.high],[0,canopyId]]){
  const old=sceneCanopy()[0],oldMaterials=new Set();old.traverse(o=>{if(o.isMesh&&o.material.userData.rigidFinish)oldMaterials.add(o.material);});
  let disposed=0;for(const m of oldMaterials)m.addEventListener('dispose',()=>disposed++);
  canopyQuality=quality;geoAssets.update(.1,cam);await geoAssets.ready;
  assert.equal(sceneCanopy().length,1,'one native canopy after quality switch');
  const current=sceneCanopy()[0];assert.equal(current.userData.assetVariantId,id);
  assert.equal(current.userData.testVariant,ELYNDRA_SURFACE_VARIANTS[canopyId]);
  assert.deepEqual(current.position,at);assert.deepEqual(new THREE.Box3().setFromObject(current),initialBounds);
  let triangles=0,draws=0;current.traverse(o=>{if(o.isMesh){draws++;triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;}});
  const profile=canopyProfiles.find(a=>a.id===id);
  assert.equal(draws,3);assert.equal(triangles,profile.triangles);
  assert.ok(oldMaterials.size>0);assert.equal(disposed,oldMaterials.size,'old quality materials disposed after swap');
  assert.equal(old.parent,null);assert.equal(lib.usage().bytes,resident+profile.bytes-canopyProfiles.find(a=>a.id===canopyId).bytes);
  const collision=[];for(const provider of geoProviders)provider(at.x,at.z,.32,collision);assert.equal(collision.length,0,'canopy has no newly registered collision');
 }
 canopyQuality=2;geoAssets.update(.1,cam);await geoAssets.ready;assert.equal(sceneCanopy()[0].userData.assetVariantId,canopyFamily.high);
 // Move beyond the detail radius but remain in the ordinary 42m placement range.
 geoAssets.update(.1,V3(at.x+38,at.y,at.z));await geoAssets.ready;assert.equal(sceneCanopy().find(o=>o.position.equals(at))?.userData.assetVariantId,canopyId);
 geoAssets.update(.1,V3(2600,200,2600));assert.equal(geoAssets.mounted,0);assert.equal(lib.usage().bytes,0);
}
geoAssets.dispose();assert.equal(geoRoot.children.length,0);assert.equal(geoProviders.size,0);
console.log('Elyndra authored field shelter qualities at actual sites',GEOGRAPHIC_SITES.length,JSON.stringify(canopyProfiles.map(a=>[a.id,a.triangles,a.draws,a.bytes])));
// Production uses this same existing combined native placement resolver; all
// eligible coastal, field, village and Cinder fixtures mount at authored sites.
const nativeRows=[...COASTAL_PROPS,...CINDER_PROPS,...ARCHIPELAGO_PROPS,...CONSERVATION_PROPS],styledRows=nativeRows.filter(q=>ELYNDRA_SURFACE_VARIANTS[q.id]);
const actualRoot=new THREE.Group(),providers=new Set(),actual=placeAssets({parent:actualRoot,zone:ELYNDRA,rows:nativeRows,ground:groundHeight,acquire:surfaceNative,manifest:lib.listing,quality:()=>0,provide:(_z,f)=>{providers.add(f);return()=>providers.delete(f);}});
for(const q of styledRows){
 const [x,z]=q.at;actual.update(.1,V3(x,q.y??groundHeight(x,z),z));await actual.ready;
 const mounted=actual.group.children.find(o=>o.userData.placementId===q.id&&o.position.x===x&&o.position.z===z);
 assert.ok(mounted,q.id+' native authored site '+q.at);assert.equal(mounted.userData.testVariant,ELYNDRA_SURFACE_VARIANTS[q.id]);
 const source=await lib.get(q.id),meshes=[];mounted.traverse(o=>{if(o.isMesh)meshes.push(o);});
 let changed=0;const owned=new Set();source.scene.traverse(o=>{if(!o.isMesh)return;const matching=meshes.find(m=>m.geometry===o.geometry&&m.material.name===o.material.name);assert.ok(matching,q.id+' shared source geometry');if(matching.material!==o.material){changed++;owned.add(matching.material);}});
 assert.ok(changed,q.id+' region material actually changed');let released=0;for(const m of owned)m.addEventListener('dispose',()=>released++);
 source.release();actual.update(.1,V3(2600,200,2600));assert.equal(actual.mounted,0);assert.equal(released,owned.size);assert.equal(lib.usage().bytes,0);
}
actual.dispose();assert.equal(actualRoot.children.length,0);assert.equal(providers.size,0);
console.log('Elyndra native regional surface placements',styledRows.length);

const acquireElyndra=acquireRegional(ELYNDRA_VARIANTS,lib.get,{listing:lib.listing});
async function acquireNative(id){
 const lease=await acquireElyndra(id),canonical=lease.variant.assetId;
 // A near-field detail model keeps the finish registered for its canonical asset.
 assert.ok(id===canonical||Object.values((await import('../js/asset-quality.js')).ASSET_QUALITY[canonical]).includes(id));
 assert.equal(lease.variant.id,ELYNDRA_VARIANTS[canonical]);
 lease.scene.userData.testVariant=lease.variant.id;
 return lease;
}
const realScene=buildElyndraScene(),realRoot=new THREE.Group(),realDressing=createElyndraDressing(realRoot,realScene,surfaceNative);
realDressing.update(V3(-6,8,-48));for(let i=0;i<100&&!realRoot.children.length;i++)await new Promise(r=>setTimeout(r,10));
let actualMeshes=0;realRoot.traverse(o=>{if(o.isMesh)actualMeshes++;});assert.ok(actualMeshes>0&&lib.usage().bytes>0,'real approved GLB mounted in native room');
assert.equal(realScene.fallbacks.get('crownwater-study-table').visible,false);
const styledNearest=props.filter(q=>ELYNDRA_SURFACE_VARIANTS[q.id]);
for(const q of styledNearest){
 realDressing.update(V3(2600,200,2600));assert.equal(realRoot.children.length,0);assert.equal(lib.usage().bytes,0);
 realDressing.update(V3(...q.p));for(let i=0;i<100&&!realRoot.children.length;i++)await new Promise(r=>setTimeout(r,10));
 assert.equal(realRoot.children.length,1,q.id+' nearest native lease');assert.equal(realRoot.children[0].userData.testVariant,ELYNDRA_SURFACE_VARIANTS[q.id]);
}
console.log('Elyndra actual nearest surface fixtures',styledNearest.length);realDressing.dispose();assert.equal(realRoot.children.length,0);assert.equal(lib.usage().bytes,0);assert.equal(realScene.fallbacks.get('crownwater-study-table').visible,true);realScene.dispose();

const {ELYNDRA_ORBIT_MODELS}=await import('../js/elyndra-orbit.js'),{orbitDressing}=await import('../js/orbit-dressing.js');
const nativeOrbit=orbitDressing(EORBIT,ELYNDRA_ORBIT_MODELS,{acquire:acquireNative,manifest:lib.listing,provide:()=>()=>{}});
const craft=ELYNDRA_ORBIT_MODELS[0],at=V3(craft.at[0],craft.y,craft.at[1]);assert.ok(craft.id==='elyndra-monitoring-skiff'&&craft.solid===false);assert.ok(G.places.filter(p=>p.zone===EORBIT).every(p=>p.pos.distanceTo(at)>450),'native scenic craft placed clear of active docking hull');
nativeOrbit.load();nativeOrbit.update(.1,at);assert.equal(await nativeOrbit.placed.ready,1);assert.ok(lib.usage().bytes>0);assert.equal(nativeOrbit.placed.group.children.length,1);
for(const row of ELYNDRA_ORBIT_MODELS){
 const [x,z]=row.at;
 nativeOrbit.update(.1,V3(x,row.y,z));await nativeOrbit.placed.ready;
 assert.ok(nativeOrbit.placed.group.children.some(o=>o.position.x===x&&o.position.z===z&&o.userData.testVariant===ELYNDRA_VARIANTS[row.id]));
}
nativeOrbit.unload();assert.equal(lib.usage().bytes,0);assert.equal(nativeOrbit.placed,null);assert.ok(!orb.chart().places.some(p=>p.id===craft.id),'scenery must not imply dockable destination');
console.log('Peaceful orbital dispatch, docking floor, reward-once, six side studies and local shared GLB decode/release verified.');
