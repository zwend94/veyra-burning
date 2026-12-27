import assert from 'node:assert/strict';
import {register} from 'node:module';
import {readFile} from 'node:fs/promises';
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,next){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:next(s,c);}`));
const noop=()=>{};const ctx=new Proxy({}, {get:(t,k)=>k in t?t[k]:k==='measureText'?()=>({width:10}):k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop:noop}):k==='getImageData'?()=>({data:new Uint8ClampedArray(4)}):noop,set:(t,k,v)=>(t[k]=v,true)});globalThis.document={createElement:()=>({getContext:()=>ctx,style:{}})};
globalThis.matchMedia=()=>({matches:false});globalThis.addEventListener=()=>{};
const {G,V3,THREE}=await import('../js/core.js');
const {HZONE,HORBIT,POINTS,DISTRICTS,ROADS,CHOICES,HABES_MODELS,act,cleanHabes,height}=await import('../js/habes-data.js');
const {groundAt,solid,moveBody,zoneRoot}=await import('../js/world.js');
const {surfaceFor,orbitFor,orbitJump,registerOrbit,planetTransit,savedPlace}=await import('../js/universe.js');
const {merchant}=await import('../js/merchants.js');
const {ui}=await import('../js/ui.js');
const {buyResidence,owned,homes,registerResidence}=await import('../js/safehouse.js');
const {rpgLoad}=await import('../js/rpg.js');
const {upgrade}=await import('../js/saves.js');
const {VEH}=await import('../js/ships.js');
const {createHabesDressing}=await import('../js/habes.js');
const {createAssetLibrary}=await import('../js/asset-library.js');
const {value}=await import('../js/relations.js');
registerOrbit({zone:'space'});const p=surfaceFor(HZONE),o=orbitFor(HORBIT),handles=[];
assert.equal(orbitJump('space',p).zone,HORBIT);assert.equal(planetTransit(HZONE,p,'depart').zone,HORBIT);
Object.assign(G,{zone:HZONE,mode:'foot',flags:{},credits:10000,player:{alive:true,pos:V3(),hp:10,maxHp:100,focus:5,focusMax:60},places:p.regions(),handles,vehicles:[],ents:[]});rpgLoad();
let opts=[],saves=0;
ui.choose=q=>{opts=q.opts;};ui.banner=ui.toast=()=>{};
G.api={save(){saves++;},radio(){},shop(){},dockedAt:()=>G.docked,interact(d){const h={...d,remove(){handles.splice(handles.indexOf(h),1);}};handles.push(h);return h;},removeEnts(){}};
p.load();p.load();
const count=handles.length;
assert.equal(G.places.length,5);assert.ok(G.places.every(q=>q.people.length>0));
for(const r of ROADS)for(let j=1;j<r.length;j++){
 const [x,z]=r[j-1],[X,Z]=r[j],len=Math.hypot(X-x,Z-z);
 for(let t=0;t<=1;t+=1/Math.ceil(len)){const a=x+(X-x)*t,b=z+(Z-z)*t,y=height(a,b);
 assert.equal(y,0,'flat connected public bypass');assert.equal(solid(a,y+1,b,2.8,.8).length,0,`runabout clearance ${a},${b}`);}
}
for(const q of G.places) {for(const a of [q.pads[0],q.spots.spawn]){assert.equal(groundAt(a.x,a.y+2,a.z),a.y);assert.equal(solid(a.x,a.y+1,a.z,.32,.8).length,0,`${q.id} landing and spawn clearance`);}}
for(const [k,[x,z]] of Object.entries(POINTS))assert.equal(solid(x,height(x,z)+1,z,.32,.8).length,0,`${k} interaction clearance`);
for(let z=95;z>=-51;z-=1){assert.equal(groundAt(0,1,z),0);assert.equal(solid(0,1,z,.32,.8).length,0,'palace central avenue');}
function click(label,choice){const h=handles.find(h=>h.label===label);assert.ok(h,label);G.player.pos.copy(h.pos);opts=[];h.f();if(choice!==undefined){const q=opts[choice];assert.ok(q?.f,label+' choice');q.f();}}
click('Talk to Regent Mirren Ashvale',0);click('The succession register',0);click('The public witness',0);
assert.equal(G.flags.habes.step,2);click('Talk to Regent Mirren Ashvale',0);
click('Aulren maintenance account',0);click('Tessivar passenger manifest',0);click('Talk to Regent Mirren Ashvale',0);click('Talk to Archivist Sena Rell',0);const before=G.credits;click('Talk to Regent Mirren Ashvale',0);
assert.equal(G.flags.habes.step,7);assert.equal(G.flags.habes.choice,'audit');assert.equal(value('habes-dara'),34);assert.equal(G.credits,before+1800);assert.equal(act(G.flags.habes,'close'),null);
click('Talk to Archivist Sena Rell',0);click('Read the Silverfall receipt',0);click('Talk to Archivist Sena Rell',0);assert.equal(G.flags.habes.review,3);
click('Visit Glassmere garden residence');assert.match(opts[0].t,/1400/);
const money=G.credits;assert.ok(buyResidence('habes-glassmere-residence'));assert.equal(G.credits,money-1400);assert.ok(owned('habes-glassmere-residence'));assert.equal(buyResidence('habes-glassmere-residence'),false);
assert.ok(buyResidence('zenith'));assert.ok(buyResidence('sump'));assert.ok(homes().own.includes('zenith')&&homes().own.includes('sump'));assert.equal(registerResidence({id:'zenith',name:'duplicate',zone:'space',price:1,blurb:'x'}),false);
G.credits+=7000;
click('Glassmere transport office',0);assert.ok(G.flags.habes.ground['glassmere-car']);assert.equal(G.vehicles.length,1);
assert.ok(merchant('habes-glassmere-stores'));assert.ok(saves>=10);
const copied=upgrade({v:2,story:0,flags:JSON.parse(JSON.stringify(G.flags)),last:'glassmere',lastZone:HZONE,owned:['kestrel']},VEH);assert.equal(cleanHabes(copied.flags.habes).choice,'audit');
p.unload();assert.equal(handles.length,0);assert.equal(zoneRoot(HZONE).children.length,0);p.load();assert.equal(handles.length,count+1);p.unload();
G.zone=HORBIT;G.places=[];o.init();o.init();assert.equal(G.places.length,2);const station=G.places[0];assert.equal(savedPlace(G.places,station.id,HORBIT),station);assert.equal(groundAt(station.pads[0].x,station.y+1,station.pads[0].z),station.y);o.load();o.load();assert.equal(handles.length,3);
const desk=handles.find(h=>h.label==='Passenger witness desk'),clock=handles.find(h=>h.label==='Read passenger clock');assert.ok(desk&&clock);
G.docked=station.id;G.player.pos.copy(desk.pos);const funds=G.credits;desk.f();assert.equal(G.credits,funds);
G.mode='fly';G.veh={zone:HORBIT,D:{space:true},pos:clock.pos.clone(),vel:V3(60,0,0)};clock.f();assert.equal(G.flags.orbitalOps?.[HORBIT]?.['passenger-clock'],undefined);
G.veh.vel.set(0,0,0);clock.f();assert.equal(G.flags.orbitalOps[HORBIT]['passenger-clock'],4);G.mode='foot';G.player.pos.copy(desk.pos);desk.f();desk.f();assert.equal(G.credits,funds+350);
o.unload();assert.equal(handles.length,0);
for(const choice of Object.keys(CHOICES)){let s={};for(const [action,arg] of [['accept'],['read',0],['read',1],['hearing'],['read',2],['read',3],['compact'],['choice',choice],['close']])s=act(s,action,arg);assert.equal(s.step,7);assert.equal(s.choice,choice);}
assert.equal(cleanHabes({step:7,evidence:0,choice:'audit'}).step,1);
// Strict decode real integrated catalog leases and verify late/fallback cleanup.
const lib=createAssetLibrary({root:new URL('../',import.meta.url),fetcher:async url=>{const b=await readFile(new URL(url));return new Response(b,{status:200});},budget:{bytes:8*1024*1024,triangles:150000}});
const root=new THREE.Group(),fallbacks=new Map(HABES_MODELS.map(m=>[m.id,new THREE.Group()]));let acquired=[],released=[];
const dressing=createHabesDressing(root,async id=>{const l=await lib.get(id);acquired.push(id);const release=l.release;return {...l,release(){release();released.push(id);}};},fallbacks);
for(const m of HABES_MODELS){dressing.update(V3(...m.at));for(let i=0;i<80&&!acquired.includes(m.id);i++)await new Promise(r=>setTimeout(r,10));assert.ok(acquired.includes(m.id),m.id);assert.equal(fallbacks.get(m.id).visible,false);}
dressing.dispose();await new Promise(r=>setTimeout(r,20));assert.equal(root.children.length,0);assert.equal(acquired.length,released.length);assert.ok([...fallbacks.values()].every(f=>f.visible));
const lateRoot=new THREE.Group(),late=createHabesDressing(lateRoot,id=>lib.get(id));late.update(V3(...HABES_MODELS[0].at));late.dispose();await new Promise(r=>setTimeout(r,20));assert.equal(lateRoot.children.length,0);
const shell=await import('../js/habes-scene.js');const geom=shell.buildHabesScene();let draws=0,tris=0;geom.group.traverse(m=>{if(m.isMesh){draws++;tris+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3;}});assert.ok(draws<=25&&tris<=100000);console.log(JSON.stringify({habesShellDraws:draws,habesShellTriangles:tris,colliders:geom.boxes.length}));geom.dispose();
console.log('Habes: playable terrain/clearance, normal dialogue handles, all three campaign endings, commerce registration, residence, runabout, save, orbital docking and disposal pass');
