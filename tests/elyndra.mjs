import assert from 'node:assert/strict';
import {register} from 'node:module';
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,next){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:next(s,c)}`));
const noop=()=>{};
const ctx=new Proxy({},{get:(t,k)=>k in t?t[k]:k==='measureText'?()=>({width:10}):k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop:noop}):k==='getImageData'?()=>({data:new Uint8ClampedArray(4)}):noop,set:(t,k,v)=>(t[k]=v,true)});
globalThis.document={createElement:()=>({getContext:()=>ctx,style:{}})};globalThis.matchMedia=()=>({matches:false});globalThis.addEventListener=()=>{};
const {G,V3}=await import('../js/core.js');const {REGIONS,CAMPAIGN,groundHeight,padPoint,spawnPoint,npcPoint,researchPoint,cleanElyndra,progress,dailySurvey,rank,EORBIT,ELYNDRA}=await import('../js/elyndra-data.js');
const {buildElyndraScene}=await import('../js/elyndra-scene.js');const {surfaceFor,orbitFor,registerOrbit,orbitJump,planetTransit,findPlace,savedPlace}=await import('../js/universe.js');
const {groundAt,solid,lineClear,addProvider,setFloor,moveBody}=await import('../js/world.js');const {merchant}=await import('../js/merchants.js');
await import('../js/veyra.js');await import('../js/kharuun.js');await import('../js/elyndra.js');
if(!orbitFor("space"))registerOrbit({zone:"space"});const p=surfaceFor(ELYNDRA),orb=orbitFor(EORBIT);assert.ok(p&&orb);assert.equal(p.regions().length,6);assert.equal(planetTransit(EORBIT,p,'arrive').zone,ELYNDRA);assert.equal(planetTransit(ELYNDRA,p,'depart').zone,EORBIT);assert.ok(orbitJump('space',p));assert.ok(orbitJump(EORBIT,surfaceFor('kharuun')));
G.zone=ELYNDRA;const s=buildElyndraScene(),undo=setFloor(ELYNDRA,groundHeight),unbox=addProvider(ELYNDRA,(x,z,r,out)=>out.push(...s.boxes));
for(const r of REGIONS){for(const q of [padPoint(r),spawnPoint(r),npcPoint(r),researchPoint(r),[r.x+17,r.y,r.z-10]]){const [x,y,z]=q;assert.ok(Math.abs(groundAt(x,y+.5,z)-y)<.4,`${r.id} invalid floor ${q}`);assert.equal(solid(x,y+1,z,.35,.75).length,0,`${r.id} blocked ${q}`);}assert.equal(merchant(r.id+'-stores').world,'elyndra');}
// A clear pressure-gallery centerline from its entrance to the submerged witness.
const ar=REGIONS[5];for(let z=9;z<=38;z++){const x=ar.x+30,h=groundHeight(x,ar.z+z);assert.equal(solid(x,h+1,ar.z+z,.32,.72).length,0,`pressure passage blocked at ${z}`);}
assert.ok(researchPoint(ar)[1]<0);
const walk={p:V3(94,groundAt(94,20,0),0),v:V3(),w:.32,h:1.75,ground:true};for(let i=0;i<1700;i++){walk.v.set(5,-.8,0);moveBody(walk,1/60);}assert.ok(walk.p.x>230&&walk.p.y>=7.9,JSON.stringify(walk.p));
const dive={p:V3(ar.x+30,groundHeight(ar.x+30,ar.z+9),ar.z+9),v:V3(),w:.32,h:1.75,ground:true};for(let i=0;i<420;i++){dive.v.set(0,-1,5);moveBody(dive,1/60);}assert.ok(dive.p.z>ar.z+40&&dive.p.y<-12,JSON.stringify(dive.p));let min=Infinity,max=0;for(const r of REGIONS){s.update(V3(r.x,r.y,r.z));let draws=0,tris=0;s.group.traverseVisible(m=>{if(m.isMesh){draws++;tris+=((m.geometry.index?.count??m.geometry.attributes.position.count)/3)*(m.isInstancedMesh?m.count:1);}});min=Math.min(min,draws);max=Math.max(max,tris);assert.ok(draws<35&&tris<145000,JSON.stringify({region:r.id,draws,tris}));}
console.log(JSON.stringify({elyndraStaticMinimumDraws:min,elyndraStaticPeakTriangles:max,boxes:s.boxes.length}));s.dispose();undo();unbox();
let f=cleanElyndra({step:-2,choice:'unknown'});assert.equal(f.step,0);assert.equal(f.choice,undefined);assert.equal(progress(f,'silent-basin'),false);for(let i=0;i<6;i++){assert.equal(progress(f,CAMPAIGN[i].region),true);assert.equal(dailySurvey(f,CAMPAIGN[i].region,200),true);assert.equal(dailySurvey(f,CAMPAIGN[i].region,200),false);}assert.equal(progress(f,'crownwater','invalid'),false);assert.equal(progress(f,'crownwater','sealed'),true);assert.equal(rank(f),'Charter keeper');assert.equal(progress(f,'crownwater','licensed'),false);assert.deepEqual(cleanElyndra(f),f);assert.equal(dailySurvey(f,'crownwater',201),true);assert.equal(dailySurvey(f,'crownwater',200),false);
G.places=[];orb.init({});assert.equal(G.places.length,2);for(const pl of G.places){assert.ok(pl.cap.alive&&pl.pads.length>0);assert.equal(savedPlace(G.places,pl.id,EORBIT),pl);assert.equal(merchant(pl.id+'-supply').zone,EORBIT);}
console.log('Elyndra registration, six physical sites, terrain budget, independent campaign and scoped orbit checks passed.');
// Drive the actual registered interactions and unload/reload lifecycle. Not a browser input or GPU check.
const {ui}=await import('../js/ui.js');let options=[],saved=0,shop='';ui.choose=({opts})=>{options=opts;};ui.banner=noop;ui.toast=noop;
const {rpgLoad}=await import('../js/rpg.js');const {upgrade}=await import('../js/saves.js');const {VEH}=await import('../js/ships.js');
G.flags={hush:false,kharuun:{step:5}};G.story=0;G.credits=2000;G.zone=ELYNDRA;G.mode='foot';G.handles=[];G.vehicles=[];G.player={alive:true,pos:V3()};rpgLoad();
G.api={interact(h){const hh={...h,remove(){G.handles.splice(G.handles.indexOf(hh),1);}};G.handles.push(hh);return hh;},save(){saved++;},radio:noop,heal:noop,shop:id=>shop=id};
p.load();assert.equal(G.handles.length,25);const apply=(label,choice)=>{const h=G.handles.find(h=>h.label===label);assert.ok(h,label);G.player.pos.copy(h.pos).y+=1.1;options=[];h.f();if(choice){const c=options.find(q=>q.t===choice);assert.ok(c,`option ${choice}`);c.f();}};
apply('Talk to '+REGIONS[0].person,'Accept the open charter');assert.equal(G.flags.elyndra.step,1);assert.ok(G.flags.elyndra.ground['tide-runner']);
for(const r of REGIONS.slice(1))apply(r.task,'Enter the observation');assert.equal(G.flags.elyndra.step,6);
apply('Talk to '+REGIONS[0].person,'Seal vulnerable locations, publish methods');assert.equal(G.flags.elyndra.step,7);const credits=G.credits;
apply('Talk to '+REGIONS[0].person,'Invite Nevi as a field companion');assert.ok(G.flags.elyndra.companion);
apply('Crownwater residence','Lease this residence — 900 cr');assert.equal(G.credits,credits-900);assert.ok(G.flags.elyndra.residence);
apply('Crownwater residence','Rest and save');assert.equal(G.credits,credits-900);
apply('Browse Crownwater Stores');assert.equal(shop,'crownwater-stores');assert.equal(G.flags.hush,false);assert.deepEqual(G.flags.kharuun,{step:5});assert.ok(saved>=9);
p.unload();assert.equal(G.handles.length,0);assert.equal(G.vehicles.length,0);
const loaded=upgrade(JSON.parse(JSON.stringify({v:2,story:0,ship:'kestrel',last:'crownwater',lastZone:ELYNDRA,flags:G.flags})),VEH);assert.equal(loaded.flags.elyndra.step,7);assert.equal(loaded.flags.elyndra.choice,'sealed');assert.equal(loaded.lastZone,ELYNDRA);assert.equal(loaded.flags.hush,false);G.flags=loaded.flags;
p.load();assert.equal(G.handles.length,25);assert.equal(p.campaign.objective(),null);p.unload();assert.equal(G.handles.length,0);
assert.equal(p.landable(1300,1300,groundHeight(1300,1300)),false);assert.equal(p.landable(0,0,8),true);
console.log('Actual charter callbacks, local reward, companion, residence, merchants, unload/reload and format-2 recovery passed.');
